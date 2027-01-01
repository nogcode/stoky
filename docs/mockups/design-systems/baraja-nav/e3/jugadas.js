/* Las jugadas: primero dices qué estás haciendo y la app reparte solo eso. */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const C = window.COMUN;
  const s = P.seguro;
  const $ = (q) => document.querySelector(q);

  let apuntando = false;
  let texto = "";
  let busca = "";
  let grande = null; // letra de lejos: según el tamaño, mientras no se diga otra cosa
  let hecho = null;

  const vista = () => decodeURIComponent(location.hash.slice(1));

  const minusculas = (ps) => ps.map((p) => p.nombre.toLowerCase()).join(", ");
  /* id, dibujo, la frase, lo que se ve debajo */
  const JUGADAS = [
    ["cocinar", "olla", "Voy a cocinar", () => `Gasta antes: ${minusculas(B.urgentes().slice(0, 3))}`],
    ["gastado", "menos", "He gastado algo", () => "Descontarlo con un toque"],
    ["compra", "cesta", "Estoy comprando", () => `${B.lista().filter((i) => !i.marcado).length} cosas por comprar`],
    ["traigo", "mas", "Traigo la compra", () => (B.ticket.guardado ? "Con ticket o sin él" : `Con ticket o sin él. ${B.ticket.pendientes} líneas por revisar`)],
    ["apuntar", "lapiz", "Apuntar para comprar", () => `${B.faltan().length} cosas se están acabando`],
    ["busco", "lupa", "Busco algo", () => "Por nombre, por sitio o por precio"],
    ["casa", "persona", "Mi casa y mi cuenta", () => "Aspecto, quién vive aquí, contraseña"],
  ];

  const jugadas = (actual) =>
    `<ul class="jugadas">${JUGADAS.map(
      ([id, dibujo, frase, nota]) =>
        `<li><a class="jugada ${id === "cocinar" && B.urgentes().some((p) => p.caducaEn <= 0) ? "dorso" : ""}" href="#${id}" ${id === "cocinar" ? 'data-fin="comer"' : ""} ${actual === id ? 'aria-current="page"' : ""}><span class="marco-j">${P.icono(dibujo)}<span><b>${frase}</b>${P.oido(". ")}<small>${s(nota())}</small></span></span></a></li>`,
    ).join("")}</ul>`;

  /* ---- Lo que reparte cada jugada ------------------------------------------ */
  const apuntado = (p) => B.lista().some((i) => i.id === p.id && !i.marcado);
  const botonLista = (p) =>
    apuntado(p)
      ? '<span class="estado bien">Ya en la lista</span>'
      : `<button type="button" class="boton" data-hacer="apuntar" data-id="${p.id}" aria-label="A la lista: «${s(p.nombre)}»">A la lista</button>`;

  /* Un toque, una unidad menos; si no queda, el mismo sitio ofrece apuntarlo. */
  const toque = (p, que) => {
    const usar = que === "usar";
    const no = usar && p.stock <= 0;
    const dato = `<small>${B.cantidad(p)}</small>`;
    if (no) return `<li class="toque vacio-t"><span><b>${s(p.nombre)}</b>${P.oido(". ")}<small>No queda</small></span>${botonLista(p)}</li>`;
    const cuanto = B.cantidad(p, usar ? Math.min(1, p.stock) : 1);
    return `<li class="toque" ${p.id === "detergente" ? 'data-fin="detergente"' : ""}><button type="button" class="${C.vuelta(p) ? "dorso" : ""}" data-${usar ? "usa" : "trae"}="${p.id}" data-hacer="${usar ? "usar" : "guardar"}" data-id="${p.id}"><span><b>${s(p.nombre)}</b>${P.oido(". ")}${dato}</span><span class="cuanto">${usar ? "Gasté" : "Traje"} ${cuanto}</span></button></li>`;
  };

  const cocinar = () => {
    /* De lejos de entrada solo en una tableta: ancha, alta y sin ser un escritorio. */
    const { ancho, alto } = C.medidas();
    const lejos = grande ?? (ancho >= 46 && ancho < 80 && alto >= 34);
    const u = B.urgentes();
    return `<div class="botones cabo"><button type="button" class="boton" data-lejos data-id="lejos" aria-pressed="${lejos}">${lejos ? "Letra normal" : "Letra para leer de lejos"}</button></div><div class="${lejos ? "de-lejos" : ""}"><ul>${u.map((p) => P.fila(p, { verbo: "usar", nivel: 2 })).join("")}</ul></div>`;
  };

  /* El orden se decide al entrar: una fila no cambia de sitio bajo el dedo. */
  let orden = null;
  const gastado = () => {
    orden ??= [...new Set([...B.ultimos().filter((h) => h.que === "usar").map((h) => h.id), ...B.urgentes().map((p) => p.id)])];
    const antes = orden.filter((id) => B.producto(id));
    const resto = B.productos().filter((p) => !antes.includes(p.id));
    return `<h2 class="titulo">Lo más probable</h2><ul class="toques">${antes.map((id) => toque(B.producto(id), "usar")).join("")}</ul><h2 class="titulo">Todo lo demás, de la A a la Z</h2><ul class="toques">${resto.map((p) => toque(p, "usar")).join("")}</ul>`;
  };

  const traigo = (sub) => {
    if (sub === "ticket") return C.ticket();
    if (sub === "codigo") return C.escaner((p) => `<button type="button" class="boton" data-hacer="guardar" data-id="${p.id}">Traje ${B.cantidad(p, 1)}</button>`);
    const enLista = B.lista().map((i) => B.producto(i.id)).filter(Boolean);
    const resto = B.productos().filter((p) => !enLista.some((x) => x.id === p.id));
    const t = B.ticket;
    return `<div class="captura" data-fin="ticket"><div class="dos"><a class="boton lleno" href="#traigo/ticket">${P.icono("foto")}Foto del ticket</a><a class="boton" href="#traigo/codigo">${P.icono("codigo")}Escanear códigos</a></div>${t.guardado ? "" : `<p><a class="boton llano" href="#traigo/ticket">Ticket de ${t.tienda}: ${t.pendientes} líneas por revisar</a></p>`}</div><h2 class="titulo">Sin ticket: lo de la lista</h2><ul class="toques">${enLista.map((p) => toque(p, "guardar")).join("")}</ul><h2 class="titulo">Otras cosas</h2><ul class="toques">${resto.map((p) => toque(p, "guardar")).join("")}</ul>`;
  };

  const apuntar = () => {
    const f = B.faltan();
    return `<form class="escribir" data-escribir novalidate><div class="campo"><label for="nuevo">Qué hay que comprar</label><input class="entrada" id="nuevo" type="text" autocomplete="off" enterkeyhint="done"></div>${P.boton("Apuntar", { clase: "lleno" })}</form><h2 class="titulo">Se está acabando</h2><ul>${f.map((p) => C.fila(p, botonLista(p), { href: `#busco/p/${p.id}` })).join("")}</ul><div class="cierre"><a class="boton" href="#compra">Ver la lista entera</a></div>`;
  };

  const verbos = (p) =>
    `<button type="button" class="boton" data-hacer="usar" data-id="${p.id}" ${p.stock <= 0 ? "disabled" : ""}>Gasté ${B.cantidad(p, Math.min(1, p.stock || 1))}</button><button type="button" class="boton" data-hacer="guardar" data-id="${p.id}">Traje ${B.cantidad(p, 1)}</button>`;
  const fila = (p) => C.fila(p, verbos(p), { href: `#busco/p/${p.id}` }).replace(/<(\/?)h3>/g, "<$1h2>");

  const resultados = () => {
    if (!busca.trim()) return "";
    const r = B.buscar(busca);
    return r.length ? `<ul>${r.map(fila).join("")}</ul>` : P.vacio("No hay ningún producto con ese nombre.");
  };

  const busco = (sub, id) => {
    if (sub === "lugar") {
      const l = B.lugar(id === "sin" ? "" : id);
      const ps = B.deLugar(l.id);
      return `<div ${l.id === "bano" ? 'data-fin="bano"' : ""}><h2 class="titulo">${l.camino} <small>${ps.length} productos</small></h2>${ps.length ? `<ul>${ps.map(fila).join("")}</ul>` : P.vacio("Aquí no hay nada.")}</div>`;
    }
    if (sub === "p") {
      const p = B.producto(id);
      return p ? `<div ${p.id === "queso" ? 'data-fin="queso"' : ""}>${P.ficha(p)}${p.id === "leche" ? P.precios() : ""}</div>` : P.vacio("Ese producto ya no está.");
    }
    if (sub === "precios") return C.catalogo();
    const sitios = B.lugares
      .map((l) =>
        P.carta(l.id, {
          es: "a",
          nota: l.padre ? `En la ${B.lugar(l.padre).nombre.toLowerCase()}` : `${B.deLugar(l.id).length} ${B.deLugar(l.id).length === 1 ? "cosa" : "cosas"}`,
          atributos: `href="#busco/lugar/${l.id || "sin"}"`,
        }),
      )
      .join("");
    const mas = C.deMas().map((n) => `<div class="carta" data-palo="comodin"><span class="pinta" aria-hidden="true"><i></i></span><span class="cara">${s(n)}</span></div>`).join("");
    return `<div class="campo cabo"><label for="que">Qué buscas</label><input class="entrada" id="que" type="text" autocomplete="off" inputmode="search" value="${s(busca)}"></div><div id="resultados">${resultados()}</div><h2 class="titulo">Sitios de la casa</h2><div class="cartas">${sitios}${mas}</div><div class="cierre"><a class="boton" href="#busco/precios">Todos los productos y precios</a></div>`;
  };

  const compra = () =>
    C.compra('<div class="cierre"><a class="boton lleno" href="#traigo">Ya estoy en casa: guardar la compra</a></div>');

  /* ---- Pintar -------------------------------------------------------------- */
  const apunte = () =>
    apuntando
      ? `<form class="escribir" data-escribir novalidate><div class="campo"><label for="rapido">Apuntar en la lista</label><input class="entrada" id="rapido" type="text" autocomplete="off" enterkeyhint="done"></div>${P.boton("Apuntar", { clase: "lleno" })}</form>`
      : "";

  const pintar = () => {
    const { ancho, alto } = C.medidas();
    const columnas = ancho >= 46;
    document.documentElement.dataset.forma = columnas ? "dos" : alto < 34 ? "suelta" : "pila";
    const [que, sub, id] = vista().split("/");
    const actual = que || (columnas ? "cocinar" : "");
    const jugada = JUGADAS.find((j) => j[0] === actual);

    $("#donde").textContent = jugada?.[2] ?? "¿Qué vas a hacer?";
    P.poner(
      $("#vuelve"),
      !columnas && actual ? `<a class="boton vuelve" href="#">${P.icono("izquierda")}Otra cosa</a>` : "",
    );
    P.poner(
      $("#apunta-boton"),
      actual && actual !== "apuntar"
        ? `<button type="button" class="boton" data-apuntar data-id="rapido" aria-expanded="${apuntando}">${P.icono("lapiz")}Apuntar</button>`
        : "",
    );
    P.poner($("#apunte"), apunte());

    const nav = $("#jugadas");
    nav.hidden = !columnas;
    P.poner(nav, columnas ? jugadas(actual) : "");

    const cuerpo = {
      cocinar,
      gastado,
      compra,
      traigo: () => traigo(sub),
      apuntar,
      busco: () => busco(sub, id),
      casa: C.ajustes,
    }[actual];
    /* Dentro de una jugada, el paso atrás va con lo que se mira, no arriba. */
    const atras = sub ? `<div class="botones cabo"><a class="boton" href="#${que}">${P.icono("izquierda")}Volver a ${que === "busco" ? "buscar" : "la compra que traigo"}</a></div>` : "";
    P.poner($("#sitio"), cuerpo ? atras + cuerpo() : jugadas(""));
    P.poner($("#aviso"), hecho ? `<div class="aviso"><p>${s(hecho)}</p><button type="button" data-hacer="deshacer" data-id="">Deshacer</button></div>` : "");
  };

  const apunta = (campo) => {
    const t = campo.value.trim();
    if (!t) return campo.focus();
    campo.value = "";
    apuntando = false;
    B.apuntar(t);
    pintar();
    ($("#nuevo") ?? $("[data-apuntar]"))?.focus({ preventScroll: true });
  };

  document.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el) return;
    if ("apuntar" in el.dataset) {
      apuntando = !apuntando;
      pintar();
      $("#rapido")?.focus();
    } else if ("lejos" in el.dataset) {
      grande = el.getAttribute("aria-pressed") !== "true";
      pintar();
    }
  });
  document.addEventListener("submit", (e) => {
    if (!("escribir" in e.target.dataset)) return;
    e.preventDefault();
    apunta(e.target.querySelector("input"));
  });
  document.addEventListener("input", (e) => {
    if (e.target.id !== "que") return;
    busca = e.target.value;
    P.poner($("#resultados"), resultados());
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && apuntando) {
      apuntando = false;
      pintar();
      $("[data-apuntar]").focus();
    }
  });
  addEventListener("hashchange", () => {
    hecho = null;
    apuntando = false;
    busca = "";
    orden = null;
    pintar();
    $("#sitio").scrollTop = 0;
    scrollTo(0, 0);
    $("#donde").focus();
  });
  addEventListener("resize", pintar);

  P.atender();
  C.atender(pintar);
  B.alCambiar(({ que, texto: t }) => {
    hecho = que === "deshacer" ? null : t;
    pintar();
  });
  pintar();
})();
