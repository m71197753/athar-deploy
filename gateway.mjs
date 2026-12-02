import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
const root = "/app/artifacts/athar-students/dist/public";
const API_PORT = 8080;
const PUBLIC_PORT = Number(process.env.PORT_PUBLIC || 7860);
const types = {".html":"text/html; charset=utf-8",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".ico":"image/x-icon",".woff":"font/woff",".woff2":"font/woff2",".webmanifest":"application/manifest+json",".pdf":"application/pdf",".txt":"text/plain"};
const api = spawn("node", ["--enable-source-maps", "/app/artifacts/api-server/dist/index.mjs"], { stdio: "inherit", env: { ...process.env, PORT: String(API_PORT), NODE_ENV: "production" } });
api.on("exit", (c) => process.exit(c ?? 1));
http.createServer((req, res) => {
  if (req.url.startsWith("/api")) {
    const p = http.request({ host: "127.0.0.1", port: API_PORT, path: req.url, method: req.method, headers: req.headers }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    p.on("error", () => { res.writeHead(502); res.end("API starting"); });
    req.pipe(p); return;
  }
  const clean = decodeURIComponent(req.url.split("?")[0]);
  let file = path.join(root, clean);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, "index.html");
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": file.endsWith("index.html") ? "no-cache" : "public, max-age=3600" });
  fs.createReadStream(file).pipe(res);
}).listen(PUBLIC_PORT, "0.0.0.0");
