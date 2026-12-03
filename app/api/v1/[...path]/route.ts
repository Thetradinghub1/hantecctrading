export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const rawOrigin = process.env.TRADE_API_ORIGIN;

type RouteContext = { params: Promise<{ path: string[] }> };

const FORWARD_REQUEST_HEADERS = ["accept", "content-type", "cookie", "x-app-request"];
const FORWARD_RESPONSE_HEADERS = ["content-type", "cache-control", "retry-after"];

// The browser sees responses as coming from our app host, so the API host's
// Domain attribute must not be carried over.
const stripCookieDomain = (cookie: string) =>
  cookie.replace(/;\s*domain=[^;]+/gi, "");

async function proxyRequest(request: Request, context: RouteContext) {
  if (!rawOrigin) {
    return Response.json(
      { message: "Server misconfigured: TRADE_API_ORIGIN is not set." },
      { status: 500 },
    );
  }

  const { path } = await context.params;
  const incomingUrl = new URL(request.url);
  const upstreamUrl = new URL(
    `/api/v1/${path.map(encodeURIComponent).join("/")}${incomingUrl.search}`,
    rawOrigin.replace(/\/$/, ""),
  );

  const headers = new Headers();
  for (const name of FORWARD_REQUEST_HEADERS) {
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
    for (const name of FORWARD_RESPONSE_HEADERS) {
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
    const cookies =
      upstreamHeaders.getSetCookie?.() ??
      (upstream.headers.get("set-cookie")
        ? [upstream.headers.get("set-cookie") as string]
        : []);
    for (const cookie of cookies) {
      responseHeaders.append("set-cookie", stripCookieDomain(cookie));
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    if (process.env.NODE_ENV === "development") console.error(error);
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