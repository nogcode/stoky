/* La mano: primero se coge, después se dice qué ha pasado. Lo cogido va contigo
   por toda la casa y un verbo vale para todo a la vez. */
(() => {
  "use strict";
  const B = BARAJA,
    P = PIEZAS,
    s = P.seguro;
  const $ = (q) => document.querySelector(q);
  const main = $("#principal"),
    casa = $("#casa"),
    mano = $("#mano");
  /* id → cuántos. Lo escrito a mano va como «=nombre». */
  const cogido = new Map();
  const S = {
    abierta: false,
    busca: "",
    camara: false,
    aviso: null,
    tanda: 0,
    juntando: false,
    moviendo: false,
  };

  const ruta = () => location.hash.slice(2).split("/");
  const rem = () =>
    parseFloat(getComputedStyle(document.documentElement).fontSize);
  const columnas = () => {
    const a = innerWidth / rem();
    return a >= 70 ? 3 : a >= 46 ? 2 : 1;
  };
  const nombreDe = (id) =>
    id[0] === "=" ? id.slice(1) : B.producto(id).nombre;

  /* ---- Una cosa: el nombre enlaza, el botón la coge ---- */
  const coger = (id, nombre) => {
    const n = cogido.get(id) ?? 0;
    return `<button type="button" class="coger" data-coger="${s(id)}" aria-label="${n ? `Llevas ${n} de «${s(nombre)}». Coger una más` : `Coger «${s(nombre)}»`}">${n ? `Llevas ${n}<small>otra</small>` : "Coger"}</button>`;
  };
  const cosa = (p, { h = 3, conLugar = true, mas = "" } = {}) =>
    `<li class="cosa ${p.caducaEn !== null && p.caducaEn <= 0 && p.stock > 0 ? "dorso" : ""} ${cogido.has(p.id) ? "cogida" : ""}" ${mas}><div><h${h}><a href="#/p/${p.id}">${s(p.nombre)}</a></h${h}><p class="datos"><span class="cuanta">${s(B.cantidad(p))}</span>${B.situacion(p) === "bien" ? "" : P.deStock(p)}${p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 30 ? P.deCaducidad(p) : ""}</p>${conLugar ? P.lugar(p.lugar) : ""}</div>${coger(p.id, p.nombre)}</li>`;
  const cosas = (ps, o) => `<ul>${ps.map((p) => cosa(p, o)).join("")}</ul>`;

  /* ---- La casa ---- */
  const puerta = (href, titulo, dato) =>
    `<a class="puerta" href="${href}" ${ruta()[0] === href.slice(2) ? 'aria-current="page"' : ""}><b>${titulo}</b><span>${s(dato)}</span></a>`;
  const puertas = () => {
    const por = B.lista().filter((i) => !i.marcado).length;
    const pend = B.ticket.guardado ? 0 : B.ticket.pendientes;
    return `<div class="puertas">${puerta("#/compra", "La compra", `${por} por coger`)}${puerta("#/ticket", "El ticket", pend ? `${pend} por revisar` : "Nada pendiente")}</div>`;
  };
  const sitios = (h) => {
    const [r, id] = ruta();
    return `<h${h} class="titulo">Sitios</h${h}><div class="cartas">${B.lugares
      .map((l) =>
        P.carta(l.id, {
          es: "a",
          nota: l.padre ? "en la nevera" : undefined,
          atributos: `href="#/lugar/${l.id || "sin"}" ${r === "lugar" && (id === "sin" ? "" : id) === l.id ? 'aria-current="page"' : ""}`,
        }),
      )
      .join("")}</div>`;
  };
  const menores = () =>
    `<div class="puertas">${puerta("#/precios", "Precios", "y todos los productos")}${puerta("#/ajustes", "Ajustes", "casa, cuenta y aspecto")}</div>`;
  const prisa = (h, enMedio = "") => {
    const u = B.urgentes(),
      f = B.faltan().filter((p) => !u.some((x) => x.id === p.id));
    return `<h${h} class="titulo">Corre prisa</h${h}><div data-fin="comer">${u.length ? cosas(u, { h: h + 1, conLugar: false }) : P.vacio("Nada caduca esta semana.")}</div>${enMedio}
    <h${h} class="titulo">Falta</h${h}>${cosas(f, { h: h + 1, conLugar: false })}`;
  };
  const cabeza = (titulo) =>
    `<header class="cabeza"><h1 tabindex="-1">${s(titulo)}</h1></header>`;
  const marcaCasa = (h) =>
    `<header class="marca-casa">${P.marca()}<h${h} tabindex="-1">${s(B.hogar)}</h${h}></header>`;

  const V = {
    "": () =>
      columnas() === 1
        ? `${marcaCasa(1)}${puertas()}${prisa(2, sitios(2))}${menores()}`
        : `<div class="${columnas() === 2 ? "de-lejos" : ""}">${cabeza("La cocina")}${prisa(2)}</div>`,
    lugar(id) {
      id = id === "sin" ? "" : id;
      const l = B.lugar(id);
      const propios = B.productos().filter((p) => p.lugar === id);
      const dentro = B.lugares.filter((x) => id && x.padre === id);
      const lista = (ps, h) =>
        ps.length
          ? cosas(ps, { h, conLugar: false })
          : P.vacio("Aquí no hay nada.");
      return `${cabeza(l.camino)}<div ${id === "bano" ? 'data-fin="bano"' : ""}>${P.marco(id, lista(propios, 3) + dentro.map((d) => P.sitio(d.id, lista(B.deLugar(d.id), 4))).join(""))}</div>`;
    },
    p(id) {
      const p = B.producto(id);
      if (!p) return cabeza("Ese producto ya no está");
      return `<div class="sola" data-fin="${["queso", "detergente"].includes(id) ? id : ""}">${P.ficha(p, { nivel: 1 })}</div><p class="sola">${coger(id, p.nombre)}</p>`;
    },
    compra() {
      const l = B.lista(),
        por = l.filter((i) => !i.marcado),
        ya = l.filter((i) => i.marcado);
      const ul = (x) => `<ul>${x.map(P.filaCompra).join("")}</ul>`;
      return `${cabeza("La compra")}<div data-fin="compra"><h2 class="titulo">Por coger <small>${por.length}</small></h2>${por.length ? ul(por) : P.vacio("Ya lo tienes todo.")}
      ${ya.length ? `<h2 class="titulo">En el carro <small>${ya.length}</small></h2>${ul(ya)}<p class="al-final"><button type="button" class="boton" data-carro>Ya en casa: coger todo lo del carro</button></p>` : ""}</div>`;
    },
    ticket() {
      const t = B.ticket;
      return `${cabeza("El ticket")}<figure class="foto" data-fin="ticket"><div aria-hidden="true">MERCADONA<br>LECHE ENTERA 1L ··· 1,09<br>HUEVOS 12U ········ 3,20<br>ARROZ 1KG ········· 1,85<br>SERVILLETAS ······· 1,30<br>TOTAL ············· 7,44</div><figcaption>Foto del ticket</figcaption></figure>
      <label class="boton archivo">${P.icono("foto")}Hacer otra foto<input type="file" accept="image/*" capture="environment" class="oculto"></label>${P.resumenTicket()}
      ${
        t.guardado
          ? P.vacio("El ticket ya está guardado en casa.")
          : `<h2 class="titulo">Lo que he leído</h2><ul>${t.lineas.map((x) => P.lineaTicket(x)).join("")}</ul>
      <p class="al-final">${P.boton("Guardar en casa", { hacer: "guardarTicket", clase: "lleno", atributos: t.pendientes ? "disabled" : "" })}${t.pendientes ? ` <span>Antes, revisa ${t.pendientes} ${t.pendientes === 1 ? "línea" : "líneas"}.</span>` : ""}</p>`
      }`;
    },
    precios: () =>
      `${cabeza("Precios y productos")}${P.precios()}<h2 class="titulo">Todos los productos</h2>${cosas(B.productos(), { h: 3, conLugar: false })}`,
    ajustes: () =>
      `${cabeza("Ajustes")}<h2 class="titulo">Cómo se ve</h2>${P.apariencia()}<h2 class="titulo">La casa</h2><ul class="gente"><li>${s(B.persona.nombre)} <span>Tú, administras la casa</span></li><li>Marta <span>Puede cambiarlo todo</span></li></ul><div class="botones">${P.boton("Invitar a alguien", { atributos: 'type="button"' })}</div><h2 class="titulo">Tu cuenta</h2><div class="botones">${P.boton("Cambiar contraseña", { atributos: 'type="button"' })}${P.boton("Cerrar sesión", { atributos: 'type="button"' })}</div>`,
  };

  /* ---- La mano ---- */
  const encontrado = () => {
    const t = S.busca.trim();
    if (!t) return "";
    const ps = B.buscar(t).slice(0, 5);
    if (!ps.length)
      return `<p>No tienes «${s(t)}».</p><ul><li class="cosa"><div><b>${s(t)}</b></div>${coger(`=${t}`, t)}</li></ul>`;
    return cosas(ps, { h: 3, mas: "" }).replace(
      /<li (?=[^>]*>(?:(?!<\/li>).)*#\/p\/detergente)/s,
      '<li data-fin="detergente" ',
    );
  };
  const buscador = () =>
    `<div class="buscador">${P.campo("¿Qué coges?", { name: "busca", value: S.busca, dibujo: "lupa", atributos: 'type="search" autocomplete="off" data-busca enterkeyhint="done"' })}
    <div class="encontrado">${encontrado()}</div>
    <div class="botones"><button type="button" class="boton" data-camara aria-expanded="${S.camara}">${P.icono("codigo")}Leer un código</button><a class="boton" href="#/ticket">${P.icono("ticket")}Foto de un ticket</a></div>
    ${S.camara ? `<div class="camara"><p>Apunta la cámara al código de barras.</p><button type="button" class="boton" data-lectura>Simular lectura</button></div>` : ""}</div>`;
  const llevas = () => {
    const ids = [...cogido.keys()],
      hay = ids.filter((id) => id[0] !== "=");
    const verbo = (v, texto, off) =>
      `<button type="button" class="boton" data-verbo="${v}" ${off ? "disabled" : ""}>${texto}</button>`;
    return `<h2 class="oculto">En la mano</h2><ul class="cartas-mano">${[
      ...cogido,
    ]
      .map(
        ([id, n]) =>
          `<li><span><b>${n}</b> ${s(nombreDe(id))}</span><button type="button" data-soltar="${s(id)}" aria-label="Dejar «${s(nombreDe(id))}»">${P.icono("equis")}</button></li>`,
      )
      .join("")}</ul>
    <p class="frase">¿Qué ha pasado?</p>
    <div class="verbos">${verbo("usar", "Lo he usado", !hay.some((id) => B.producto(id).stock > 0))}${verbo("traer", "Lo he traído", !hay.length)}${verbo("falta", "Falta", false)}${verbo("mover", "Cambiar de sitio", !hay.length)}</div>
    ${S.moviendo ? `<form class="mover" data-mudar>${P.campoLugar(B.producto(hay[0])?.lugar, "¿Dónde va?")}<button class="boton lleno">Guardar ahí</button></form>` : ""}`;
  };
  const manoHTML = (cols) => {
    const vacia = !cogido.size;
    /* Con poca altura para la letra, la mano es un botón hasta que se abre. */
    const chica = cols === 1 && document.body.classList.contains("chica");
    const abierta = S.abierta || cols > 1;
    return `${S.aviso ? `<div class="aviso"><p>${s(S.aviso.texto)}</p>${S.aviso.n ? '<button type="button" data-volver>Deshacer</button>' : ""}</div>` : ""}
    ${chica && !S.abierta ? "" : vacia ? (cols > 1 ? `<h2>Tu mano está vacía</h2><p class="suave">Toca «Coger» en lo que quieras y di qué ha pasado.</p>` : "") : llevas()}
    ${abierta ? buscador() : ""}
    ${
      cols > 1
        ? ""
        : `${vacia && !abierta && !S.aviso && !chica && ruta()[0] === "" ? '<p class="pista">Coge algo y di qué ha pasado.</p>' : ""}
    <div class="base">${ruta()[0] === "" ? "" : `<a class="ir-casa" href="#/">${P.icono("casa")}La casa</a>`}<button type="button" class="algo" data-buscar aria-expanded="${S.abierta}">${P.icono(S.abierta ? "abajo" : "lupa")}${S.abierta ? "Cerrar" : chica && !vacia ? `En la mano: ${cogido.size}` : "Coger otra cosa"}</button></div>`
    }`;
  };

  const pintar = () => {
    const cols = columnas();
    document.body.dataset.cols = cols;
    document.body.classList.toggle("chica", innerHeight / rem() < 27);
    document.body.classList.toggle("buscando", S.abierta && cols === 1);
    const [r = "", id = ""] = ruta();
    casa.hidden = cols < 3;
    P.poner(
      casa,
      cols < 3
        ? ""
        : `${marcaCasa(2)}<p><a class="ir-casa" href="#/">${P.icono("casa")}La cocina</a></p>${puertas()}${sitios(2)}${menores()}`,
    );
    main.hidden =
      S.abierta && cols === 1 && document.body.classList.contains("chica");
    P.poner(
      main,
      (V[r] ?? V[""])(id) +
        (cols === 2 && !r
          ? `${puertas()}${sitios(2)}${menores()}`
          : cols === 2
            ? `<p><a class="ir-casa" href="#/">${P.icono("casa")}La casa</a></p>`
            : ""),
    );
    P.poner(mano, manoHTML(cols));
    document.title = `${main.querySelector("h1")?.textContent ?? "Stoky"} · Stoky`;
  };

  const tomar = (id, n = 1) => {
    cogido.set(id, (cogido.get(id) ?? 0) + n);
    S.aviso = null;
    B.decir(`En la mano: ${cogido.get(id)} de ${nombreDe(id)}.`);
  };
  /* El mismo verbo para todo lo que llevas, y un solo Deshacer para la tanda. */
  const hacer = (verbo, donde) => {
    const hechas = [];
    S.juntando = true;
    for (const [id, n] of cogido) {
      const nombre = id[0] === "=" ? id.slice(1) : id;
      const texto =
        verbo === "falta"
          ? B.apuntar(nombre)
          : id[0] === "="
            ? ""
            : verbo === "usar"
              ? B.usar(id, Math.min(n, B.producto(id).stock))
              : verbo === "traer"
                ? B.guardar(id, n)
                : B.mover(id, donde);
      if (texto && !texto.endsWith("ya estaba en la lista."))
        hechas.push(texto);
    }
    S.juntando = false;
    const texto =
      hechas.length === 1
        ? hechas[0]
        : hechas.length
          ? `${{ usar: "Usado", traer: "Guardado", falta: "Apuntado", mover: "Cambiado de sitio" }[verbo]}: ${hechas.length} cosas.`
          : "No había nada que cambiar.";
    cogido.clear();
    S.abierta = S.moviendo = false;
    S.busca = "";
    S.aviso = { texto, n: hechas.length };
    B.decir(texto);
    pintar();
    mano
      .querySelector("[data-volver], [data-buscar]")
      ?.focus({ preventScroll: true });
  };

  P.atender();
  B.alCambiar(({ que, texto }) => {
    if (S.juntando) return;
    S.aviso = { texto, n: que === "deshacer" ? 0 : 1 };
    pintar();
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button, a");
    if (!el) return;
    const d = el.dataset;
    if ("salto" in d) {
      e.preventDefault();
      main.focus();
    } else if (d.coger) {
      tomar(d.coger);
      if (mano.contains(el)) S.busca = "";
      pintar();
      if (mano.contains(el)) mano.querySelector("[data-busca]")?.focus();
    } else if (d.soltar) {
      cogido.delete(d.soltar);
      S.moviendo = false;
      pintar();
    } else if (d.verbo === "mover") {
      S.moviendo = !S.moviendo;
      pintar();
    } else if (d.verbo) hacer(d.verbo);
    else if ("buscar" in d) {
      S.abierta = !S.abierta;
      S.busca = "";
      S.camara = false;
      S.aviso = null;
      pintar();
      (S.abierta
        ? mano.querySelector("[data-busca]")
        : mano.querySelector("[data-buscar]")
      )?.focus();
    } else if ("camara" in d) {
      S.camara = !S.camara;
      pintar();
    } else if ("lectura" in d) {
      S.camara = false;
      tomar("cafe");
      pintar();
    } else if ("carro" in d) {
      for (const i of B.lista().filter((i) => i.marcado))
        if (B.producto(i.id))
          tomar(
            i.id,
            Math.min(parseFloat(i.cantidad) || 1, 12) - (cogido.get(i.id) ?? 0),
          );
      pintar();
    } else if ("volver" in d) {
      const n = S.aviso.n;
      S.juntando = true;
      for (let i = 0; i < n; i++) B.deshacer();
      S.juntando = false;
      S.aviso = { texto: "Deshecho.", n: 0 };
      pintar();
    }
  });
  document.addEventListener("submit", (e) => {
    if (!("mudar" in e.target.dataset)) return;
    e.preventDefault();
    hacer("mover", e.target.elements.lugar.value);
  });
  document.addEventListener("input", ({ target: el }) => {
    if (!("busca" in el.dataset)) return;
    S.busca = el.value;
    mano.querySelector(".encontrado").innerHTML = encontrado();
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Enter" &&
      e.target.matches("[data-busca]") &&
      S.busca.trim()
    ) {
      e.preventDefault();
      const p = B.buscar(S.busca)[0];
      tomar(p ? p.id : `=${S.busca.trim()}`);
      S.busca = "";
      e.target.value = "";
      pintar();
    }
    if (e.key === "Escape" && S.abierta) {
      S.abierta = false;
      pintar();
      mano.querySelector("[data-buscar]")?.focus();
    }
  });
  addEventListener("hashchange", () => {
    S.abierta = false;
    S.aviso = null;
    pintar();
    main.scrollTop = 0;
    main.querySelector("h1")?.focus({ preventScroll: true });
  });
  addEventListener("resize", pintar);
  pintar();
})();
