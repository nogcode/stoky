/* El abanico: no hay pantallas. Cada carta enseña su canto y se abre donde está. */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const C = window.COMUN;
  const s = P.seguro;
  const $ = (q) => document.querySelector(q);

  let texto = "";
  let deLejos = false;
  let hecho = null;
  let escaneando = false;
  let subir = ""; // lo recién abierto, para ponerlo arriba al pintarlo

  /* #carta/lugar/producto: lo que está abierto, y así sirve «atrás». */
  const estado = () => {
    const [carta = "hoy", lugar = "", ficha = ""] = decodeURIComponent(
      location.hash.slice(1),
    ).split("/");
    return {
      carta: carta || "hoy",
      lugar: lugar === "sin" ? "" : lugar,
      hayLugar: lugar !== "",
      ficha,
    };
  };
  const poneHash = (h) => {
    if (location.hash === `#${h}`) pintar();
    else location.hash = h;
  };

  /* ---- Una línea lo hace todo ---------------------------------------------- */
  /* Los dos verbos de cada día van siempre en el mismo sitio de la línea. */
  const verbos = (p) => {
    const uno = B.cantidad(p, Math.min(1, p.stock || 1));
    return `<button type="button" class="boton verbo-b" data-usar="${p.id}" data-hacer="usar" data-id="${p.id}" aria-label="He usado ${uno} de «${s(p.nombre)}»" ${p.stock <= 0 ? "disabled" : ""}>${P.icono("menos")}Usado</button><button type="button" class="boton verbo-b" data-traer="${p.id}" data-hacer="guardar" data-id="${p.id}" aria-label="He traído ${B.cantidad(p, 1)} de «${s(p.nombre)}»">${P.icono("mas")}Traído</button>`;
  };
  /* El tercero solo cuando falta, junto a la palabra que lo dice. */
  const aLaLista = (p) =>
    B.situacion(p) === "bien"
      ? ""
      : B.lista().some((i) => i.id === p.id && !i.marcado)
        ? '<span class="estado bien">Ya en la lista</span>'
        : `<button type="button" class="boton" data-hacer="apuntar" data-id="${p.id}" aria-label="A la lista: «${s(p.nombre)}»">A la lista</button>`;

  const fila = (p, ruta, { conLugar = true, nivel = 3 } = {}) => {
    const abierta = estado().ficha === p.id;
    const marca =
      p.id === "detergente"
        ? 'data-fin="detergente"'
        : p.id === "queso" && abierta
          ? 'data-fin="queso"'
          : "";
    return `<li class="fila ${C.vuelta(p) ? "dorso" : ""}" ${marca} ${abierta ? "data-abierta" : ""}><div><h${nivel}><button type="button" class="nombre" data-ficha="${p.id}" data-id="${p.id}" data-va="${ruta}/${abierta ? "" : p.id}" aria-expanded="${abierta}">${s(p.nombre)}${P.icono(abierta ? "arriba" : "abajo")}</button></h${nivel}><p class="suave">${[p.marca, B.cantidad(p)].filter(Boolean).map(s).join(". ")}</p></div><div class="datos">${conLugar ? P.lugar(p.lugar) : ""}${B.situacion(p) === "bien" ? "" : P.deStock(p)}${p.stock > 0 && p.caducaEn !== null ? P.deCaducidad(p) : ""}${aLaLista(p)}</div><div class="verbo botones">${verbos(p)}</div>${abierta ? detalle(p) : ""}</li>`;
  };
  /* Lo que la línea no dice todavía; lo demás ya está a la vista. */
  const detalle = (p) =>
    `<div class="detalle"><dl class="pares">${[
      ["Categoría", p.categoria],
      ["Mínimo", p.minimo === null ? "Sin mínimo" : B.cantidad(p, p.minimo)],
      [
        "Mejor precio",
        p.mejor ? `${p.mejor.precio} en ${p.mejor.tienda}` : "Sin precios",
      ],
    ]
      .map(([q, c]) => `<dt>${q}</dt><dd>${s(c)}</dd>`)
      .join(
        "",
      )}</dl><form novalidate data-hacer="mover" data-id="${p.id}">${P.campoLugar(p.lugar)}<div class="botones">${P.boton("Guardar lugar")}</div></form>${p.id === "leche" ? P.precios() : ""}</div>`;

  const filas = (ps, ruta, opciones, vacio = "Aquí no hay nada.") =>
    ps.length
      ? `<ul>${ps.map((p) => fila(p, ruta, opciones)).join("")}</ul>`
      : P.vacio(vacio);

  /* ---- Lo que lleva cada carta --------------------------------------------- */
  const hoy = () => {
    const u = B.urgentes();
    const f = B.faltan();
    return `<div class="${deLejos ? "de-lejos" : ""}"><div class="botones cabo"><button type="button" class="boton" data-lejos data-id="lejos" aria-pressed="${deLejos}">${P.icono("olla")}${deLejos ? "Leer de cerca" : "Leer de lejos"}</button></div><section data-fin="comer" aria-labelledby="h-comer"><h3 class="titulo" id="h-comer">Comer ya <small>${u.length}</small></h3>${filas(u, "hoy/x", { nivel: 4 })}</section><section aria-labelledby="h-falta"><h3 class="titulo" id="h-falta">Se acaba <small>${f.length}</small></h3>${filas(
      f.filter((p) => !u.some((x) => x.id === p.id)),
      "hoy/x",
      { nivel: 4 },
      "No falta nada más.",
    )}</section></div>`;
  };

  const casa = () => {
    const { lugar, hayLugar } = estado();
    const canto = (l) => {
      const id = l.id || "sin";
      const abierto = hayLugar && l.id === lugar;
      const n = B.deLugar(l.id).length;
      const ps = B.productos().filter((p) => p.lugar === l.id);
      return `<li class="sitio-canto ${l.padre ? "dentro" : ""}" data-palo="${l.palo}">${P.pinta(l.id)}<h3><button type="button" data-abre="casa/${id}" data-id="casa/${id}" data-va="casa/${abierto ? "" : id}" aria-expanded="${abierto}">${P.simbolo(l.id)}<span>${l.nombre}<small>${l.padre ? `En la ${B.lugar(l.padre).nombre.toLowerCase()}. ` : ""}${n} ${n === 1 ? "cosa" : "cosas"}</small></span>${P.icono(abierto ? "arriba" : "abajo")}</button></h3>${abierto ? `<div class="contenido" ${l.id === "bano" ? 'data-fin="bano"' : ""}>${filas(ps, `casa/${id}`, { conLugar: false, nivel: 4 })}</div>` : ""}</li>`;
    };
    return `<ul class="sitios">${B.lugares.map(canto).join("")}${C.deMas()
      .map(
        (n) =>
          `<li class="sitio-canto" data-palo="comodin"><span class="pinta" aria-hidden="true"><i></i></span><p>${s(n)}</p></li>`,
      )
      .join("")}</ul>`;
  };

  /* El catálogo, plegado: lo de la cuenta no queda detrás de veintiséis líneas. */
  let catalogo = false;
  const demas = () =>
    `<details class="plegado" ${catalogo ? "open" : ""}><summary>${P.icono("lista")}Productos y precios${P.icono("abajo")}</summary>${C.catalogo().replace(/<div id="catalogo">[\s\S]*<h2 class="titulo">Precios/, `<div id="catalogo">${filas(B.productos(), "mas/x", { nivel: 3 })}</div><h2 class="titulo">Precios`)}</details>${C.ajustes()}`;

  const compra = () => C.compra();

  const CARTAS = [
    [
      "hoy",
      "olla",
      "Para hoy",
      () => `${B.urgentes().length} caducan, ${B.faltan().length} se acaban`,
      hoy,
    ],
    [
      "compra",
      "cesta",
      "La compra",
      () => `${B.lista().filter((i) => !i.marcado).length} por comprar`,
      compra,
    ],
    [
      "casa",
      "casa",
      "La casa",
      () => `${B.lugares.length - 1 + C.deMas().length} sitios`,
      casa,
    ],
    [
      "ticket",
      "ticket",
      "El ticket",
      () =>
        B.ticket.guardado ? "Guardado" : `${B.ticket.pendientes} por revisar`,
      () => (escaneando ? "" : C.ticket()),
    ],
    ["mas", "mandos", "Lo demás", () => "Precios y tu cuenta", demas],
  ];

  /* ---- Pintar -------------------------------------------------------------- */
  const pintar = () => {
    const { ancho, alto } = C.medidas();
    const forma =
      ancho >= 68
        ? "tres"
        : ancho >= 46
          ? "dos"
          : alto < 34
            ? "suelta"
            : "pila";
    document.documentElement.dataset.forma = forma;
    const { carta } = estado();
    const caja = $(".abierta");
    const antes = caja && { carta: caja.dataset.carta, y: caja.scrollTop };
    const ancha = forma === "dos" || forma === "tres";

    const canto = ([id, dibujo, nombre, nota]) => {
      const abierta = !escaneando && id === carta;
      return `<h2 class="canto" ${abierta ? "data-abierta" : ""}><button type="button" data-abre="${id}" data-id="${id}" data-va="${id}" aria-expanded="${abierta}" ${ancha ? "" : `style="order:0"`}>${P.icono(dibujo)}<span>${nombre}</span><small>${P.oido(". ")}${nota()}</small></button></h2>`;
    };
    const cuerpo = escaneando
      ? `<div class="abierta recinto" data-carta="escaner">${C.escaner(verbos)}<div class="cierre"><button type="button" class="boton" data-cierra data-id="cierra">Cerrar el escáner</button></div></div>`
      : (() => {
          const c = CARTAS.find((x) => x[0] === carta) ?? CARTAS[0];
          return `<div class="abierta recinto" data-carta="${c[0]}" role="region" aria-label="${c[2]}">${c[4]()}</div>`;
        })();
    const donde = escaneando
      ? -1
      : Math.max(
          0,
          CARTAS.findIndex((c) => c[0] === carta),
        );
    /* En ancho, los cantos en columna y la carta al lado; en el móvil, en medio. */
    const html = ancha
      ? `<div class="cantos">${CARTAS.map(canto).join("")}</div>${cuerpo}`
      : escaneando
        ? `${cuerpo}${CARTAS.map(canto).join("")}`
        : `${CARTAS.slice(0, donde + 1)
            .map(canto)
            .join("")}${cuerpo}${CARTAS.slice(donde + 1)
            .map(canto)
            .join("")}`;
    P.poner($("#sitio"), html);
    const nueva = $(".abierta");
    if (antes && antes.carta === nueva.dataset.carta) nueva.scrollTop = antes.y;

    const fija = $("#fija");
    fija.hidden = forma !== "tres" || carta === "compra";
    P.poner(fija, fija.hidden ? "" : compra().replace('data-fin="compra"', ""));
    P.poner(
      $("#aviso"),
      hecho
        ? `<div class="aviso"><p>${s(hecho)}</p><button type="button" data-hacer="deshacer" data-id="">Deshacer</button></div>`
        : "",
    );
    resultados();
    if (subir && $(subir)) {
      arriba(subir);
      if (location.hash) subir = "";
    }
  };

  const resultados = () => {
    const t = texto.trim();
    const r = B.buscar(t);
    P.poner(
      $("#resultados"),
      t
        ? `<div class="botones"><button type="button" class="boton lleno" data-apunta data-id="apunta">Apuntar «${s(t)}»</button><button type="button" class="boton" data-limpia data-id="limpia">Cerrar</button></div>${r.length ? `<ul>${r.map((p) => fila(p, "busca/x", { nivel: 2 })).join("")}</ul>` : P.vacio("No tienes ningún producto con ese nombre.")}`
        : "",
    );
  };

  const limpia = () => {
    texto = "";
    $("#busca").value = "";
  };

  /* Lo que se abre se pone arriba de su caja, sin mover lo demás. */
  const arriba = (q) => {
    const el = $(q);
    const caja = el?.closest(".abierta");
    if (!el || !caja) return;
    if (document.documentElement.dataset.forma === "suelta")
      el.scrollIntoView({ block: "start" });
    else
      caja.scrollTop +=
        el.getBoundingClientRect().top - caja.getBoundingClientRect().top;
  };

  document.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el) return;
    const d = el.dataset;
    if (d.va !== undefined) {
      subir = d.abre?.includes("/")
        ? `[data-id="${d.abre}"]`
        : d.ficha
          ? "li[data-abierta]"
          : "";
      escaneando = false;
      const va = d.va.replace(/\/$/, "");
      if (d.ficha && va.startsWith("busca")) {
        /* Desde los resultados se abre en su sitio de la casa. */
        const p = B.producto(d.ficha);
        limpia();
        poneHash(`casa/${p.lugar || "sin"}/${p.id}`);
      } else poneHash(va);
    } else if ("lejos" in d) {
      deLejos = !deLejos;
      pintar();
    } else if ("apunta" in d) {
      const t = texto;
      limpia();
      /* Lo que estabas mirando vuelve a la vista al terminar de apuntar. */
      subir = estado().ficha ? "li[data-abierta]" : "";
      B.apuntar(t);
      $("#busca").focus({ preventScroll: true });
    } else if ("limpia" in d) {
      limpia();
      pintar();
      $("#busca").focus();
    } else if ("cierra" in d || el.id === "codigo") {
      escaneando = el.id === "codigo" ? !escaneando : false;
      limpia();
      pintar();
      (escaneando ? $('[data-com="leer"]') : $("#codigo")).focus();
    }
  });
  document.addEventListener(
    "toggle",
    (e) => {
      if (e.target.matches(".plegado")) catalogo = e.target.open;
    },
    true,
  );
  $("#busca").addEventListener("input", (e) => {
    texto = e.target.value;
    resultados();
  });
  $("#formbusca").addEventListener("submit", (e) => e.preventDefault());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && (texto || escaneando)) {
      limpia();
      escaneando = false;
      pintar();
      $("#busca").focus();
    }
  });
  addEventListener("hashchange", () => {
    escaneando = false;
    pintar();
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
