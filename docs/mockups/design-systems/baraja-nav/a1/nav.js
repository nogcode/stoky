/**
 * Por su nombre: one field, where the thumb and the keyboard already are. What
 * is written in it turns a card up beside it: the thing with all that can be
 * done to it, a place, a sheet of the application. The sheet one was reading
 * stays where it was. Touched and left empty, the field lists everything.
 */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const V = window.VISTAS;
  const $ = (s) => document.querySelector(s);

  $("#pie").innerHTML =
    `<div id="palo"></div>` +
    `<a class="inicio" href="#/">${P.icono("casa")}<span>Inicio</span></a>` +
    `<form id="busca" role="search" novalidate><label for="q">¿Qué buscas?</label><div class="busca">${P.icono("lupa")}<input class="entrada" id="q" name="q" type="text" autocomplete="off" enterkeyhint="search" aria-describedby="q-p"></div><small class="oculto" id="q-p">Escribe el nombre de una cosa, de un lugar o de lo que quieres hacer.</small></form>` +
    `<button type="button" class="boton llano" id="cerrar" hidden>${P.icono("equis")}Cerrar</button>`;
  const pie = $("#pie");
  const campo = $("#q");
  const indice = $("#indice");
  const hoja = $("#hoja");
  const sale = $("#sale");
  const cerrar = $("#cerrar");

  /* Room at the side for the list of everything: wide, and not a phone on
     its side. */
  const ancha = () => V.ancho() >= 43.75 && V.alto() >= 30;
  /* Large text or a phone on its side: what is docked shrinks to one line. */
  const apretada = () => !ancha() && (V.ancho() <= 18 || V.alto() < 30);
  const aqui = () => location.hash || "#/";

  /* ---- What the field is doing -------------------------------------------- */

  let abierto = false;
  /* The card that is up, and the order the answers came in: it does not
     change under the finger while the same thing is written. */
  let arriba = null;
  let orden = [];
  /* The last three things named and used, the newest first. */
  let ultimas = [];
  /* What the card that is up answers. The field may be empty again by then:
     once something is done from the card, what was written has served. */
  const escrito = () => (abierto ? V.estado.q.trim() : "");
  /* Little height: the card comes before the other answers, and the sheet
     keeps a strip of its own over them. */
  const baja = () => !ancha() && (apretada() || V.alto() < 44);

  /* ---- Where one can go ------------------------------------------------------ */

  /* `[href, name, drawing, note, other words for it]`. */
  const destinos = () => [
    ["#/", "Inicio", "casa", "Lo que no puede esperar", "principio portada"],
    [
      "#/compra",
      "La compra",
      "cesta",
      `${B.lista().filter((i) => !i.marcado).length} por coger`,
      "lista tienda comprar apuntar",
    ],
    ["#/tickets", "Tickets", "ticket", V.notaTicket(), "foto recibo guardar"],
    [
      "#/cocina",
      "En la cocina",
      "olla",
      "Lo que hay que gastar, para verlo de lejos",
      "grande comer caduca",
    ],
    [
      "#/productos",
      "Productos",
      "balda",
      `${B.productos().length}, de la A a la Z`,
      "catalogo todo",
    ],
    ["#/precios", "Precios", "reloj", "Dónde sale mejor cada cosa", "barato"],
    ["#/escanear", "Escanear un código", "codigo", "", "barras camara"],
    [
      "#/cuenta",
      "Cuenta y apariencia",
      "persona",
      B.hogar,
      "paleta letra hogar ajustes",
    ],
  ];
  const irA = (lista) =>
    V.ul(
      lista.map(
        ([href, nombre, dibujo, nota]) =>
          `<li>${V.va(href, nombre, { nota, dibujo })}</li>`,
      ),
    );
  const o = (verbo = "") => ({
    fila: (p, x) => V.fila(p, { verbo, a: `#/producto/${p.id}`, ...x }),
    al: (id) => `#/lugar/${V.enRuta(id)}`,
  });
  /* A part that counts its own width: two of them go side by side on a desk. */
  const recinto = (html) => `<div class="recinto juntas">${html}</div>`;

  /* `[title, html, a note beside the title]`; without a title, the html
     brings its own. */
  const PAGINAS = {
    "": () => [
      "Inicio",
      ancha()
        ? `<div class="dos">${recinto(V.urgentes(o("usar")))}${recinto(V.faltan(o("apuntar")))}</div>`
        : /* The first screen holds what cannot wait and what is going on
             outside the house; the rest is one tap on the field away. */
          V.urgentes(o("usar"), { hasta: 3, mas: "#/cocina" }) +
          `<div>${irA(destinos().slice(1, 3))}</div>` +
          V.seccion("Lugares", V.lugares(o())),
      `${B.hogar}, ${B.hoy.diaSemana} ${B.hoy.dia} de ${B.hoy.mes}`,
    ],
    compra: () => [
      "La compra",
      `<div class="dos">${recinto(V.compra())}${recinto(V.faltan(o("apuntar"), { fuera: true }))}</div>`,
    ],
    tickets: () => ["Tickets", V.ticket()],
    cocina: () => ["En la cocina", V.cocina(o("usar"))],
    productos: () => ["", V.catalogo(o("contar"), { nivel: 1 })],
    precios: () => [
      "Precios",
      V.precios() +
        `<div>${V.va("#/productos", "Todos los productos", { dibujo: "balda" })}</div>`,
    ],
    escanear: () => ["Escanear", V.escaner((id) => `#/producto/${id}`)],
    cuenta: () => ["Cuenta", V.cuenta()],
    lugar: (id) => ["", V.lugar(V.deRuta(id ?? ""), o("contar"), { nivel: 1 })],
    producto: (id) => ["", V.producto(id, { nivel: 1, al: o().al })],
  };

  /* ---- What a name answers ----------------------------------------------------- */

  const TEMAS = { dark: "oscuro", light: "claro" };
  /* Needs a look: it is what one is most likely to be naming. */
  const urge = (p) =>
    (p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7) ||
    (p.minimo !== null && p.stock < p.minimo);
  const hay = (p) =>
    p.minimo !== null && p.stock < p.minimo
      ? `${B.num(p.stock)} de ${B.cantidad(p, p.minimo)}`
      : B.cantidad(p);
  /* Everything that has a name: `{ clave, nombre, mas, nota, lugar | dibujo }`,
     and `alias` for another name it goes by. */
  const entradas = () => [
    ...B.productos().map((p) => ({
      clave: `p:${p.id}`,
      nombre: p.nombre,
      mas: [p.marca, p.categoria, B.lugar(p.lugar).camino].join(" "),
      nota: `${B.lugar(p.lugar).camino}. ${hay(p)}`,
      lugar: p.lugar,
      ojo: urge(p),
    })),
    ...B.lugares.map((l) => ({
      clave: `l:${l.id}`,
      nombre: l.nombre,
      mas: l.camino,
      /* By its suit too: "copas" is the fridge, its drawer and the medicine. */
      alias: `${B.PALOS[l.palo].nombre} ${B.PALOS[l.palo].guarda}`,
      nota: V.notaLugar(l.id),
      lugar: l.id,
    })),
    ...destinos().map(([href, nombre, dibujo, nota, mas]) => ({
      clave: `h:${href}`,
      nombre,
      mas,
      nota,
      dibujo,
    })),
    ...Object.entries(TEMAS).map(([id, nombre]) => ({
      clave: `t:${id}`,
      nombre: `Tema ${nombre}`,
      mas: "apariencia",
      nota: "Apariencia",
      dibujo: "mandos",
    })),
  ];
  /* Not in the house: it can always be noted as it was written. */
  const talCual = () => ({
    clave: "n:",
    nombre: `«${V.estado.q.trim()}»`,
    nota: "Tal cual, para la lista",
    lugar: "",
  });
  /* How well a name answers: it begins so, a word of it does, it has it
     inside, or only its brand, its kind or its place do. */
  const grado = ({ nombre, mas, alias = "" }, palabras) => {
    const n = V.llano(nombre);
    const todas = (t) => palabras.every((x) => t.includes(x));
    if (n.startsWith(palabras.join(" "))) return 0;
    if (!todas(n))
      return alias && todas(V.llano(alias))
        ? 2
        : todas(`${n} ${V.llano(mas)}`)
          ? 3
          : -1;
    const trozos = n.split(/\s+/);
    return palabras.every((x) => trozos.some((t) => t.startsWith(x))) ? 1 : 2;
  };
  const ordenar = (q) => {
    const palabras = V.llano(q).split(/\s+/).filter(Boolean);
    if (!palabras.length) return [];
    const lista = entradas()
      .map((e) => ({ ...e, grado: grado(e, palabras) }))
      .filter((e) => e.grado >= 0);
    const justa = lista.some(
      (e) => e.clave[0] === "p" && V.llano(e.nombre) === palabras.join(" "),
    );
    /* After what is called so, and before what only has it in its kind:
       "sal" is salt, not the paracetamol. */
    if (!justa) lista.push({ ...talCual(), grado: 2.5 });
    const peso = (e) => (ultimas.includes(e.clave) ? 0 : e.ojo ? 1 : 2);
    lista.sort(
      (a, b) =>
        a.grado - b.grado ||
        peso(a) - peso(b) ||
        a.nombre.localeCompare(b.nombre, "es"),
    );
    /* The first eight, and the way to note it as it is, always. */
    return lista
      .filter((e, i) => i < 8 || e.clave === "n:")
      .map((e) => e.clave);
  };
  const respuestas = () => {
    const todas = [...entradas(), talCual()];
    return orden.map((c) => todas.find((e) => e.clave === c)).filter(Boolean);
  };

  /* The card that comes up: the frame of the deck, with the line of the place
     where the thing is kept. */
  const marco = (lugar, dentro, { fin = "", nueva = false } = {}) => {
    const suyo = lugar !== null;
    return `<section class="marco sale ${nueva ? "corta recien" : ""}" ${suyo ? `data-palo="${B.lugar(lugar).palo}"` : ""} ${fin ? `data-fin="${fin}"` : ""} aria-labelledby="sale-t">${suyo ? P.pinta(lugar) : ""}<div class="dentro">${dentro}</div>${suyo ? P.pinta(lugar, "pie") : ""}</section>`;
  };
  const CARTAS = {
    p: (id, n, x) => {
      const p = B.producto(id);
      const uno = B.cantidad(p, 1);
      const algo = B.cantidad(p, Math.min(1, p.stock || 1));
      const de = ` de «${p.nombre}»`;
      const enLista = B.lista().some((i) => i.id === p.id && !i.marcado);
      return marco(
        p.lugar,
        `<h${n} id="sale-t"><a href="#/producto/${p.id}">${P.seguro(p.nombre)}</a></h${n}>` +
          `<p class="suave">${[p.marca, hay(p)].filter(Boolean).map(P.seguro).join(". ")}</p>` +
          `<div class="datos">${P.lugar(p.lugar)}${B.situacion(p) === "bien" ? "" : P.deStock(p)}${p.stock > 0 && p.caducaEn !== null ? P.deCaducidad(p) : ""}</div>` +
          /* Each verb keeps its spot whatever happens: used up, it is there
             and cannot be pressed. */
          `<div class="verbos">${P.boton(`He usado ${algo}`, { hacer: "usar", id: p.id, dicho: `He usado ${algo}${de}`, atributos: p.stock > 0 ? "" : "disabled" })}${P.boton(`Guardar ${uno}`, { hacer: "guardar", id: p.id, dicho: `Guardar ${uno}${de}` })}${enLista ? '<p class="estado bien">Ya en la lista</p>' : P.boton("Añadir a la lista", { hacer: "apuntar", id: p.id, dicho: `Añadir a la lista: «${p.nombre}»` })}</div>`,
        { fin: p.id, ...x },
      );
    },
    l: (id, n, x) => {
      const l = B.lugar(id);
      return marco(
        l.id,
        `<div class="con-dibujo">${P.simbolo(l.id)}<h${n} id="sale-t">${l.camino}</h${n}></div><p class="suave">${V.notaLugar(l.id)}</p>${V.va(`#/lugar/${V.enRuta(l.id)}`, `Abrir: ${l.nombre}`)}`,
        x,
      );
    },
    h: (href, n, x) => {
      const [, nombre, dibujo, nota] = destinos().find((d) => d[0] === href);
      return marco(
        null,
        `<h${n} id="sale-t">${nombre}</h${n}>${nota ? `<p class="suave">${nota}</p>` : ""}${V.va(href, `Ir a: ${nombre}`, { dibujo })}`,
        x,
      );
    },
    t: (id, n, x) =>
      marco(
        null,
        `<h${n} id="sale-t" tabindex="-1">Tema ${TEMAS[id]}</h${n}><div class="verbos">${window.Ajustes.estado.tema === id ? '<p class="estado bien">Ya está puesto</p>' : `<button type="button" class="boton" data-v="tema" value="${id}">Poner el tema ${TEMAS[id]}</button>`}</div>`,
        x,
      ),
    n: (_, n, x) => {
      const q = V.estado.q.trim();
      const enLista = B.lista().some(
        (i) => !i.marcado && V.llano(i.nombre) === V.llano(q),
      );
      return marco(
        "",
        `<h${n} id="sale-t">«${P.seguro(q)}»</h${n}><p>${orden[0] === "n:" ? "No hay nada en casa que se llame así." : "Como lo has escrito, sin que sea ninguna de las cosas de casa."}</p><div class="verbos">${enLista ? '<p class="estado bien">Ya en la lista</p>' : P.boton(`Apuntar «${q}» en la lista`, { hacer: "apuntar", id: V.talCual(q) })}</div>`,
        x,
      );
    },
  };
  /* The others, by their edge: a tap turns that one up instead. */
  const canto = (e) => {
    const suyo = e.lugar !== undefined;
    return `<li><button type="button" class="carta canto" data-v="sacar" value="${P.seguro(e.clave)}" ${suyo ? `data-palo="${B.lugar(e.lugar).palo}"` : ""} ${e.clave === arriba ? 'aria-current="true"' : ""}>${suyo ? P.pinta(e.lugar) : ""}<span class="cara">${suyo ? P.simbolo(e.lugar) : P.icono(e.dibujo)}<span class="canto-n">${P.seguro(e.nombre)}</span>${P.oido(". ")}<small>${P.seguro(e.nota)}</small></span></button></li>`;
  };
  let pintada = "";
  const pintarSale = () => {
    const lista = respuestas();
    sale.tabIndex = -1;
    if (!escrito() || !lista.length) return P.poner(sale, "");
    const e = lista.find((x) => x.clave === arriba) ?? lista[0];
    arriba = e.clave;
    const n = 2;
    const nueva = pintada !== `${escrito()}|${arriba}`;
    pintada = `${escrito()}|${arriba}`;
    P.poner(
      sale,
      `<h${n} class="oculto">Has escrito «${P.seguro(escrito())}»</h${n}>` +
        CARTAS[arriba[0]](arriba.slice(2), n + 1, { nueva }) +
        (lista.length > 1
          ? `<div class="resto"><h${n + 1} class="sub">${lista.length} respuestas</h${n + 1}><ul class="cantos">${lista.map(canto).join("")}</ul></div>`
          : ""),
    );
    /* Nothing in it to stop at, and it may scroll: then it is the stop. */
    if (!sale.querySelector("a[href], button:not(:disabled)"))
      sale.tabIndex = 0;
  };
  const nombreDe = (clave) =>
    respuestas().find((e) => e.clave === clave)?.nombre ?? "";
  const recordar = (clave) => {
    if (!"plh".includes(clave[0])) return;
    ultimas = [clave, ...ultimas.filter((c) => c !== clave)].slice(0, 3);
  };

  /* ---- The page --------------------------------------------------------------- */

  /* The browser's own way back knows each step by its number: where one was
     in it, and what sheet it was. */
  let n = 0;
  const puntos = new Map();
  const hojas = new Map();
  const paso = () => ({
    n,
    abierto,
    q: V.estado.q,
    campo: campo.value,
    arriba,
  });
  const apuntarPaso = () => history.replaceState(paso(), "");
  const guardarPunto = () =>
    puntos.set(n, {
      top: hoja.scrollTop,
      foco: document.activeElement?.closest?.("main a")?.getAttribute("href"),
    });

  /* What is done stays as tall as it was until the person moves on. */
  const altos = new Map();
  const filas = (id, clase) => {
    const suyo = CSS.escape(String(id));
    return [...hoja.querySelectorAll(`li.${clase}`)].filter((li) =>
      li.querySelector(`[data-id="${suyo}"], a[href="#/producto/${suyo}"]`),
    );
  };

  /* The place of the sheet one is on, if it is one or a thing kept in one. */
  let enLugar;
  const mostrar = () => {
    const todo = abierto && !escrito() && !ancha();
    /* The line over the field is the one of that place: it says where one is
       without a word more. Not while a card is up, which has its own. */
    const suya = enLugar !== undefined && !abierto;
    $("#palo").innerHTML = suya ? P.pinta(enLugar) : "";
    if (suya) pie.dataset.palo = B.lugar(enLugar).palo;
    else delete pie.dataset.palo;
    indice.hidden = !(ancha() || todo);
    hoja.hidden = todo;
    sale.hidden = !escrito();
    cerrar.hidden = !abierto;
    document.body.classList.toggle("buscando", abierto);
    const donde = todo ? "Ir a" : (hojas.get(n)?.titulo ?? "Stoky");
    document.title = `${donde}. Stoky`;
  };

  const pintar = () => {
    document.body.classList.toggle("ancha", ancha());
    document.body.classList.toggle("apretada", apretada());
    document.body.classList.toggle("baja", baja());
    campo.placeholder = V.ancho() <= 18 ? "¿Qué buscas?" : "Por ejemplo: leche";
    const [que = "", id] = V.ruta();
    const [titulo, html, nota] = (PAGINAS[que] ?? PAGINAS[""])(id);
    /* The way back: to the sheet one came from, at the point one left it. */
    let antes = n - 1;
    while (hojas.get(antes)?.hash === aqui()) antes--;
    const de = hojas.get(antes);
    const vuelta =
      aqui() === "#/"
        ? ""
        : `<div class="vuelta">${V.atras(de?.hash ?? "#/", `Volver a: ${de?.titulo ?? "Inicio"}`).replace("<a ", `<a ${de ? `data-pasos="${n - antes}"` : ""} `)}${(de?.hash ?? "#/") === "#/" ? "" : `<a class="suelto solo-apretada" href="#/">Inicio</a>`}</div>`;
    /* From anywhere in a sheet, the field is one step back and not the whole
       list of everything away. */
    P.poner(
      hoja,
      `<a class="salto" href="#q">Ir a la casilla</a>${vuelta}${titulo ? `<div class="cab"><h1>${titulo}</h1>${nota ? `<p class="suave">${nota}</p>` : ""}</div>` : ""}${html}`,
    );
    for (const [clave, alto] of altos) {
      const [clase, suyo, k] = clave.split("|");
      const li = filas(suyo, clase)[k];
      if (li) li.style.minHeight = `${alto}px`;
    }
    hojas.set(n, {
      hash: aqui(),
      titulo: hoja.querySelector("h1")?.textContent ?? "Stoky",
    });

    /* With room the way home is right above, beside the field: not twice. */
    const sitios = `<h2 class="sub">Lugares</h2>${V.lugares(o())}`;
    const lista = irA(destinos().slice(ancha() ? 1 : 0));
    const todas = entradas();
    const ultimo = ultimas.length
      ? `<h2 class="sub">Lo último que has nombrado</h2>${V.ul(
          ultimas.map((c) => {
            const e = todas.find((x) => x.clave === c);
            const href = {
              p: `#/producto/${c.slice(2)}`,
              l: `#/lugar/${V.enRuta(c.slice(2))}`,
              h: c.slice(2),
            }[c[0]];
            return e
              ? `<li>${V.va(href, e.nombre, { nota: e.nota })}</li>`
              : "";
          }),
        )}`
      : "";
    /* On a phone the field is at the foot and its keyboard leaves in sight
       only what is right above it: the places first, and it opens at its end. */
    P.poner(
      indice,
      (ancha()
        ? lista + ultimo + sitios
        : `<h1 class="pregunta">Ir a</h1>${sitios}<h2 class="sub">Lo demás</h2>${lista}${ultimo}`
      ).replaceAll(`href="${aqui()}"`, `href="${aqui()}" aria-current="page"`),
    );
    if (aqui() === "#/") $(".inicio").setAttribute("aria-current", "page");
    else $(".inicio").removeAttribute("aria-current");

    enLugar = { lugar: V.deRuta(id ?? ""), producto: B.producto(id)?.lugar }[
      que
    ];
    pintarSale();
    mostrar();
  };

  /* ---- Opening and closing the field ------------------------------------------- */

  const abrir = () => {
    if (abierto || (ancha() && !campo.value.trim())) return;
    guardarPunto();
    abierto = true;
    V.estado.q = campo.value;
    orden = ordenar(V.estado.q);
    arriba = null;
    /* A step of its own: the browser's Atrás closes it before it leaves. */
    hojas.set(n + 1, hojas.get(n));
    n += 1;
    history.pushState(paso(), "");
    vista = `${aqui()}|${n}|${abierto}`;
    pintarSale();
    mostrar();
    if (!ancha() && !escrito()) indice.scrollTop = indice.scrollHeight;
  };
  /* Where the keyboard is left when it closes: "campo" or "hoja". */
  let alCerrar = "";
  const cerrarlo = (donde) => {
    if (!abierto) return;
    alCerrar = donde;
    history.back();
  };

  /* A step was taken, by a link or by the browser. */
  let vista = "";
  let avisos = 0;
  const llega = () => {
    const e = history.state;
    if (`${aqui()}|${e?.n}|${Boolean(e?.abierto)}` === vista) return;
    const antes = hojas.get(n)?.hash;
    const otra = aqui() !== antes;
    const nuevo = e?.n === undefined;
    guardarPunto();
    /* The sheet that stayed in sight under the card is where it was left. */
    const quieta = otra || hoja.hidden ? null : hoja.scrollTop;
    if (nuevo) {
      n += 1;
      abierto = false;
      arriba = null;
    } else {
      n = e.n;
      abierto = Boolean(e.abierto);
      arriba = e.arriba ?? null;
    }
    /* What was written is not lost by closing: it goes when the page does. */
    if (abierto) campo.value = e.campo ?? e.q;
    else if (otra) campo.value = "";
    V.estado.q = abierto ? e.q : campo.value;
    orden = ordenar(V.estado.q);
    if (nuevo) apuntarPaso();
    vista = `${aqui()}|${n}|${abierto}`;
    if (otra) {
      toque.firma = "";
      V.soltar();
      altos.clear();
      /* The undo outlives one change of page, and not two. */
      if (++avisos > 1) V.avisar("");
    }
    pintar();
    if (nuevo) return V.llegar(hoja);
    const p = puntos.get(n);
    hoja.scrollTop = quieta ?? p?.top ?? 0;
    const enlace =
      p?.foco &&
      [
        ...document.querySelectorAll(`main a[href="${CSS.escape(p.foco)}"]`),
      ].find((a) => a.checkVisibility());
    const f = document.activeElement;
    const perdido = !f || f === document.body || !f.checkVisibility();
    if (alCerrar === "campo") campo.focus();
    else if (enlace && !alCerrar) enlace.focus({ preventScroll: true });
    else if (alCerrar || perdido)
      (hoja.hidden ? (sale.hidden ? indice : sale) : hoja).focus({
        preventScroll: true,
      });
    alCerrar = "";
  };

  campo.addEventListener("click", () => {
    const estaba = abierto;
    /* Touched and empty, it lists everything: also with the card of what was
       just done still up. */
    if (estaba && !campo.value && V.estado.q) {
      V.estado.q = "";
      orden = [];
      arriba = null;
      pintarSale();
      mostrar();
      apuntarPaso();
      if (!ancha()) indice.scrollTop = indice.scrollHeight;
      return;
    }
    abrir();
    /* Opened again with what was written: the next key writes over it. */
    if (!estaba && abierto && campo.value) campo.select();
  });
  campo.addEventListener("input", () => {
    V.estado.q = campo.value;
    orden = ordenar(V.estado.q);
    arriba = null;
    if (!abierto) abrir();
    if (!abierto) return;
    pintarSale();
    mostrar();
    apuntarPaso();
    if (!escrito()) return;
    /* Heard as well as seen (4.1.3). */
    B.decir(
      `${V.varios(orden.length, "respuesta", "respuestas")}. Sale: ${nombreDe(arriba)}${arriba === "n:" ? ", que no está en casa" : ""}.`,
    );
  });
  /* Intro: to the card that came up, and the phone's keyboard out of its way.
     It does nothing to the thing: that is what the card's verbs are for. */
  $("#busca").addEventListener("submit", (e) => {
    e.preventDefault();
    abrir();
    const t = sale.hidden ? null : $("#sale-t");
    if (!t) return;
    t.tabIndex = -1;
    (t.querySelector("a") ?? t).focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && e.target === campo) abrir();
    if (e.key === "Escape") cerrarlo("campo");
  });
  cerrar.addEventListener("click", () => cerrarlo("hoja"));

  /* The row that was last touched: the one to keep under the finger. And
     whether the last thing touched was in the card. */
  let tocada = null;
  let enCarta = false;
  for (const tipo of ["pointerdown", "keydown"])
    document.addEventListener(
      tipo,
      (e) => {
        tocada = e.target.closest?.("#hoja li") ?? null;
        enCarta = Boolean(e.target.closest?.("#sale"));
      },
      true,
    );
  /* Done from the card: what was written has served, like a message that was
     sent. The next thing written is another question, not more of this one. */
  const servido = () => {
    if (!enCarta || !abierto) return;
    campo.value = "";
    apuntarPaso();
  };

  /* A second tap in the same spot, on something that was not there at the
     first, was meant for what was there: Cerrar gone and the field in its
     place, a verb and the Deshacer that came up under it. */
  const firma = (el) =>
    [
      el.tagName,
      el.dataset.hacer,
      el.dataset.id,
      el.dataset.v,
      el.form?.dataset.hacer,
      el.form?.dataset.id,
      el.type,
      el.type === "radio" ? el.value : "",
      el.getAttribute("href"),
    ].join("|");
  const toque = { firma: "", t: 0, x: 0, y: 0 };
  document.addEventListener(
    "click",
    (e) => {
      /* A keyboard's click has no place, and is never a slip of this kind. */
      if (!e.detail) return;
      const el =
        e.target.closest("label")?.control ??
        e.target.closest("a[href], button, input, select, textarea");
      const suya = el ? firma(el) : "";
      const mismo =
        e.timeStamp - toque.t < 350 &&
        Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 24;
      if (mismo && toque.firma && suya && suya !== toque.firma) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      Object.assign(toque, {
        firma: suya,
        t: e.timeStamp,
        x: e.clientX,
        y: e.clientY,
      });
    },
    true,
  );

  document.addEventListener("click", (e) => {
    const salto = e.target.closest(".salto");
    if (salto) {
      e.preventDefault();
      if (salto.hash === "#q") return campo.focus();
      const donde = hoja.hidden ? (sale.hidden ? indice : sale) : hoja;
      const titulo = donde.querySelector("h1") ?? donde;
      titulo.tabIndex = -1;
      return titulo.focus();
    }
    const otro = e.target.closest('[data-v="sacar"]');
    if (otro) {
      arriba = otro.value;
      pintarSale();
      apuntarPaso();
      return B.decir(`Sale: ${nombreDe(arriba)}.`);
    }
    const tema = e.target.closest('[data-v="tema"]');
    if (tema) {
      window.Ajustes.aplicar({ tema: tema.value });
      servido();
      pintarSale();
      V.avisar(`El tema es ahora ${TEMAS[tema.value]}.`);
      avisos = 0;
      B.decir(`Tema ${TEMAS[tema.value]}.`);
      return $("#sale-t").focus();
    }
    const a = e.target.closest("a[href]");
    if (!a) return;
    if (a.closest("#sale")) recordar(arriba);
    if (a.dataset.pasos) {
      e.preventDefault();
      history.go(-a.dataset.pasos);
    } else if (a.getAttribute("href") === aqui() && abierto) {
      /* Where one already is: there is nowhere to go, only the field to
         leave. */
      e.preventDefault();
      cerrarlo("hoja");
    }
  });

  V.atender(pintar);
  /* Said and done, and everything where it was: the row under the finger,
     the keyboard on the thing it was on. */
  B.alCambiar(({ id }) => {
    avisos = 0;
    servido();
    const foco = document.activeElement;
    const dentro = foco?.closest?.("#hoja, #sale");
    const suya = dentro && firma(foco);
    if (dentro === sale) recordar(arriba);
    const li = tocada?.isConnected ? tocada : null;
    const clase = li?.classList[0];
    const k = li ? filas(id, clase).indexOf(li) : -1;
    const caja = li?.getBoundingClientRect();
    pintar();
    const ahora = k < 0 ? null : filas(id, clase)[k];
    if (ahora) {
      const clave = `${clase}|${id}|${k}`;
      altos.set(clave, Math.max(altos.get(clave) ?? 0, caja.height));
      ahora.style.minHeight = `${altos.get(clave)}px`;
      hoja.scrollTop += ahora.getBoundingClientRect().top - caja.top;
      /* The notice took its strip from the foot of the sheet: the row is not
         left behind it. */
      const sobra =
        ahora.getBoundingClientRect().bottom -
        hoja.getBoundingClientRect().bottom;
      if (sobra > 0) hoja.scrollTop += sobra;
      tocada = ahora;
    }
    /* Its control is gone: the keyboard stays on the thing, not on whatever
       took the control's place. */
    if (!suya || firma(document.activeElement) === suya) return;
    const titulo = (dentro === sale ? sale : ahora)?.querySelector(
      ":is(h1, h2, h3, h4) a",
    );
    (titulo ?? $("#hecho")).focus({ preventScroll: true });
  });
  addEventListener("popstate", llega);
  addEventListener("hashchange", llega);
  /* Rem by rem `vistas.js` draws again; the height counts here too. */
  let talla = "";
  addEventListener("resize", () => {
    if (talla !== (talla = `${ancha()}|${apretada()}|${baja()}`)) pintar();
  });

  n = history.state?.n ?? 0;
  apuntarPaso();
  vista = `${aqui()}|${n}|false`;
  talla = `${ancha()}|${apretada()}|${baja()}`;
  pintar();
})();
