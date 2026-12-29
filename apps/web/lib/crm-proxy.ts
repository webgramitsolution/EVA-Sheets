const upstream = "https://apt-steelblue-dolphin-59.hostingersite.com";

export type Context = { params: Promise<{ path: string[] }> };

export async function forwardCrm(request: Request, context: Context, scope: "admin" | "auth") {
  const { path } = await context.params;
  const url = new URL("/api/" + scope + "/" + path.map(encodeURIComponent).join("/"), upstream);
  url.search = new URL(request.url).search;
  const headers = new Headers({ "accept-encoding": "identity" });
  for (const name of ["cookie", "content-type", "origin", "accept"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const isRead = request.method === "GET";
  const options: RequestInit & { duplex?: "half" } = {
    method: request.method,
    headers,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  };
  if (request.body) {
    options.body = request.body;
    options.duplex = "half";
  }

  try {
    for (let attempt = 0; attempt < (isRead ? 2 : 1); attempt++) {
      const api = await fetch(url, options);
      const responseHeaders = new Headers({ "cache-control": "private, no-store" });
      for (const name of ["content-type", "content-disposition", "retry-after"]) {
        const value = api.headers.get(name);
        if (value) responseHeaders.set(name, value);
      }
      if (scope === "auth") {
        for (const cookie of api.headers.getSetCookie()) responseHeaders.append("set-cookie", cookie);
      }
      if (api.status === 204) return new Response(null, { status: 204, headers: responseHeaders });
      if (!api.headers.get("content-type")?.includes("application/json")) {
        return new Response(api.body, { status: api.status, headers: responseHeaders });
      }

      const json = await api.text();
      if (json.trim()) {
        return new Response(json, { status: api.status, headers: responseHeaders });
      }
    }
  } catch {
    // Give the CRM a usable error response when the upstream connection fails.
  }
  return Response.json({ error: "The CRM server returned an incomplete response. Please try again." }, { status: 502 });
}

