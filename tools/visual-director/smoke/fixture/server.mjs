import http from "node:http";
import path from "node:path";
import { readFile } from "node:fs/promises";

const port = Number(process.env.PORT ?? 4173);
const root = process.cwd();
const contentTypes = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8" };

http.createServer(async (request, response) => {
  const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;
  const requested = pathname === "/" ? "index.html" : pathname.replace(/^\//, "");
  const filePath = path.resolve(root, requested);
  if (!filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }
  try {
    const body = await readFile(filePath);
    response.writeHead(200, { "content-type": contentTypes[path.extname(filePath)] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
}).listen(port, "127.0.0.1", () => {
  process.stdout.write(`Smoke fixture ready on ${port}\n`);
});
