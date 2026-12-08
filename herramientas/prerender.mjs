// Genera el HTML completo de la tienda para que los buscadores lo indexen sin ejecutar JavaScript.
//
//   node herramientas/prerender.mjs        (o: npm run prerender)
//
// Abre la página en Chrome o Edge sin ventana, toma el contenido que pinta js/app.js
// (perfiles, secciones, cafés, precios y fotografías) y lo escribe dentro de index.html.
// También actualiza los datos estructurados (schema.org) a partir de data/tienda.js.
// Vuelve a ejecutarlo cada vez que cambies data/tienda.js. Se puede repetir sin riesgo:
// js/app.js reconstruye ese contenido al cargar, así que el sitio funciona igual.
//
// Navegador: se detecta solo; para usar otro, define la variable NAVEGADOR con su ruta.
import { spawn, execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rutaIndex = path.join(raiz, "index.html");
const PUERTO = 4199;

function buscarNavegador() {
  const candidatos = [
    process.env.NAVEGADOR,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/microsoft-edge"
  ].filter(Boolean);
  const hallado = candidatos.find((c) => fs.existsSync(c));
  if (!hallado) throw new Error("No se encontró Chrome ni Edge. Define NAVEGADOR con la ruta del ejecutable.");
  return hallado;
}

// Devuelve [inicio, fin) del elemento cuya etiqueta de apertura contiene `marcador`.
function rango(html, marcador) {
  const apertura = new RegExp("<([a-z0-9]+)\\b[^>]*?\\s" + marcador + "(?=[\\s>=/])[^>]*>", "i");
  const m = apertura.exec(html);
  if (!m) throw new Error("No se encontró el elemento " + marcador);
  const tag = m[1].toLowerCase();
  const patron = new RegExp("<" + tag + "(?=[\\s>/])|</" + tag + "\\s*>", "gi");
  patron.lastIndex = m.index + m[0].length;
  let profundidad = 1, t;
  while ((t = patron.exec(html))) {
    profundidad += t[0][1] === "/" ? -1 : 1;
    if (profundidad === 0) return [m.index, t.index + t[0].length];
  }
  throw new Error("Etiqueta sin cerrar: " + marcador);
}
const extraer = (html, marcador) => { const [a, b] = rango(html, marcador); return html.slice(a, b); };
function reemplazar(html, marcador, nuevo) {
  const [a, b] = rango(html, marcador);
  return html.slice(0, a) + nuevo + html.slice(b);
}
// Quita clases que solo existen mientras corre la animación de aparición.
const sinClasesTemporales = (s) =>
  s.replace(/ class="([^"]*)"/g, (m, c) => ' class="' + c.split(/\s+/).filter((x) => x && x !== "revelar" && x !== "visible").join(" ") + '"');

function datosEstructurados() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(raiz, "data/tienda.js"), "utf8"), ctx);
  const T = ctx.window.ECR_TIENDA;
  const marca = { "@type": "Brand", name: "ECR Ever Coffee Roasters" };
  const productos = T.productos.map((p) => {
    const precios = (p.presentaciones || []).map((x) => x && x.precio).filter((n) => typeof n === "number" && n > 0);
    const prod = {
      "@type": "Product",
      "@id": "#cafe/" + p.id,
      name: p.variante ? p.nombre + " " + p.variante : p.nombre,
      description: p.descripcion,
      brand: marca,
      category: "Café",
      url: "#cafe/" + p.id,
      additionalProperty: [
        ["Perfil", p.perfil], ["Región", p.region], ["Variedad", (p.variedades || []).join(", ")],
        ["Productor", p.productor], ["Proceso", p.proceso], ["Notas", (p.notas || []).join(", ")]
      ].filter(([, v]) => v).map(([name, value]) => ({ "@type": "PropertyValue", name, value }))
    };
    // Sin disponibilidad ni imagen: no están confirmadas (las fotos de producto son ilustrativas).
    if (precios.length) {
      prod.offers = { "@type": "AggregateOffer", priceCurrency: "MXN", lowPrice: Math.min(...precios), offerCount: precios.length };
    }
    return prod;
  });
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": "#ecr", name: "ECR Ever Coffee Roasters", logo: "assets/brand/ecr-logo.svg" },
      { "@type": "ItemList", name: "Cafés", itemListElement: productos.map((item, i) => ({ "@type": "ListItem", position: i + 1, item })) }
    ]
  };
}

async function main() {
  const servidor = spawn(process.execPath, [path.join(raiz, "herramientas/servidor.mjs"), String(PUERTO)], { stdio: "ignore" });
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "ecr-prerender-"));
  try {
    await new Promise((r) => setTimeout(r, 600));
    const navegador = buscarNavegador();
    const dom = await new Promise((resolver, rechazar) => {
      execFile(navegador, [
        "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
        "--user-data-dir=" + perfil, "--window-size=1440,900", "--virtual-time-budget=10000",
        "--dump-dom", "http://localhost:" + PUERTO + "/"
      ], { maxBuffer: 32 * 1024 * 1024, timeout: 90000 }, (err, salida) => (err ? rechazar(err) : resolver(salida)));
    });
    if (!dom.includes('data-seccion="')) throw new Error("La página no terminó de pintarse; vuelve a intentarlo.");

    let html = fs.readFileSync(rutaIndex, "utf8");
    const piezas = {
      "data-perfiles": (s) => s.replace(/(<ol\b[^>]*?)\sstyle="[^"]*"/, "$1"),
      "data-recepcion-conteo": (s) => s,
      "data-tienda-intro": (s) => s,
      "data-aviso-venta": (s) => s,
      // Sin JavaScript todas las secciones quedan desplegadas; app.js deja abierta solo la primera.
      "data-secciones": (s) => s
        .replace(/class="seccion(?: abierta)?"/g, 'class="seccion abierta"')
        .replace(/aria-expanded="false"/g, 'aria-expanded="true"')
        .replace(/ inert=""/g, ""),
      "data-pie-secciones": (s) => s
    };
    for (const [marcador, ajustar] of Object.entries(piezas)) {
      html = reemplazar(html, marcador, sinClasesTemporales(ajustar(extraer(dom, marcador))));
    }
    // Fotografías fijas de la página (fuera de las secciones).
    const fijas = [...html.matchAll(/data-foto="(toma-\d+)"/g)].map((m) => m[1])
      .filter((id) => !extraer(html, "data-secciones").includes('data-foto="' + id + '"'));
    for (const id of new Set(fijas)) {
      const marcador = 'data-foto="' + id + '"';
      html = reemplazar(html, marcador, sinClasesTemporales(extraer(dom, marcador)));
    }

    const ld = '<script type="application/ld+json" id="datos-estructurados">\n' +
      JSON.stringify(datosEstructurados(), null, 2).replace(/</g, "\\u003c") + "\n  </script>";
    html = /<script type="application\/ld\+json" id="datos-estructurados">/.test(html)
      ? reemplazar(html, 'id="datos-estructurados"', ld)
      : html.replace("</head>", "  " + ld + "\n</head>");

    fs.writeFileSync(rutaIndex, html);
    const texto = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    console.log("index.html pre-generado: " + (html.match(/class="cafe"/g) || []).length + " tarjetas de café, " +
      (html.match(/<img\b/g) || []).length + " imágenes, " + texto.split(/\s+/).filter(Boolean).length + " palabras visibles sin JavaScript.");
  } finally {
    servidor.kill();
    fs.rmSync(perfil, { recursive: true, force: true });
  }
}

main().catch((e) => { console.error("Error: " + e.message); process.exit(1); });
