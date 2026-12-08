# Tomas fotográficas — ECR Ever Coffee Roasters

El sitio usa 14 fotografías editoriales originales. Las 14 están integradas: se generaron con ChatGPT el 7 de diciembre de 2026, en un solo chat, con los prompts de este documento.

- **Originales**: PNG en `originales/` (no se publican).
- **Optimizadas**: WebP en `assets/fotos/`, en varios anchos.
- **Datos**: `data/tienda.js` → `fotografias`.

Higgsfield no se usó porque la cuenta conectada está en plan gratuito, con 0 créditos, y rechaza la generación («Requires basic plan or higher»).

Las fotografías de referencia de las fichas no se usan en ningún caso, ni pegadas, ni recortadas, ni retocadas, ni como fondo.

## Dirección general

- **Estilo**: minimalista, industrial y cinematográfico; documental editorial con momentos de estilo de vida.
- **Luz**: una sola fuente direccional (haz lateral o luz de ventana), sombras profundas y negros densos.
- **Materiales**: acero cepillado, concreto, vidrio y madera oscura.
- **Color**: casi monocromo, frío y neutro. El único color permitido es el del café (grano, cereza, bebida).
- **Personas**: solo en las tomas 05 y 06. Se ven manos o un fragmento de figura en una acción natural, sin rostros ni miradas a cámara.
- **Prohibido**: logotipos, marcas, texto, etiquetas legibles y empaques con diseño (las bolsas son lisas y negras).

Sufijo de estilo, agregado al final de cada prompt:

> `Cinematic editorial documentary photograph, minimalist industrial space, single directional light, deep black shadows, brushed steel, raw concrete, muted near-monochrome palette where only the coffee has color, natural film grain, shot on 50mm. No people, no text, no logos, no branding.`

En las tomas 05 y 06 el sufijo omite «No people» y agrega «no face, no jewelry, no tattoos».

## Las 14 tomas

ChatGPT entrega como máximo unos 1900 px de ancho, menos que lo previsto en un principio (2560 px). Por eso cada foto se sirve a su tamaño real, sin ampliarla. El encuadre indica cómo la recorta el sitio en móvil y en escritorio.

| Toma | Ubicación en el sitio | Original obtenido | Encuadre en móvil / escritorio | Personas |
|---|---|---|---|---|
| 01 | Recepción, fondo a pantalla completa | 1672 × 941 + vertical 941 × 1672 | 9:16 / 16:9 | No |
| 02 | Tienda, junto al título «Cafés» | 1122 × 1402 | 4:5 / 4:5 | No |
| 03 | Proceso, «Tueste» | 1536 × 1024 | 3:2 / 3:2 | No |
| 04 | Proceso, «Café verde» | 1122 × 1402 | 4:5 / 4:5 | No |
| 05 | Proceso, «Pesaje» | 1122 × 1402 | 4:5 / 4:5 | **Sí**, solo mano |
| 06 | Sección Filtro | 1672 × 941 | 4:3 / 21:8 | **Sí**, solo manos y torso, sin rostro |
| 07 | Sección Espresso | 1672 × 941 | 4:3 / 21:8 | No |
| 08 | Sección Omni Roast | 1672 × 941 | 4:3 / 21:8 | No |
| 09 | Proceso, «Molienda» | 1122 × 1402 | 4:5 / 4:5 | No |
| 10 | Proceso, «Cata» | 1536 × 1024 | 3:2 / 3:2 | No |
| 11 | Pie de página | 1914 × 822 | 16:9 / 21:8 | No |
| 12 | Sin uso por ahora (era la sección Lavados) | 1672 × 941 | 4:3 / 21:8 | No |
| 13 | Sin uso por ahora (era la sección Naturales y Honey) | 1672 × 941 | 4:3 / 21:8 | No |
| 14 | Banda «Ever Coffee Roasters» | 1914 × 822 + vertical 1122 × 1402 | 4:5 / 21:9 | No |

### Prompts usados

Cada prompt empieza con el formato pedido, por ejemplo «Next image, vertical 4:5 portrait format:», y termina con el sufijo de estilo.

- **01 · Barra de concreto y acero bajo un haz de luz** (16:9): `wide view of a raw concrete coffee bar with a brushed steel espresso machine, a single shaft of side light cutting through a dark room, dust in the beam, vast empty negative space on the left side`
  - Versión vertical (9:16), pedida en el mismo chat: `a vertical 9:16 portrait version of the same scene … composed for a phone screen, with empty dark space in the upper half`
- **02 · Grano tostado en luz rasante** (4:5): `extreme close-up of dark roasted coffee beans, raking side light revealing texture and oil sheen, falling into black shadow`
- **03 · Tambor de tostador y charola de enfriado** (3:2): `industrial steel coffee roaster drum and cooling tray full of freshly roasted beans, steam haze, hard side light, dark workshop … no labels or dials with writing`
- **04 · Sacos de café verde sobre concreto** (4:5): `stacked plain jute sacks of green (unroasted) coffee on a raw concrete floor under a single overhead light beam, completely unmarked sacks with no printing, deep shadow all around`
- **05 · Mano pesando grano sobre acero cepillado** (4:5, persona): `a single hand pouring roasted coffee beans onto a plain brushed steel scale on a concrete counter, side light, only the hand and forearm visible, calm precise gesture, no face, the scale has no visible numbers or brand`
- **06 · Preparación de filtro con tetera de cuello de cisne** (16:9, persona): `hands pouring water from a plain brushed steel gooseneck kettle into a glass pour-over dripper, the coffee bed blooming, window side light, only hands and forearms visible, no face, on a raw concrete counter`
- **07 · Extracción de espresso** (16:9): `espresso stream falling from a bottomless brushed steel portafilter into a small clear glass, crema forming, strongly backlit, pure black background`
- **08 · Taza sobre madera oscura con luz de ventana** (16:9): `a plain matte ceramic cup of black coffee on a dark wood table, window light casting long geometric shadows across the table, quiet early morning, lots of dark negative space`
- **09 · Fresas de molino y café molido** (4:5): `macro photograph of conical steel coffee grinder burrs with fresh coffee grounds caught in the teeth, raking side light, metallic detail … no engraved markings`
- **10 · Mesa de cata en concreto** (3:2): `coffee cupping table made of raw concrete, a neat row of clear glass cupping bowls with coffee and plain steel spoons, an overhead slit of hard light falling across the table, dark room`
- **11 · Repisa de acero en muro de concreto** (21:9): `a long minimal brushed steel shelf mounted on a raw concrete wall, holding a few plain matte black coffee bags with no labels and no printing, a single grazing light raking across the wall, most of the frame in deep shadow, subject centered`
- **12 · Tetera de acero con vapor a contraluz** (16:9): `a plain brushed steel kettle on a raw concrete surface with steam rising, the steam strongly backlit and glowing against complete darkness`
- **13 · Cerezas de café secas en charola perforada** (16:9): `dried coffee cherries spread on a perforated brushed steel drying tray, hard side light, deep red-brown tones of the cherries as the only color in the frame`
- **14 · Jarra de vidrio con café filtrado** (21:9): `a plain glass carafe of filter coffee on a raw concrete surface, hard side light passing through the coffee and casting a warm amber caustic shadow on the concrete, wide dark negative space on both sides, subject exactly centered`
  - Versión vertical (4:5), pedida en el mismo chat: `a vertical 4:5 portrait version of that same scene … subject centered, dark negative space above`

## Fotos de producto (provisionales)

No hay fotos oficiales de los cafés. Mientras llegan, cada ficha usa una foto de stock de [Unsplash](https://unsplash.com/license), cuya licencia permite el uso comercial gratuito sin atribución obligatoria. Todas muestran grano tostado sobre fondo oscuro, sin marcas.

Para que nadie las confunda con la bolsa real, el sitio les pone la etiqueta «Imagen ilustrativa» (`fotoIlustrativa: true` en `data/tienda.js`).

| Café | Archivo | Foto original | Autor |
|---|---|---|---|
| Finca Las Chicharras | `assets/productos/finca-las-chicharras-natural.webp` | unsplash.com/photos/kv7s3rxY52g | blackieshoot |
| Finca Corahe Natural Honey | `assets/productos/finca-corahe-natural-honey.webp` | unsplash.com/photos/AZJrf0D6Vvo | Lazarescu Alexandra |
| Bicicleta Roja | `assets/productos/bicicleta-roja-coatepec.webp` | unsplash.com/photos/OgJYC8q7QSE | Wojciech Pacześ |
| Master Blend | `assets/productos/master-blend.webp` | unsplash.com/photos/vimMDduzk_k | blackieshoot |
| Finca Corahe Lavado | `assets/productos/finca-corahe-lavado.webp` | unsplash.com/photos/1S0RdxNBl3k | Anya Chernykh |

Para poner la foto oficial, reemplaza el archivo (vertical 4:5, mínimo 1200 × 1500) y borra `fotoIlustrativa: true` de ese café.

## Cómo integrar o reemplazar una toma

1. Guarda el original, por ejemplo `originales/toma-06.png`. La carpeta `originales/` no se publica.
2. Instala las dependencias una sola vez con `npm install`.
3. Ejecuta el script de optimización. El segundo archivo es opcional y sirve para la versión vertical:
   ```
   node herramientas/optimizar-fotos.mjs toma-06 originales/toma-06.png [originales/toma-06-movil.png]
   ```
   El script genera WebP de 640, 1280, 1920 y 2560 px en `assets/fotos/`, solo hasta el ancho real de la foto, más ese ancho real (una foto de 1672 px da 640, 1280 y 1672). Al final imprime una línea lista para pegar.
4. En `data/tienda.js`, dentro de `fotografias["toma-06"]`, pega `archivo`, `anchos`, `movil`, `ancho` y `alto`. Si el recorte corta al sujeto, ajusta `enfoque`, por ejemplo `"50% 35%"`.
5. Si dejas alguna toma sin foto, vuelve a poner `mostrarEtiquetasPendientes: true` para que el marco muestre su número.

Si prefieres no usar el script, puedes poner en `archivo` la ruta completa de un solo archivo (`"assets/fotos/toma-06.webp"`) y dejar `anchos: []`.
