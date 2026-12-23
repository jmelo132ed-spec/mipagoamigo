import http from "node:http";
import { spawn } from "node:child_process";
import { handleMpaApi } from "./mpa/handlers.mjs";

const port = Number(process.env.PORT || 10000);
const previewPort = Number(process.env.PREVIEW_PORT || port + 1);
const previewHost = "127.0.0.1";

const preview = spawn(
  "npx",
  ["astro", "preview", "--host", previewHost, "--port", String(previewPort)],
  { stdio: "inherit", shell: true },
);

preview.on("exit", (code) => process.exit(code ?? 1));

function forwardToPreview(req, res) {
  const headers = { ...req.headers, host: `${previewHost}:${previewPort}` };
  const proxyReq = http.request(
    {
      host: previewHost,
      port: previewPort,
      method: req.method,
      path: req.url,
      headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    },
  );
  proxyReq.on("error", () => {
    res.writeHead(502, { "Content-Type": "text/plain" });
    res.end("Preview no disponible");
  });
  req.pipe(proxyReq);
}

const server = http.createServer((req, res) => {
  const url = req.url || "/";
  if (url.startsWith("/api/mpa/")) {
    void handleMpaApi(req, res);
    return;
  }
  forwardToPreview(req, res);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`[gateway] http://0.0.0.0:${port} → preview :${previewPort} + /api/mpa/*`);
});