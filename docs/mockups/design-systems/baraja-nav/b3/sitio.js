/* Cada cosa en su sitio: the whole application is one house, in one column of
   cards that never changes its order. A card opens where it is. */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const C = window.COMUN;
  const $ = (s) => document.querySelector(s);

  /* The walk: from the front door inwards, the papers in the last drawer. */
  const PASEO = ["nevera", "congelador", "despensa", "armario", "bano", "lavadero", "botiquin", "trastero", "garaje"];
  const orden = () => {
    const sueltos = B.lugares.filter((l) => !l.padre);
    const n = (l) => (PASEO.indexOf(l.id) + 1 || 50) + (l.id ? 0 : 50);
    return sueltos.sort((a, b) => n(a) - n(b));
  };
  const hijos = (id) => B.lugares.filter((l) => l.padre && l.padre === id);
  const PAPELES = {
    precios: ["Precios", "ticket", "De cada cosa, el más barato"],
    productos: ["Todos los productos", "balda", "De la A a la Z"],
    cuenta: ["Cuenta y hogar", "persona", "Noel"],
    aspecto: ["Aspecto", "mandos", "Claro, oscuro y letra"],
  };
  PAPELES.cuenta[2] = B.persona.nombre;

  let talla = "movil";
  /* `sitio`: the open card. `cosa`: the open thing. `hoja`: what is on top. */
  let ahora = { hoja: "casa", sitio: null, cosa: null };
  let ultimaCasa = "#/";
  let buscado = "";
  let estrena = null; /* the card that has just been opened */
  let puerta = { ticket: false, codigo: false };
  const guardadas = new Set();

  const leer = () => {
    const [a = "", b = ""] = decodeURIComponent(location.hash.slice(2)).split("/");
    if (a === "compra") return { ...ahora, hoja: "compra" };
    return { hoja: "casa", sitio: a === "sin" ? "" : a || null, cosa: b || null };
  };
  const dir = (sitio, cosa) =>
    `#/${sitio === null ? "" : sitio || "sin"}${cosa ? `/${cosa}` : ""}`;
  const padreDe = (id) => (id ? (B.lugar(id).padre ?? id) : id);

  /* ---- A thing, where it is kept ---- */

  const mando = (p, abierta) =>
    `<button type="button" class="nombre" data-hacer="cosa" data-id="${p.id}" aria-expanded="${abierta}" ${abierta ? `aria-label="Cerrar «${P.seguro(p.nombre)}»"` : ""}>${abierta ? "Cerrar" : P.seguro(p.nombre)}${P.icono(abierta ? "arriba" : "abajo")}</button>`;
  const entera = (p, nivel) =>
    `<li class="abierta" data-fin="${p.id}">${mando(p, true)}${P.ficha(p, { nivel })}${p.id === "leche" ? P.precios() : ""}</li>`;
  const cosa = (p, nivel) => {
    if (ahora.cosa === p.id) return entera(p, nivel);
    const con = (html) =>
      html.replace(/<h\d>.*?<\/h\d>/, `<h${nivel}>${mando(p, false)}</h${nivel}>`).replace("<li ", `<li data-fin="${p.id}" `);
    return con(P.fila(p, { verbo: "contar", lugar: false, nivel }));
  };
  const urge = (p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7;
  /* What cannot wait sticks out of its card, even when the card is closed. */
  const asoma = (p, nivel) =>
    `<li class="asoma ${p.caducaEn <= 0 ? "dorso" : ""}" ${/espinacas|pollo/.test(p.id) ? 'data-fin="comer"' : ""}><div><h${nivel}>${P.seguro(p.nombre)}</h${nivel}>${P.deCaducidad(p)}</div>${P.boton(`He usado ${B.cantidad(p, Math.min(1, p.stock))}`, { hacer: "usar", id: p.id, dicho: `He usado ${B.cantidad(p, Math.min(1, p.stock))} de «${p.nombre}»` })}</li>`;
  /* On a desk every card is open, so what is in order takes one line. */
  const renglon = (p, nivel) => {
    if (ahora.cosa === p.id) return entera(p, nivel);
    if (urge(p)) return asoma(p, nivel).replace(P.seguro(p.nombre), mando(p, false));
    const hay = p.minimo !== null && p.stock < p.minimo ? `${B.num(p.stock)} de ${B.cantidad(p, p.minimo)}` : B.cantidad(p);
    return `<li class="renglon" data-fin="${p.id}"><h${nivel}>${mando(p, false)}</h${nivel}><p><span class="suave">${hay}</span>${B.situacion(p) === "bien" ? "" : P.deStock(p)}</p></li>`;
  };

  const ul = (filas) => (filas.length ? `<ul>${filas.join("")}</ul>` : "");
  const vence = (a, b) => (urge(b) - urge(a)) || (urge(a) ? a.caducaEn - b.caducaEn : 0);
  /* `solo`: the things found, and no others. */
  const dentroDe = (id, abierto, nivel, solo) => {
    const suyas = (solo ?? B.productos()).filter((p) => p.lugar === id).sort(vence);
    const pinta = talla === "mesa" && !solo ? renglon : cosa;
    if (abierto) return suyas.length ? ul(suyas.map((p) => pinta(p, nivel))) : P.vacio("Aquí no hay nada guardado.");
    return ul(suyas.filter(urge).map((p) => asoma(p, nivel)));
  };

  /* ---- The cards ---- */

  const nota = (id) => {
    const suyas = B.deLugar(id);
    const faltan = suyas.filter((p) => B.situacion(p) !== "bien").length;
    return [C.cosas(suyas.length), faltan ? `${faltan} por reponer` : ""].filter(Boolean).join(", ");
  };
  const canto = (id, { dibujo, nombre, dice, abierto, fijo }) => {
    const cara = `${dibujo}<span>${nombre}</span>${P.oido(". ")}<small>${P.seguro(dice)}</small>`;
    return fijo
      ? `<h2 class="canto">${cara}</h2>`
      : `<h2><button type="button" class="canto" data-hacer="abrir" data-id="${id || "sin"}" aria-expanded="${abierto}">${cara}${P.icono(abierto ? "arriba" : "abajo")}</button></h2>`;
  };
  const carta = (l, { solo } = {}) => {
    const fijo = Boolean(solo) || talla === "mesa";
    const abierto = fijo || padreDe(ahora.sitio) === l.id;
    const inte = hijos(l.id).map((h) => {
      const suyas = dentroDe(h.id, abierto, 4, solo);
      if (solo && !suyas.includes("<ul>")) return "";
      const titulo = abierto
        ? P.seguro(h.nombre)
        : `<button type="button" class="sub" data-hacer="abrir" data-id="${h.id}" aria-expanded="false">${P.seguro(h.nombre)}${P.oido(". ")}<small>${C.cosas(B.deLugar(h.id).length)}</small>${P.icono("abajo")}</button>`;
      return `<div class="sitio" data-palo="${h.palo}" data-lugar="${h.id}">${P.pinta(h.id)}<h3>${titulo}</h3>${suyas}</div>`;
    });
    const fin = l.id === "bano" && abierto ? 'data-fin="bano"' : "";
    const dice = solo ? C.cosas(solo.filter((p) => padreDe(p.lugar) === l.id).length) : nota(l.id);
    return `<section class="sube ${abierto ? "esta" : ""} ${estrena === l.id ? "corta" : ""}" data-palo="${l.palo}" data-lugar="${l.id || "sin"}">${P.pinta(l.id)}${canto(l.id, { dibujo: P.simbolo(l.id), nombre: l.nombre, dice, abierto, fijo })}<div class="dentro ${talla === "mesa" ? "recinto" : ""}" ${fin}>${solo && !solo.some((p) => p.lugar === l.id) ? "" : dentroDe(l.id, abierto, 3, solo)}${inte.join("")}</div></section>`;
  };
  /* What is not a place carries no ink. */
  const lisa = (id, nombre, dibujo, dice, dentro) => {
    const abierto = ahora.sitio === id;
    return `<section class="sube lisa ${abierto ? "esta" : ""}" data-lugar="${id}">${canto(id, { dibujo: P.icono(dibujo), nombre, dice, abierto })}${abierto ? `<div class="dentro">${dentro()}</div>` : ""}</section>`;
  };

  const traigo = () => {
    const carro = C.delCarro().filter((p) => !guardadas.has(p.id));
    const faltan = B.ticket.pendientes;
    return `<div class="tarea" data-fin="ticket"><h3>El ticket</h3><div class="botones">${P.boton("Hacer una foto", { hacer: "foto", clase: "lleno", dibujo: "foto" })}${P.boton("Elegir un archivo", { hacer: "foto", id: "archivo" })}</div>
      <button type="button" class="nombre" data-hacer="ticket" data-id="" aria-expanded="${puerta.ticket}">Ticket de ${B.ticket.tienda}, ${B.ticket.fecha}. ${B.ticket.guardado ? "Guardado" : faltan ? `${faltan} líneas por revisar` : "Listo para guardar"}${P.icono(puerta.ticket ? "arriba" : "abajo")}</button>${puerta.ticket ? C.ticket(4) : ""}</div>
      <div class="tarea"><h3>Una cosa suelta</h3><div class="botones">${P.boton("Leer el código de barras", { hacer: "codigo", dibujo: "codigo" })}</div>${puerta.codigo ? `<p class="suave">Leído. En esta maqueta siempre es el café.</p>${ul([P.fila(B.producto("cafe"), { verbo: "contar", nivel: 4 })])}` : ""}</div>
      ${carro.length ? `<div class="tarea"><h3>Lo que has marcado en la compra</h3>${ul(carro.map((p) => `<li class="asoma"><div><h4>${P.seguro(p.nombre)}</h4>${P.lugar(p.lugar)}</div>${P.boton(`Guardar ${B.cantidad(p, p.trae)}`, { hacer: "colocar", id: p.id, dicho: `Guardar ${B.cantidad(p, p.trae)} de «${p.nombre}»` })}</li>`))}</div>` : ""}`;
  };
  const DENTRO = {
    precios: () =>
      `${P.precios()}<h3 class="otro">Dónde está más barato</h3><dl class="pares">${B.productos().filter((p) => p.mejor).map((p) => `<dt>${P.seguro(p.nombre)}</dt><dd>${p.mejor.precio} en ${p.mejor.tienda}</dd>`).join("")}</dl>`,
    productos: () => ul(B.productos().map((p) => P.fila(p))),
    cuenta: () =>
      `<dl class="pares"><dt>Nombre</dt><dd>${B.persona.nombre}</dd><dt>Hogar</dt><dd>${B.hogar}</dd><dt>Sitios</dt><dd>${B.lugares.length - 1}</dd></dl><div class="botones hueco">${P.boton("Cambiar la contraseña", { hacer: "nada" })}${P.boton("Invitar a alguien", { hacer: "nada" })}${P.boton("Cerrar sesión", { hacer: "nada", clase: "llano" })}</div>`,
    aspecto: () => P.apariencia(),
  };

  const SUITS = ["oros", "copas", "espadas", "bastos"];
  const casa = () => {
    const vuelve = `<a class="canto vuelve" href="${ultimaCasa}">${P.icono("casa")}<span>${B.hogar}</span><small>Volver a la casa</small></a>`;
    if (buscado) {
      const hay = B.buscar(buscado);
      const donde = orden().filter((l) => hay.some((p) => padreDe(p.lugar) === l.id));
      return `${vuelve}<div class="hoja recinto"><div class="cabeza"><h1>${hay.length ? `«${P.seguro(buscado)}» está aquí` : `En casa no hay «${P.seguro(buscado)}»`}</h1><button type="button" class="boton" data-hacer="todo" data-id="">${P.icono("equis")}Ver toda la casa</button></div>${hay.length ? "" : P.vacio("Prueba con otra palabra, o pulsa «Apuntar» para ponerlo en la compra.")}<div class="cascada">${donde.map((l) => carta(l, { solo: hay })).join("")}</div></div>`;
    }
    const entrada = lisa("traigo", "Traigo la compra", "cesta", "Ticket y código", traigo);
    const papeles = Object.entries(PAPELES).map(([id, [n, d, dice]]) => lisa(id, n, d, dice, DENTRO[id]));
    const sitios = orden();
    const cuerpo =
      talla === "mesa"
        ? `<div class="lisas">${entrada}${papeles.join("")}</div><div class="mesa">${SUITS.map((s) => `<div>${sitios.filter((l) => l.palo === s).map((l) => carta(l)).join("")}</div>`).join("")}<div class="resto">${sitios.filter((l) => !SUITS.includes(l.palo)).map((l) => carta(l)).join("")}</div></div>`
        : `<div class="cascada">${entrada}${sitios.map((l) => carta(l)).join("")}${papeles.join("")}</div>`;
    return `${vuelve}<div class="hoja recinto"><div class="cabeza"><h1>${B.hogar}</h1>${P.marca()}</div>${cuerpo}</div>`;
  };

  const compra = () => {
    const lista = B.lista();
    const quedan = lista.filter((i) => !i.marcado).length;
    const dice = quedan ? `${quedan} por coger` : "Todo cogido";
    /* Alone on a phone it is the title of the page. */
    const n = ahora.hoja === "compra" && /movil|minima/.test(talla) ? 1 : 2;
    return `<a class="canto abre" href="#/compra">${P.icono("lista")}<span>Lista de la compra</span>${P.oido(". ")}<small>${dice}</small>${P.icono("arriba")}</a><div class="hoja recinto" data-fin="compra"><div class="cabeza"><h${n} id="compra-t">Lista de la compra</h${n}><p class="suave">${dice}</p></div><ul>${lista.map(P.filaCompra).join("")}</ul></div>`;
  };

  /* ---- In the page ---- */

  const pintar = () => {
    /* What scrolls is written again with the rest: it stays where it was. */
    const altura = ["#casa", "#compra"].map((s) => $(`${s} .hoja`)?.scrollTop ?? 0);
    document.body.dataset.hoja = ahora.hoja;
    P.poner($("#casa"), casa());
    P.poner($("#compra"), compra());
    ["#casa", "#compra"].forEach((s, i) => ($(`${s} .hoja`).scrollTop = altura[i]));
  };
  const avisar = (texto) => {
    $("#aviso").hidden = !texto;
    P.poner($("#aviso"), C.aviso(texto));
  };

  /* The card that opens goes up, and leaves in sight the edge of the one before. */
  const subir = (suave = true) => {
    const id = ahora.cosa ? `[data-fin="${ahora.cosa}"]` : ahora.sitio === null ? null : `[data-lugar="${ahora.sitio || "sin"}"]`;
    const el = id && $(`#casa ${id}`);
    if (!el) return;
    if (talla === "minima") return el.scrollIntoView();
    /* Only its sheet moves. 64: the edge of the card that is on top of it. */
    const hoja = $("#casa .hoja");
    const papel = talla === "mesa" && el.matches(".lisa");
    hoja.scrollTo({
      top: papel ? 0 : hoja.scrollTop + el.getBoundingClientRect().top - hoja.getBoundingClientRect().top - 64,
      behavior: suave && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto",
    });
  };

  const ir = (d) => {
    if (location.hash === d) history.pushState(null, "", d);
    else location.hash = d;
  };
  addEventListener("hashchange", () => {
    if (location.hash && !location.hash.startsWith("#/")) return;
    const antes = ahora;
    ahora = leer();
    if (ahora.hoja === "casa") ultimaCasa = location.hash || "#/";
    avisar("");
    if (antes.sitio !== ahora.sitio && talla !== "mesa") estrena = padreDe(ahora.sitio);
    pintar();
    estrena = null;
    if (antes.hoja === "compra") $("#casa .hoja").scrollTop = scrollCasa;
    if (ahora.hoja === "compra") {
      C.enfocar($("#compra-t"));
    } else if (antes.hoja === "compra") C.enfocar($(`#casa [data-id="${ahora.cosa ?? ahora.sitio}"]`) ?? $("h1"));
    else subir();
    document.title = ahora.hoja === "compra" ? "Lista de la compra, Stoky" : "Stoky";
  });
  let scrollCasa = 0;
  document.addEventListener("scroll", (e) => {
    if (e.target === $("#casa .hoja") && ahora.hoja === "casa") scrollCasa = e.target.scrollTop;
  }, true);

  const HACER = {
    abrir: (id) => {
      const real = id === "sin" ? "" : id;
      const abierto = ahora.sitio !== null && padreDe(ahora.sitio) === padreDe(real);
      ir(abierto ? "#/" : dir(real));
    },
    cosa: (id) => {
      const sitio = B.producto(id).lugar;
      ir(ahora.cosa === id ? dir(ahora.sitio ?? sitio) : dir(sitio, id));
    },
    foto: () => {
      puerta.ticket = true;
      pintar();
      B.decir("Ticket leído. Revisa las líneas.");
    },
    ticket: () => {
      puerta.ticket = !puerta.ticket;
      pintar();
    },
    codigo: () => {
      puerta.codigo = true;
      pintar();
      B.decir("Leído: café molido");
    },
    colocar: (id) => {
      const p = C.delCarro().find((x) => x.id === id);
      guardadas.add(id);
      B.guardar(id, p.trae);
    },
    todo: () => {
      buscado = "";
      $("#campo input").value = "";
      pintar();
      C.enfocar($("h1"));
    },
    nada: () => B.decir("En esta maqueta no hace nada."),
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button[data-hacer]");
    HACER[el?.dataset.hacer]?.(el.dataset.id);
  });

  /* One field, and what it is for is said afterwards. */
  $("#campo").innerHTML = `<input class="entrada" type="search" aria-label="Algo que buscar en casa o que apuntar en la compra" placeholder="Leche…" autocomplete="off">${P.boton("Buscar")}<button type="button" class="boton" data-apuntar>Apuntar</button>`;
  const campo = $("#campo input");
  $("#campo").addEventListener("submit", (e) => {
    e.preventDefault();
    buscado = campo.value.trim();
    if (!buscado) return campo.focus();
    avisar("");
    if (ahora.hoja === "compra") ahora = { hoja: "casa", sitio: null, cosa: null };
    if (location.hash === "#/compra") history.pushState(null, "", "#/");
    pintar();
    $("#casa .hoja").scrollTop = 0;
    const n = B.buscar(buscado).length;
    B.decir(n ? `${C.cosas(n)} con ${buscado}` : `En casa no hay ${buscado}`);
    if (n) C.enfocar($("h1"));
  });
  $("[data-apuntar]").addEventListener("click", () => {
    const texto = B.apuntar(campo.value);
    if (!texto) {
      avisar("Escribe qué quieres apuntar.");
      return campo.focus();
    }
    campo.value = "";
    if (buscado) {
      buscado = "";
      pintar();
    }
    avisar(texto);
    /* Whoever was looking at a thing still is, even if the keyboard went by. */
    const cosa = ahora.hoja === "casa" && ahora.cosa && $(`#casa [data-fin="${ahora.cosa}"]`)?.getBoundingClientRect();
    if (cosa && (cosa.top < 0 || cosa.top > innerHeight / 2)) subir(false);
  });

  $(".salto").addEventListener("click", (e) => {
    e.preventDefault();
    C.enfocar($("h1"));
  });
  P.atender();
  B.alCambiar(({ que, id, texto }) => {
    if (que === "deshacer") guardadas.delete(id);
    pintar();
    avisar(que === "deshacer" ? "" : texto);
  });
  ahora = leer();
  C.alMedir((t) => {
    talla = t;
    pintar();
    subir(false);
  });
})();
