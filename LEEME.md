# ECR Ever Coffee Roasters — tienda en línea

Es un sitio estático: HTML, CSS y JavaScript sin dependencias ni compilación. Todo el contenido editable vive en tres archivos de datos. Es una versión demo.

## Verlo en tu equipo

```
node herramientas/servidor.mjs 4173
```

Luego abre http://localhost:4173. Para publicarlo, sube la carpeta completa a cualquier hosting estático; las carpetas `herramientas/`, `docs/` y `originales/` no son necesarias en línea.

## Qué editar y dónde

| Quieres cambiar… | Archivo | Dónde |
|---|---|---|
| Cafés: nombre, datos técnicos, descripción | `data/tienda.js` | `productos` |
| Las 3 secciones (Filtro, Espresso, Omni Roast), sus cafés y el color de su sello | `data/tienda.js` | `secciones` |
| Precios y presentaciones | `data/tienda.js` | `presentaciones` de cada café |
| Fotografía oficial de un café | `data/tienda.js` | `fotoOficial` de cada café |
| Fotografías editoriales (14 tomas, ya integradas) | `data/tienda.js` | `fotografias` (guía en `docs/tomas-fotograficas.md`) |
| Textos en inglés de cafés, secciones y fotos | `data/tienda.js` | bloque `en` de cada elemento |
| Textos de la interfaz (botones, avisos) en español e inglés | `data/textos.js` | `es` y `en` |
| Enlaces de pago, moneda, misma pestaña o nueva | `data/pagos.js` | `metodos[].destinos` |
| Envío de productos y cantidades al proveedor | `js/integracion-pagos.js` | `construirDestino` |
| Tipografías de marca | `fonts/` | ver `fonts/LEEME.md` |

Ningún componente necesita cambios para actualizar estos datos. Después de editar `data/tienda.js`, vuelve a generar el HTML indexable (ver «HTML para buscadores»).

### Precios y presentaciones

Precios públicos iniciales: **$247 MXN** para los cafés de proceso lavado (Bicicleta Roja, Master Blend, Finca Corahe Lavado) y **$327 MXN** para los naturales y honey (Finca Las Chicharras, Finca Corahe Natural Honey). Como el peso y la molienda aún no están definidos, cada café tiene una sola opción:

```js
presentaciones: [
  { id: "publico", etiqueta: "Precio público", precio: 247, presentacionPorConfirmar: true }
],
```

`presentacionPorConfirmar: true` oculta la etiqueta y muestra el precio como «Desde $247.00 MXN»; la ficha indica «Presentación: Por confirmar». Cuando definas las presentaciones reales, reemplaza esa opción por las definitivas:

```js
presentaciones: [
  { id: "250g", etiqueta: "250 g · grano", precio: 247, en: { etiqueta: "250 g · whole bean" } }
],
```

`precio` es un número en pesos mexicanos (`moneda: "MXN"` en `data/pagos.js`). Una presentación sin precio mayor a cero no se puede comprar. Opcionalmente, cada presentación acepta `enlacesPago: { tarjeta: "https://…" }`, que tiene prioridad sobre el enlace general en «Comprar ahora».

### Inglés

El botón **EN / ES**, junto al carrito, cambia toda la página al inglés desde la recepción: textos, cafés, secciones, carrito, pago, buscador y descripciones de las fotos. La elección se guarda en el navegador. Los textos en inglés están en el bloque `en` de cada café, sección y fotografía de `data/tienda.js`, y los de la interfaz en `data/textos.js`. Lo que no tenga traducción se muestra en español. Los nombres de los cafés, regiones, productores y sellos (Filter, Espresso, Omni Roast) no se traducen.

### Colores de la etiqueta

Las secciones son las tres categorías del sello de la etiqueta. Cada una muestra un sello con el contorno ondulado y el color de la etiqueta original: Filtro naranja (`#ffbd59`), Espresso azul (`#38b6ff`) y Omni Roast verde (`#00c064`). El sello aparece en el encabezado de cada sección, en el telón que se ve al abrirla y en la ficha. El color se cambia en `color` de cada sección en `data/tienda.js`. El nombre y la variante de cada café usan el amarillo de la etiqueta (`--amarillo-etiqueta` en `css/ecr.css`). El proceso (lavado, natural, honey) es un dato de cada café, no una sección.

### Fotografía oficial de producto

Hoy cada café usa una foto de stock provisional con la etiqueta «Imagen ilustrativa». Los créditos están en `docs/tomas-fotograficas.md`. Para poner la foto oficial:

1. Reemplaza el archivo en `assets/productos/`, por ejemplo `assets/productos/master-blend.webp`, con una imagen vertical 4:5 de al menos 1200 × 1500 px.
2. En `data/tienda.js`, borra `fotoIlustrativa: true` de ese café.

Si un café no tiene `fotoOficial`, la ficha muestra un marco «Fotografía oficial · Próximamente».

### Fotografías editoriales

Las 14 tomas son originales, generadas con ChatGPT a partir de los prompts de `docs/tomas-fotograficas.md`. Los PNG originales están en `originales/` y las versiones optimizadas (WebP en varios anchos) en `assets/fotos/`. ChatGPT entrega como máximo unos 1900 px de ancho, así que las fotos se sirven a su tamaño real y nunca se amplían.

Para reemplazar una toma, guarda el nuevo original como `originales/toma-NN.png` y sigue los pasos de «Cómo integrar una toma» en la guía.

### Enlaces de pago

En `data/pagos.js`, cada método (tarjeta, Mercado Pago, PayPal) tiene dos destinos:

- `compraIndividual`: lo usa «Comprar ahora» y paga un solo café. El carrito no se toca.
- `carrito`: lo usa «Pagar» desde el carrito, con todos sus productos y cantidades.

Si un enlace está vacío, el método aparece como «Aún no disponible» y la selección del cliente se conserva. El sitio nunca simula pedidos ni confirmaciones: la confirmación del pago es del proveedor.

Un enlace fijo no conoce el contenido del carrito. Para cobrar el monto exacto del carrito hay que crear la sesión de pago con la API del proveedor desde un servidor, que valide los precios, y conectarla en `js/integracion-pagos.js`. Ahí está documentada la forma del pedido (productos, presentaciones, cantidades y precios).

## HTML para buscadores

`index.html` ya trae escrito todo el contenido de la tienda: las tres secciones, los cinco cafés con sus precios y las fotografías. Un buscador o un visitante sin JavaScript lo ve completo, con todas las secciones desplegadas. Con JavaScript, `js/app.js` lo vuelve a pintar igual que antes. El HTML también incluye datos estructurados (schema.org) con cada café, su marca y su precio en MXN.

Ese contenido se genera con Chrome o Edge sin ventana. Hay que repetirlo cada vez que cambies `data/tienda.js`:

```
node herramientas/prerender.mjs
```

Al publicar en un dominio, agrega en el `<head>` de `index.html` el `<link rel="canonical">`, `og:url` y `og:image` con direcciones completas, y sube un `sitemap.xml` y un `robots.txt`. La versión en inglés se activa en el navegador y no tiene dirección propia, así que los buscadores indexan la versión en español.

## Comportamiento

- **Intro**: se ve una vez por sesión, se puede omitir con el botón o con Esc, y se simplifica si el sistema pide reducir el movimiento.
- **Idioma**: el botón EN / ES junto al carrito cambia toda la página; la elección se recuerda en el navegador.
- **Secciones**: al abrir Filtro, Espresso u Omni Roast, un telón del color de su sello cubre la pantalla con el nombre (como la intro) y baja para mostrar la sección ya abierta, en unos 2 segundos. Un clic, Esc, Enter o Espacio lo acortan; cerrar una sección no lo muestra. Si el sistema pide reducir el movimiento, el telón solo aparece y se desvanece. Está en `abrirConTelon` de `js/app.js` y en `.telon` de `css/ecr.css`.
- **Fichas**: cada una tiene su propio enlace, `#cafe/<id>`, y se cierran con Esc o con el botón Atrás.
- **Buscador**: busca en todas las secciones aunque estén cerradas, por nombre, región, productor, proceso, variedad o notas, y no distingue acentos.
- **Carrito**: se guarda en el navegador (`localStorage`) y se conserva al recargar o al ir al pago.

## Estructura

```
index.html                  La página completa, con el contenido pre-generado para buscadores
css/ecr.css                 Estilos
js/app.js                   Intro, tienda, fichas, buscador, carrito, pagos e idioma
js/integracion-pagos.js     Punto de integración con el proveedor de pagos
data/tienda.js              Secciones, cafés, precios, fotografías y sus textos en inglés
data/textos.js              Textos de la interfaz en español e inglés
data/pagos.js               Métodos y enlaces de pago
assets/brand/ecr-logo.svg   Logo oficial, vector extraído sin cambios de «fichas ECR.pdf»
docs/                       Guía de tomas fotográficas
assets/fotos/               Las 14 tomas editoriales optimizadas (WebP)
originales/                 PNG originales de las tomas (no se publican)
assets/productos/           Fotos de producto (hoy, stock provisional)
fonts/                      Tipografías de marca (Horizon instalada; falta Copperplate)
herramientas/               Servidor local, optimizador de fotos y generador del HTML indexable
```
