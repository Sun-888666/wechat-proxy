// 轻量代理服务器 - 用于 wechat-article-exporter 抓取文章
// 部署到 Deno Deploy 即可

Deno.serve(async (req: Request) => {
  const url = new URL(req.url);
  const targetUrl = url.searchParams.get("url");
  const headersStr = url.searchParams.get("headers");

  if (!targetUrl) {
    return new Response("Missing url parameter", { status: 400 });
  }

  const headers: Record<string, string> = {};
  if (headersStr) {
    try {
      Object.assign(headers, JSON.parse(headersStr));
    } catch {
      // ignore
    }
  }

  headers["User-Agent"] =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/107.0.0.0 Safari/537.36 MicroMessenger/6.8.0(0x16080000) NetType/WIFI MiniProgramEnv/Windows WindowsWechat/WeChat";

  try {
    const response = await fetch(targetUrl, { headers });
    const body = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "text/html";

    return new Response(body, {
      status: response.status,
      headers: {
        "Content-Type": contentType,
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    return new Response(`Proxy error: ${error}`, { status: 502 });
  }
});
