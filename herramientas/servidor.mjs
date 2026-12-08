// Servidor local de vista previa, sin dependencias: node herramientas/servidor.mjs [puerto]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const puerto = Number(process.argv[2] || process.env.PORT || 4173);
const tipos = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".otf": "font/otf", ".ttf": "font/ttf", ".json": "application/json"
};

http.createServer((req, res) => {
  const ruta = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  let archivo = path.join(raiz, ruta.endsWith("/") ? ruta + "index.html" : ruta);
  if (!archivo.startsWith(raiz)) { res.writeHead(403).end(); return; }
  fs.stat(archivo, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("No encontrado"); return; }
    res.writeHead(200, { "content-type": tipos[path.extname(archivo).toLowerCase()] || "application/octet-stream", "cache-control": "no-cache" });
    fs.createReadStream(archivo).pipe(res);
  });
}).listen(puerto, () => console.log(`ECR tienda en http://localhost:${puerto}`));
