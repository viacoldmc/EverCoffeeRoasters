/* ECR Ever Coffee Roasters — tienda.
   Lee los datos de data/tienda.js, data/pagos.js y data/textos.js; no contiene datos de producto. */
(function () {
  "use strict";

  var T = window.ECR_TIENDA;
  var P = window.ECR_PAGOS || { metodos: [] };
  var TX = window.ECR_TEXTOS || { es: {}, en: {} };
  var INT = window.ECR_INTEGRACION_PAGOS || { construirDestino: function (d) { return d; } };
  if (!T) { console.error("ECR: falta data/tienda.js"); return; }

  var html = document.documentElement;
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
  var CLAVE_CARRITO = "ecr:carrito:v1";
  var CLAVE_IDIOMA = "ecr:idioma";
  var MAX_CANTIDAD = 20;

  /* Idioma ------------------------------------------------------------------ */
  var idioma = (function () {
    try { return localStorage.getItem(CLAVE_IDIOMA) === "en" ? "en" : "es"; } catch (e) { return "es"; }
  })();
  // Texto de la interfaz; {nombre} se sustituye con vars.nombre.
  function tx(k, vars) {
    var v = (TX[idioma] || {})[k];
    if (v == null) v = (TX.es || {})[k];
    if (v == null) return k;
    if (vars && typeof v === "string") {
      v = v.replace(/\{(\w+)\}/g, function (m, n) { return vars[n] != null ? String(vars[n]) : m; });
    }
    return v;
  }
  // Dato de la tienda en el idioma activo: usa el bloque `en` cuando existe.
  function dato(obj, campo) {
    if (!obj) return undefined;
    if (idioma === "en" && obj.en && obj.en[campo] != null) return obj.en[campo];
    return obj[campo];
  }

  /* Utilidades -------------------------------------------------------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") el.className = v;
      else el.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) agregarHijos(el, arguments[i]);
    return el;
  }
  function agregarHijos(el, k) {
    if (k == null || k === false) return;
    if (Array.isArray(k)) { k.forEach(function (x) { agregarHijos(el, x); }); return; }
    el.append(k instanceof Node ? k : String(k));
  }
  function icono(d) {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    s.appendChild(p);
    return s;
  }
  var ICONO_CERRAR = "M5 5l14 14M19 5 5 19";
  // Sello de perfil: el contorno ondulado de la etiqueta, en el color de cada sección.
  var FORMA_SELLO = (function () {
    var n = 12, valle = 42, cresta = 54, d = "";
    var punto = function (r, a) { return (50 + r * Math.cos(a)).toFixed(2) + " " + (50 + r * Math.sin(a)).toFixed(2); };
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 2 * Math.PI, paso = Math.PI / n;
      if (i === 0) d += "M" + punto(valle, a);
      d += "Q" + punto(cresta, a + paso) + " " + punto(valle, a + 2 * paso);
    }
    return d + "Z";
  })();
  function sello(s) {
    if (!s || !s.color) return null;
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "sello");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(ns, "path");
    p.setAttribute("d", FORMA_SELLO);
    p.setAttribute("fill", s.color);
    svg.appendChild(p);
    return svg;
  }
  function normalizar(s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }
  function espera(ms, senal) {
    return new Promise(function (resolver) {
      var t = setTimeout(resolver, ms);
      if (senal) senal.addEventListener("abort", function () { clearTimeout(t); resolver(); }, { once: true });
    });
  }
  var formatoPrecio = (function () {
    try {
      return new Intl.NumberFormat(P.formato || "es-MX", { style: "currency", currency: P.moneda || "MXN" });
    } catch (e) {
      return { format: function (n) { return "$" + n.toFixed(2); } };
    }
  })();
  // "$280.00 MXN": el código evita confundir pesos con dólares.
  function precio(n) { return formatoPrecio.format(n) + " " + (P.moneda || "MXN"); }
  function enumerar(arr) {
    if (arr.length < 2) return arr.join("");
    return arr.slice(0, -1).join(", ") + tx("y") + arr[arr.length - 1];
  }
  // plural(3, "cafe") → "3 cafés"; la clave en data/textos.js es [singular, plural].
  function plural(n, clave) {
    var f = tx(clave);
    return n + " " + (Array.isArray(f) ? (n === 1 ? f[0] : f[1]) : f);
  }

  /* Datos -------------------------------------------------------------------- */
  var productos = new Map();
  T.productos.forEach(function (p) { productos.set(p.id, p); });
  T.secciones.forEach(function (s) {
    s.productos.forEach(function (id) {
      if (!productos.has(id)) console.warn("ECR: la sección «" + s.nombre + "» menciona un café inexistente: " + id);
    });
  });

  function seccionesDe(id) { return T.secciones.filter(function (s) { return s.productos.indexOf(id) !== -1; }); }
  function nombreCompleto(p) {
    var v = dato(p, "variante");
    return v ? p.nombre + " " + v : p.nombre;
  }
  function presentacionesValidas(p) {
    return (p.presentaciones || []).filter(function (x) {
      return x && x.id && x.etiqueta && typeof x.precio === "number" && isFinite(x.precio) && x.precio > 0;
    });
  }
  // Etiqueta visible de una presentación; null si el peso y la molienda siguen por confirmar.
  function etiquetaDe(x) {
    return x && !x.presentacionPorConfirmar ? dato(x, "etiqueta") : null;
  }
  // `faltan` guarda claves de data/textos.js para mostrarlas en el idioma activo.
  function estadoVenta(p) {
    var validas = presentacionesValidas(p);
    if (validas.length) return { vendible: true, validas: validas, faltan: [] };
    var pres = p.presentaciones || [];
    var faltan = [];
    if (!pres.some(function (x) { return x && x.etiqueta; })) faltan.push("faltaPresentacion");
    if (!pres.some(function (x) { return x && typeof x.precio === "number" && x.precio > 0; })) faltan.push("faltaPrecio");
    if (!faltan.length) faltan.push("faltaDatos");
    return { vendible: false, validas: [], faltan: faltan };
  }
  function textoPrecio(p) {
    var e = estadoVenta(p);
    if (!e.vendible) return tx("precioPorConfirmar");
    var min = Math.min.apply(null, e.validas.map(function (x) { return x.precio; }));
    // "Desde": hay varias presentaciones o el precio es el inicial de una presentación por definir.
    var desde = e.validas.length > 1 || e.validas.some(function (x) { return x.presentacionPorConfirmar; });
    return desde ? tx("desde", { precio: precio(min) }) : precio(min);
  }
  function traducirLista(claves) { return enumerar(claves.map(function (k) { return tx(k); })); }

  /* Fotografías --------------------------------------------------------------- */
  function luzDe(id) {
    var n = 7;
    for (var i = 0; i < id.length; i++) n = (n * 31 + id.charCodeAt(i)) % 9973;
    return { angulo: 96 + (n % 52), fx: 18 + ((n * 7) % 66), fy: 6 + ((n * 3) % 34) };
  }
  function srcsetDe(base, anchos) {
    return anchos.map(function (w) { return base + "-" + w + ".webp " + w + "w"; }).join(", ");
  }
  var fotosVigiladas = new WeakSet();
  function vigilarFoto(fig, id, f, img, nodo) {
    if (fotosVigiladas.has(img)) return;
    fotosVigiladas.add(img);
    var fallo = function () { nodo.remove(); marcarPendiente(fig, id, f); };
    // Una imagen del HTML pre-generado pudo fallar antes de que cargara este script.
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) { fallo(); return; }
    img.addEventListener("error", fallo, { once: true });
  }
  function pintarFoto(fig) {
    var id = fig.getAttribute("data-foto");
    var f = T.fotografias[id];
    if (!f) return;
    var alt = dato(f, "alt") || "";
    // Reutiliza la imagen que ya está en el HTML (pre-generado o cambio de idioma): no la descarga de nuevo.
    var existente = $("img[data-base]", fig);
    if (f.archivo && existente && existente.getAttribute("data-base") === f.archivo) {
      existente.alt = alt;
      vigilarFoto(fig, id, f, existente, existente.closest("picture") || existente);
      return;
    }
    $$(".foto__toma, picture, img", fig).forEach(function (n) { n.remove(); });
    if (!f.archivo) { marcarPendiente(fig, id, f); return; }
    var prioritaria = fig.hasAttribute("data-prioridad");
    var anchos = f.anchos || [];
    var img = h("img", {
      alt: alt, width: f.ancho, height: f.alto, decoding: "async", "data-base": f.archivo,
      loading: prioritaria ? "eager" : "lazy", sizes: fig.getAttribute("data-sizes") || "100vw"
    });
    if (prioritaria) img.setAttribute("fetchpriority", "high");
    if (anchos.length) {
      img.srcset = srcsetDe(f.archivo, anchos);
      img.src = f.archivo + "-" + anchos[Math.min(1, anchos.length - 1)] + ".webp";
    } else {
      img.src = f.archivo;
    }
    if (f.enfoque) img.style.objectPosition = f.enfoque;
    var nodo = img;
    if (f.movil) {
      nodo = h("picture", null,
        h("source", { media: "(max-width: 699px)", srcset: anchos.length ? srcsetDe(f.movil, anchos) : f.movil, sizes: "100vw" }),
        img);
    }
    vigilarFoto(fig, id, f, img, nodo);
    fig.classList.remove("foto--pendiente");
    fig.removeAttribute("aria-hidden");
    fig.prepend(nodo);
  }
  function marcarPendiente(fig, id, f) {
    var luz = luzDe(id);
    fig.classList.add("foto--pendiente");
    fig.style.setProperty("--angulo", luz.angulo + "deg");
    fig.style.setProperty("--fx", luz.fx + "%");
    fig.style.setProperty("--fy", luz.fy + "%");
    if (T.mostrarEtiquetasPendientes) {
      fig.appendChild(h("div", { class: "foto__toma" },
        h("b", null, tx("toma", { n: id.replace("toma-", "") })), h("span", null, f.toma), h("span", null, tx("tomaPendiente"))));
    }
    if (!fig.querySelector("figcaption")) fig.setAttribute("aria-hidden", "true");
  }
  function marcoOficial(p, clase) {
    var marco = h("div", { class: "marco-oficial " + (clase || "") });
    var vacio = function () {
      marco.append(
        h("span", { class: "marco-oficial__esquinas", "aria-hidden": "true" }, h("span")),
        h("p", { class: "marco-oficial__texto" }, h("b", null, tx("fotoOficial")), h("span", null, tx("proximamente"))));
    };
    if (p.fotoOficial) {
      var img = h("img", { src: p.fotoOficial, alt: nombreCompleto(p), loading: "lazy", decoding: "async" });
      var nota = p.fotoIlustrativa ? h("span", { class: "marco-oficial__nota" }, tx("imagenIlustrativa")) : null;
      img.addEventListener("error", function () { img.remove(); if (nota) nota.remove(); vacio(); }, { once: true });
      marco.append(img);
      if (nota) marco.append(nota);
    } else {
      vacio();
    }
    return marco;
  }

  /* Ajuste tipográfico ------------------------------------------------------------ */
  function ajustarIntro() {
    $$(".intro__palabra", $("#intro")).forEach(function (w) {
      w.style.setProperty("--fs", "100px");
      var ancho = w.offsetWidth || 1;
      var fs = 100 * (window.innerWidth * 0.92) / ancho;
      var banda = w.closest(".intro__banda");
      var tope = banda ? ((window.innerHeight - 168) / 3) * 0.86 / 0.8 : window.innerHeight * 0.62 / 0.8;
      w.style.setProperty("--fs", Math.min(fs, tope).toFixed(1) + "px");
    });
  }

  /* Recepción ----------------------------------------------------------------------- */
  var recepcion = $(".recepcion");
  var cabecera = $("#cabecera");

  function pintarRecepcion() {
    $("[data-recepcion-conteo]").textContent =
      plural(productos.size, "cafe") + " · " + plural(T.secciones.length, "seccion");
  }

  function entradaRecepcion(retraso) {
    recepcion.classList.remove("preparada");
    if (reducido.matches) return;
    var d = retraso || 0;
    var salida = "cubic-bezier(.16,1,.3,1)";
    $(".recepcion__logo").animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
      { duration: 900, delay: d, easing: "cubic-bezier(.83,0,.17,1)", fill: "backwards" });
    [$(".recepcion__llamado"), $(".recepcion__pie")].forEach(function (el, i) {
      el.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 800, delay: d + 520 + i * 140, easing: salida, fill: "backwards" });
    });
  }

  var desplazamientoPendiente = false;
  function alDesplazar() {
    if (desplazamientoPendiente) return;
    desplazamientoPendiente = true;
    requestAnimationFrame(function () {
      desplazamientoPendiente = false;
      var alto = recepcion.offsetHeight;
      var p = Math.min(1, Math.max(0, window.scrollY / alto));
      if (!reducido.matches) recepcion.style.setProperty("--p", p.toFixed(3));
      recepcion.style.visibility = p >= 1 ? "hidden" : "";
      cabecera.classList.toggle("solida", window.scrollY > alto - cabecera.offsetHeight - 1);
    });
  }

  /* Introducción ----------------------------------------------------------------------- */
  var intro = $("#intro");
  var introCtrl = new AbortController();
  var introTerminada = false;

  function bloquearPagina(si) {
    html.classList.toggle("bloqueo", si);
    ["#contenido", ".pie", "#cabecera", ".saltar"].forEach(function (s) { var el = $(s); if (el) el.inert = si; });
  }
  function terminarIntro() {
    if (introTerminada) return;
    introTerminada = true;
    try { sessionStorage.setItem("ecr:intro", "1"); } catch (e) { /* sin almacenamiento */ }
    document.removeEventListener("keydown", teclaIntro);
    if (intro) intro.remove();
    html.setAttribute("data-intro", "no");
    bloquearPagina(false);
    recepcion.classList.remove("preparada");
    alDesplazar();
  }
  function omitirIntro() {
    if (introTerminada || introCtrl.signal.aborted) return;
    introCtrl.abort();
    intro.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
  }
  function teclaIntro(e) {
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { e.preventDefault(); omitirIntro(); }
  }
  function paso(el, cuadros, opciones) {
    opciones.fill = "both";
    return el.animate(cuadros, opciones).finished;
  }

  async function secuenciaIntro() {
    var senal = introCtrl.signal;
    var seguir = function () { if (senal.aborted) throw new Error("omitida"); };
    var escena = function (n) { return $('[data-escena="' + n + '"]', intro); };
    var e1 = escena("1"), e2 = escena("2"), e3 = escena("3"), eL = escena("linea"), frase = escena("frase");
    var contador = $("[data-contador]", intro);
    var palabra = function (el) { return $(".intro__palabra", el); };

    // 1 · EVER entra por una máscara vertical, corte seco.
    e1.classList.add("activa");
    await paso(palabra(e1),
      [{ clipPath: "inset(100% -5% -30% -5%)", transform: "translateY(22%)" }, { clipPath: "inset(-30% -5% -30% -5%)", transform: "translateY(0)" }],
      { duration: 440, easing: "cubic-bezier(.7,0,.2,1)" });
    seguir();
    await espera(240, senal); seguir();

    // 2 · COFFEE en negativo, a escala que desborda el encuadre.
    e1.classList.remove("activa"); e2.classList.add("activa"); contador.textContent = "02";
    await paso(palabra(e2),
      [{ transform: "translateX(14%) scale(1.85)" }, { transform: "translateX(-14%) scale(1.85)" }],
      { duration: 620, easing: "linear" });
    seguir();

    // 3 · ROASTERS: corte y cascada de letras, ritmo rápido.
    e2.classList.remove("activa"); e3.classList.add("activa"); contador.textContent = "03";
    await Promise.all($$(".letra", e3).map(function (l, i) {
      return paso(l, [{ transform: "translateY(115%)" }, { transform: "translateY(0)" }],
        { duration: 400, delay: i * 34, easing: "cubic-bezier(.2,.8,.2,1)" });
    }));
    seguir();
    await espera(260, senal); seguir();

    // Pausa: una línea, el filete del logotipo.
    e3.classList.remove("activa"); eL.classList.add("activa"); contador.textContent = "—";
    await paso($(".intro__linea", eL), [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: 420, easing: "cubic-bezier(.83,0,.17,1)" });
    seguir();

    // Frase completa: cambio de ritmo, más lento.
    eL.classList.remove("activa"); frase.classList.add("activa"); contador.textContent = "ECR";
    await Promise.all($$(".intro__palabra", frase).map(function (w, i) {
      return paso(w, [{ transform: "translateY(112%)" }, { transform: "translateY(0)" }],
        { duration: 880, delay: i * 120, easing: "cubic-bezier(.16,1,.3,1)" });
    }));
    seguir();
    await espera(460, senal); seguir();

    // Salida: la máscara retira la frase por bandas y revela la recepción.
    intro.classList.add("saliendo");
    entradaRecepcion(300);
    await Promise.all($$(".intro__banda", frase).map(function (b, i) {
      return paso(b, [{ transform: "translateX(0)" }, { transform: "translateX(" + (i % 2 ? 101 : -101) + "%)" }],
        { duration: 780, delay: i * 90, easing: "cubic-bezier(.83,0,.17,1)" });
    }));
  }

  async function reproducirIntro() {
    var modo = html.getAttribute("data-intro");
    if (modo !== "completa" && modo !== "reducida") {
      if (intro) intro.remove();
      introTerminada = true;
      entradaRecepcion(0);
      return;
    }
    bloquearPagina(true);
    // La intro siempre desemboca en la recepción, no en la posición de una visita anterior.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    if (modo === "completa") recepcion.classList.add("preparada");
    $("[data-omitir-intro]", intro).addEventListener("click", omitirIntro);
    document.addEventListener("keydown", teclaIntro);
    $$("[data-letras]", intro).forEach(function (w) {
      var texto = w.textContent;
      w.textContent = "";
      Array.prototype.forEach.call(texto, function (c) { w.appendChild(h("span", { class: "letra" }, c)); });
    });
    if (document.fonts && document.fonts.ready) {
      await Promise.race([document.fonts.ready, espera(1200)]);
    }
    ajustarIntro();

    if (modo === "reducida") {
      await espera(1100, introCtrl.signal);
      await intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" }).finished.catch(function () {});
      terminarIntro();
      return;
    }

    try {
      await secuenciaIntro();
    } catch (e) {
      // Intro omitida: salida breve sin la secuencia completa.
      recepcion.classList.remove("preparada");
      await intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease", fill: "forwards" })
        .finished.catch(function () {});
    }
    terminarIntro();
  }

  /* Catálogo ---------------------------------------------------------------------------- */
  function tarjeta(p) {
    var variante = dato(p, "variante");
    return h("li", { class: "cafe" },
      marcoOficial(p, "cafe__marco"),
      h("h4", { class: "titulo-m cafe__nombre" }, p.nombre),
      variante ? h("p", { class: "cafe__variante" }, variante) : null,
      h("p", { class: "cafe__datos" }, dato(p, "region") + " · " + dato(p, "proceso") + " ", h("br"),
        tx("notas", { notas: dato(p, "notas").join(", ") })),
      h("div", { class: "cafe__pie" },
        h("span", { class: "cafe__precio" }, textoPrecio(p)),
        h("button", { class: "cafe__abrir", type: "button", "data-abrir-ficha": p.id, "aria-label": tx("verFichaDe", { nombre: nombreCompleto(p) }) }, tx("verFicha"))));
  }

  // Se puede repetir sobre el HTML pre-generado o al cambiar de idioma: reutiliza las
  // fotografías ya cargadas y, con conservarAbiertas, deja abiertas las mismas secciones.
  function pintarSecciones(conservarAbiertas) {
    var cont = $("[data-secciones]");
    var abiertas = {}, fotos = {};
    if (conservarAbiertas) {
      $$("[data-seccion].abierta", cont).forEach(function (s) { abiertas[s.getAttribute("data-seccion")] = true; });
    }
    $$(".seccion__foto[data-foto]", cont).forEach(function (f) { fotos[f.getAttribute("data-foto")] = f; });
    cont.replaceChildren();
    T.secciones.forEach(function (s) {
      var lista = s.productos.map(function (id) { return productos.get(id); }).filter(Boolean);
      var cabezaId = "cabeza-" + s.id, panelId = "panel-" + s.id;
      var abierta = !!abiertas[s.id];
      cont.appendChild(h("section", { class: "seccion" + (abierta ? " abierta" : ""), id: "seccion-" + s.id, "data-seccion": s.id, "aria-labelledby": cabezaId },
        h("h3", { class: "seccion__titulo" },
          h("button", { class: "seccion__cabeza", id: cabezaId, type: "button", "aria-expanded": String(abierta), "aria-controls": panelId },
            h("span", { class: "seccion__nombre" }, sello(s), h("span", null, dato(s, "nombre"))),
            h("span", { class: "seccion__meta" }, h("span", null, dato(s, "tipo")), h("span", null, plural(lista.length, "cafe"))),
            h("span", { class: "seccion__signo", "aria-hidden": "true" }))),
        h("div", { class: "seccion__panel", id: panelId, role: "region", "aria-labelledby": cabezaId },
          h("div", { class: "seccion__interior", inert: !abierta },
            h("div", { class: "seccion__contenido" },
              s.foto ? (fotos[s.foto] || h("figure", { class: "foto seccion__foto", "data-foto": s.foto })) : null,
              h("div", { class: "seccion__pie" },
                h("p", { class: "seccion__desc" }, dato(s, "descripcion")),
                h("ul", { class: "cafes" }, lista.map(tarjeta))))))));
    });

    var nav = $("[data-pie-secciones]");
    nav.replaceChildren();
    T.secciones.forEach(function (s) {
      nav.appendChild(h("a", { href: "#seccion-" + s.id, "data-abrir-seccion": s.id }, dato(s, "nombre")));
    });
    nav.appendChild(h("button", { type: "button", "data-abrir-buscador": true }, tx("buscar")));
    nav.appendChild(h("button", { type: "button", "data-abrir-carrito": true }, tx("carrito")));

    var vendibles = T.productos.filter(function (p) { return estadoVenta(p).vendible; }).length;
    $("[data-tienda-intro]").textContent = tx("tiendaIntro", {
      secciones: plural(T.secciones.length, "seccion"), cafes: plural(productos.size, "cafe")
    });
    var aviso = $("[data-aviso-venta]");
    aviso.replaceChildren();
    aviso.hidden = vendibles >= productos.size;
    if (!aviso.hidden) {
      aviso.append(h("span", null,
        h("strong", null, vendibles ? tx("avisoAlgunos") : tx("avisoTodos")), tx("avisoVenta")));
    }
  }

  function alternarSeccion(id, abrir) {
    var sec = $('[data-seccion="' + id + '"]');
    if (!sec) return;
    var abierta = typeof abrir === "boolean" ? abrir : !sec.classList.contains("abierta");
    sec.classList.toggle("abierta", abierta);
    $(".seccion__cabeza", sec).setAttribute("aria-expanded", String(abierta));
    $(".seccion__interior", sec).inert = !abierta;
  }
  /* Telón de sección: al abrir Filtro, Espresso u Omni Roast, una cortina del color de su
     sello sube con el nombre (como la intro), la sección se abre detrás y la cortina baja
     para mostrarla. Un clic o Esc/Enter/Espacio la acortan. */
  var telon = null, telonActivo = false;
  var EASE_MARCADA = "cubic-bezier(.83,0,.17,1)", EASE_SALIDA = "cubic-bezier(.16,1,.3,1)";

  function crearTelon() {
    telon = h("div", { class: "telon", "aria-hidden": "true" },
      h("span", { class: "telon__esquina telon__esquina--a" }, "ECR"),
      h("span", { class: "telon__esquina telon__esquina--b", "data-telon-tipo": true }),
      h("span", { class: "telon__esquina telon__esquina--c", "data-telon-conteo": true }),
      h("span", { class: "telon__sello", "data-telon-sello": true }),
      h("span", { class: "telon__mascara" }, h("span", { class: "telon__palabra", "data-telon-palabra": true })));
    document.body.appendChild(telon);
  }
  function ajustarTelon(palabra) {
    palabra.style.setProperty("--fs", "100px");
    var ancho = palabra.offsetWidth || 1;
    var fs = Math.min(100 * window.innerWidth * 0.92 / ancho, window.innerHeight * 0.34);
    palabra.style.setProperty("--fs", fs.toFixed(1) + "px");
  }
  // Abre la sección sin la transición del acordeón (queda oculta por el telón) y la lleva arriba.
  function abrirDetras(sec) {
    sec.classList.add("al-instante");
    alternarSeccion(sec.getAttribute("data-seccion"), true);
    void sec.offsetHeight;
    sec.classList.remove("al-instante");
    sec.scrollIntoView({ behavior: "instant", block: "start" });
  }
  function revelarContenido(sec, retraso) {
    var piezas = [$(".seccion__foto", sec), $(".seccion__desc", sec)].concat($$(".cafes > li", sec)).filter(Boolean);
    piezas.forEach(function (el, i) {
      el.animate([{ opacity: 0, transform: "translateY(32px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 700, delay: retraso + Math.min(i, 6) * 60, easing: EASE_SALIDA, fill: "backwards" });
    });
  }

  async function abrirConTelon(id) {
    var s = T.secciones.filter(function (x) { return x.id === id; })[0];
    var sec = $('[data-seccion="' + id + '"]');
    if (!s || !sec || telonActivo) return;
    telonActivo = true;
    if (!telon) crearTelon();
    var palabra = $("[data-telon-palabra]", telon), marca = $("[data-telon-sello]", telon);
    palabra.textContent = dato(s, "nombre");
    $("[data-telon-tipo]", telon).textContent = dato(s, "tipo");
    $("[data-telon-conteo]", telon).textContent =
      plural(s.productos.filter(function (p) { return productos.has(p); }).length, "cafe");
    marca.replaceChildren(sello(s) || "");
    telon.style.setProperty("--color-seccion", s.color || "#fff");
    telon.classList.add("activo");
    ajustarTelon(palabra);

    var ctrl = new AbortController(), senal = ctrl.signal, animaciones = [];
    function anima(el, cuadros, op) {
      op.fill = "both";
      var a = el.animate(cuadros, op);
      animaciones.push(a);
      return a.finished.catch(function () {});
    }
    function omitir() {
      if (senal.aborted) return;
      ctrl.abort();
      animaciones.forEach(function (a) { a.finish(); });
    }
    function tecla(e) {
      // Mientras el telón cubre la pantalla, el teclado no desplaza la página de fondo.
      e.preventDefault();
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") omitir();
    }
    function quieto(e) { e.preventDefault(); }
    telon.addEventListener("click", omitir);
    telon.addEventListener("wheel", quieto, { passive: false });
    telon.addEventListener("touchmove", quieto, { passive: false });
    document.addEventListener("keydown", tecla, true);

    try {
      if (reducido.matches) {
        // Movimiento reducido: el telón aparece y se desvanece, sin desplazamientos.
        await anima(telon, [{ opacity: 0, transform: "none" }, { opacity: 1, transform: "none" }], { duration: 200, easing: "ease" });
        abrirDetras(sec);
        if (!senal.aborted) await espera(700, senal);
        await anima(telon, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "none" }], { duration: 300, easing: "ease" });
      } else {
        // 1 · La cortina sube y cubre la pantalla; el nombre entra por su máscara.
        var cubre = anima(telon, [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }],
          { duration: 560, easing: EASE_MARCADA });
        var piezas = [
          anima(palabra, [{ transform: "translateY(112%)" }, { transform: "translateY(0)" }],
            { duration: 760, delay: 320, easing: EASE_SALIDA }),
          anima(marca, [{ transform: "rotate(-120deg) scale(.6)", opacity: 0 }, { transform: "rotate(0deg) scale(1)", opacity: 1 }],
            { duration: 700, delay: 420, easing: EASE_SALIDA })
        ].concat($$(".telon__esquina", telon).map(function (el, i) {
          return anima(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 420 + i * 60, easing: "ease" });
        }));
        await cubre;
        abrirDetras(sec);
        await Promise.all(piezas);
        if (!senal.aborted) await espera(260, senal);
        // 2 · La cortina baja por donde entró y descubre la sección ya abierta, de arriba abajo.
        var breve = senal.aborted;
        revelarContenido(sec, breve ? 80 : 200);
        await anima(telon, [{ transform: "translateY(0)" }, { transform: "translateY(100%)" }],
          { duration: breve ? 420 : 720, easing: EASE_MARCADA });
      }
    } finally {
      telon.classList.remove("activo");
      animaciones.forEach(function (a) { a.cancel(); });
      telon.removeEventListener("click", omitir);
      telon.removeEventListener("wheel", quieto);
      telon.removeEventListener("touchmove", quieto);
      document.removeEventListener("keydown", tecla, true);
      $(".seccion__cabeza", sec).focus({ preventScroll: true });
      telonActivo = false;
    }
  }

  function irASeccion(id) {
    var sec = $('[data-seccion="' + id + '"]');
    if (!sec) return;
    if (!sec.classList.contains("abierta")) { abrirConTelon(id); return; }
    sec.scrollIntoView({ behavior: reducido.matches ? "auto" : "smooth", block: "start" });
    $(".seccion__cabeza", sec).focus({ preventScroll: true });
  }

  /* Paneles ---------------------------------------------------------------------------- */
  var fichaEl = $("#ficha"), buscadorEl = $("#buscador"), carritoEl = $("#carrito"), pagoEl = $("#pago");

  function abrirPanel(d) {
    if (d.open) return;
    d.classList.remove("cerrando");
    d.showModal();
  }
  function cerrarPanel(d) {
    if (!d.open) return Promise.resolve();
    if (reducido.matches) { d.close(); return Promise.resolve(); }
    d.classList.add("cerrando");
    return new Promise(function (r) {
      setTimeout(function () { d.classList.remove("cerrando"); d.close(); r(); }, 170);
    });
  }
  function cerrar(d) {
    if (d === fichaEl) cerrarFicha(); else cerrarPanel(d);
  }
  [fichaEl, buscadorEl, carritoEl, pagoEl].forEach(function (d) {
    d.addEventListener("cancel", function (e) { e.preventDefault(); cerrar(d); });
    d.addEventListener("click", function (e) {
      if (e.target.closest("[data-cerrar]")) { cerrar(d); return; }
      if (e.target !== d) return;
      var r = d.getBoundingClientRect();
      var dentro = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!dentro) cerrar(d);
    });
  });

  var avisoEl = $("[data-aviso-flotante]");
  var avisoTiempo;
  var anuncioGlobal = h("p", { class: "sr", role: "status", "aria-live": "polite" });
  document.body.appendChild(anuncioGlobal);
  [fichaEl, buscadorEl, carritoEl, pagoEl].forEach(function (d) {
    d.appendChild(h("p", { class: "sr", role: "status", "aria-live": "polite", "data-anuncio": true }));
  });
  function anunciar(texto) {
    var abierto = [pagoEl, carritoEl, fichaEl, buscadorEl].filter(function (d) { return d.open; })[0];
    var region = abierto ? $("[data-anuncio]", abierto) : anuncioGlobal;
    region.textContent = "";
    setTimeout(function () { region.textContent = texto; }, 60);
  }
  function avisar(texto) {
    anunciar(texto);
    avisoEl.textContent = texto;
    if (avisoEl.showPopover) {
      if (!avisoEl.hasAttribute("popover")) avisoEl.setAttribute("popover", "manual");
      try { avisoEl.hidePopover(); } catch (e) { /* no estaba visible */ }
      avisoEl.showPopover();
    }
    avisoEl.classList.add("visible");
    clearTimeout(avisoTiempo);
    avisoTiempo = setTimeout(function () {
      avisoEl.classList.remove("visible");
      setTimeout(function () {
        if (!avisoEl.classList.contains("visible") && avisoEl.hidePopover) {
          try { avisoEl.hidePopover(); } catch (e) { /* ya oculto */ }
        }
      }, 400);
    }, 2800);
  }

  /* Ficha de producto ------------------------------------------------------------------ */
  var seleccion = null; // { id, presentacionId, cantidad }

  function idDesdeHash() {
    var m = /^#cafe\/(.+)$/.exec(window.location.hash);
    return m && productos.has(decodeURIComponent(m[1])) ? decodeURIComponent(m[1]) : null;
  }
  function quitarHash() {
    if (/^#cafe\//.test(window.location.hash)) {
      history.replaceState(history.state, "", window.location.pathname + window.location.search);
    }
  }
  function abrirFicha(id, desdeHistorial) {
    var p = productos.get(id);
    if (!p) return;
    if (!seleccion || seleccion.id !== id) seleccion = { id: id, presentacionId: null, cantidad: 1 };
    pintarFicha(p);
    if (!desdeHistorial && window.location.hash !== "#cafe/" + id) {
      history.pushState({ ecr: "ficha" }, "", "#cafe/" + id);
    }
    var secs = seccionesDe(id);
    if (secs.length && !$('[data-seccion="' + secs[0].id + '"].abierta') &&
        !secs.some(function (s) { return $('[data-seccion="' + s.id + '"].abierta'); })) {
      alternarSeccion(secs[0].id, true);
    }
    abrirPanel(fichaEl);
    var info = $(".ficha__info", fichaEl);
    if (info) info.scrollTop = 0;
    fichaEl.scrollTop = 0;
  }
  function cerrarFicha() {
    if (history.state && history.state.ecr === "ficha") {
      history.back();
    } else {
      quitarHash();
      cerrarPanel(fichaEl);
    }
  }
  window.addEventListener("popstate", function () {
    var id = idDesdeHash();
    if (id) { abrirFicha(id, true); return; }
    if (fichaEl.open) {
      if (pagoEl.open && pedido && pedido.tipo === "individual") cerrarPanel(pagoEl);
      cerrarPanel(fichaEl);
    }
  });

  function filaDato(etiqueta, valor) {
    return h("div", null, h("dt", null, etiqueta), h("dd", null, valor));
  }
  function controlCantidad(valor, clave, etiqueta) {
    return h("div", { class: "cantidad", role: "group", "aria-label": etiqueta || tx("cantidad"), "data-clave": clave || null },
      h("button", { type: "button", "data-menos": true, "aria-label": tx("quitarUno"), disabled: valor <= 1 }, "−"),
      h("output", { "aria-live": "polite" }, String(valor)),
      h("button", { type: "button", "data-mas": true, "aria-label": tx("agregarUno"), disabled: valor >= MAX_CANTIDAD }, "+"));
  }

  function pintarFicha(p) {
    var e = estadoVenta(p);
    if (e.vendible && !e.validas.some(function (x) { return x.id === seleccion.presentacionId; })) {
      seleccion.presentacionId = e.validas[0].id;
    }
    var etiquetas = e.validas.map(etiquetaDe).filter(Boolean);
    var pendientes = e.vendible ? [] : e.faltan.slice();
    if (e.vendible && etiquetas.length < e.validas.length) pendientes.push("faltaPresentacion");
    if (!p.fotoOficial || p.fotoIlustrativa) pendientes.push("faltaFoto");

    var compra;
    if (!e.vendible) {
      compra = h("div", { class: "compra" },
        h("p", { class: "aviso", id: "estado-venta" }, h("span", null,
          h("strong", null, tx("noDisponible")),
          tx("faltaConfirmar", { lista: traducirLista(e.faltan) }))),
        h("div", { class: "compra__botones" },
          h("button", { class: "boton boton--claro", type: "button", disabled: true, "aria-describedby": "estado-venta" }, tx("agregar")),
          h("button", { class: "boton", type: "button", disabled: true, "aria-describedby": "estado-venta" }, tx("comprar"))));
    } else {
      var actual = e.validas.filter(function (x) { return x.id === seleccion.presentacionId; })[0];
      var etiquetaActual = etiquetaDe(actual);
      compra = h("div", { class: "compra" },
        e.validas.length > 1
          ? h("fieldset", { class: "opciones" },
              h("legend", { class: "etiqueta" }, tx("presentacion")),
              e.validas.map(function (x) {
                return h("label", { class: "opcion" },
                  h("input", { type: "radio", name: "presentacion", value: x.id, checked: x.id === actual.id }),
                  h("span", null, h("span", null, etiquetaDe(x) || tx("porConfirmar")), h("span", null, precio(x.precio))));
              }))
          : etiquetaActual ? h("p", { class: "etiqueta" }, tx("presentacionDe", { etiqueta: etiquetaActual })) : null,
        h("div", { class: "compra__fila" },
          controlCantidad(seleccion.cantidad, null, tx("cantidad")),
          h("span", { class: "compra__precio", "data-precio-ficha": true }, precio(actual.precio * seleccion.cantidad))),
        h("div", { class: "compra__botones" },
          h("button", { class: "boton boton--claro", type: "button", "data-agregar": true }, tx("agregar")),
          h("button", { class: "boton", type: "button", "data-comprar": true }, tx("comprar"))));
    }

    var variante = dato(p, "variante");
    $("[data-ficha]").replaceChildren(h("article", { class: "ficha" },
      h("div", { class: "ficha__cerrar" },
        h("p", { class: "etiqueta" }, tx("fichaCafe")),
        h("button", { class: "icono-btn", type: "button", "data-cerrar": true, "aria-label": tx("cerrarFicha") }, icono(ICONO_CERRAR))),
      marcoOficial(p, "ficha__marco"),
      h("div", { class: "ficha__info" },
        h("div", { class: "ficha__secciones" }, seccionesDe(p.id).map(function (s) { return h("span", { class: "chip" }, sello(s), dato(s, "nombre")); })),
        h("header", null,
          h("h2", { class: "titulo-l ficha__nombre", id: "ficha-nombre" }, p.nombre),
          variante ? h("p", { class: "ficha__variante" }, variante) : null),
        h("p", { class: "ficha__desc" }, dato(p, "descripcion")),
        h("dl", { class: "datos" },
          filaDato(tx("datoPerfil"), p.perfil),
          filaDato(tx("datoRegion"), dato(p, "region")),
          filaDato(tx("datoVariedad"), dato(p, "variedades").join(", ")),
          filaDato(tx("datoProductor"), dato(p, "productor")),
          filaDato(tx("datoProceso"), dato(p, "proceso")),
          filaDato(tx("datoNotas"), dato(p, "notas").join(", ")),
          filaDato(tx("datoPresentacion"), etiquetas.length ? etiquetas.join(" · ") : tx("porConfirmar")),
          filaDato(tx("datoPrecio"), e.vendible ? textoPrecio(p) : tx("porConfirmar"))),
        compra,
        h("p", { class: "ficha__fuente" },
          tx("fuente", { fuente: dato(p, "fuente") }),
          pendientes.length ? tx("pendiente", { lista: traducirLista(pendientes) }) : ""))));
  }

  function actualizarPrecioFicha() {
    var p = productos.get(seleccion.id);
    var pres = presentacionesValidas(p).filter(function (x) { return x.id === seleccion.presentacionId; })[0];
    var el = $("[data-precio-ficha]", fichaEl);
    if (pres && el) el.textContent = precio(pres.precio * seleccion.cantidad);
    var ctrl = $(".cantidad", fichaEl);
    if (ctrl) {
      $("output", ctrl).textContent = String(seleccion.cantidad);
      $("[data-menos]", ctrl).disabled = seleccion.cantidad <= 1;
      $("[data-mas]", ctrl).disabled = seleccion.cantidad >= MAX_CANTIDAD;
    }
  }

  fichaEl.addEventListener("change", function (e) {
    if (e.target.name === "presentacion") { seleccion.presentacionId = e.target.value; actualizarPrecioFicha(); }
  });
  fichaEl.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || !seleccion) return;
    if (b.hasAttribute("data-menos")) { seleccion.cantidad = Math.max(1, seleccion.cantidad - 1); actualizarPrecioFicha(); }
    else if (b.hasAttribute("data-mas")) { seleccion.cantidad = Math.min(MAX_CANTIDAD, seleccion.cantidad + 1); actualizarPrecioFicha(); }
    else if (b.hasAttribute("data-agregar")) {
      agregarAlCarrito(seleccion.id, seleccion.presentacionId, seleccion.cantidad);
    } else if (b.hasAttribute("data-comprar")) {
      // Compra individual: solo este café; el carrito no se toca.
      abrirPago("individual", [{ productoId: seleccion.id, presentacionId: seleccion.presentacionId, cantidad: seleccion.cantidad }]);
    }
  });

  /* Carrito -------------------------------------------------------------------------- */
  function leerCarrito() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE_CARRITO) || "[]");
      if (!Array.isArray(d)) return [];
      return d.filter(function (l) {
        return l && productos.has(l.productoId) && typeof l.presentacionId === "string" &&
          Number.isInteger(l.cantidad) && l.cantidad > 0;
      }).map(function (l) {
        return { productoId: l.productoId, presentacionId: l.presentacionId, cantidad: Math.min(l.cantidad, MAX_CANTIDAD) };
      });
    } catch (e) { return []; }
  }
  var carrito = leerCarrito();

  function clave(l) { return l.productoId + "|" + l.presentacionId; }
  function infoLinea(l) {
    var p = productos.get(l.productoId);
    var pres = presentacionesValidas(p).filter(function (x) { return x.id === l.presentacionId; })[0] || null;
    return { p: p, pres: pres, precio: pres ? pres.precio : null };
  }
  function guardarCarrito() {
    try { localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito)); } catch (e) { /* sin almacenamiento */ }
    actualizarContador();
    if (carritoEl.open) pintarCarrito();
  }
  function totalArticulos() { return carrito.reduce(function (n, l) { return n + l.cantidad; }, 0); }
  function actualizarContador() {
    var n = totalArticulos();
    var c = $("[data-contador-carrito]");
    c.hidden = n === 0;
    c.textContent = String(n);
    $("#abrir-carrito").setAttribute("aria-label", n ? tx("carritoEtiqueta", { articulos: plural(n, "articulo") }) : tx("carritoEtiquetaVacio"));
  }
  function agregarAlCarrito(productoId, presentacionId, cantidad) {
    var existente = carrito.filter(function (l) { return l.productoId === productoId && l.presentacionId === presentacionId; })[0];
    if (existente) existente.cantidad = Math.min(MAX_CANTIDAD, existente.cantidad + cantidad);
    else carrito.push({ productoId: productoId, presentacionId: presentacionId, cantidad: cantidad });
    guardarCarrito();
    var info = infoLinea({ productoId: productoId, presentacionId: presentacionId });
    avisar(tx("agregado", {
      detalle: [nombreCompleto(info.p), etiquetaDe(info.pres)].filter(Boolean).join(" · "), n: cantidad
    }));
  }
  function lineasPagables(lineas) {
    return lineas.filter(function (l) { return infoLinea(l).precio != null; });
  }

  function pintarCarrito() {
    var cuerpo = $("[data-carrito]");
    if (!carrito.length) {
      cuerpo.replaceChildren(h("div", { class: "vacio" },
        h("p", { class: "titulo-l" }, tx("carritoVacio")),
        h("p", { class: "texto-2" }, tx("carritoVacioTexto")),
        h("button", { class: "boton boton--claro", type: "button", "data-explorar-desde-carrito": true }, tx("explorar"))));
      return;
    }
    var subtotal = 0, sinPrecio = 0;
    var items = carrito.map(function (l) {
      var info = infoLinea(l);
      if (info.precio != null) subtotal += info.precio * l.cantidad; else sinPrecio += l.cantidad;
      return h("li", { class: "linea-carrito" },
        marcoOficial(info.p, ""),
        h("div", { class: "linea-carrito__info" },
          h("p", { class: "linea-carrito__nombre" }, info.p.nombre),
          h("p", { class: "linea-carrito__detalle" }, [dato(info.p, "variante"), etiquetaDe(info.pres)].filter(Boolean).join(" · ")),
          h("p", { class: "linea-carrito__detalle" }, info.precio != null ? tx("cadaUno", { precio: precio(info.precio) }) : tx("sinPrecioLinea")),
          h("div", { class: "linea-carrito__acciones" },
            controlCantidad(l.cantidad, clave(l), tx("cantidadDe", { nombre: nombreCompleto(info.p) })),
            h("button", { class: "enlace", type: "button", "data-quitar": clave(l), "aria-label": tx("quitarDe", { nombre: nombreCompleto(info.p) }) }, tx("quitar")))));
    });
    var pagables = lineasPagables(carrito);
    cuerpo.replaceChildren(
      h("ul", { class: "lineas" }, items),
      h("div", { class: "resumen" },
        h("div", { class: "resumen__fila" },
          h("span", { class: "etiqueta" }, tx("subtotal")),
          h("span", { class: "resumen__total" }, precio(subtotal))),
        sinPrecio ? h("p", { class: "texto-2" }, tx("sinPrecioResumen", { articulos: plural(sinPrecio, "articulo") })) : null),
      h("button", { class: "boton boton--claro boton--bloque", type: "button", "data-pagar-carrito": true, disabled: !pagables.length }, tx("pagar")));
  }

  carritoEl.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-explorar-desde-carrito")) {
      cerrarPanel(carritoEl).then(function () { irATienda(); });
      return;
    }
    if (b.hasAttribute("data-pagar-carrito")) { abrirPago("carrito", carrito); return; }
    var q = b.getAttribute("data-quitar");
    if (q) {
      carrito = carrito.filter(function (l) { return clave(l) !== q; });
      guardarCarrito();
      var siguiente = $("[data-quitar], [data-explorar-desde-carrito]", carritoEl);
      if (siguiente) siguiente.focus();
      return;
    }
    var grupo = b.closest(".cantidad");
    if (grupo) {
      var linea = carrito.filter(function (l) { return clave(l) === grupo.getAttribute("data-clave"); })[0];
      if (!linea) return;
      if (b.hasAttribute("data-menos")) linea.cantidad = Math.max(1, linea.cantidad - 1);
      if (b.hasAttribute("data-mas")) linea.cantidad = Math.min(MAX_CANTIDAD, linea.cantidad + 1);
      var marcador = b.hasAttribute("data-menos") ? "[data-menos]" : "[data-mas]";
      var k = grupo.getAttribute("data-clave");
      guardarCarrito();
      var nuevo = $('.cantidad[data-clave="' + CSS.escape(k) + '"] ' + marcador, carritoEl);
      if (nuevo && !nuevo.disabled) nuevo.focus();
      else if (nuevo) $('.cantidad[data-clave="' + CSS.escape(k) + '"] button:not(:disabled)', carritoEl).focus();
    }
  });
  function abrirCarrito() { pintarCarrito(); abrirPanel(carritoEl); }

  window.addEventListener("storage", function (e) {
    if (e.key === CLAVE_CARRITO) { carrito = leerCarrito(); actualizarContador(); if (carritoEl.open) pintarCarrito(); }
  });

  /* Pago ---------------------------------------------------------------------------------- */
  var pedido = null;

  function construirPedido(tipo, lineas) {
    var detalle = lineasPagables(lineas).map(function (l) {
      var info = infoLinea(l);
      return {
        productoId: l.productoId, presentacionId: l.presentacionId,
        nombre: nombreCompleto(info.p), presentacion: info.pres.presentacionPorConfirmar ? null : info.pres.etiqueta,
        cantidad: l.cantidad, precioUnitario: info.precio
      };
    });
    return {
      tipo: tipo, moneda: P.moneda || "MXN",
      subtotal: detalle.reduce(function (s, l) { return s + l.precioUnitario * l.cantidad; }, 0),
      lineas: detalle
    };
  }
  function destinoDe(metodo, ped) {
    var dest = metodo.destinos || {};
    if (ped.tipo === "individual") {
      var l = ped.lineas[0];
      var pres = l && presentacionesValidas(productos.get(l.productoId)).filter(function (x) { return x.id === l.presentacionId; })[0];
      var propio = pres && pres.enlacesPago && pres.enlacesPago[metodo.id];
      return String(propio || dest.compraIndividual || "").trim();
    }
    return String(dest.carrito || "").trim();
  }

  function abrirPago(tipo, lineas) {
    pedido = construirPedido(tipo, lineas);
    if (!pedido.lineas.length) { avisar(tx("nadaQuePagar")); return; }
    pintarPago();
    abrirPanel(pagoEl);
  }

  function pintarPago() {
    var metodos = (P.metodos || []).map(function (m) { return { m: m, destino: destinoDe(m, pedido) }; });
    var alguno = metodos.some(function (x) { return x.destino; });
    var enCarrito = totalArticulos();
    var destinoPago = $("[data-pago]");
    destinoPago.replaceChildren.apply(destinoPago, [
      h("p", { class: "etiqueta" }, tx(pedido.tipo === "individual" ? "compraIndividual" : "compraCarrito")),
      h("ul", { class: "lineas" }, pedido.lineas.map(function (l) {
        var info = infoLinea(l);
        return h("li", { class: "linea-carrito" },
          marcoOficial(info.p, ""),
          h("div", { class: "linea-carrito__info" },
            h("p", { class: "linea-carrito__nombre" }, info.p.nombre),
            h("p", { class: "linea-carrito__detalle" }, [dato(info.p, "variante"), etiquetaDe(info.pres)].filter(Boolean).join(" · ")),
            h("p", { class: "linea-carrito__detalle" }, l.cantidad + " × " + precio(l.precioUnitario))));
      })),
      h("div", { class: "resumen" },
        h("div", { class: "resumen__fila" },
          h("span", { class: "etiqueta" }, tx("subtotal")),
          h("span", { class: "resumen__total" }, precio(pedido.subtotal)))),
      pedido.tipo === "individual" && enCarrito
        ? h("p", { class: "texto-2" }, tx("carritoConserva", { articulos: plural(enCarrito, "articulo") }))
        : null,
      alguno ? null : h("p", { class: "aviso", id: "pago-estado" }, h("span", null,
        h("strong", null, tx("pagoNoDisponible")), tx("pagoSeConserva"))),
      h("p", { class: "etiqueta" }, tx("metodoPago")),
      h("ul", { class: "metodos" }, metodos.map(function (x) {
        return h("li", null, h("button", {
          class: "metodo", type: "button", "data-metodo": x.m.id,
          "aria-disabled": x.destino ? null : "true",
          "aria-describedby": x.destino ? null : (alguno ? null : "pago-estado")
        }, h("span", null, dato(x.m, "nombre")), h("small", null, tx(x.destino ? "continuar" : "aunNoDisponible"))));
      }))
    ].filter(Boolean));
  }

  pagoEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-metodo]");
    if (!b) return;
    var metodo = (P.metodos || []).filter(function (m) { return m.id === b.getAttribute("data-metodo"); })[0];
    if (!metodo) return;
    var destino = destinoDe(metodo, pedido);
    if (!destino) { avisar(tx("metodoNoDisponible", { metodo: dato(metodo, "nombre") })); return; }
    redirigirAPago(metodo, destino);
  });

  async function redirigirAPago(metodo, destino) {
    var final;
    try {
      final = await Promise.resolve(INT.construirDestino(destino, JSON.parse(JSON.stringify(pedido)), metodo));
    } catch (err) {
      console.error("ECR: error en la integración de pagos", err);
      avisar(tx("errorPago"));
      return;
    }
    var url;
    try { url = new URL(final, window.location.href); } catch (err) { url = null; }
    if (!url || !/^https?:$/.test(url.protocol)) { avisar(tx("enlaceInvalido")); return; }
    if (P.mismaPestana === false) window.open(url.href, "_blank", "noopener");
    else window.location.assign(url.href);
  }

  /* Buscador -------------------------------------------------------------------------------- */
  // El índice incluye los textos en español y en inglés: se encuentra lo mismo en ambos idiomas.
  function ambos(obj, campo) {
    var en = obj.en && obj.en[campo];
    return [].concat(obj[campo] || [], en || []);
  }
  var indice = T.productos.map(function (p) {
    return {
      p: p,
      nombre: normalizar([p.nombre].concat(ambos(p, "variante")).join(" ")),
      texto: normalizar([p.nombre, p.perfil]
        .concat(ambos(p, "variante"), ambos(p, "region"), ambos(p, "productor"), ambos(p, "proceso"),
          ambos(p, "variedades"), ambos(p, "notas"),
          seccionesDe(p.id).map(function (s) { return ambos(s, "nombre").concat(ambos(s, "tipo")).join(" "); }))
        .join(" "))
    };
  });
  var campo = $("#buscador-campo");
  var resultadosEl = $("[data-buscador-resultados]");
  var estadoEl = $("#buscador-estado");

  function buscar(q) {
    var t = normalizar(q).split(/\s+/).filter(Boolean);
    if (!t.length) return null;
    return indice.filter(function (e) { return t.every(function (x) { return e.texto.indexOf(x) !== -1; }); })
      .sort(function (a, b) { return (b.nombre.indexOf(t[0]) !== -1) - (a.nombre.indexOf(t[0]) !== -1); })
      .map(function (e) { return e.p; });
  }
  function sugerencias() {
    var vistos = {};
    var lista = [];
    T.productos.forEach(function (p) {
      [dato(p, "region"), dato(p, "proceso")].forEach(function (v) {
        var k = normalizar(v);
        if (!vistos[k]) { vistos[k] = 1; lista.push(v); }
      });
    });
    return h("div", { class: "sugerencias" }, lista.slice(0, 8).map(function (v) {
      return h("button", { class: "chip", type: "button", "data-sugerencia": v }, v);
    }));
  }
  function pintarResultados() {
    var q = campo.value.trim();
    var r = buscar(q);
    resultadosEl.replaceChildren();
    $$(".sugerencias", buscadorEl).forEach(function (n) { n.remove(); });
    if (r === null) {
      estadoEl.textContent = tx("buscarAyuda", { secciones: plural(T.secciones.length, "seccion") });
      resultadosEl.after(sugerencias());
      return;
    }
    if (!r.length) {
      estadoEl.textContent = tx("sinCoincidencias", { q: q });
      resultadosEl.after(sugerencias());
      return;
    }
    estadoEl.textContent = plural(r.length, "resultado");
    r.forEach(function (p) {
      resultadosEl.appendChild(h("li", null,
        h("button", { class: "resultado", type: "button", "data-abrir-ficha": p.id },
          h("span", { class: "resultado__nombre" }, nombreCompleto(p)),
          h("span", { class: "resultado__detalle" },
            seccionesDe(p.id).map(function (s) { return dato(s, "nombre"); }).join(" · ") + " — " + dato(p, "region") + " · " + dato(p, "proceso")),
          h("span", { class: "resultado__ir", "aria-hidden": "true" }, tx("fichaMas")))));
    });
  }
  function abrirBuscador() {
    pintarResultados();
    abrirPanel(buscadorEl);
    campo.focus();
    campo.select();
  }
  campo.addEventListener("input", pintarResultados);
  campo.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") {
      var primero = $(".resultado", resultadosEl);
      if (primero) { e.preventDefault(); primero.focus(); }
    }
  });
  $("[data-buscador-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var primero = $(".resultado", resultadosEl);
    if (primero) primero.click();
  });
  buscadorEl.addEventListener("keydown", function (e) {
    var actual = e.target.closest && e.target.closest(".resultado");
    if (!actual || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    var todos = $$(".resultado", resultadosEl);
    var i = todos.indexOf(actual) + (e.key === "ArrowDown" ? 1 : -1);
    if (i < 0) campo.focus(); else if (todos[i]) todos[i].focus();
  });
  buscadorEl.addEventListener("click", function (e) {
    var s = e.target.closest("[data-sugerencia]");
    if (s) { campo.value = s.getAttribute("data-sugerencia"); pintarResultados(); campo.focus(); return; }
    var r = e.target.closest(".resultado");
    if (r) {
      e.stopPropagation();
      var id = r.getAttribute("data-abrir-ficha");
      cerrarPanel(buscadorEl).then(function () { abrirFicha(id); });
    }
  });

  /* Navegación global ------------------------------------------------------------------------ */
  function irATienda() {
    var t = $("#tienda");
    t.scrollIntoView({ behavior: reducido.matches ? "auto" : "smooth", block: "start" });
    t.focus({ preventScroll: true });
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-abrir-ficha], [data-abrir-seccion], [data-explorar], [data-abrir-buscador], [data-abrir-carrito], .seccion__cabeza, #abrir-buscador, #abrir-carrito");
    if (!el) return;
    if (el.matches("[data-abrir-ficha]")) {
      if (el.closest("#buscador")) return;
      abrirFicha(el.getAttribute("data-abrir-ficha"));
    } else if (el.matches(".seccion__cabeza")) {
      // Abrir lleva el telón; cerrar sigue siendo el pliegue del acordeón.
      var idSeccion = el.closest("[data-seccion]").getAttribute("data-seccion");
      if (el.getAttribute("aria-expanded") === "true") alternarSeccion(idSeccion, false);
      else abrirConTelon(idSeccion);
    } else if (el.matches("[data-abrir-seccion]")) {
      e.preventDefault();
      irASeccion(el.getAttribute("data-abrir-seccion"));
    } else if (el.matches("[data-explorar]")) {
      e.preventDefault();
      irATienda();
    } else if (el.matches("#abrir-buscador, [data-abrir-buscador]")) {
      abrirBuscador();
    } else if (el.matches("#abrir-carrito, [data-abrir-carrito]")) {
      abrirCarrito();
    }
  });

  /* Cambio de idioma ---------------------------------------------------------------------------- */
  // Textos fijos del HTML: data-i18n="clave" (texto) y data-i18n-attr="atributo:clave;otro:clave".
  function aplicarTextos() {
    $$("[data-i18n]").forEach(function (el) { el.textContent = tx(el.getAttribute("data-i18n")); });
    $$("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (par) {
        var i = par.indexOf(":");
        if (i > 0) el.setAttribute(par.slice(0, i).trim(), tx(par.slice(i + 1).trim()));
      });
    });
    html.lang = idioma === "en" ? "en" : "es-MX";
    document.title = tx("titulo");
    var b = $("[data-idioma]");
    if (b) {
      b.textContent = tx("idiomaBoton");
      b.setAttribute("aria-label", tx("idiomaEtiqueta"));
      b.setAttribute("lang", tx("idiomaLang"));
    }
  }
  function cambiarIdioma(nuevo) {
    if (nuevo === idioma) return;
    idioma = nuevo;
    try { localStorage.setItem(CLAVE_IDIOMA, idioma); } catch (e) { /* sin almacenamiento */ }
    aplicarTextos();
    pintarRecepcion();
    pintarSecciones(true);
    $$("[data-foto]").forEach(pintarFoto);
    actualizarContador();
    if (fichaEl.open && seleccion) pintarFicha(productos.get(seleccion.id));
    if (carritoEl.open) pintarCarrito();
    if (pagoEl.open && pedido) pintarPago();
    if (buscadorEl.open) pintarResultados();
  }
  var botonIdioma = $("[data-idioma]");
  if (botonIdioma) botonIdioma.addEventListener("click", function () { cambiarIdioma(idioma === "en" ? "es" : "en"); });
  window.addEventListener("storage", function (e) {
    if (e.key === CLAVE_IDIOMA) cambiarIdioma(e.newValue === "en" ? "en" : "es");
  });

  /* Aparición contenida ------------------------------------------------------------------------ */
  function prepararRevelado() {
    if (reducido.matches || !("IntersectionObserver" in window)) return;
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); obs.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".tienda__encabezado, .tienda__foto, .proceso__encabezado, .proceso__rejilla .foto, .pie__rejilla").forEach(function (el) {
      el.classList.add("revelar");
      obs.observe(el);
    });
  }

  /* Inicio -------------------------------------------------------------------------------------- */
  aplicarTextos();
  pintarRecepcion();
  pintarSecciones();
  $$("[data-foto]").forEach(pintarFoto);
  $("[data-anio]").textContent = String(new Date().getFullYear());
  alternarSeccion(T.secciones[0].id, true);
  actualizarContador();
  prepararRevelado();

  var tiempoAjuste;
  window.addEventListener("resize", function () {
    clearTimeout(tiempoAjuste);
    tiempoAjuste = setTimeout(alDesplazar, 120);
  });
  window.addEventListener("scroll", alDesplazar, { passive: true });
  alDesplazar();

  reproducirIntro();

  var inicial = idDesdeHash();
  if (inicial) abrirFicha(inicial, true);
})();
