export class ApiError extends Error {
  constructor(code, status, details = null) {
    super(code);
    this.code = code;
    this.status = status;
    this.details = details; // e.g. who reviewed something first
  }
}

const TIMEOUT_MS = 25_000; // before the proxy in front of the API gives up, so there is always an answer

async function send(method, path, body, headers) {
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
  }
}

async function call(method, path, body) {
  const { res, json } = await send(method, path, body);
  if (!json?.success) throw new ApiError(json?.error?.code ?? "SERVER_ERROR", res.status, json?.error?.details);
  return json;
}

const unwrap = async (promise) => (await promise).data;

export const api = {
  get: (path) => unwrap(call("GET", path)),
  post: (path, body = {}) => unwrap(call("POST", path, body)),
  put: (path, body) => unwrap(call("PUT", path, body)),
  patch: (path, body) => unwrap(call("PATCH", path, body)),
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
export async function signOut() {
  await auth("/sign-out").catch(() => {});
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full reload clears shared-phone memory
  window.location.assign("/");
}
