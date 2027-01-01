/**
 * The inside of each place of the application. How one gets to it is in
 * `nav.js`: whoever calls says where a link goes (`al`, `a`) and how a product
 * is drawn (`fila`).
 *
 * Loaded after `../base/piezas.js`.
 */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;

  const ul = (filas) => `<ul>${filas.join("")}</ul>`;
  const varios = (n, uno, muchos) => `${n} ${n === 1 ? uno : muchos}`;
  /* "Sin ubicación" has no id, and a route needs a word. */
  const enRuta = (id) => id || "sin";
  const deRuta = (s) => (s === "sin" ? "" : s);
  const ruta = () =>
    decodeURIComponent(location.hash.slice(1)).split("/").filter(Boolean);
  /* In letters, as the theme counts: large text gets the narrower layout. */
  const letra = () =>
    parseFloat(getComputedStyle(document.documentElement).fontSize);
  const ancho = () => innerWidth / letra();
  const alto = () => innerHeight / letra();

  const estado = { q: "" };
  const llano = (s) =>
    s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

  /* A list keeps the rows it had when the page was opened: what is done stays
     in its place, said as done, and nothing else slides under the finger.
     `soltar` when the person moves on. */
  let quietas = {};
  const quieta = (clave, ps) =>
    (quietas[clave] ??= ps.map((p) => p.id)).map(B.producto).filter(Boolean);
  const soltar = () => (quietas = {});

  /* ---- Small pieces --------------------------------------------------------- */

  const seccion = (titulo, dentro, { nivel = 2, nota = "", fin = "" } = {}) =>
    `<section class="parte" ${fin ? `data-fin="${fin}"` : ""}><div class="titulo"><h${nivel}>${titulo}</h${nivel}>${nota ? `<p class="suave">${nota}</p>` : ""}</div>${dentro}</section>`;
  /* The way back up: a link, and its arrow is a drawing. */
  const atras = (href, texto) =>
    `<a class="atras" href="${href}">${P.icono("izquierda")}<span>${texto}</span></a>`;
  /* A line that goes somewhere. */
  const va = (href, texto, { nota = "", dibujo = "" } = {}) =>
    `<a class="va" href="${href}">${dibujo ? P.icono(dibujo) : ""}<span>${texto}${nota ? `${P.oido(". ")}<small>${nota}</small>` : ""}</span>${P.icono("derecha")}</a>`;

  /* `P.fila`, with its title linking to the product (`a`) and, where the row
     itself answers a task, marked for the script that measures (`fin`). */
  const fila = (
    p,
    { verbo = "", lugar = true, nivel = 3, a = "", fin = false } = {},
  ) => {
    const gastado = verbo === "usar" && p.stock <= 0;
    let h = P.fila(p, { verbo: gastado ? "" : verbo, lugar, nivel });
    if (gastado)
      h = h.replace(
        /<\/li>$/,
        '<div class="verbo"><p class="estado bien">Ya no queda</p></div></li>',
      );
    if (a)
      h = h.replace(/<h(\d)>(.*?)<\/h\1>/, `<h$1><a href="${a}">$2</a></h$1>`);
    if (fin) h = h.replace("<li ", `<li data-fin="${p.id}" `);
    return h;
  };

  /* ---- What needs looking at ---------------------------------------------------- */

  /* `hasta`: only the first ones, and a way (`mas`) to the rest. */
  const urgentes = (o, { nivel = 2, hasta = 0, mas = "" } = {}) => {
    const u = quieta("urgentes", B.urgentes());
    const resto = hasta ? u.slice(hasta) : [];
    return seccion(
      "Para gastar ya",
      u.length
        ? ul(
            u
              .slice(0, hasta || u.length)
              .map((p) => o.fila(p, { nivel: nivel + 1 })),
          ) +
            (resto.length
              ? va(mas, `Ver las ${u.length}`, {
                  nota: `Faltan: ${resto.map((p) => p.nombre.toLowerCase()).join(", ")}`,
                })
              : "")
        : P.vacio("No hay nada a punto de caducar."),
      { nivel, fin: "comer", nota: u.length ? `${u.length} por caducar` : "" },
    );
  };
  /* `fuera`: only what is not in the list yet. */
  const faltan = (o, { nivel = 2, fuera = false } = {}) => {
    const enLista = new Set(
      B.lista()
        .filter((i) => !i.marcado)
        .map((i) => i.id),
    );
    const f = quieta(
      `faltan${fuera}`,
      B.faltan().filter((p) => !fuera || !enLista.has(p.id)),
    );
    if (fuera && !f.length) return "";
    return seccion(
      fuera ? "Se acaba y no está en la lista" : "Se acaba",
      f.length
        ? ul(f.map((p) => o.fila(p, { nivel: nivel + 1 })))
        : P.vacio("No falta nada."),
      { nivel, nota: f.length ? varios(f.length, "cosa", "cosas") : "" },
    );
  };
  /* The same, to be read from a metre away. */
  const cocina = (o, { nivel = 2 } = {}) =>
    `<div class="de-lejos">${urgentes(o, { nivel })}</div>`;

  /* ---- The shopping list ---------------------------------------------------------- */

  const apuntar = () =>
    `<form class="apunta" data-v="apuntar" novalidate>${P.campo("Apuntar en la lista", { name: "que", atributos: 'autocomplete="off" enterkeyhint="done"' })}${P.boton("Apuntar", { dibujo: "mas" })}</form>`;
  /* A line stays where it is when it is ticked: the row under the thumb must
     not become another one while the eyes are on the shelf. */
  const compra = ({ nivel = 2 } = {}) => {
    const l = B.lista();
    const quedan = l.filter((i) => !i.marcado).length;
    return `<div class="juntas" data-fin="compra">${apuntar()}${seccion(
      "La lista",
      l.length
        ? ul(l.map(P.filaCompra))
        : P.vacio("La lista está vacía. Apunta arriba lo que haga falta."),
      {
        nivel,
        nota: `${quedan} por coger, ${l.length - quedan} en el carro`,
      },
    )}</div>`;
  };

  /* ---- The receipt -------------------------------------------------------------------- */

  const foto = () =>
    `<div class="foto" data-fin="ticket"><label class="boton lleno">${P.icono("foto")}Hacer foto del ticket<input class="oculto" type="file" accept="image/*" capture="environment" data-v="foto"></label><label class="boton">Elegir un archivo<input class="oculto" type="file" accept="image/*,application/pdf" data-v="foto"></label></div>`;
  /* The lines that were read, to go through. */
  const revision = ({ nivel = 2 } = {}) => {
    const t = B.ticket;
    const nota = t.guardado
      ? "Guardado en casa"
      : t.pendientes
        ? `${varios(t.pendientes, "línea", "líneas")} por revisar`
        : "Todo revisado";
    return seccion(
      `Ticket de ${t.tienda}`,
      `${P.resumenTicket()}${ul(t.lineas.map((l) => P.lineaTicket(l, { nivel: nivel + 1 })))}<div class="botones">${P.boton("Guardar todo en casa", { hacer: "guardarTicket", clase: "lleno", atributos: t.pendientes || t.guardado ? "disabled" : "" })}</div>${t.pendientes ? '<p class="suave">Antes hay que revisar las líneas que faltan.</p>' : ""}`,
      { nivel, nota },
    );
  };
  const ticket = ({ nivel = 2 } = {}) =>
    seccion("Un ticket nuevo", foto(), { nivel }) + revision({ nivel });
  const notaTicket = () =>
    B.ticket.guardado
      ? "El último ya está guardado"
      : B.ticket.pendientes
        ? `${varios(B.ticket.pendientes, "línea", "líneas")} por revisar`
        : "Revisado, falta guardarlo";

  /* ---- Places ------------------------------------------------------------------------- */

  const caduca = (p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7;
  const notaLugar = (id) => {
    const ps = B.deLugar(id);
    const u = ps.filter(caduca).length;
    return `${ps.length ? varios(ps.length, "producto", "productos") : "Vacío"}${u ? `, ${u} por gastar` : ""}`;
  };
  const cartaDe = (o) => (l) =>
    P.carta(l.id, {
      es: "a",
      atributos: `href="${o.al(l.id)}"`,
      nota: notaLugar(l.id),
    });
  /* Every place, each with what is inside it under it. Two abreast on a
     phone, so twenty are ten lines. */
  const lugares = (o) => {
    const carta = cartaDe(o);
    return `<ul class="cartas lugares">${B.lugares
      .filter((l) => !l.padre)
      .map((l) => {
        const dentro = B.lugares.filter((x) => x.padre === l.id);
        return `<li>${carta(l)}${dentro.length ? `<ul class="dentro-de" aria-label="Dentro de: ${l.nombre}">${dentro.map((x) => `<li>${carta(x)}</li>`).join("")}</ul>` : ""}</li>`;
      })
      .join("")}</ul>`;
  };
  const lugar = (id, o, { nivel = 2 } = {}) => {
    const l = B.lugar(id);
    const filas = (donde, n) => {
      const ps = B.productos().filter((p) => p.lugar === donde);
      return ps.length
        ? ul(ps.map((p) => o.fila(p, { lugar: false, nivel: n })))
        : P.vacio("Aquí no hay nada guardado.");
    };
    const dentro = B.lugares
      .filter((x) => x.padre === l.id)
      .map((x) => P.sitio(x.id, filas(x.id, nivel + 2), { nivel: nivel + 1 }))
      .join("");
    const fuera = l.padre
      ? `<p class="esta-en">Está dentro de: <a href="${o.al(l.padre)}">${B.lugar(l.padre).nombre}</a></p>`
      : "";
    return (
      P.marco(l.id, filas(l.id, nivel + 1) + dentro, {
        nivel,
        nota: notaLugar(l.id),
      }).replace(
        '<section class="marco"',
        `<section data-fin="${enRuta(l.id)}" class="marco corta"`,
      ) + fuera
    );
  };

  /* ---- Products and prices ----------------------------------------------------------------- */

  const producto = (id, { nivel = 2, al = null } = {}) => {
    const p = B.producto(id);
    if (!p) return P.vacio("Ese producto ya no está en casa.");
    return `<div class="juntas" data-fin="${p.id}">${P.ficha(p, { nivel })}${al ? `<p class="esta-en">Ver todo lo que hay en: <a href="${al(p.lugar)}">${B.lugar(p.lugar).camino}</a></p>` : ""}${p.id === "leche" ? seccion("Lo que ha costado", P.precios(), { nivel: nivel + 1 }) : ""}</div>`;
  };
  const catalogo = (o, { nivel = 2 } = {}) => {
    const ps = B.productos();
    return seccion(
      "Todos los productos",
      ul(ps.map((p) => o.fila(p, { nivel: nivel + 1 }))),
      { nivel, nota: `${ps.length}, de la A a la Z` },
    );
  };
  const precios = ({ nivel = 2 } = {}) => {
    const con = B.productos().filter((p) => p.mejor);
    return (
      seccion("La leche, mes a mes", P.precios(), { nivel }) +
      seccion(
        "Dónde sale mejor cada cosa",
        `<dl class="pares mejores">${con.map((p) => `<dt>${P.seguro(p.nombre)}</dt><dd>${p.mejor.precio} en ${p.mejor.tienda}</dd>`).join("")}</dl>`,
        { nivel },
      )
    );
  };
  const cuenta = ({ nivel = 2 } = {}) =>
    seccion("Apariencia", P.apariencia(), { nivel }) +
    seccion(
      "Hogar",
      `<dl class="pares"><dt>Hogar</dt><dd>${B.hogar}</dd><dt>Has entrado como</dt><dd>${B.persona.nombre}</dd></dl>`,
      { nivel },
    );

  /* The prototype has no camera: whoever tries it says what was read. */
  const escaner = (a) =>
    `<form class="escaner" data-v="escaner" data-a="${a("ID")}" novalidate><div class="visor" aria-hidden="true">${P.icono("codigo")}</div><p>Apunta con la cámara al código de barras. Esta maqueta no tiene cámara: elige tú qué se ha leído.</p>${P.campo("Producto leído", { name: "id", opciones: B.productos().map((p) => [p.id, p.nombre]) })}<div class="botones">${P.boton("Ver este producto", { clase: "lleno" })}</div></form>`;

  /* ---- What was just done ---------------------------------------------------------------------- */

  /* `P.aviso`, with an undo that says of what when there is no room for the
     sentence. */
  const hecho = () => document.querySelector("#hecho");
  const avisar = (texto, deshacer = false, otro = false) =>
    P.poner(
      hecho(),
      texto
        ? `<div class="aviso"><p id="dicho">${P.seguro(texto)}</p>${deshacer ? `<button type="button" data-hacer="deshacer" data-id="" aria-describedby="dicho">Deshacer${otro ? " lo anterior" : "<span> lo último</span>"}</button>` : ""}</div>`
        : "",
    );
  /* Written by hand, it is noted as it was written: "gel" is not the shower
     gel because a product has that id. */
  const talCual = (escrito) => {
    const s = escrito.trim();
    return s && B.producto(s) ? s[0].toUpperCase() + s.slice(1) : s;
  };

  /* Once in a page. `pintar` draws it again. */
  const atender = (pintar) => {
    P.atender();
    /* One undo after another, as far back as things were done. The second
       is in the spot of the first, so it says what it would undo. */
    B.alCambiar(({ que, texto }) => {
      const [antes] = B.ultimos();
      if (que !== "deshacer" || !antes) return avisar(texto, Boolean(antes));
      /* Its first sentence: what it was, without how things stood then. */
      avisar(
        `${texto} Lo anterior: ${antes.texto.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? antes.texto}`,
        true,
        true,
      );
    });
    document.addEventListener("submit", (e) => {
      const f = e.target;
      if (!f.dataset.v) return;
      e.preventDefault();
      if (f.dataset.v === "apuntar") {
        const c = f.elements.que;
        P.fallo(
          c,
          c.value.trim()
            ? ""
            : "Escribe qué hay que comprar, por ejemplo: pilas.",
        );
        if (!c.value.trim()) return c.focus();
        const antes = B.ultimos().length;
        f.dataset.enviado = "si";
        const dicho = B.apuntar(talCual(c.value));
        delete f.dataset.enviado;
        /* Already there: nothing changed, so nobody drew it again. */
        if (B.ultimos().length === antes) {
          avisar(dicho);
          c.value = "";
        }
      }
      if (f.dataset.v === "escaner")
        location.hash = f.dataset.a.replace("ID", f.elements.id.value);
    });
    document.addEventListener("change", (e) => {
      if (e.target.dataset.v !== "foto" || !e.target.files.length) return;
      avisar("Foto recibida. En esta maqueta, lo leído es el ticket de abajo.");
      B.decir("Foto recibida.");
    });
    /* A sheet wider or narrower than it was may want another arrangement. */
    let antes = Math.round(ancho());
    addEventListener("resize", () => {
      if (Math.round(ancho()) === antes) return;
      antes = Math.round(ancho());
      pintar();
    });
  };

  /* Arriving somewhere: from the top, and the keyboard and the screen reader
     at its title. */
  const llegar = (hoja, titulo = hoja.querySelector("h1")) => {
    hoja.scrollTop = 0;
    if (!titulo) return;
    titulo.tabIndex = -1;
    titulo.focus({ preventScroll: true });
  };

  window.VISTAS = {
    estado,
    llano,
    soltar,
    talCual,
    ul,
    varios,
    enRuta,
    deRuta,
    ruta,
    ancho,
    alto,
    seccion,
    atras,
    va,
    fila,
    urgentes,
    faltan,
    cocina,
    apuntar,
    compra,
    foto,
    revision,
    ticket,
    notaTicket,
    notaLugar,
    lugares,
    lugar,
    producto,
    catalogo,
    precios,
    cuenta,
    escaner,
    avisar,
    atender,
    llegar,
  };
})();
