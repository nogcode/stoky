/* La cascada: nunca sales de la mesa. Cada parte es una carta, y de las que no
   miras asoma el borde con su respuesta. Pulsar un borde la pone boca arriba. */
(() => {
  "use strict";
  const B = BARAJA,
    P = PIEZAS,
    s = P.seguro;
  const $ = (q) => document.querySelector(q);
  const mesa = $("#mesa"),
    pie = $("#pie"),
    h1 = $("h1.oculto");
  const S = {
    comodin: false,
    busca: "",
    camara: false,
    aviso: null,
    abanico: false,
  };

  const ruta = () => {
    const [sec = "", ...resto] = location.hash.slice(2).split("/");
    return [
      ["hoy", "compra", "sitios", "casa"].includes(sec) ? sec : "hoy",
      ...resto,
    ];
  };
  const rem = () =>
    parseFloat(getComputedStyle(document.documentElement).fontSize);
  const forma = () => {
    const w = innerWidth / rem(),
      h = innerHeight / rem();
    if (h < 32) return w >= 40 ? "lado" : h < 27 ? "chica" : "movil";
    return w >= 78 ? "tendida" : w >= 46 ? "tableta" : "movil";
  };

  const enlaza = (html, sec, p) =>
    html.replace(
      /<h(\d)>(.*?)<\/h\1>/,
      `<h$1><a href="#/${sec}/p/${p.id}">$2</a></h$1>`,
    );
  const filas = (sec, ps, o = {}) =>
    `<ul>${ps.map((p) => enlaza(P.fila(p, { verbo: "usar", ...o }), sec, p)).join("")}</ul>`;
  const volver = (href, texto) =>
    `<p><a class="boton" href="${href}">${P.icono("izquierda")}${s(texto)}</a></p>`;

  /* ---- Lo que lleva cada carta ---- */
  const CARTAS = {
    hoy: {
      nombre: "Hoy",
      dice: () =>
        `${B.urgentes().length} por gastar, ${B.faltan().length} faltan`,
      dentro() {
        const u = B.urgentes(),
          f = B.faltan().filter((p) => !u.some((x) => x.id === p.id));
        return `<h3 class="titulo">Se gasta antes</h3><div data-fin="comer">${u.length ? filas("hoy", u, { nivel: 4 }) : P.vacio("Nada caduca esta semana.")}</div>
        <h3 class="titulo">Falta</h3><ul>${f.map((p) => enlaza(P.fila(p, { verbo: "apuntar", nivel: 4 }), "hoy", p)).join("")}</ul>`;
      },
    },
    compra: {
      nombre: "La compra",
      dice: () => {
        const por = B.lista().filter((i) => !i.marcado).length;
        const pend = B.ticket.guardado ? 0 : B.ticket.pendientes;
        return `${por} por coger${pend ? ", ticket sin revisar" : ""}`;
      },
      dentro([que]) {
        if (que === "ticket") {
          const t = B.ticket;
          return `${volver("#/compra", "La lista")}<h3 class="titulo">El ticket</h3><figure class="foto" data-fin="ticket"><div aria-hidden="true">MERCADONA<br>LECHE ENTERA 1L ··· 1,09<br>HUEVOS 12U ········ 3,20<br>ARROZ 1KG ········· 1,85<br>SERVILLETAS ······· 1,30<br>TOTAL ············· 7,44</div><figcaption>Foto del ticket</figcaption></figure>
          <label class="boton archivo">${P.icono("foto")}Hacer otra foto<input type="file" accept="image/*" capture="environment" class="oculto"></label>${P.resumenTicket()}
          ${
            t.guardado
              ? P.vacio("El ticket ya está guardado en casa.")
              : `<ul>${t.lineas.map((x) => P.lineaTicket(x, { nivel: 4 })).join("")}</ul>
          <p class="al-final">${P.boton("Guardar en casa", { hacer: "guardarTicket", clase: "lleno", atributos: t.pendientes ? "disabled" : "" })}${t.pendientes ? ` <span>Antes, revisa ${t.pendientes} ${t.pendientes === 1 ? "línea" : "líneas"}.</span>` : ""}</p>`
          }`;
        }
        const l = B.lista(),
          por = l.filter((i) => !i.marcado),
          ya = l.filter((i) => i.marcado);
        const ul = (x) => `<ul>${x.map(P.filaCompra).join("")}</ul>`;
        return `<p class="al-principio"><a class="boton" href="#/compra/ticket">${P.icono("ticket")}Vengo con un ticket</a></p>
        <div data-fin="compra"><h3 class="titulo">Por coger <small>${por.length}</small></h3>${por.length ? ul(por) : P.vacio("Ya lo tienes todo.")}
        ${ya.length ? `<h3 class="titulo">En el carro <small>${ya.length}</small></h3>${ul(ya)}` : ""}</div>`;
      },
    },
    sitios: {
      nombre: "Sitios",
      dice: () =>
        `${B.lugares.length - 1} sitios, ${B.productos().length} productos`,
      dentro([que]) {
        if (que === "todo")
          return `${volver("#/sitios", "Los sitios")}<h3 class="titulo">Precios</h3>${P.precios()}<h3 class="titulo">Todos los productos</h3>${filas("sitios", B.productos(), { nivel: 4 })}`;
        if (que !== undefined) {
          const id = que === "sin" ? "" : que;
          const propios = B.productos().filter((p) => p.lugar === id);
          const dentro = B.lugares.filter((x) => id && x.padre === id);
          const lista = (ps, nivel) =>
            ps.length
              ? filas("sitios", ps, { lugar: false, nivel })
              : P.vacio("Aquí no hay nada.");
          return `${volver("#/sitios", "Los sitios")}<div ${id === "bano" ? 'data-fin="bano"' : ""}>${P.marco(id, lista(propios, 4) + dentro.map((d) => P.sitio(d.id, lista(B.deLugar(d.id), 5), { nivel: 4 })).join(""), { nivel: 3 })}</div>`;
        }
        return `<div class="cartas">${B.lugares
          .map((l) =>
            P.carta(l.id, {
              es: "a",
              nota: l.padre ? "en la nevera" : undefined,
              atributos: `href="#/sitios/${l.id || "sin"}"`,
            }),
          )
          .join(
            "",
          )}</div><p class="al-final"><a class="boton" href="#/sitios/todo">Todos los productos y precios</a></p>`;
      },
    },
    casa: {
      nombre: "Casa",
      dice: () => "quién entra y cómo se ve",
      dentro: () =>
        `<h3 class="titulo">Cómo se ve</h3>${P.apariencia()}<h3 class="titulo">${s(B.hogar)}</h3><ul class="gente"><li>${s(B.persona.nombre)} <span>Tú, administras la casa</span></li><li>Marta <span>Puede cambiarlo todo</span></li></ul><div class="botones">${P.boton("Invitar a alguien", { atributos: 'type="button"' })}</div><h3 class="titulo">Tu cuenta</h3><div class="botones">${P.boton("Cambiar contraseña", { atributos: 'type="button"' })}${P.boton("Cerrar sesión", { atributos: 'type="button"' })}</div>`,
    },
  };

  /* La ficha de un producto se abre dentro de la carta en la que estabas. */
  const dentroDe = (sec, resto) => {
    if (resto[0] !== "p") return CARTAS[sec].dentro(resto);
    const p = B.producto(resto[1]);
    const atras =
      sec === "sitios" && p
        ? [`#/sitios/${p.lugar || "sin"}`, B.lugar(p.lugar).camino]
        : [`#/${sec}`, CARTAS[sec].nombre];
    if (!p) return volver(...atras) + P.vacio("Ese producto ya no está.");
    return `${volver(...atras)}<div class="sola" data-fin="${["queso", "detergente"].includes(p.id) ? p.id : ""}">${P.ficha(p, { nivel: 3 })}</div>`;
  };

  /* ---- El comodín: apuntar, usar o guardar sin moverse ---- */
  const resultados = () => {
    const t = S.busca.trim();
    if (!t) return "";
    const ps = B.buscar(t).slice(0, 4);
    const exacto = ps.some((p) => p.nombre.toLowerCase() === t.toLowerCase());
    return `<ul>${ps
      .map((p) => {
        const verbo = (v, texto, off) =>
          `<button type="button" class="boton" data-hacer="${v}" data-id="${p.id}" aria-label="${texto}: «${s(p.nombre)}»" ${off ? "disabled" : ""}>${texto}</button>`;
        return `<li class="hallado" ${p.id === "detergente" ? 'data-fin="detergente"' : ""}><p><a href="#/${ruta()[0]}/p/${p.id}">${s(p.nombre)}</a><span>${s(B.cantidad(p))}, ${s(B.lugar(p.lugar).camino.toLowerCase())}</span></p><div>${verbo("apuntar", "Falta")}${verbo("usar", "He usado 1", p.stock <= 0)}${verbo("guardar", "He traído 1")}</div></li>`;
      })
      .join(
        "",
      )}</ul>${exacto ? "" : `<button type="button" class="boton libre" data-libre>Apuntar «${s(t)}» tal cual</button>`}`;
  };
  const comodin = () =>
    `<div class="comodin">${
      S.comodin
        ? `<div class="hallados">${resultados()}</div>${S.camara ? `<div class="camara"><p>Apunta la cámara al código de barras.</p><button type="button" class="boton" data-lectura>Simular lectura</button></div>` : ""}
      ${P.campo("Escribe qué es", { name: "busca", value: S.busca, dibujo: "lupa", atributos: 'type="search" autocomplete="off" data-busca enterkeyhint="done"' })}
      <div class="botones"><button type="button" class="boton" data-camara aria-expanded="${S.camara}">${P.icono("codigo")}Leer código</button><a class="boton" href="#/compra/ticket">${P.icono("ticket")}Foto de ticket</a></div>`
        : ""
    }<button type="button" class="boton lleno ancho" data-comodin aria-expanded="${S.comodin}">${P.icono(S.comodin ? "abajo" : "lapiz")}${S.comodin ? "Cerrar" : "Apuntar o buscar"}</button></div>`;

  /* ---- Pintar ---- */
  const borde = (id, actual) =>
    `<h2><a class="borde" href="#/${id}" ${actual ? 'aria-current="page"' : ""}><b>${CARTAS[id].nombre}</b><span>${s(CARTAS[id].dice())}</span></a></h2>`;
  const pintar = () => {
    const f = forma();
    document.body.dataset.forma = f;
    const [sec, ...resto] = ruta();
    const ids = Object.keys(CARTAS);
    const html = ids
      .map((id) => {
        const actual = id === sec;
        const abierta =
          actual || f === "tendida" || (f === "tableta" && id === "hoy");
        const oculta = f === "chica" && !actual && !S.abanico;
        const dentro = abierta ? dentroDe(id, actual ? resto : []) : "";
        return `<div class="carta-s ${abierta ? "abierta" : ""} de-${id}" ${oculta ? "hidden" : ""}>${borde(id, actual)}${abierta ? `<div class="cuerpo recinto ${f === "tableta" && id === "hoy" ? "de-lejos" : ""}" data-carta="${id}">${dentro}</div>` : ""}</div>`;
      })
      .join("");
    const otras =
      f === "chica"
        ? `<button type="button" class="boton otras" data-abanico aria-expanded="${S.abanico}">${S.abanico ? "Recoger las cartas" : "Las otras cartas"}</button>`
        : "";
    P.poner(mesa, html);
    /* En la tableta con Hoy abierta, la otra mitad no se queda en blanco. */
    if (f === "tableta" && sec === "hoy") {
      const c = mesa.querySelector(".de-compra");
      c.classList.add("abierta");
      c.insertAdjacentHTML(
        "beforeend",
        `<div class="cuerpo recinto" data-carta="compra">${CARTAS.compra.dentro([])}</div>`,
      );
    }
    P.poner(
      pie,
      `${S.aviso ? P.aviso(S.aviso.texto, { deshacer: S.aviso.deshacer }) : ""}${S.comodin ? "" : otras}${comodin()}`,
    );
    h1.textContent = B.hogar;
    document.title = `${CARTAS[sec].nombre} · Stoky`;
  };
  const cuerpo = () => mesa.querySelector(`[data-carta="${ruta()[0]}"]`);

  const cerrarComodin = () => {
    S.comodin = S.camara = false;
    S.busca = "";
  };

  P.atender();
  B.alCambiar(({ que, texto }) => {
    const desde = pie.contains(document.activeElement) && S.comodin;
    S.aviso = { texto, deshacer: que !== "deshacer" };
    if (desde) cerrarComodin();
    pintar();
    if (desde)
      pie.querySelector("[data-comodin]").focus({ preventScroll: true });
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button, a");
    if (!el) return;
    const d = el.dataset;
    if ("salto" in d) {
      e.preventDefault();
      cuerpo().tabIndex = -1;
      cuerpo().focus();
    } else if ("comodin" in d) {
      if (S.comodin) cerrarComodin();
      else S.comodin = true;
      S.aviso = null;
      pintar();
      (S.comodin
        ? pie.querySelector("[data-busca]")
        : pie.querySelector("[data-comodin]")
      ).focus();
    } else if ("camara" in d) {
      S.camara = !S.camara;
      pintar();
    } else if ("lectura" in d) {
      S.camara = false;
      S.busca = "Café molido";
      B.decir("Leído: Café molido natural.");
      pintar();
    } else if ("libre" in d) B.apuntar(S.busca);
    else if ("abanico" in d) {
      S.abanico = !S.abanico;
      pintar();
    }
  });
  document.addEventListener("input", ({ target: el }) => {
    if (!("busca" in el.dataset)) return;
    S.busca = el.value;
    pie.querySelector(".hallados").innerHTML = resultados();
  });
  /* Intro apunta: es lo que se hace con un nombre escrito a la carrera. */
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Enter" &&
      e.target.matches("[data-busca]") &&
      S.busca.trim()
    ) {
      e.preventDefault();
      const p = B.buscar(S.busca)[0];
      const desde = B.apuntar(p ? p.id : S.busca);
      if (desde.endsWith("ya estaba en la lista.")) {
        S.aviso = { texto: desde, deshacer: false };
        cerrarComodin();
        pintar();
      }
    }
    if (e.key === "Escape" && S.comodin) {
      cerrarComodin();
      pintar();
      pie.querySelector("[data-comodin]").focus();
    }
  });
  addEventListener("hashchange", () => {
    cerrarComodin();
    S.aviso = null;
    S.abanico = false;
    const teniaFoco = document.activeElement !== document.body;
    pintar();
    const c = cuerpo();
    c.scrollTop = 0;
    if (teniaFoco) {
      c.tabIndex = -1;
      c.focus({ preventScroll: true });
    }
  });
  addEventListener("resize", pintar);
  pintar();
})();
