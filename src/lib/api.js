export class ApiError extends Error {
  constructor(code, status, details = null) {
    super(code);
    this.code = code;
    this.status = status;
    this.details = details; // e.g. who reviewed something first
  }
}

import { watchRequest } from "@/lib/connection";

const TIMEOUT_MS = 25_000; // before the proxy in front of the API gives up, so there is always an answer
const RETRY_WAITS_MS = [1_000, 3_000]; // two more tries, with a wait that grows
const UNREACHED = new Set([502, 503, 504]); // the proxy or server could not answer: nothing was saved

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** One try. Says "slow" or "no internet" by what really happened, never one for the other. */
async function attempt(method, path, body, headers) {
  const done = watchRequest();
  try {
    const res = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers: { ...headers, ...(body && { "content-type": "application/json" }) },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: body && JSON.stringify(body),
    });
    return { res, json: await res.json().catch(() => null) };
  } catch (error) {
    throw new ApiError(error.name === "TimeoutError" ? "TIMEOUT" : "NETWORK", 0);
  } finally {
    done();
  }
}

// No answer, or one that is not the API's own (a proxy or platform error page): nothing was saved.
const isLost = (outcome) => outcome instanceof ApiError || UNREACHED.has(outcome.res.status) || outcome.json === null;

/**
 * Sends a request. A GET, or a write with `retry` (one the server treats as the same if repeated), is
 * tried again twice when nothing came back, so a dropped mobile connection mends itself.
 */
async function send(method, path, body, headers, { retry = method === "GET" } = {}) {
  const tries = retry ? RETRY_WAITS_MS.length + 1 : 1;
  for (let i = 1; ; i += 1) {
    const outcome = await attempt(method, path, body, headers).catch((error) => error);
    const isRetryable = isLost(outcome) && i < tries && navigator.onLine !== false;
    if (!isRetryable) {
      if (outcome instanceof ApiError) throw outcome;
      return outcome;
    }
    await wait(RETRY_WAITS_MS[i - 1]);
  }
}

/** The error code for an answer that was not a success: the server's own, or what its status means. */
function failureCode({ res, json }) {
  if (json?.error?.code) return json.error.code;
  if (res.status === 429) return "TOO_MANY_REQUESTS";
  return "SERVER_ERROR";
}

async function call(method, path, body, options) {
  const { res, json } = await send(method, path, body, undefined, options);
  if (!json?.success) throw new ApiError(failureCode({ res, json }), res.status, json?.error?.details);
  return json;
}

const unwrap = async (promise) => (await promise).data;

export const api = {
  get: (path) => unwrap(call("GET", path)),
  /** `retry` is for a write that carries its own key, so trying again cannot save it twice. */
  post: (path, body = {}, options) => unwrap(call("POST", path, body, options)),
  put: (path, body) => unwrap(call("PUT", path, body)),
  patch: (path, body) => unwrap(call("PATCH", path, body)),
  delete: (path) => unwrap(call("DELETE", path)),
  /** Keeps the paging details: { data, meta }. */
  page: (path) => call("GET", path),
};

// --- BetterAuth, whose replies have no envelope

const WRONG_SIGN_IN = { "/sign-in/email": "EMAIL_SIGN_IN_FAILED" };
const WRONG_DETAILS = new Set([400, 401, 422]); // one message for all, so it never says which part was wrong

async function auth(path, body = {}, headers) {
  const { res, json } = await send("POST", `/auth${path}`, body, headers);
  if (res.ok) return json;
  const code = json?.code ?? json?.error?.code ?? "SERVER_ERROR";
  const isWrong = path.startsWith("/sign-in/") && WRONG_DETAILS.has(res.status);
  throw new ApiError(isWrong ? WRONG_SIGN_IN[path] ?? "SIGN_IN_FAILED" : code, res.status);
}

export const signInWithUsername = (username, password) => auth("/sign-in/username", { username, password });

/** `portal` says which page this is, so each role keeps to its own. */
export const signInWithEmail = (email, password, portal) => auth("/sign-in/email", { email, password }, { "x-portal": portal });
export const requestReset = (email) => auth("/request-password-reset", { email });
export const resetPassword = (token, newPassword) => auth("/reset-password", { token, newPassword });

/** Leaves for Google. Refusals come back to `returnPath` with ?error=. */
export async function signInWithGoogle(portal, returnPath) {
  const { url } = await auth("/sign-in/social", {
    provider: "google", callbackURL: "/", errorCallbackURL: returnPath, disableRedirect: true, additionalData: { portal },
  });
  window.location.assign(url);
}

/** A full reload drops everything held in memory, which matters on shared phones. */
export async function signOut(returnTo = "/") {
  await auth("/sign-out").catch(() => {});
  window.location.assign(typeof returnTo === "string" ? returnTo : "/"); // as an onClick handler it gets the event
}
