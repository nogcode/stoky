/* De palabra: avisar no te mueve, preguntar te lleva.
   Dos cosas en toda la aplicación: preguntas (enlaces, llevan) y avisos
   (botones, hacen y te dejan donde estabas). */
(() => {
  "use strict";
  const B = BARAJA,
    P = PIEZAS;
  const $ = (s) => document.querySelector(s);
  const main = $("#principal"),
    nav = $("#preguntas"),
    panel = $("#avisar"),
    pie = $("#pie");
  const S = {
    avisando: false,
    verbo: "usar",
    filtro: "",
    busca: "",
    aviso: null,
    leido: null,
    camara: false,
    lejos: null,
    vuelve: 0,
  };

  /* ---- Palabras ---- */
  const ART = {
    despensa: "la despensa",
    armario: "el armario de la cocina",
    nevera: "la nevera",
    cajon: "el cajón de la verdura",
    botiquin: "el botiquín",
    congelador: "el congelador",
    bano: "el baño",
    lavadero: "el lavadero",
    trastero: "el trastero",
    garaje: "el garaje",
    pueblo: "la casa del pueblo",
  };
  const pregunta = (id) =>
    id
      ? `¿Qué hay en ${ART[id] ?? `«${B.lugar(id).nombre}»`}?`
      : "¿Qué está sin sitio?";
  const nombres = (ps, n = 3) => {
    const t = ps
      .slice(0, n)
      .map((p, i) => (i ? p.nombre.toLowerCase() : p.nombre));
    const mas = ps.length - n;
    if (mas > 0)
      return `${t.join(", ")} y ${mas} ${mas === 1 ? "cosa" : "cosas"} más.`;
    return t.length > 1
      ? `${t.slice(0, -1).join(", ")} y ${t.at(-1)}.`
      : `${t[0]}.`;
  };
  const s = P.seguro;
  const conEnlace = (html, p) =>
    html.replace(
      /<h(\d)>(.*?)<\/h\1>/,
      `<h$1><a href="#/p/${p.id}">$2</a></h$1>`,
    );
  const filas = (ps, o = {}) =>
    `<ul>${ps.map((p) => conEnlace(P.fila(p, { verbo: "usar", ...o }), p)).join("")}</ul>`;

  /* ---- Dónde estoy ---- */
  const ruta = () => location.hash.slice(2).split("/");
  const rem = () =>
    parseFloat(getComputedStyle(document.documentElement).fontSize);
  const columnas = () => {
    const a = innerWidth / rem();
    return a >= 70 ? 3 : a >= 46 ? 2 : 1;
  };

  /* ---- La portada: las preguntas ---- */
  const respuesta = (href, q, r, clase = "", mas = "") =>
    `<a class="respuesta ${clase}" href="${href}" ${ruta()[0] === href.slice(2) ? 'aria-current="page"' : ""} ${mas}><b>${q}</b><span>${s(r)}</span></a>`;
  const lugaresHTML = () => {
    const [r, id] = ruta();
    return `<div class="cartas">${B.lugares
      .map((l) =>
        P.carta(l.id, {
          es: "a",
          nota: l.padre ? `dentro de ${ART[l.padre]}` : undefined,
          atributos: `href="#/lugar/${l.id || "sin"}" ${r === "lugar" && (id === "sin" ? "" : id) === l.id ? 'aria-current="page"' : ""}`,
        }),
      )
      .join("")}</div>`;
  };
  const resultados = () => {
    const t = S.busca.trim();
    if (!t) return "";
    const ps = B.buscar(t);
    if (!ps.length)
      return `<p class="vacio">No tienes «${s(t)}». Puedes avisar de que falta.</p>`;
    return `<ul>${ps
      .slice(0, 6)
      .map((p) => {
        const h = conEnlace(P.fila(p, { verbo: "", nivel: S.nivel }), p);
        return p.id === "detergente"
          ? h.replace("<li ", '<li data-fin="detergente" ')
          : h;
      })
      .join("")}</ul>`;
  };
  const preguntas = (h) => {
    S.nivel = h + 1;
    const urg = B.urgentes(),
      falta = B.faltan();
    const porCoger = B.lista().filter((i) => !i.marcado).length;
    const pend = B.ticket.guardado ? 0 : B.ticket.pendientes;
    return `<header class="casa">${P.marca()}<h${h}>${s(B.hogar)}</h${h}></header>
    <div class="donde-esta">${P.campo("¿Dónde está…?", { name: "busca", value: S.busca, dibujo: "lupa", atributos: 'type="search" autocomplete="off" enterkeyhint="search" data-busca' })}<div class="resultados">${resultados()}</div></div>
    ${respuesta("#/gastar", "¿Qué hay que gastar ya?", urg.length ? nombres(urg) : "Nada corre prisa.", urg.some((p) => p.caducaEn <= 0) ? "dorso" : "", 'data-fin="comer"')}
    ${respuesta("#/falta", "¿Qué falta?", falta.length ? nombres(falta) : "No falta nada.")}
    <div class="recados">
      ${respuesta("#/compra", "Voy a comprar", `${porCoger} por coger`)}
      ${respuesta("#/ticket", "Vengo de comprar", pend ? `${pend} líneas del ticket por revisar` : "Foto del ticket o a mano")}
    </div>
    <section aria-labelledby="en-${h}"><h${h + 1} id="en-${h}" class="titulo">¿Qué hay en…?</h${h + 1}>${lugaresHTML()}</section>
    <div class="recados">
      ${respuesta("#/precios", "¿A cómo está?", "Precios y todos los productos")}
      ${respuesta("#/casa", "¿Quién y cómo?", "La casa, tu cuenta y el aspecto")}
    </div>`;
  };

  /* ---- Las respuestas ---- */
  const cabeza = (titulo, mas = "") =>
    `<header class="cabeza"><h1 tabindex="-1">${s(titulo)}</h1>${mas}</header>`;
  const lejos = () => S.lejos ?? (columnas() === 2 && innerHeight / rem() > 40);
  const V = {
    gastar() {
      const u = B.urgentes(),
        g = lejos();
      return `<div class="${g ? "de-lejos" : ""}">${cabeza("¿Qué hay que gastar ya?", `<button type="button" class="boton" data-lejos aria-pressed="${g}">Letra grande</button>`)}
      <div data-fin="comer">${u.length ? filas(u, { nivel: 2 }) : P.vacio("Nada caduca esta semana.")}</div></div>`;
    },
    falta() {
      const f = B.faltan();
      return `${cabeza("¿Qué falta?")}${f.length ? `<ul>${f.map((p) => conEnlace(P.fila(p, { verbo: "apuntar", nivel: 2 }), p)).join("")}</ul>` : P.vacio("No falta nada.")}`;
    },
    lugar(id) {
      id = id === "sin" ? "" : id;
      const l = B.lugar(id);
      const propios = B.productos().filter((p) => p.lugar === id);
      const dentro = B.lugares.filter((x) => id && x.padre === id);
      const lista = (ps, n) =>
        ps.length
          ? filas(ps, { lugar: false, nivel: n })
          : P.vacio("Aquí no hay nada.");
      const html = P.marco(
        id,
        lista(propios, 3) +
          dentro.map((d) => P.sitio(d.id, lista(B.deLugar(d.id), 4))).join(""),
        { nivel: 2 },
      );
      return `${cabeza(pregunta(id), l.padre ? `<a class="boton" href="#/lugar/${l.padre}">Está en ${ART[l.padre]}</a>` : "")}<div ${id === "bano" ? 'data-fin="bano"' : ""}>${html}</div>`;
    },
    p(id) {
      const p = B.producto(id);
      if (!p) return cabeza("Ese producto ya no está");
      const l = B.lugar(p.lugar);
      return `<p><a class="boton" href="#/lugar/${l.id || "sin"}">${P.icono("izquierda")}${s(pregunta(l.id))}</a></p>
      <div class="sola" data-fin="${id === "detergente" ? "detergente" : id === "queso" ? "queso" : ""}">${P.ficha(p, { nivel: 1 })}</div>`;
    },
    compra() {
      const l = B.lista(),
        por = l.filter((i) => !i.marcado),
        ya = l.filter((i) => i.marcado);
      const ul = (x) => `<ul>${x.map(P.filaCompra).join("")}</ul>`;
      return `${cabeza("Voy a comprar")}<div data-fin="compra"><h2 class="titulo">Por coger <small>${por.length}</small></h2>${por.length ? ul(por) : P.vacio("Ya lo tienes todo.")}
      ${ya.length ? `<h2 class="titulo">En el carro <small>${ya.length}</small></h2>${ul(ya)}<p class="pie-lista"><a class="boton" href="#/ticket">Ya he llegado a casa</a></p>` : ""}</div>`;
    },
    ticket() {
      const t = B.ticket,
        carro = B.lista().filter((i) => i.marcado);
      const papel = `<figure class="foto" data-fin="ticket"><div aria-hidden="true">MERCADONA<br>LECHE ENTERA 1L ···· 1,09<br>HUEVOS 12U ········· 3,20<br>ARROZ 1KG ·········· 1,85<br>SERVILLETAS ········ 1,30<br>TOTAL ·············· 7,44</div><figcaption>Foto del ticket de ${s(t.tienda)}</figcaption></figure>`;
      return `${cabeza("Vengo de comprar")}<div class="ticket">${papel}
      <label class="boton archivo">${P.icono("foto")}Hacer otra foto<input type="file" accept="image/*" capture="environment" class="oculto"></label></div>
      ${P.resumenTicket()}
      ${
        t.guardado
          ? P.vacio("El ticket ya está guardado en casa.")
          : `<h2 class="titulo">Lo que he leído</h2><ul>${t.lineas.map((l) => P.lineaTicket(l)).join("")}</ul>
      <p class="pie-lista">${P.boton("Guardar en casa", { hacer: "guardarTicket", clase: "lleno", atributos: t.pendientes ? "disabled" : "" })}${t.pendientes ? ` <span>Antes, revisa ${t.pendientes} ${t.pendientes === 1 ? "línea" : "líneas"}.</span>` : ""}</p>`
      }
      ${carro.length ? `<h2 class="titulo">¿Sin ticket?</h2><p class="pie-lista"><button type="button" class="boton" data-carro>He traído lo del carro (${carro.length})</button></p>` : ""}`;
    },
    precios() {
      return `${cabeza("¿A cómo está?")}${P.precios()}<h2 class="titulo">Todos los productos</h2><ul>${B.productos()
        .map(
          (p) =>
            `<li class="precio"><a href="#/p/${p.id}">${s(p.nombre)}</a><span>${p.mejor ? `${s(p.mejor.precio)} en ${s(p.mejor.tienda)}` : "Sin precios"}</span></li>`,
        )
        .join("")}</ul>`;
    },
    casa() {
      return `${cabeza("¿Quién y cómo?")}<h2 class="titulo">Cómo se ve</h2>${P.apariencia()}
      <h2 class="titulo">Quién vive aquí</h2><ul class="gente"><li>${s(B.persona.nombre)} <span>Tú, administras la casa</span></li><li>Marta <span>Puede cambiarlo todo</span></li></ul>
      <div class="botones">${P.boton("Invitar a alguien", { atributos: 'type="button"' })}</div>
      <h2 class="titulo">Tu cuenta</h2><div class="botones">${P.boton("Cambiar contraseña", { atributos: 'type="button"' })}${P.boton("Cerrar sesión", { atributos: 'type="button"' })}</div>`;
    },
  };

  /* ---- Avisar ---- */
  const VERBOS = { usar: "He usado…", traer: "He traído…", falta: "Falta…" };
  const candidatos = () => {
    const [r, id] = ruta();
    const aqui =
      r === "p"
        ? [B.producto(id)]
        : r === "lugar"
          ? B.deLugar(id === "sin" ? "" : id)
          : [];
    const leido = S.leido ? [B.producto(S.leido)] : [];
    let base;
    if (S.filtro.trim()) base = B.buscar(S.filtro);
    else if (S.verbo === "usar")
      base = [...leido, ...aqui, ...B.urgentes(), ...B.productos()];
    else if (S.verbo === "traer")
      base = [
        ...leido,
        ...aqui,
        ...B.lista().map((i) => B.producto(i.id)),
        ...B.faltan(),
        ...B.productos(),
      ];
    else
      base = [
        ...leido,
        ...aqui,
        ...B.faltan(),
        ...B.urgentes(),
        ...B.productos(),
      ];
    const unicos = new Map(
      base
        .filter(Boolean)
        .filter((p) => S.verbo !== "usar" || p.stock > 0)
        .map((p) => [p.id, p]),
    );
    return [...unicos.values()].slice(0, 6);
  };
  const frase = (p) => {
    const ya = B.lista().some((i) => i.id === p.id && !i.marcado);
    const [antes, sub] = {
      usar: [
        `${B.cantidad(p, Math.min(1, p.stock))} de`,
        `Hay ${B.cantidad(p)}`,
      ],
      traer: [
        `${B.cantidad(p, 1)} de`,
        `Se guarda en ${B.lugar(p.lugar).camino.toLowerCase()}`,
      ],
      falta: [
        "",
        ya
          ? "Ya está en la lista"
          : p.stock
            ? `Quedan ${B.cantidad(p)}`
            : "No queda nada",
      ],
    }[S.verbo];
    return `<li><button type="button" data-frase="${p.id}"><span class="dicho">${antes} <b>${s(p.nombre)}</b></span><small>${s(sub)}</small></button></li>`;
  };
  const opcionesHTML = () => {
    const ps = candidatos(),
      t = S.filtro.trim();
    const libre =
      S.verbo === "falta" &&
      t &&
      !ps.some((p) => p.nombre.toLowerCase() === t.toLowerCase());
    return `<ul class="frases">${ps.map(frase).join("")}${libre ? `<li><button type="button" data-libre><span class="dicho">Falta <b>«${s(t)}»</b></span><small>Apuntarlo tal cual</small></button></li>` : ""}</ul>
    ${!ps.length && !libre ? P.vacio(`No tienes «${t}». Prueba otro nombre o di que falta.`) : ""}`;
  };
  const avisarHTML = () => `<h2 id="avisar-t">Avisar</h2>
    <div class="verbos" role="group" aria-label="Qué ha pasado">${Object.entries(
      VERBOS,
    )
      .map(
        ([v, texto]) =>
          `<button type="button" data-verbo="${v}" aria-pressed="${S.verbo === v}">${texto}</button>`,
      )
      .join("")}</div>
    ${S.camara ? `<div class="camara"><p>Apunta la cámara al código de barras.</p><button type="button" class="boton" data-lectura>Simular lectura</button></div>` : ""}
    <div class="opciones">${opcionesHTML()}</div>
    ${P.campo("Otra cosa", { name: "filtro", value: S.filtro, pista: "Escribe el nombre. Con Intro vale el primero.", atributos: 'type="search" autocomplete="off" data-filtro' })}
    <div class="botones"><button type="button" class="boton" data-camara aria-expanded="${S.camara}">${P.icono("codigo")}Leer un código</button><a class="boton" href="#/ticket">${P.icono("ticket")}Traigo un ticket</a></div>`;

  const decirlo = (id) => {
    const p = B.producto(id);
    if (S.verbo === "usar") return B.usar(id);
    if (S.verbo === "traer") return B.guardar(id, 1);
    return B.apuntar(p ? id : S.filtro);
  };

  /* ---- Pintar ---- */
  const pieHTML = (cols) =>
    `${S.aviso ? P.aviso(S.aviso.texto, { deshacer: S.aviso.deshacer }) : ""}${
      cols === 3
        ? ""
        : `<div class="dos">${cols === 1 ? `<a class="pie-boton" href="#/" ${ruta()[0] === "" && !S.avisando ? 'aria-current="page"' : ""}>${P.icono("lupa")}<span><b>Preguntar</b><small>¿Dónde? ¿Qué hay?</small></span></a>` : ""}<button type="button" class="pie-boton" data-avisar aria-expanded="${S.avisando}" aria-controls="avisar">${P.icono(S.avisando ? "equis" : "lapiz")}<span><b>${S.avisando ? "Cerrar" : "Avisar"}</b><small>${S.avisando ? "Seguir donde estaba" : "He usado, falta…"}</small></span></button></div>`
    }`;
  const pintar = () => {
    const cols = columnas();
    document.body.dataset.cols = cols;
    const [r = "", id = ""] = ruta();
    nav.hidden = cols === 1;
    P.poner(nav, cols === 1 ? "" : preguntas(2));
    const vista = V[r];
    P.poner(main, vista ? vista(id) : cols === 1 ? preguntas(1) : V.gastar());
    panel.hidden = !(S.avisando || cols === 3);
    P.poner(panel, panel.hidden ? "" : avisarHTML());
    main.hidden = S.avisando && cols < 3;
    P.poner(pie, pieHTML(cols));
    pie.hidden = !pie.innerHTML;
    document.title = `${main.querySelector("h1")?.textContent ?? "Stoky"} · Stoky`;
  };

  const abrir = () => {
    S.vuelve = main.scrollTop;
    S.avisando = true;
    S.filtro = "";
    S.aviso = null;
    pintar();
    main.scrollTop = 0;
  };
  const cerrar = () => {
    S.avisando = S.camara = false;
    S.filtro = "";
    S.leido = null;
    pintar();
    main.scrollTop = S.vuelve;
    pie.querySelector("[data-avisar]")?.focus({ preventScroll: true });
  };

  P.atender();
  B.alCambiar(({ que, texto }) => {
    S.aviso = { texto, deshacer: que !== "deshacer" };
    S.filtro = "";
    if (S.avisando && columnas() < 3) cerrar();
    else pintar();
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button, a");
    if (!el) return;
    const d = el.dataset;
    if ("salto" in d) {
      e.preventDefault();
      main.focus();
    }
    if ("avisar" in d) {
      if (S.avisando) cerrar();
      else abrir();
    } else if (d.verbo) {
      S.verbo = d.verbo;
      pintar();
    } else if (d.frase) decirlo(d.frase);
    else if ("libre" in d) B.apuntar(S.filtro);
    else if ("camara" in d) {
      S.camara = !S.camara;
      pintar();
    } else if ("lectura" in d) {
      S.camara = false;
      S.leido = "cafe";
      S.verbo = "traer";
      B.decir("Leído: Café molido natural. Está el primero.");
      pintar();
    } else if ("lejos" in d) {
      S.lejos = !lejos();
      pintar();
    } else if ("carro" in d)
      for (const i of B.lista().filter((i) => i.marcado))
        B.guardar(i.id, Math.min(parseFloat(i.cantidad) || 1, 12));
    else if (
      el.tagName === "A" &&
      el.getAttribute("href") === location.hash &&
      S.avisando
    )
      cerrar();
  });
  document.addEventListener("input", ({ target: el }) => {
    if ("busca" in el.dataset) {
      S.busca = el.value;
      el.closest(".donde-esta").querySelector(".resultados").innerHTML =
        resultados();
    }
    if ("filtro" in el.dataset) {
      S.filtro = el.value;
      panel.querySelector(".opciones").innerHTML = opcionesHTML();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Enter" &&
      e.target.matches("[data-filtro]") &&
      S.filtro.trim()
    ) {
      e.preventDefault();
      const p = candidatos()[0];
      if (p) decirlo(p.id);
      else if (S.verbo === "falta") B.apuntar(S.filtro);
    }
    if (e.key === "Escape" && S.avisando) cerrar();
  });
  addEventListener("hashchange", () => {
    S.avisando = S.camara = false;
    S.aviso = null;
    pintar();
    main.scrollTop = 0;
    main.querySelector("h1")?.focus({ preventScroll: true });
  });
  addEventListener("resize", pintar);
  pintar();
})();
