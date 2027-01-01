/* Cada cosa en su sitio: the whole application is one house, in one column of
   cards that never changes its order. A card opens where it is. */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const C = window.COMUN;
  const $ = (s, en = document) => en.querySelector(s);
  const S = P.seguro;

  /* The walk: from the front door inwards, the papers in the last drawer. */
  const PASEO = [
    "nevera",
    "congelador",
    "despensa",
    "armario",
    "bano",
    "lavadero",
    "botiquin",
    "trastero",
    "garaje",
  ];
  const orden = () => {
    const n = (l) => (PASEO.indexOf(l.id) + 1 || 50) + (l.id ? 0 : 50);
    return B.lugares.filter((l) => !l.padre).sort((a, b) => n(a) - n(b));
  };
  const hijos = (id) => B.lugares.filter((l) => id && l.padre === id);
  const padreDe = (id) => (id ? (B.lugar(id).padre ?? id) : id);

  /* What is not a place: name, drawing, what its edge says, and what else people
     call it when they look for it. */
  const LISAS = {
    traigo: [
      "Traigo la compra",
      "cesta",
      "Ticket y código",
      "ticket tickets código barras foto recibo",
    ],
    precios: ["Precios", "ticket", "Dónde está más barato", "barato"],
    productos: ["Todos los productos", "balda", "De la A a la Z", "catálogo"],
    cuenta: [
      "Cuenta y hogar",
      "persona",
      B.persona.nombre,
      "contraseña sesión invitar",
    ],
    aspecto: [
      "Aspecto",
      "mandos",
      "Claro, oscuro y letra",
      "tema oscuro claro color paleta tipografía",
    ],
  };
  const PAPELES = Object.keys(LISAS).slice(1);

  let talla = "movil";
  /* `hoja`: "casa", "compra" or "todo", the house gathered. `sitio`: the open
     card. `cosa`: what is open in it. */
  let ahora = { hoja: "casa", sitio: null, cosa: null };
  let estrena = null; /* the card that has just been opened */
  const guardadas = new Set();

  const dir = (sitio, cosa) =>
    `#/${sitio === null ? "" : sitio || "sin"}${cosa ? `/${cosa}` : ""}`;
  const leer = (hash = location.hash) => {
    const [a = "", b = ""] = decodeURIComponent(hash.slice(2)).split("/");
    if (a === "compra" || a === "todo")
      return { hoja: a, sitio: null, cosa: null };
    /* An old address whose place is gone is the front door. */
    const hay =
      a === "sin" || a in LISAS || B.lugares.some((l) => l.id && l.id === a);
    return {
      hoja: "casa",
      sitio: !hay ? null : a === "sin" ? "" : a,
      cosa: hay && nombreCosa(b) ? b : null,
    };
  };
  const nombreDe = (id) => LISAS[id]?.[0] ?? B.lugar(id).nombre;
  const nombreCosa = (id) =>
    ({ ticket: `Ticket de ${B.ticket.tienda}`, codigo: "Código de barras" })[
      id
    ] ?? B.producto(id)?.nombre;
  const dondeEstoy = () => {
    if (ahora.hoja === "compra") return "Lista de la compra";
    if (ahora.hoja === "todo") return "Toda la casa";
    if (ahora.sitio === null) return B.hogar;
    return [ahora.cosa && nombreCosa(ahora.cosa), nombreDe(ahora.sitio)]
      .filter(Boolean)
      .join(", ");
  };

  /* ---- What does not move while somebody is at it ----
     Which things cannot wait, and in what order, is settled on arriving. What is
     done stays where it was, and says so, until the person goes elsewhere. */
  let turno = new Map();
  let prisa = new Set();
  let tocadas = new Set();
  let altos = [];
  const fijar = () => {
    const urge = (p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7;
    const todas = B.productos().sort(
      (a, b) => urge(b) - urge(a) || (urge(a) ? a.caducaEn - b.caducaEn : 0),
    );
    turno = new Map(todas.map((p, i) => [p.id, i]));
    prisa = new Set(todas.filter(urge).map((p) => p.id));
    tocadas = new Set();
    altos = [];
  };
  const de = (id) =>
    B.productos()
      .filter((p) => p.lugar === id)
      .sort((a, b) => (turno.get(a.id) ?? 999) - (turno.get(b.id) ?? 999));
  /* A control that has nothing left to do keeps its place and the keyboard's.
     A figure and what it counts, "0,85 €", go on the same line; only in what is
     read, and not inside a tag. */
  const poner = (el, html) =>
    P.poner(
      el,
      html
        .replace(/ disabled(?=[\s>])/g, ' aria-disabled="true"')
        .replace(/(\d) (?=[\p{Ll}€][^<>]*<)/gu, "$1\u00a0"),
    );

  /* ---- A thing, where it is kept ---- */

  const ul = (filas) => (filas.length ? `<ul>${filas.join("")}</ul>` : "");
  const mando = (p) =>
    `<button type="button" class="nombre" data-hacer="cosa" data-id="${p.id}" aria-expanded="${ahora.cosa === p.id}">${S(p.nombre)}${P.icono(ahora.cosa === p.id ? "arriba" : "abajo")}</button>`;
  const marcas = (p) =>
    `data-cosa="${p.id}" data-fin="${p.id}${/^(espinacas|pollo)$/.test(p.id) ? " comer" : ""}"`;
  /* Open: under its own name, and with no second frame. */
  const entera = (p, n) =>
    `<li class="abierta" ${marcas(p)}><h${n}>${mando(p)}</h${n}>${P.ficha(p, { nivel: n }).replace(/<h\d id="(p\d+)">.*?<\/h\d>/, `<span class="oculto" id="$1">${S(p.nombre)}</span>`)}${p.id === "leche" ? P.precios() : ""}<a class="salto aqui" href="#/compra">Ir a la lista de la compra</a></li>`;
  const cosa = (p, n) =>
    ahora.cosa === p.id
      ? entera(p, n)
      : P.fila(p, { verbo: "contar", lugar: false, nivel: n })
          .replace(/<h\d>.*?<\/h\d>/, `<h${n}>${mando(p)}</h${n}>`)
          .replace("<li ", `<li ${marcas(p)} `);
  /* What cannot wait sticks out of its card, even when the card is closed. */
  const asoma = (p, n, nombre = S(p.nombre)) => {
    const cuanto = B.cantidad(p, Math.min(1, p.stock || 1));
    const hay = p.stock > 0;
    const como = !hay
      ? P.estado("Hecho, no queda", "bien")
      : tocadas.has(p.id)
        ? P.estado(`Ahora hay ${B.cantidad(p)}`, "bien")
        : P.deCaducidad(p);
    return `<li class="asoma ${p.caducaEn <= 0 && hay ? "dorso" : ""}" ${marcas(p)}><div><h${n}>${nombre}</h${n}>${como}</div>${P.boton(hay ? `He usado ${cuanto}` : "Usado", { hacer: "usar", id: p.id, dicho: hay ? `He usado ${cuanto} de «${p.nombre}»` : `Usado: «${p.nombre}». No queda`, atributos: hay ? "" : "disabled" })}</li>`;
  };
  /* On a desk every card is open, so what is in order takes two lines. */
  const renglon = (p, n) => {
    if (ahora.cosa === p.id) return entera(p, n);
    if (prisa.has(p.id)) return asoma(p, n, mando(p));
    const hay =
      p.minimo !== null && p.stock < p.minimo
        ? `${B.num(p.stock)} de ${B.cantidad(p, p.minimo)}`
        : B.cantidad(p);
    return `<li class="renglon" ${marcas(p)}><h${n}>${mando(p)}</h${n}><p><span class="suave">${hay}</span>${B.situacion(p) === "bien" ? "" : P.deStock(p)}</p></li>`;
  };
  const dentroDe = (id, abierto, n) => {
    const suyas = de(id);
    if (!abierto)
      return ul(suyas.filter((p) => prisa.has(p.id)).map((p) => asoma(p, n)));
    return (
      ul(suyas.map((p) => (talla === "mesa" ? renglon : cosa)(p, n))) ||
      (talla === "mesa" ? "" : P.vacio("Aquí no hay nada guardado."))
    );
  };

  /* ---- The cards ---- */

  const nota = (id) => {
    const suyas = B.deLugar(id);
    const faltan = suyas.filter((p) => B.situacion(p) !== "bien").length;
    return [C.cosas(suyas.length), faltan ? `${faltan} por reponer` : ""]
      .filter(Boolean)
      .join(", ");
  };
  const TODA = '<a class="boton toda" href="#/todo">Toda la casa</a>';
  /* The open one is the title of the page, and keeps the way to all the others. */
  const canto = (id, { dibujo, nombre, dice, abierto, fijo, pinta = "" }) => {
    const aqui = ahora.hoja === "casa" && ahora.sitio === id;
    const n = aqui ? 1 : 2;
    const cara = `${dibujo}<span>${nombre}</span>${P.oido(". ")}<small>${S(dice)}</small>`;
    return `<div class="tapa">${pinta}<div class="filo"><h${n} ${fijo ? 'class="canto"' : ""} data-titulo="${id || "sin"}">${fijo ? cara : `<button type="button" class="canto" data-hacer="abrir" data-id="${id || "sin"}" aria-expanded="${abierto}">${cara}${P.icono(abierto ? "arriba" : "abajo")}</button>`}</h${n}>${abierto && !fijo && talla !== "mesa" ? TODA : ""}</div></div>`;
  };
  const abierta = (id) => ahora.sitio !== null && padreDe(ahora.sitio) === id;
  const carta = (l) => {
    const fijo = talla === "mesa";
    const abierto = fijo || abierta(l.id);
    const nivel = ahora.sitio === l.id ? 2 : 3;
    const inte = hijos(l.id).map((h) => {
      const n = ahora.sitio === h.id ? 1 : nivel;
      const titulo = abierto
        ? S(h.nombre)
        : `<button type="button" class="sub" data-hacer="abrir" data-id="${h.id}" aria-expanded="false">${S(h.nombre)}${P.oido(". ")}<small>${C.cosas(B.deLugar(h.id).length)}</small>${P.icono("abajo")}</button>`;
      return `<div class="sitio" data-palo="${h.palo}" data-lugar="${h.id}">${P.pinta(h.id)}<h${n} data-titulo="${h.id}">${titulo}</h${n}>${dentroDe(h.id, abierto, n + 1)}</div>`;
    });
    return `<section class="sube ${abierto ? "esta" : ""} ${estrena === l.id ? "corta" : ""}" data-palo="${l.palo}" data-lugar="${l.id || "sin"}">${canto(l.id, { pinta: P.pinta(l.id), dibujo: P.simbolo(l.id), nombre: l.nombre, dice: nota(l.id), abierto, fijo })}<div class="dentro ${fijo ? "recinto" : ""}" ${l.id === "bano" && abierto ? 'data-fin="bano"' : ""}>${dentroDe(l.id, abierto, nivel)}${inte.join("")}</div></section>`;
  };
  /* What is not a place carries no ink. */
  const lisa = (id) => {
    const [nombre, dibujo, dice] = LISAS[id];
    const abierto = ahora.sitio === id;
    return `<section class="sube lisa ${abierto ? "esta" : ""}" data-lugar="${id}">${canto(id, { dibujo: P.icono(dibujo), nombre, dice, abierto })}${abierto ? `<div class="dentro">${DENTRO[id]()}</div>` : ""}</section>`;
  };

  const DENTRO = {
    traigo: () => {
      const { pendientes: n, guardado, tienda, fecha } = B.ticket;
      const va = guardado
        ? "Guardado"
        : n
          ? `${n === 1 ? "1 línea" : `${n} líneas`} por revisar`
          : "Listo para guardar";
      const abre = (id, texto) =>
        `<button type="button" class="nombre" data-hacer="cosa" data-id="${id}" aria-expanded="${ahora.cosa === id}">${texto}${P.icono(ahora.cosa === id ? "arriba" : "abajo")}</button>`;
      const carro = C.delCarro();
      return `<div class="tarea" data-fin="ticket"><h2>Con el ticket</h2><div class="botones">${P.boton("Hacer una foto", { hacer: "foto", clase: "lleno", dibujo: "foto" })}${P.boton("Elegir un archivo", { hacer: "foto", id: "archivo" })}</div><div data-cosa="ticket">${abre("ticket", `Ticket de ${tienda}, ${fecha}. ${va}`)}${ahora.cosa === "ticket" ? C.ticket(3) : ""}</div></div>
      <div class="tarea" data-cosa="codigo"><h2>Con el código de barras</h2><div class="botones">${P.boton("Leer el código", { hacer: "codigo", dibujo: "codigo" })}</div>${ahora.cosa === "codigo" ? `<p class="suave">Leído. En esta maqueta siempre es el café.</p>${ul([P.fila(B.producto("cafe"), { verbo: "contar", nivel: 3 })])}` : ""}</div>
      ${
        carro.length
          ? `<div class="tarea"><h2>Lo que has marcado en la compra</h2>${ul(
              carro.map((p) => {
                const ya = guardadas.has(p.id);
                return `<li class="asoma"><div><h3>${S(p.nombre)}</h3>${P.lugar(p.lugar)}</div>${P.boton(ya ? "Guardado" : `Guardar ${B.cantidad(p, p.trae)}`, { hacer: "colocar", id: p.id, dicho: ya ? `Guardado: «${p.nombre}»` : `Guardar ${B.cantidad(p, p.trae)} de «${p.nombre}»`, atributos: ya ? "disabled" : "" })}</li>`;
              }),
            )}</div>`
          : ""
      }`;
    },
    precios: () =>
      `${P.precios()}<h2 class="otro">Dónde está más barato</h2><dl class="pares">${B.productos()
        .filter((p) => p.mejor)
        .map(
          (p) =>
            `<dt>${S(p.nombre)}</dt><dd>${p.mejor.precio} en ${p.mejor.tienda}</dd>`,
        )
        .join("")}</dl>`,
    productos: () =>
      ul(
        B.productos().map((p) =>
          P.fila(p, { nivel: 2 }).replace(
            /<h2>.*?<\/h2>/,
            `<h2><a class="nombre" href="${dir(p.lugar, p.id)}">${S(p.nombre)}</a></h2>`,
          ),
        ),
      ),
    cuenta: () =>
      `<dl class="pares"><dt>Nombre</dt><dd>${B.persona.nombre}</dd><dt>Hogar</dt><dd>${B.hogar}</dd><dt>Sitios</dt><dd>${B.lugares.length - 1}</dd></dl><div class="botones hueco">${P.boton("Cambiar la contraseña", { hacer: "nada" })}${P.boton("Invitar a alguien", { hacer: "nada" })}${P.boton("Cerrar sesión", { hacer: "nada", clase: "llano" })}</div>`,
    aspecto: () => P.apariencia(),
  };

  /* ---- The sheets ---- */

  const cabeza = (texto, n, mas) =>
    `<div class="cabeza">${P.marca()}<h${n} data-titulo="casa">${texto}</h${n}>${mas}</div>`;
  /* The same cards in the same order, gathered: the column from further off. */
  const todo = () => {
    const lugares = orden().flatMap((l) => [l, ...hijos(l.id)]);
    const una = (l) => {
      const con = B.deLugar(l.id).filter(
        (p) => prisa.has(p.id) && p.stock > 0 && (l.padre || p.lugar === l.id),
      ).length;
      return `<li>${P.carta(l.id, { es: "a", nota: `${C.cosas(B.deLugar(l.id).length)}${con ? `, ${con} con\u00a0prisa` : ""}`, atributos: `href="${dir(l.id)}" ${l.padre ? "data-metida" : ""}` })}</li>`;
    };
    const papel = (id) =>
      `<li><a class="carta" href="${dir(id)}"><span class="cara">${P.icono(LISAS[id][1])}<span>${LISAS[id][0]}</span></span></a></li>`;
    return `${cabeza("Toda la casa", 1, P.boton("Cerrar", { hacer: "cerrar", clase: "toda" }))}<ul class="juntas">${papel("traigo")}${lugares.map(una).join("")}${PAPELES.map(papel).join("")}</ul>`;
  };
  const PALOS = ["oros", "copas", "espadas", "bastos"];
  const casa = () => {
    if (ahora.hoja === "todo") return todo();
    const sitios = orden();
    const titulo = cabeza(
      B.hogar,
      ahora.hoja === "casa" && ahora.sitio === null ? 1 : 2,
      ahora.sitio === "traigo" && talla !== "mesa" ? "" : TODA,
    );
    if (talla !== "mesa")
      return `${titulo}<div class="cascada">${lisa("traigo")}${sitios.map(carta).join("")}${PAPELES.map(lisa).join("")}</div>`;
    /* What is of no suit ends the last column. */
    const columna = (palo) =>
      sitios.filter(
        (l) =>
          l.palo === palo || (palo === "bastos" && !PALOS.includes(l.palo)),
      );
    return `${titulo}<div class="lisas">${Object.keys(LISAS).map(lisa).join("")}</div><div class="mesa">${PALOS.map((s) => `<div>${columna(s).map(carta).join("")}</div>`).join("")}</div>`;
  };
  const porCoger = () => {
    const n = B.lista().filter((i) => !i.marcado).length;
    return n ? `${n} por coger` : "Todo cogido";
  };
  const compra = () => {
    const n = ahora.hoja === "compra" ? 1 : 2;
    return `<div data-fin="compra"><div class="cabeza"><h${n} data-titulo="compra">Lista de la compra</h${n}><p class="suave">${porCoger()}</p></div><ul>${B.lista().map(P.filaCompra).join("")}</ul></div>`;
  };
  /* Where there is room for one sheet, the edge of the other is at the foot. */
  const otra = () =>
    ahora.hoja === "compra"
      ? `<a class="canto" href="#/">${P.icono("casa")}<span>${B.hogar}</span>${P.oido(". ")}<small>Volver a la casa</small></a>`
      : `<a class="canto" href="#/compra">${P.icono("lista")}<span>Lista de la compra</span>${P.oido(". ")}<small>${porCoger()}</small></a>`;

  /* ---- What is half written ---- */

  const borradores = new Map();
  let abiertas = []; /* the lines being put right, the last one last */
  const suClave = (el) =>
    [el.form.dataset.hacer, el.form.dataset.id, el.name].join("|");
  const anotar = ({ target: el }) => {
    if (el.form?.dataset.hacer) borradores.set(suClave(el), el.value);
  };
  const recordar = () => {
    for (const el of document.querySelectorAll(
      "#casa form :is(input, select)",
    )) {
      const v = borradores.get(suClave(el));
      if (v === undefined) {
        /* Nobody is choosing: it says where the thing is now. */
        if (el.tagName === "SELECT")
          el.value = $("[selected]", el)?.value ?? el.value;
        continue;
      }
      if (el.type === "radio") el.checked = el.value === v;
      else el.value = v;
    }
    /* What is open is what the history says, and not what has been written. */
    for (const d of correcciones()) d.open = abiertas.includes(deQue(d));
  };
  const correcciones = () => [
    ...document.querySelectorAll("#casa details.corregir"),
  ];
  const deQue = (d) => $("form", d).dataset.id;

  /* ---- In the page ---- */

  /* What was just done, with its Deshacer. With no height for a strip of its own
     it goes in the page, and comes out of it before anything is measured. */
  const caja = $("#aviso");
  const suelta = () => /^(minima|tumbado)$/.test(talla);
  const pintar = () => {
    if (suelta()) caja.remove();
    document.body.dataset.hoja = ahora.hoja;
    for (const [i, el] of document.querySelectorAll("#casa .linea").entries())
      altos[i] = Math.max(altos[i] ?? 0, el.offsetHeight);
    poner($("#casa"), casa());
    poner($("#compra"), compra());
    poner($("#otra"), otra());
    recordar();
    /* A line that has been settled is shorter, and the next must not come up. */
    for (const [i, el] of document.querySelectorAll("#casa .linea").entries())
      if (altos[i]) el.style.minHeight = `${altos[i]}px`;
    document.title = `${dondeEstoy()}, Stoky`;
  };
  const visible = (el) => Boolean(el?.isConnected && el.checkVisibility());
  const enfocar = (el) => {
    if (!visible(el)) return;
    if (!el.matches("a, button, input, select, summary")) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  };
  const titular = () => $("h1");

  /* What was just done stays said when the page changes. */
  let hecho = "";
  let gatillo = null; /* the control that did it */
  /* If it is folded away, what unfolds it. */
  const elDe = (g) =>
    g &&
    [...document.querySelectorAll(g)]
      .map((x) => x.closest("details:not([open])")?.firstElementChild ?? x)
      .find((x) => visible(x) && !x.matches(".salto"));
  /* What scrolls, and the window one sees it through. */
  const hoja = () =>
    talla === "minima"
      ? document.scrollingElement
      : $(ahora.hoja === "compra" ? "#compra" : "#casa");
  const marcoDe = (el) =>
    talla === "minima" || !$("main").contains(el)
      ? { top: 0, bottom: innerHeight }
      : hoja().getBoundingClientRect();
  const aLaVista = (el) => {
    if (!visible(el) || el === document.body) return false;
    const [r, m] = [el.getBoundingClientRect(), marcoDe(el)];
    return r.bottom > m.top && r.top < m.bottom;
  };
  /* Whatever comes or goes, what one has just touched stays under the finger. */
  const sinMover = (hacer) => {
    const alto = () => {
      const el = elDe(gatillo);
      return $("main").contains(el) ? el.getBoundingClientRect().top : NaN;
    };
    const antes = alto();
    hacer();
    hoja().scrollTop += alto() - antes || 0;
  };
  /* Where one thing can go after another. */
  const HUECOS =
    "li, .tarea, .ficha > div, [data-cosa], .sube, .sitio, #casa, #compra > div, #pie";
  const avisar = (texto) => {
    hecho = texto;
    const sirve = B.ultimos()[0]?.texto === texto;
    /* How much is left is said by the thing itself, in its place. */
    poner(
      caja,
      P.aviso(texto.replace(/ (Ahora hay|No queda nada).*$/, ""), {
        deshacer: sirve,
      }).replace(
        /<\/div>$/,
        '<button type="button" data-hacer="callar" data-id="">Vale</button></div>',
      ),
    );
    caja.hidden = !texto;
    const mano = document.activeElement;
    /* With height for it, a strip that is always there. */
    if (!suelta()) {
      $("#pie").append(caja);
      if (texto && $("main").contains(mano))
        mano.scrollIntoView({ block: "nearest" });
      return;
    }
    /* Without it, beside what one is looking at: what did it, or where one has
       just arrived. Under it if it can be seen there, and if not over it. */
    caja.remove();
    caja.classList.remove("ajeno");
    let junto = [elDe(gatillo), mano].find(aLaVista);
    if (!texto || !junto) return $("#pie").append(caja);
    if ($("#campo").contains(junto)) {
      if (talla === "minima") return $("#campo").append(caja);
      /* On its side the field is the one line that stays: the strip goes in the
         sheet, as near to the field as it fits. */
      junto = [
        ...hoja().querySelectorAll("button, h2, h3, li > :last-child"),
      ].findLast(aLaVista);
      if (!junto) return $("#pie").append(caja);
      caja.classList.add("ajeno");
    }
    while (!junto.parentElement.matches(HUECOS)) junto = junto.parentElement;
    const antes = junto.getBoundingClientRect().top;
    const { top, bottom } = marcoDe(junto);
    const cabe = () => {
      hoja().scrollTop += junto.getBoundingClientRect().top - antes;
      const r = caja.getBoundingClientRect();
      return r.top >= top && r.bottom <= bottom;
    };
    junto.after(caja);
    if (cabe()) return;
    /* Wide enough for its parts to lie side by side, a row is not split. */
    const fila = talla === "tumbado" && junto.closest("li");
    if (fila) fila.prepend(caja);
    else junto.before(caja);
    if (cabe()) return;
    junto.after(caja);
    if (!cabe()) caja.scrollIntoView({ block: "nearest" });
  };

  /* The card that opens goes up. What is in it goes under its stuck title. */
  const subir = (suave) => {
    const id = ahora.cosa
      ? `[data-cosa="${ahora.cosa}"]`
      : ahora.sitio === null
        ? null
        : `[data-lugar="${ahora.sitio || "sin"}"]`;
    const el = id && $(`#casa ${id}`);
    const caja = $("#casa");
    if (!el) return caja.scrollTo(0, 0);
    /* The code is read beside its button, and on a desk a thing beside the other
       columns: only as much as it needs. */
    if (
      ahora.cosa === "codigo" ||
      (ahora.cosa && el.closest(".mesa") && talla === "mesa")
    )
      return el.scrollIntoView({ block: "nearest" });
    /* An open paper on a desk is not a box: what one sees of it is the row of edges. */
    const marco = el.closest(".lisas") ? $(".cabeza", caja) : el;
    if (talla === "minima") return marco.scrollIntoView();
    const pegado = [...caja.querySelectorAll(".esta > .tapa")].filter(
      (x) => getComputedStyle(x).position === "sticky",
    );
    const dentro = el.closest(".esta");
    const tapa =
      pegado.find((x) => dentro !== el && x.parentElement === dentro)
        ?.offsetHeight ?? 0;
    caja.scrollTo({
      top:
        caja.scrollTop +
        marco.getBoundingClientRect().top -
        caja.getBoundingClientRect().top -
        tapa,
      behavior:
        suave && !matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "smooth"
          : "auto",
    });
  };

  /* ---- Coming and going ----
     Whatever opens is one step of the browser's Atrás, and closing it is that
     step back: to the same point, with the hand on what opened it. */
  history.scrollRestoration = "manual";
  let n = history.state?.n ?? 0;
  const rutas = [];
  const puntos = [];
  let buscando = false;
  let llegada = 0;

  const clave = (el) => {
    if (!el || el === document.body) return null;
    const f = el.form;
    if (f?.dataset.hacer)
      return `form[data-hacer="${f.dataset.hacer}"][data-id="${f.dataset.id}"] ${el.name ? `[name="${el.name}"]` : "button"}`;
    if (el.id) return `#${el.id}`;
    if (el.dataset.hacer)
      return `${el.tagName}[data-hacer="${el.dataset.hacer}"][data-id="${el.dataset.id}"]`;
    return el.getAttribute("href")
      ? `a[href="${el.getAttribute("href")}"]`
      : null;
  };
  const apuntarPunto = () =>
    (puntos[n] = {
      casa: $("#casa").scrollTop,
      compra: $("#compra").scrollTop,
      ventana: scrollY,
      foco: clave(document.activeElement),
    });
  const llegar = (punto) => {
    const antes = ahora;
    ahora = leer();
    rutas[n] = location.hash || "#/";
    fijar();
    if (antes.sitio !== ahora.sitio && talla !== "mesa")
      estrena = padreDe(ahora.sitio);
    pintar();
    estrena = null;
    llegada = performance.now();
    situar(punto, antes);
    avisar(hecho);
  };
  const situar = (punto, antes) => {
    if (punto) {
      $("#casa").scrollTop = punto.casa;
      $("#compra").scrollTop = punto.compra;
      scrollTo(0, punto.ventana);
      const el = elDe(punto.foco) ?? titular();
      enfocar(el);
      return el.scrollIntoView({ block: "nearest" });
    }
    /* With everything in the flow, a sheet begins at its title. */
    if (talla === "minima" && ahora.sitio === null) titular().scrollIntoView();
    else if (ahora.hoja === "casa") subir(antes.hoja === "casa");
    else $(ahora.hoja === "compra" ? "#compra" : "#casa").scrollTop = 0;
    enfocar(
      $(`#casa [data-hacer="cosa"][data-id="${ahora.cosa}"]`) ??
        (ahora.sitio === null
          ? null
          : $(
              `#casa [data-hacer="abrir"][data-id="${ahora.sitio || "sin"}"]`,
            )) ??
        titular(),
    );
    if (!$("main").contains(document.activeElement)) enfocar(titular());
  };
  const ir = (d, cambia = buscando || ahora.hoja === "todo") => {
    if (!cambia) {
      apuntarPunto();
      n++;
    }
    buscando = false;
    abiertas = [];
    history[cambia ? "replaceState" : "pushState"]({ n }, "", d);
    responder();
    llegar();
  };
  /* Back to the last place that was not this one. */
  const salirDe = (esta, si) => {
    let k = n;
    while (k >= 0 && rutas[k] !== undefined && esta(leer(rutas[k]))) k--;
    if (k >= 0 && rutas[k] !== undefined) history.go(k - n);
    else ir(si, true);
  };
  const cerrar = () => {
    if (n > 0 && rutas[n - 1] !== undefined) history.back();
    else ir(ahora.cosa ? dir(ahora.sitio) : "#/", true);
  };
  addEventListener("popstate", (e) => {
    if (location.hash && !location.hash.startsWith("#/")) return;
    /* An address written by hand is one step more. */
    if (e.state?.n === undefined) {
      n++;
      history.replaceState({ n }, "");
      return llegar();
    }
    n = e.state.n;
    const mismo =
      (location.hash || "#/") === rutas[n] &&
      JSON.stringify(leer()) === JSON.stringify(ahora);
    buscando = Boolean(e.state.busca);
    responder();
    const antes = abiertas;
    abiertas = e.state.abiertas ?? [];
    if (!mismo) return llegar(puntos[n]);
    for (const d of correcciones()) {
      if (!d.open || abiertas.includes(deQue(d))) continue;
      d.open = false;
      if (deQue(d) !== antes.at(-1)) continue;
      enfocar($("summary", d));
      d.scrollIntoView({ block: "nearest" });
    }
  });
  /* To put a line right is one step more, and closing it is that step back. */
  const corregir = (d) => {
    const id = deQue(d);
    if (!d.open) {
      apuntarPunto();
      n++;
      rutas[n] = location.hash || "#/";
      abiertas = [...abiertas, id];
      history.pushState({ n, abiertas }, "");
      d.open = true;
    } else if (abiertas.at(-1) === id && !buscando) history.back();
    else {
      d.open = false;
      quitar(id);
    }
  };
  const quitar = (id) => {
    if (!abiertas.includes(id)) return;
    const ultima = abiertas.at(-1) === id && !buscando;
    abiertas = abiertas.filter((x) => x !== id);
    if (ultima) history.back();
    else history.replaceState({ ...history.state, abiertas }, "");
  };

  /* ---- The field: it answers while one writes, over nothing ---- */

  const campo = $("#que");
  const llano = (s) =>
    s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const empieza = (texto, q) =>
    q.split(/\s+/).every((x) =>
      llano(texto)
        .split(/[\s,]+/)
        .some((y) => y.startsWith(x)),
    );
  /* By the beginning of a word. A kind of thing, only if it is written whole:
     "sal" is salt, and not what is kept under "Salud". */
  const buscar = (q) => {
    const hay = [
      ...B.productos()
        .filter(
          (p) =>
            empieza(`${p.nombre} ${p.marca ?? ""}`, q) ||
            llano(p.categoria) === q,
        )
        .map((p) => ({
          nombre: p.nombre,
          a: dir(p.lugar, p.id),
          fin: p.id,
          dice: B.situacion(p) === "nada" ? "No queda" : B.cantidad(p),
          donde: P.lugar(p.lugar),
          oido: `${p.nombre}, en ${B.lugar(p.lugar).nombre}`,
        })),
      ...B.lugares
        .filter((l) => empieza(l.nombre, q))
        .map((l) => ({
          nombre: l.nombre,
          a: dir(l.id),
          dice: C.cosas(B.deLugar(l.id).length),
          donde: P.lugar(l.id),
          oido: l.nombre,
        })),
      ...Object.entries(LISAS)
        .filter(([, [nombre, , , mas]]) => empieza(`${nombre} ${mas}`, q))
        .map(([id, [nombre, dibujo, dice]]) => ({
          nombre,
          a: dir(id),
          dice,
          donde: P.icono(dibujo),
          oido: nombre,
        })),
    ];
    return hay.sort(
      (a, b) => !llano(a.nombre).startsWith(q) - !llano(b.nombre).startsWith(q),
    );
  };
  const responder = () => {
    const texto = campo.value.trim();
    const hay = texto && buscando ? buscar(llano(texto)) : [];
    const caben = talla === "tumbado" ? 1 : 3;
    const mas = hay.length - caben;
    poner(
      $("#respuestas"),
      !texto || !buscando
        ? ""
        : hay.length
          ? `<ul aria-label="Está en casa">${hay
              .slice(0, caben)
              .map(
                (r) =>
                  `<li ${r.fin ? `data-fin="${r.fin}"` : ""}><a href="${r.a}"><span><b>${S(r.nombre)}</b>${P.oido(". ")}<small>${S(r.dice)}</small></span>${P.oido(". ")}${r.donde}</a></li>`,
              )
              .join(
                "",
              )}</ul>${mas > 0 ? `<p>Hay ${mas} más. Sigue escribiendo.</p>` : ""}`
          : `<p>En casa no hay «${S(texto)}». Con «Apuntar» va a la compra tal como lo has escrito.</p>`,
    );
    return hay;
  };
  let espera = 0;
  /* The way to the field goes past the rest of the house: what was open and is
     being looked at comes back into sight. */
  campo.addEventListener("focus", () => {
    const abierta = ahora.cosa && $(`#casa [data-cosa="${ahora.cosa}"]`);
    if (!visible(abierta) || talla === "minima") return;
    const [a, b] = [abierta, $("#casa")].map((x) => x.getBoundingClientRect());
    if (a.top > b.bottom - 96 || a.bottom < b.top + 96) subir(false);
  });
  campo.addEventListener("input", () => {
    const texto = campo.value.trim();
    if (texto && !buscando) {
      apuntarPunto();
      n++;
      rutas[n] = location.hash || "#/";
      history.pushState({ n, busca: true, abiertas }, "", rutas[n]);
      buscando = true;
    }
    const hay = responder();
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (texto)
        B.decir(
          hay.length
            ? `${hay.length === 1 ? "1 respuesta" : `${hay.length} respuestas`}. ${hay[0].oido}`
            : `En casa no hay ${texto}. Puedes apuntarlo.`,
        );
    }, 400);
  });
  /* Intro takes you to the answers; it chooses nothing and notes nothing. */
  $("#campo").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!campo.value.trim()) return;
    if (!buscando) campo.dispatchEvent(new Event("input"));
    $("#respuestas a")?.focus();
  });
  $("[data-apuntar]").addEventListener("click", () => {
    gatillo = "#que";
    /* As it was written: "pilas" is also the key of «Pilas AA», and a capital
       letter keeps it from being taken for it. */
    const escrito = campo.value.trim();
    const otra = B.producto(escrito);
    const texto = B.apuntar(
      otra && llano(otra.nombre) !== llano(escrito)
        ? escrito[0].toUpperCase() + escrito.slice(1)
        : escrito,
    );
    campo.focus({ preventScroll: true });
    if (!texto) {
      B.decir("Escribe qué quieres apuntar.");
      return hecho || avisar("Escribe qué quieres apuntar.");
    }
    campo.value = "";
    avisar(texto);
    if (buscando) history.back();
  });

  /* ---- The hand ---- */

  const HACER = {
    abrir: (id) => {
      const real = id === "sin" ? "" : id;
      if (!abierta(padreDe(real)))
        return ir(dir(real), ahora.sitio !== null || ahora.hoja === "todo");
      salirDe(
        (r) =>
          r.hoja === "casa" &&
          r.sitio !== null &&
          padreDe(r.sitio) === padreDe(real),
        "#/",
      );
    },
    cosa: (id) => {
      if (ahora.cosa === id)
        return salirDe(
          (r) => r.cosa === id,
          talla === "mesa" && ahora.sitio !== "traigo"
            ? "#/"
            : dir(ahora.sitio),
        );
      ir(dir(B.producto(id)?.lugar ?? "traigo", id), ahora.cosa !== null);
    },
    foto: () => {
      if (ahora.cosa !== "ticket") HACER.cosa("ticket");
      B.decir("Ticket leído. Revisa las líneas.");
    },
    codigo: () => {
      if (ahora.cosa !== "codigo") HACER.cosa("codigo");
      B.decir("Leído: café molido");
    },
    colocar: (id) => {
      if (guardadas.has(id)) return;
      guardadas.add(id);
      B.guardar(id, C.delCarro().find((x) => x.id === id).trae);
    },
    cerrar,
    callar: () => {
      sinMover(() => avisar(""));
      enfocar(elDe(gatillo) ?? titular());
    },
    nada: () => B.decir("En esta maqueta no hace nada."),
  };
  let dedo = null;
  document.addEventListener(
    "click",
    (e) => {
      /* The same spot tapped twice by mistake: the second is for what was there. */
      const igual =
        e.detail &&
        dedo &&
        Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) < 24;
      if (e.detail) dedo = { x: e.clientX, y: e.clientY };
      if (igual && performance.now() - llegada < 400) {
        e.preventDefault();
        return e.stopPropagation();
      }
      const el = e.target.closest("button[data-hacer], input[data-hacer]");
      if (el && !/^(deshacer|callar)$/.test(el.dataset.hacer))
        gatillo = clave(el);
    },
    true,
  );
  document.addEventListener("click", (e) => {
    const resumen = e.target.closest(".corregir > summary");
    if (resumen) {
      e.preventDefault();
      return corregir(resumen.parentElement);
    }
    const el = e.target.closest("button[data-hacer]");
    if (el) return HACER[el.dataset.hacer]?.(el.dataset.id);
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const d = a.getAttribute("href");
    if (a.dataset.a) return enfocar(titular());
    if (d === (location.hash || "#/")) return enfocar(titular());
    /* From the list to the house is a step back, if one came from it. */
    if (a.closest("#otra") && d === "#/" && !buscando)
      return salirDe((r) => r.hoja === "compra", "#/");
    ir(d);
  });
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    e.preventDefault(); /* or the browser empties the field */
    const d = document.activeElement.closest("details[open]");
    if (buscando) {
      campo.focus({ preventScroll: true });
      history.back();
    } else if (d) {
      enfocar($("summary", d));
      corregir(d);
    } else if (caja.contains(document.activeElement)) HACER.callar();
    else if (ahora.hoja !== "casa" || ahora.sitio !== null) cerrar();
  });
  document.addEventListener("input", anotar);
  document.addEventListener("change", anotar);
  document.addEventListener(
    "submit",
    (e) => {
      if (e.target.dataset.hacer) gatillo = clave(document.activeElement);
    },
    true,
  );

  P.atender();
  B.alCambiar(({ que, id, texto }) => {
    if (que === "deshacer") {
      guardadas.delete(id);
      tocadas.delete(id);
    } else tocadas.add(id);
    for (const k of borradores.keys())
      if (k.split("|")[1] === String(id)) borradores.delete(k);
    quitar(String(id));
    /* It goes to its new place, and whoever was looking at it goes along. */
    const suyo =
      ahora.hoja === "casa" && ahora.cosa && B.producto(ahora.cosa)?.lugar;
    if (typeof suyo === "string" && suyo !== ahora.sitio) {
      hecho = que === "deshacer" ? "" : texto;
      return ir(dir(suyo, ahora.cosa), true);
    }
    /* If the control goes with what it did, the hand stays on that same thing,
       and not on whatever comes to its place. */
    const mano = document.activeElement;
    const era = clave(mano);
    const linea = [...document.querySelectorAll("#casa .linea")].indexOf(
      mano.closest("#casa .linea"),
    );
    const suya = mano.closest("[data-cosa]")?.dataset.cosa;
    const ficha = Boolean(mano.closest(".ficha"));
    sinMover(() => {
      pintar();
      if (
        era &&
        $("#casa").contains(document.activeElement) &&
        clave(document.activeElement) !== era
      ) {
        const el =
          linea >= 0
            ? $(
                ":is(h2, h3, h4)",
                document.querySelectorAll("#casa .linea")[linea],
              )
            : ((ficha ? $("#casa .ficha p.estado") : null) ??
              $(`#casa [data-hacer="cosa"][data-id="${suya}"]`) ??
              titular());
        enfocar(el);
        el.scrollIntoView({ block: "nearest" });
      }
      if (que === "deshacer") avisar("");
    });
    if (que !== "deshacer") avisar(texto);
    /* If it could not stay there, a hasty second tap is not for what is there now. */
    if (
      dedo &&
      !elDe(gatillo)?.contains(document.elementFromPoint(dedo.x, dedo.y))
    )
      llegada = performance.now();
    if (que !== "deshacer") return;
    const el = elDe(gatillo) ?? titular();
    enfocar(el);
    el.scrollIntoView({ block: "nearest" });
  });

  ahora = leer();
  rutas[n] = location.hash || "#/";
  abiertas = history.state?.abiertas ?? [];
  history.replaceState({ n, abiertas }, "");
  fijar();
  C.alMedir((t) => {
    talla = t;
    pintar();
    subir(false);
    avisar(hecho);
  });
  document.fonts.ready.then(() => subir(false));
})();
