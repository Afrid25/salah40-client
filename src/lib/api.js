let csrf = null;

export class ApiError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

async function call(method, path, body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers: { ...(body && { "content-type": "application/json" }), ...(csrf && { "x-csrf-token": csrf }) },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError("NETWORK", 0);
  }
  const json = await res.json().catch(() => null);
  if (!json?.success) throw new ApiError(json?.error?.code ?? "SERVER_ERROR", res.status);
  if (json.data?.csrf) csrf = json.data.csrf;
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

/** A full reload drops everything held in memory, which matters on shared phones. */
export async function signOut() {
  await api.post("/legacy-auth/logout").catch(() => {});
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full reload clears shared-phone memory
  window.location.assign("/");
}
