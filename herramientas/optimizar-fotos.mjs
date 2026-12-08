// Optimiza una fotografía editorial para la tienda: genera WebP en varios anchos.
//
//   npm install            (una vez, instala sharp)
//   node herramientas/optimizar-fotos.mjs toma-01 originales/toma-01.jpg [originales/toma-01-movil.jpg]
//
// Escribe assets/fotos/toma-01-640.webp, -1280.webp… (y toma-01-movil-*.webp si hay
// encuadre vertical) e imprime los valores para pegar en data/tienda.js → fotografias.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const ANCHOS = [640, 1280, 1920, 2560];
const DESTINO = "assets/fotos";
const [id, original, movil] = process.argv.slice(2);

if (!id || !original) {
  console.error("Uso: node herramientas/optimizar-fotos.mjs toma-01 original.jpg [original-movil.jpg]");
  process.exit(1);
}

const fuentes = [{ base: `${DESTINO}/${id}`, ruta: original }];
if (movil) fuentes.push({ base: `${DESTINO}/${id}-movil`, ruta: movil });

const { width, height } = await sharp(original).metadata();
// Anchos que la foto principal cubre sin ampliarse, más su ancho real si no es uno de
// ellos (una foto de 1672 px da 640, 1280 y 1672). El encuadre móvil usa los mismos
// nombres; si es más chico se guarda a su tamaño (nunca se amplía).
const anchos = ANCHOS.filter((w) => w < width);
anchos.push(width);

await mkdir(DESTINO, { recursive: true });
for (const f of fuentes) {
  for (const w of anchos) {
    await sharp(f.ruta).rotate().resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 78 }).toFile(`${f.base}-${w}.webp`);
  }
}

console.log(`Listo. En data/tienda.js → fotografias["${id}"]:`);
console.log(`  archivo: "${DESTINO}/${id}", anchos: [${anchos.join(", ")}], movil: "${movil ? `${DESTINO}/${id}-movil` : ""}", ancho: ${width}, alto: ${height},`);
