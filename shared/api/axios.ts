const directApiOrigin =
  process.env.NEXT_PUBLIC_API_DIRECT === "true"
    ? process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "")
    : undefined;

type ApiResponse<T> = { data: T };
type RequestConfig = { params?: object };

function getBaseURL(): string {
  // Direct mode: browser/server both hit the API origin.
  if (directApiOrigin) return directApiOrigin;

  // Browser: same-origin Next proxy, so cookies stay first-party.
  if (typeof window !== "undefined") return window.location.origin;

  // Server-side (SSR / route handlers): must be configured via env.
  const origin = process.env.TRADE_API_ORIGIN;
  if (!origin) {
    throw new Error("TRADE_API_ORIGIN is not set.");
  }
  return origin.replace(/\/$/, "");
}

// Share a single in-flight refresh so parallel 401s don't rotate the token repeatedly.
let refreshing: Promise<unknown> | null = null;
function refreshSession() {
  refreshing ??= request("POST", "/api/v1/auth/refresh", undefined, {}, true)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  config: RequestConfig = {},
  retried = false,
): Promise<ApiResponse<T>> {
  const url = new URL(path, `${getBaseURL()}/`);
  for (const [key, value] of Object.entries(config.params ?? {})) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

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
  } catch (error) {
    if (process.env.NODE_ENV === "development") console.error(error);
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
      await refreshSession();
      return request<T>(method, path, body, config, true);
    } catch {
      // Fall through so the caller receives the original auth error.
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