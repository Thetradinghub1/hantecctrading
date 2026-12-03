const isDev = process.env.NODE_ENV === "development";

const API_ORIGIN = (
  process.env.TRADE_API_ORIGIN ||
  (isDev
    ? "http://localhost:3001" // <- your local backend's port
    : "https://hantecctrading-backend.onrender.com")
).replace(/\/$/, "");

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxyRequest(request: Request, context: RouteContext) {
  const { path } = await context.params;
  const incomingUrl = new URL(request.url);
  const upstreamUrl = new URL(
    `/api/v1/${path.map(encodeURIComponent).join("/")}${incomingUrl.search}`,
    API_ORIGIN,
  );
  const headers = new Headers();

  for (const name of ["accept", "content-type", "cookie", "x-app-request"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers,
      body:
        request.method === "GET" || request.method === "HEAD"
          ? undefined
          : await request.arrayBuffer(),
      cache: "no-store",
      redirect: "manual",
      signal: request.signal,
    });

    const responseHeaders = new Headers();
    for (const name of ["content-type", "cache-control", "retry-after"]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    if (upstream.headers.get("content-type")?.includes("text/event-stream")) {
      responseHeaders.set("cache-control", "no-cache, no-transform");
      responseHeaders.set("x-accel-buffering", "no");
    }

    const upstreamHeaders = upstream.headers as Headers & {
      getSetCookie?: () => string[];
    };
    const cookies = upstreamHeaders.getSetCookie?.() ?? [];
    if (cookies.length > 0) {
      for (const cookie of cookies) {
        // The browser sees this response as coming from our app host, so the
        // API host's Domain attribute must not be carried over.
        responseHeaders.append(
          "set-cookie",
          cookie.replace(/;\s*domain=[^;]+/gi, ""),
        );
      }
    } else {
      const cookie = upstream.headers.get("set-cookie");
      if (cookie) {
        responseHeaders.append(
          "set-cookie",
          cookie.replace(/;\s*domain=[^;]+/gi, ""),
        );
      }
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      { message: "Unable to reach the server. Try again shortly" },
      { status: 502 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;