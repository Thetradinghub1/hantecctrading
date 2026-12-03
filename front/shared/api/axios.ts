const directApiOrigin =
  process.env.NEXT_PUBLIC_API_DIRECT === "true"
    ? process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "")
    : undefined;
type ApiResponse<T> = { data: T };
type RequestConfig = { params?: object };
async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  config: RequestConfig = {},
  retried = false,
): Promise<ApiResponse<T>> {
  // Browser calls go through the same-origin Next proxy so session cookies are
  // first-party on localhost and on the deployed frontend domain.
  const baseURL =
    directApiOrigin ||
    (typeof window !== "undefined"
      ? window.location.origin
      : process.env.TRADE_API_ORIGIN ||
      (process.env.NODE_ENV === "development"
        ? "http://localhost:3001"
        : "https://hantecctrading-backend.onrender.com"));
  const url = new URL(path, `${baseURL}/`);
  for (const [key, value] of Object.entries(config.params ?? {}))
    if (value !== undefined && value !== "")
      url.searchParams.set(key, String(value));
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-App-Request": "sandbox",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "Unable to reach the API. Check your connection and try again.",
    );
  }
  if (
    response.status === 401 &&
    !retried &&
    !path.endsWith("/auth/refresh") &&
    !path.endsWith("/auth/logout")
  ) {
    try {
      await request("POST", "/api/v1/auth/refresh", undefined, {}, true);
      return request<T>(method, path, body, config, true);
    } catch {
      // Leave the original response intact so the caller receives its auth error.
    }
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const rawMessage =
      payload && typeof payload === "object" && "message" in payload
        ? (payload as { message: unknown }).message
        : undefined;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join("; ")
      : rawMessage
        ? String(rawMessage)
        : `Request failed (${response.status}).`;
    throw new Error(message);
  }
  return { data: payload as T };
}
const api = {
  get: <T = unknown>(path: string, config?: RequestConfig) =>
    request<T>("GET", path, undefined, config),
  post: <T = unknown>(path: string, body?: unknown) =>
    request<T>("POST", path, body),
  patch: <T = unknown>(path: string, body?: unknown) =>
    request<T>("PATCH", path, body),
  delete: <T = unknown>(path: string) => request<T>("DELETE", path),
};
export { api };
export default api;
