/**
 * What is inside each destination, the same whichever way one gets to it. How
 * one gets there, and how a thing is done, is in `app.js`.
 *
 * The same file in the three folders: each one has to stand on its own.
 */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;

  /* Before every address: `app.js` changes it where it needs to. */
  const C = { base: "" };
  const a = (ruta) => `#/${C.base}${ruta}`;
  const ul = (filas, atributos = "") =>
    filas.length ? `<ul ${atributos}>${filas.join("")}</ul>` : "";
  const ir = (ruta, texto, { clase = "", dibujo = "", dicho = "" } = {}) =>
    `<a class="boton ${clase}" href="${a(ruta)}" ${dicho ? `aria-label="${P.seguro(dicho)}"` : ""}>${dibujo ? P.icono(dibujo) : ""}<span>${P.seguro(texto)}</span></a>`;
  const cosas = (n) => `${n} ${n === 1 ? "cosa" : "cosas"}`;

  /* The row of a product, and its name opens it. */
  const fila = (p, o = {}) =>
    P.fila(p, o)
      .replace(
        /<div>(<h\d>.*?<\/p>)<\/div>/,
        `<a class="abre" href="${a(`producto/${p.id}`)}">$1</a>`,
      )
      .replace(
        "<li ",
        p.id === "detergente" && o.lugar !== false
          ? '<li data-fin="detergente" '
          : "<li ",
      );

  const producto = (id, nivel = 1) => {
    const p = B.producto(id);
    if (!p) return P.vacio("Ese producto ya no está.");
    return `<div class="una" data-fin="${id}">${P.ficha(p, { nivel })}</div><p class="tras">${ir(`lugar/${p.lugar || "sin"}`, `Qué más hay en: ${B.lugar(p.lugar).nombre.toLowerCase()}`)}</p>`;
  };

  /* A place with what is in it, and the places inside it. */
  const lugar = (
    cual,
    { verbo = "contar", nivel = 1, hacerFila = fila } = {},
  ) => {
    const { id } = B.lugar(cual);
    const filas = (donde, n) =>
      ul(
        B.productos()
          .filter((p) => p.lugar === donde)
          .map((p) => hacerFila(p, { verbo, lugar: false, nivel: n })),
      );
    const hijos = B.lugares
      .filter((l) => id && l.padre === id)
      .map((l) => P.sitio(l.id, filas(l.id, nivel + 2), { nivel: nivel + 1 }));
    return `<div ${id === "bano" ? 'data-fin="bano"' : ""}>${P.marco(id, (filas(id, nivel + 1) || P.vacio("Aquí no hay nada guardado.")) + hijos.join(""), { nivel })}</div>`;
  };
  /* All the places, as small cards; what is inside another goes beside it. */
  const lugares = () => {
    const carta = (l) =>
      P.carta(l.id, {
        es: "a",
        atributos: `href="${a(`lugar/${l.id || "sin"}`)}"`,
      });
    return `<ul class="cartas casa">${B.lugares
      .filter((l) => !l.padre)
      .map((l) => {
        const hijos = B.lugares.filter((h) => l.id && h.padre === l.id);
        return `<li class="${hijos.length ? "con-dentro" : ""}">${carta(l)}${hijos.length ? ul(hijos.map((h) => `<li>${carta(h)}</li>`)) : ""}</li>`;
      })
      .join("")}</ul>`;
  };

  /* A photograph, or a file somebody already has. */
  const foto = (nivel = 1) => {
    const entrada = (texto, dibujo, clase, mas) =>
      `<label class="boton ${clase}">${P.icono(dibujo)}${texto}<input class="oculto" type="file" data-foto ${mas}></label>`;
    return `<h${nivel}>Foto del ticket</h${nivel}><div class="camara" data-fin="ticket"><p>Pon el ticket entero dentro de la foto, aunque salga arrugado. Stoky lo lee y tú repasas lo que no entienda.</p><div class="botones">${entrada("Hacer la foto", "foto", "lleno", 'accept="image/*" capture="environment"')}${entrada("Elegir un archivo", "ticket", "", 'accept="image/*,application/pdf"')}</div></div>${pendiente()}`;
  };
  const pendiente = () =>
    B.ticket.guardado
      ? ""
      : `<p class="tras pendiente">${ir("revisar", B.ticket.pendientes ? `Ticket de ${B.ticket.tienda}: ${B.ticket.pendientes === 1 ? "queda 1 línea" : `quedan ${B.ticket.pendientes} líneas`} por repasar` : `Ticket de ${B.ticket.tienda}: listo para guardar`, { dibujo: "ticket" })}</p>`;
  const revisar = (nivel = 1) =>
    `<h${nivel}>Ticket de ${B.ticket.tienda}</h${nivel}>${P.resumenTicket()}${
      B.ticket.guardado
        ? P.vacio("Está guardado, y todo lo que traía está ya en casa.")
        : `${ul(B.ticket.lineas.map((l) => P.lineaTicket(l, { nivel: nivel + 1 })))}<div class="tras">${B.ticket.pendientes ? `<p>${B.ticket.pendientes === 1 ? "Falta 1 línea" : `Faltan ${B.ticket.pendientes} líneas`} por repasar.</p>` : ""}${P.boton("Guardar todo en casa", { hacer: "guardarTicket", clase: "lleno", atributos: B.ticket.pendientes ? "disabled" : "" })}</div>`
    }`;

  /* The prototype has no camera to read with: it is tried with a carton. */
  let leido = null;
  const codigo = (nivel = 1, hacerFila = fila) =>
    `<h${nivel}>Código de barras</h${nivel}><div class="camara"><div class="visor">${P.icono("codigo")}<p>Acerca el código al marco. Se lee solo.</p></div><div class="botones">${P.boton("Probar con un cartón de leche", { hacer: "leer", id: "leche" })}</div></div>${leido ? `<h${nivel + 1}>Es esto</h${nivel + 1}>${ul([hacerFila(B.producto(leido), { verbo: "contar", nivel: nivel + 2 })])}${P.boton("Añadir a la lista", { hacer: "apuntar", id: leido, dicho: `Añadir a la lista: «${B.producto(leido).nombre}»` })}` : ""}`;

  const compra = (atributos = "") =>
    ul(B.lista().map(P.filaCompra), `data-fin="compra" ${atributos}`);
  const precios = (nivel = 1) =>
    `<h${nivel}>Precios</h${nivel}>${P.precios()}<h${nivel + 1}>El mejor de cada cosa</h${nivel + 1}><dl class="pares mejores">${B.productos()
      .filter((p) => p.mejor)
      .map(
        (p) =>
          `<dt>${P.seguro(p.nombre)}</dt><dd>${p.mejor.precio} en ${p.mejor.tienda}</dd>`,
      )
      .join(
        "",
      )}</dl><p class="tras">${ir("productos", "Todos los productos", { dibujo: "lista" })}</p>`;
  const productos = (nivel = 1, hacerFila = fila) =>
    `<h${nivel}>Todos los productos</h${nivel}>${ul(B.productos().map((p) => hacerFila(p, { verbo: "contar", nivel: nivel + 1 })))}`;
  const ajustes = (nivel = 1) =>
    `<h${nivel}>Ajustes</h${nivel}><h${nivel + 1}>Apariencia</h${nivel + 1}>${P.apariencia()}<h${nivel + 1}>La casa y tu cuenta</h${nivel + 1}><dl class="pares"><dt>Casa</dt><dd>${B.hogar}</dd><dt>Sitios</dt><dd>${B.lugares.length - 1}</dd><dt>Entras como</dt><dd>${B.persona.nombre}</dd></dl>`;

  /* The address, and a name for it. */
  const ruta = () =>
    decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/");
  const titulo = ([que, id]) =>
    ({
      producto: () => B.producto(id)?.nombre ?? "Producto",
      lugar: () => B.lugar(id).nombre,
      buscar: () => "Buscar",
      foto: () => "Foto del ticket",
      revisar: () => `Ticket de ${B.ticket.tienda}`,
      codigo: () => "Código de barras",
      precios: () => "Precios",
      productos: () => "Todos los productos",
      ajustes: () => "Ajustes",
    })[que]?.() ?? "";

  /* What was just done stays in sight until one goes somewhere else. */
  let ultimo = null;
  B.alCambiar((cambio) => (ultimo = cambio));
  const aviso = () =>
    ultimo
      ? P.aviso(ultimo.texto, { deshacer: ultimo.que !== "deshacer" })
      : "";
  const callar = () => {
    ultimo = null;
    leido = null;
  };

  /* How many times something has been done here, so that a line that explains
     it goes away once it is known. Without storage it just stays. */
  const veces = (que, mas = 0) => {
    const clave = `stoky-baraja-nav-${que}`;
    try {
      const n = Number(localStorage.getItem(clave)) + mas;
      if (mas) localStorage.setItem(clave, String(n));
      return n;
    } catch {
      return 0;
    }
  };

  /* Room, counted in letters of the size the reader has chosen. */
  const sitio = (alCambiar) => {
    const una = document.createElement("i");
    una.style.cssText =
      "position:fixed;top:0;visibility:hidden;width:1rem;height:1rem";
    una.setAttribute("aria-hidden", "true");
    document.body.append(una);
    const medir = () => {
      const r = una.getBoundingClientRect().width || 16;
      alCambiar(innerWidth / r, innerHeight / r);
    };
    new ResizeObserver(medir).observe(una);
    addEventListener("resize", medir);
    medir();
  };

  /* Listens once. `pintar` draws again what is in sight. */
  const atender = (pintar) => {
    P.atender();
    document.addEventListener("click", (e) => {
      const el = e.target.closest('[data-hacer="leer"]');
      if (!el) return;
      leido = el.dataset.id;
      pintar();
      B.decir(`Es «${B.producto(leido).nombre}».`);
    });
    document.addEventListener("change", ({ target }) => {
      if (target.matches("[data-foto]") && target.files.length)
        location.hash = a("revisar");
    });
    B.alCambiar(pintar);
  };

  window.COMUN = Object.assign(C, {
    a,
    ul,
    ir,
    cosas,
    fila,
    producto,
    lugar,
    lugares,
    foto,
    pendiente,
    revisar,
    codigo,
    compra,
    precios,
    productos,
    ajustes,
    ruta,
    titulo,
    aviso,
    callar,
    veces,
    sitio,
    atender,
  });
})();
