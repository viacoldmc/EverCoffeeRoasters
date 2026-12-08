/*
 * ECR Ever Coffee Roasters — fuente de datos de la tienda.
 *
 * Aquí se editan las secciones, los cafés, los precios, las presentaciones,
 * las fotografías oficiales de producto y las fotografías editoriales.
 * Ningún componente necesita cambiarse para actualizar estos datos.
 *
 * Origen de los datos de café (verificados):
 *   - "fichas ECR.pdf"  p.1 Finca Las Chicharras · p.2 Bicicleta Roja · p.3 Master Blend
 *   - "Ficha Corahe.pdf" p.1 Finca Corahe Natural Honey
 *   - "WhatsApp Image 2026-12-06 at 15.47.56.jpeg" Finca Corahe (Omni Roast, lavado)
 *
 * Ninguna ficha incluye precio, presentación (peso, molienda) ni fotografía
 * oficial. Los precios públicos los indicó el cliente: los cafés de proceso
 * lavado empiezan en $247 MXN y los naturales y honey en $327 MXN. Como la
 * presentación sigue por confirmar, cada café tiene una sola opción "Precio
 * público" marcada con `presentacionPorConfirmar`, y la tienda muestra
 * "Desde $247.00 MXN". La foto de cada café es de stock provisional (Unsplash).
 *
 * Inglés: cada sección, café y fotografía tiene un bloque `en` con sus textos
 * traducidos. Lo que no esté en `en` se muestra igual en ambos idiomas. Los
 * textos de la interfaz están en data/textos.js.
 */
window.ECR_TIENDA = {
  // Muestra sobre las fotografías pendientes una etiqueta con el número de toma.
  // Las tomas ya están integradas; vuelve a true solo si dejas alguna pendiente.
  mostrarEtiquetasPendientes: false,

  /*
   * Secciones de la tienda: las tres categorías del sello de la etiqueta
   * (Filter, Espresso, Omni Roast). `productos` lista los ids de café que
   * aparecen al desplegar la sección; un café puede estar en varias.
   * El proceso (lavado, natural, honey) es un dato de cada café, no una sección.
   * `color` es el color del sello en la etiqueta original.
   */
  secciones: [
    {
      id: "filtro",
      nombre: "Filtro",
      tipo: "Perfil de tueste",
      descripcion: "Cafés con sello Filter en su ficha técnica: perfil de tueste para métodos de filtrado.",
      foto: "toma-06",
      color: "#ffbd59", // sello Filter: naranja
      productos: ["finca-las-chicharras-natural", "finca-corahe-natural-honey"],
      en: {nombre: "Filter", tipo: "Roast profile", descripcion: "Coffees with the Filter seal on their spec sheet: a roast profile for filter brewing."}
    },
    {
      id: "espresso",
      nombre: "Espresso",
      tipo: "Perfil de tueste",
      descripcion: "Cafés con sello Espresso en su ficha técnica: perfil de tueste para espresso.",
      foto: "toma-07",
      color: "#38b6ff", // sello Espresso: azul
      productos: ["bicicleta-roja-coatepec", "master-blend"],
      en: {nombre: "Espresso", tipo: "Roast profile", descripcion: "Coffees with the Espresso seal on their spec sheet: a roast profile for espresso."}
    },
    {
      id: "omni",
      nombre: "Omni Roast",
      tipo: "Perfil de tueste",
      descripcion: "Cafés con sello Omni Roast en su ficha técnica: un mismo tueste para filtro y espresso.",
      foto: "toma-08",
      color: "#00c064", // sello Omni Roast: verde
      productos: ["finca-corahe-lavado"],
      en: {nombre: "Omni Roast", tipo: "Roast profile", descripcion: "Coffees with the Omni Roast seal on their spec sheet: a single roast for both filter and espresso."}
    }
  ],

  /*
   * Cafés. Campos:
   *   nombre, variante      Nombre y subtítulo tal como aparecen en la ficha.
   *   perfil                Sello de la ficha: "Filter", "Espresso" u "Omni Roast".
   *   region, variedades, productor, proceso, notas   Datos técnicos de la ficha.
   *   descripcion           Texto de la ficha de producto (solo datos verificados).
   *   fotoOficial           Ruta de la fotografía oficial, p. ej. "assets/productos/finca-corahe-natural-honey.webp".
   *   fotoIlustrativa       true mientras la foto sea de stock (no es la bolsa real): la ficha
   *                         muestra "Imagen ilustrativa". Bórralo al poner la foto oficial.
   *   presentaciones        Lista de opciones de venta. Ejemplo:
   *                           [{ id: "250g", etiqueta: "250 g · grano", precio: 0,
   *                              enlacesPago: { tarjeta: "" } }]
   *                         `precio` es un número en la moneda de data/pagos.js.
   *                         `enlacesPago` es opcional: un enlace propio para
   *                         "Comprar ahora" de esa presentación, por método.
   *                         `presentacionPorConfirmar: true` indica que solo se
   *                         conoce el precio: no se muestra la etiqueta y el
   *                         precio se presenta como "Desde".
   *   en                    Textos en inglés (variante, region, proceso, notas,
   *                         descripcion, fuente…); el resto se muestra igual.
   *   fuente                Documento del que se tomaron los datos.
   */
  productos: [
    {
      id: "finca-las-chicharras-natural",
      nombre: "Finca Las Chicharras",
      variante: "Natural",
      perfil: "Filter",
      region: "Jaltenango",
      variedades: ["Guacamaya", "Marsellesa"],
      productor: "E - Cafe",
      proceso: "Natural",
      notas: ["Cocoa", "Fermentos", "Cítricos", "Caramelos"],
      descripcion: "Café de Jaltenango, de las variedades Guacamaya y Marsellesa, producido por E - Cafe con proceso natural. Lleva el sello Filter: perfil de tueste para métodos de filtrado. Notas de cocoa, fermentos, cítricos y caramelos.",
      fotoOficial: "assets/productos/finca-las-chicharras-natural.webp",
      fotoIlustrativa: true, // Stock provisional: Unsplash, blackieshoot (unsplash.com/photos/kv7s3rxY52g)
      presentaciones: [
        // Solo se conoce el precio público inicial; peso y molienda siguen por confirmar.
        { id: "publico", etiqueta: "Precio público", precio: 327, presentacionPorConfirmar: true }
      ],
      fuente: "fichas ECR.pdf · página 1",
      en: {proceso: "Natural", notas: ["Cocoa", "Ferment", "Citrus", "Caramel"], descripcion: "Coffee from Jaltenango, Guacamaya and Marsellesa varieties, produced by E - Cafe with a natural process. It carries the Filter seal: a roast profile for filter brewing. Notes of cocoa, ferment, citrus and caramel.", fuente: "fichas ECR.pdf · page 1"}
    },
    {
      id: "finca-corahe-natural-honey",
      nombre: "Finca Corahe",
      variante: "Natural Honey",
      perfil: "Filter",
      region: "Huatusco",
      variedades: ["Caturra", "Marsellesa"],
      productor: "Rigoberto Cordoba",
      proceso: "Natural honey",
      notas: ["Ciruelas", "Fresas", "Flores", "Caramelos", "Piña"],
      descripcion: "Café de Huatusco, de las variedades Caturra y Marsellesa, producido por Rigoberto Cordoba con proceso natural honey. Lleva el sello Filter: perfil de tueste para métodos de filtrado. Notas de ciruelas, fresas, flores, caramelos y piña.",
      fotoOficial: "assets/productos/finca-corahe-natural-honey.webp",
      fotoIlustrativa: true, // Stock provisional: Unsplash, Lazarescu Alexandra (unsplash.com/photos/AZJrf0D6Vvo)
      presentaciones: [
        // Solo se conoce el precio público inicial; peso y molienda siguen por confirmar.
        { id: "publico", etiqueta: "Precio público", precio: 327, presentacionPorConfirmar: true }
      ],
      fuente: "Ficha Corahe.pdf · página 1",
      en: {proceso: "Natural honey", notas: ["Plum", "Strawberry", "Floral", "Caramel", "Pineapple"], descripcion: "Coffee from Huatusco, Caturra and Marsellesa varieties, produced by Rigoberto Cordoba with a natural honey process. It carries the Filter seal: a roast profile for filter brewing. Notes of plum, strawberry, floral, caramel and pineapple.", fuente: "Ficha Corahe.pdf · page 1"}
    },
    {
      id: "bicicleta-roja-coatepec",
      nombre: "Bicicleta Roja",
      variante: "Coatepec",
      perfil: "Espresso",
      region: "Coatepec",
      variedades: ["Typica", "Sarchimor"],
      productor: "Rodrigo Cervantes",
      proceso: "Lavado",
      notas: ["Chocolate", "Piloncillo", "Nueces", "Caramelo"],
      descripcion: "Café de Coatepec, de las variedades Typica y Sarchimor, producido por Rodrigo Cervantes con proceso lavado. Lleva el sello Espresso: perfil de tueste para espresso. Notas de chocolate, piloncillo, nueces y caramelo.",
      fotoOficial: "assets/productos/bicicleta-roja-coatepec.webp",
      fotoIlustrativa: true, // Stock provisional: Unsplash, Wojciech Pacześ (unsplash.com/photos/OgJYC8q7QSE)
      presentaciones: [
        // Solo se conoce el precio público inicial; peso y molienda siguen por confirmar.
        { id: "publico", etiqueta: "Precio público", precio: 247, presentacionPorConfirmar: true }
      ],
      fuente: "fichas ECR.pdf · página 2",
      en: {proceso: "Washed", notas: ["Chocolate", "Piloncillo", "Nuts", "Caramel"], descripcion: "Coffee from Coatepec, Typica and Sarchimor varieties, produced by Rodrigo Cervantes with a washed process. It carries the Espresso seal: a roast profile for espresso. Notes of chocolate, piloncillo, nuts and caramel.", fuente: "fichas ECR.pdf · page 2"}
    },
    {
      id: "master-blend",
      nombre: "Master Blend",
      variante: "",
      perfil: "Espresso",
      region: "México",
      variedades: ["Ensamble"],
      productor: "Varios productores",
      proceso: "Lavado",
      notas: ["Chocolate", "Avellanas", "Cajeta quemada"],
      descripcion: "Ensamble de café de México, de varios productores, con proceso lavado. Lleva el sello Espresso: perfil de tueste para espresso. Notas de chocolate, avellanas y cajeta quemada.",
      fotoOficial: "assets/productos/master-blend.webp",
      fotoIlustrativa: true, // Stock provisional: Unsplash, blackieshoot (unsplash.com/photos/vimMDduzk_k)
      presentaciones: [
        // Solo se conoce el precio público inicial; peso y molienda siguen por confirmar.
        { id: "publico", etiqueta: "Precio público", precio: 247, presentacionPorConfirmar: true }
      ],
      fuente: "fichas ECR.pdf · página 3",
      en: {region: "Mexico", variedades: ["Blend"], productor: "Various producers", proceso: "Washed", notas: ["Chocolate", "Hazelnut", "Burnt cajeta"], descripcion: "A blend of Mexican coffee from various producers, with a washed process. It carries the Espresso seal: a roast profile for espresso. Notes of chocolate, hazelnut and burnt cajeta.", fuente: "fichas ECR.pdf · page 3"}
    },
    {
      id: "finca-corahe-lavado",
      nombre: "Finca Corahe",
      variante: "Lavado",
      perfil: "Omni Roast",
      region: "Huatusco",
      variedades: ["Sarchimor", "Caturra"],
      productor: "Rigoberto Cordoba",
      proceso: "Lavado",
      notas: ["Cardamomo", "Nuez moscada", "Dark choco"],
      descripcion: "Café de Huatusco, de las variedades Sarchimor y Caturra, producido por Rigoberto Cordoba con proceso lavado. Lleva el sello Omni Roast: un mismo tueste para filtro y espresso. Notas de cardamomo, nuez moscada y dark choco.",
      fotoOficial: "assets/productos/finca-corahe-lavado.webp",
      fotoIlustrativa: true, // Stock provisional: Unsplash, Anya Chernykh (unsplash.com/photos/1S0RdxNBl3k)
      presentaciones: [
        // Solo se conoce el precio público inicial; peso y molienda siguen por confirmar.
        { id: "publico", etiqueta: "Precio público", precio: 247, presentacionPorConfirmar: true }
      ],
      fuente: "WhatsApp Image 2026-12-06 at 15.47.56.jpeg (ficha Finca Corahe, Omni Roast)",
      en: {variante: "Washed", proceso: "Washed", notas: ["Cardamom", "Nutmeg", "Dark chocolate"], descripcion: "Coffee from Huatusco, Sarchimor and Caturra varieties, produced by Rigoberto Cordoba with a washed process. It carries the Omni Roast seal: a single roast for both filter and espresso. Notes of cardamom, nutmeg and dark chocolate.", fuente: "WhatsApp Image 2026-12-06 at 15.47.56.jpeg (Finca Corahe spec sheet, Omni Roast)"}
    }
  ],

  /*
   * Fotografías editoriales (originales, generadas para ECR con ChatGPT; los PNG
   * originales están en originales/, que no se publica).
   * `archivo` vacío = toma pendiente: se muestra un marco preparado.
   * Al integrar una foto:
   *   archivo   ruta base, p. ej. "assets/fotos/toma-01". Con `anchos` se buscan
   *             "toma-01-640.webp", "toma-01-1280.webp"... (ver herramientas/optimizar-fotos.mjs).
   *             Sin `anchos`, `archivo` es la ruta completa del archivo.
   *   anchos    Anchos generados por el script de optimización.
   *   movil     Opcional: ruta base del encuadre vertical para pantallas angostas.
   *   enfoque   Punto de recorte (object-position) para ajustar el encuadre.
   * La descripción completa y el prompt de cada toma están en docs/tomas-fotograficas.md.
   */
  // toma-12 y toma-13 no se usan hoy en la página; quedan disponibles para otra sección.
  fotografias: {
    "toma-01": { archivo: "assets/fotos/toma-01", anchos: [640, 1280, 1672], movil: "assets/fotos/toma-01-movil", enfoque: "50% 50%", ancho: 1672, alto: 941, personas: false,
      toma: "Barra de concreto y acero bajo un haz de luz", alt: "Barra de concreto con una máquina de espresso de acero cepillado, cruzada por un haz de luz lateral en un espacio en penumbra", en: { alt: "Concrete bar with a brushed-steel espresso machine, crossed by a beam of side light in a dim room" } },
    "toma-02": { archivo: "assets/fotos/toma-02", anchos: [640, 1122], movil: "", enfoque: "50% 50%", ancho: 1122, alto: 1402, personas: false,
      toma: "Grano tostado en luz rasante", alt: "Primer plano de granos de café tostado con luz rasante que marca su textura", en: { alt: "Close-up of roasted coffee beans under raking light that reveals their texture" } },
    "toma-03": { archivo: "assets/fotos/toma-03", anchos: [640, 1280, 1536], movil: "", enfoque: "50% 50%", ancho: 1536, alto: 1024, personas: false,
      toma: "Tambor de tostador y charola de enfriado", alt: "Tostador industrial de acero con la charola de enfriado llena de grano recién tostado", en: { alt: "Industrial steel roaster with its cooling tray full of freshly roasted beans" } },
    "toma-04": { archivo: "assets/fotos/toma-04", anchos: [640, 1122], movil: "", enfoque: "50% 50%", ancho: 1122, alto: 1402, personas: false,
      toma: "Sacos de café verde sobre concreto", alt: "Sacos de yute con café verde apilados sobre piso de concreto bajo un solo haz de luz", en: { alt: "Jute sacks of green coffee stacked on a concrete floor under a single beam of light" } },
    "toma-05": { archivo: "assets/fotos/toma-05", anchos: [640, 1122], movil: "", enfoque: "50% 50%", ancho: 1122, alto: 1402, personas: true,
      toma: "Mano pesando grano sobre acero cepillado", alt: "Una mano vierte granos de café desde una pala de acero sobre una báscula de acero cepillado iluminada de lado", en: { alt: "A hand pours coffee beans from a steel scoop onto a brushed-steel scale lit from the side" } },
    "toma-06": { archivo: "assets/fotos/toma-06", anchos: [640, 1280, 1672], movil: "", enfoque: "50% 50%", ancho: 1672, alto: 941, personas: true,
      toma: "Preparación de filtro con tetera de cuello de cisne", alt: "Manos vierten agua desde una tetera de cuello de cisne sobre un gotero de vidrio con café", en: { alt: "Hands pour water from a gooseneck kettle over a glass dripper with coffee" } },
    "toma-07": { archivo: "assets/fotos/toma-07", anchos: [640, 1280, 1672], movil: "", enfoque: "50% 50%", ancho: 1672, alto: 941, personas: false,
      toma: "Extracción de espresso", alt: "Chorro de espresso cayendo desde un portafiltro de acero a un vaso pequeño de vidrio, sobre fondo negro", en: { alt: "Espresso stream falling from a steel portafilter into a small glass, against a black background" } },
    "toma-08": { archivo: "assets/fotos/toma-08", anchos: [640, 1280, 1672], movil: "", enfoque: "50% 50%", ancho: 1672, alto: 941, personas: false,
      toma: "Taza sobre madera oscura con luz de ventana", alt: "Taza de cerámica con café negro sobre una mesa de madera oscura, con sombras de ventana", en: { alt: "Ceramic cup of black coffee on a dark wood table, with window shadows" } },
    "toma-09": { archivo: "assets/fotos/toma-09", anchos: [640, 1122], movil: "", enfoque: "50% 50%", ancho: 1122, alto: 1402, personas: false,
      toma: "Fresas de molino y café molido", alt: "Fresas cónicas de un molino de café con restos de café recién molido", en: { alt: "Conical burrs of a coffee grinder with freshly ground coffee" } },
    "toma-10": { archivo: "assets/fotos/toma-10", anchos: [640, 1280, 1536], movil: "", enfoque: "50% 50%", ancho: 1536, alto: 1024, personas: false,
      toma: "Mesa de cata en concreto", alt: "Tazones de vidrio para cata y cucharas de acero sobre una mesa de concreto", en: { alt: "Glass cupping bowls and steel spoons on a concrete table" } },
    "toma-11": { archivo: "assets/fotos/toma-11", anchos: [640, 1280, 1914], movil: "", enfoque: "50% 50%", ancho: 1914, alto: 822, personas: false,
      toma: "Repisa de acero en muro de concreto", alt: "Repisa de acero sobre un muro de concreto con tres bolsas de café negras sin etiqueta", en: { alt: "Steel shelf on a concrete wall holding three unlabeled black coffee bags" } },
    "toma-12": { archivo: "assets/fotos/toma-12", anchos: [640, 1280, 1672], movil: "", enfoque: "50% 50%", ancho: 1672, alto: 941, personas: false,
      toma: "Tetera de acero con vapor a contraluz", alt: "Tetera de acero sobre concreto con vapor iluminado a contraluz", en: { alt: "Steel kettle on concrete with backlit steam" } },
    "toma-13": { archivo: "assets/fotos/toma-13", anchos: [640, 1280, 1672], movil: "", enfoque: "50% 50%", ancho: 1672, alto: 941, personas: false,
      toma: "Cerezas de café secas en charola perforada", alt: "Cerezas de café secas sobre una charola de acero perforado con luz lateral", en: { alt: "Dried coffee cherries on a perforated steel tray in side light" } },
    "toma-14": { archivo: "assets/fotos/toma-14", anchos: [640, 1280, 1914], movil: "assets/fotos/toma-14-movil", enfoque: "50% 50%", ancho: 1914, alto: 822, personas: false,
      toma: "Jarra de vidrio con café filtrado", alt: "Jarra de vidrio con café filtrado sobre concreto, atravesada por luz lateral", en: { alt: "Glass carafe of filter coffee on concrete, crossed by side light" } }
  }
};
