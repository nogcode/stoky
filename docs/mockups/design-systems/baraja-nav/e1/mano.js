/* La mano: primero se coge, luego se dice qué se ha hecho con ello. */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const C = window.COMUN;
  const s = P.seguro;
  const $ = (q) => document.querySelector(q);

  /* id -> cuántas unidades se juegan */
  const mano = new Map();
  let panel = ""; // "buscar" | "apuntar" | "mover"
  let hecho = null; // { texto, veces }
  let texto = "";
  let enLote = false;

  const vista = () => decodeURIComponent(location.hash.slice(1)) || "mesa";

  /* ---- Coger --------------------------------------------------------------- */
  const coger = (p) => {
    const suyo = mano.has(p.id);
    return `<button type="button" class="boton coger ${suyo ? "lleno" : ""}" data-coger="${p.id}" aria-label="${suyo ? `Cogido: «${s(p.nombre)}». Soltarlo` : `Coger «${s(p.nombre)}»`}">${suyo ? P.icono("hecho") : ""}${suyo ? "Cogido" : "Coger"}</button>${suyo && document.documentElement.dataset.forma === "suelta" ? `<button type="button" class="boton llano" data-a-la-mano>Ir a la mano</button>` : ""}`;
  };

  /* ---- La mesa ------------------------------------------------------------- */
  const comer = () => {
    const u = B.urgentes();
    return `<section data-fin="comer" aria-labelledby="h-comer"><h2 class="titulo" id="h-comer">Comer ya <small>${u.length} por gastar</small></h2><ul class="cortas">${u
      .map(
        (p) =>
          `<li class="fila ${C.vuelta(p) ? "dorso" : ""}"><div><h3><a class="nombre" href="#producto/${p.id}">${s(p.nombre)}</a></h3><p class="suave">${B.caducidad(p)}</p></div><div class="verbo">${coger(p)}</div></li>`,
      )
      .join("")}</ul></section>`;
  };

  const puertaFalta = () => {
    const f = B.faltan();
    return `<a class="puerta falta" href="#falta">${P.icono("aviso")}<span>Se acaba: ${f.length} cosas<small>${f
      .slice(0, 3)
      .map((p) => s(p.nombre.toLowerCase()))
      .join(
        ", ",
      )}${f.length > 3 ? ` y ${f.length - 3} más` : ""}</small></span></a>`;
  };
  const falta = () =>
    `<section aria-labelledby="h-falta"><h2 class="titulo" id="h-falta">Se acaba <small>${B.faltan().length} por debajo del mínimo</small></h2>${C.filas(B.faltan(), coger, "No falta nada.")}</section>`;

  const cartas = () =>
    `<h2 class="titulo">La casa</h2><div class="cartas">${B.lugares
      .map((l) => {
        const n = B.deLugar(l.id).length;
        const dentro = l.padre
          ? `En la ${B.lugar(l.padre).nombre.toLowerCase()}`
          : `${n} ${n === 1 ? "cosa" : "cosas"}`;
        return P.carta(l.id, {
          es: "a",
          nota: dentro,
          atributos: `href="#lugar/${l.id}" ${vista() === `lugar/${l.id}` ? 'aria-current="page"' : ""}`,
        });
      })
      .join("")}${C.deMas()
      .map(
        (n) =>
          `<div class="carta" data-palo="comodin"><span class="pinta" aria-hidden="true"><i></i></span><span class="cara">${s(n)}</span></div>`,
      )
      .join("")}</div>`;

  const demas = () => {
    const t = B.ticket;
    const ir = (h, dibujo, nombre, nota = "") =>
      `<li><a class="puerta" href="#${h}" ${vista() === h ? 'aria-current="page"' : ""}>${P.icono(dibujo)}<span>${nombre}${nota ? `<small>${nota}</small>` : ""}</span></a></li>`;
    return `<h2 class="titulo">Además</h2><ul class="puertas">${ir("ticket", "ticket", "El ticket", t.guardado ? "Guardado" : `${t.pendientes} por revisar`)}${ir("cocina", "olla", "Vista de cocina", "Para leer de lejos")}${ir("catalogo", "lista", "Productos y precios")}${ir("ajustes", "mandos", "Cuenta y ajustes")}</ul>`;
  };

  /* ---- Lo que se ve -------------------------------------------------------- */
  const verbosFila = (p) => coger(p);
  const cuerpo = (v, columnas) => {
    const [que, id] = v.split("/");
    if (que === "lugar") {
      const l = B.lugar(id ?? "");
      const ps = B.deLugar(l.id);
      return `<div ${l.id === "bano" ? 'data-fin="bano"' : ""}><h2 class="titulo">En ${l.id ? l.camino.toLowerCase() : "ningún sitio"} <small>${ps.length} productos</small></h2>${C.filas(ps, verbosFila)}</div>`;
    }
    if (que === "producto") {
      const p = B.producto(id);
      if (!p) return P.vacio("Ese producto ya no está.");
      return `<div ${p.id === "queso" ? 'data-fin="queso"' : ""} ${p.id === "detergente" ? 'data-fin="detergente"' : ""}><div class="botones ficha-coger">${coger(p)}</div>${P.ficha(p)}</div>`;
    }
    if (que === "falta") return falta();
    if (que === "compra")
      return C.compra(
        '<div class="cierre"><button type="button" class="boton" data-carro>Coger todo lo del carro para guardarlo</button></div>',
      );
    if (que === "ticket") return C.ticket();
    if (que === "escanear") return C.escaner(verbosFila);
    if (que === "cocina") return C.cocina();
    if (que === "catalogo") return C.catalogo(verbosFila);
    if (que === "ajustes") return C.ajustes();
    return columnas
      ? `<div class="hoy">${comer()}${falta()}</div>`
      : comer() + puertaFalta() + cartas() + demas();
  };

  const TITULOS = {
    mesa: "La mesa",
    falta: "Se acaba",
    compra: "La compra",
    ticket: "El ticket",
    escanear: "Escanear",
    cocina: "En la cocina",
    catalogo: "Productos y precios",
    ajustes: "Cuenta y ajustes",
  };
  const titulo = (v) => {
    const [que, id] = v.split("/");
    if (que === "lugar") return B.lugar(id ?? "").nombre;
    if (que === "producto") return B.lugar(B.producto(id)?.lugar ?? "").camino;
    return TITULOS[que] ?? "La mesa";
  };

  /* ---- La mano ------------------------------------------------------------- */
  const campo = () => {
    const apuntando = panel === "apuntar";
    return `<form class="escribir" data-escribir novalidate><div class="campo"><label for="escrito">${apuntando ? "Qué apunto en la lista" : "Qué buscas"}</label><input class="entrada" id="escrito" type="text" autocomplete="off" inputmode="${apuntando ? "text" : "search"}" enterkeyhint="${apuntando ? "done" : "search"}"></div><div class="botones">${apuntando ? '<button type="submit" class="boton lleno">Apuntar</button>' : ""}<button type="button" class="boton" data-panel="">Cerrar</button></div></form>`;
  };

  const enMano = () => {
    if (panel === "buscar" || panel === "apuntar") return campo();
    if (!mano.size)
      return `<h2 class="rot">Nada en la mano</h2><p class="suave pista">Coge algo para decir qué has hecho con ello.</p><div class="vacia"><button type="button" class="boton" data-panel="buscar">${P.icono("lupa")}Buscar</button><button type="button" class="boton" data-panel="apuntar">${P.icono("lapiz")}Apuntar</button><a class="boton" href="#ticket">${P.icono("ticket")}Ticket</a><a class="boton" href="#escanear">${P.icono("codigo")}Escanear</a></div>`;
    for (const id of mano.keys()) if (!B.producto(id)) mano.delete(id);
    const cosas = [...mano]
      .map(([id, n]) => {
        const p = B.producto(id);
        return `<li data-palo="${B.lugar(p.lugar).palo}">${P.pinta(p.lugar)}<div class="tenida"><span><b>${s(p.nombre)}</b><small class="suave">Hay ${B.cantidad(p)}</small></span><div class="paso" role="group" aria-label="Cuánto de «${s(p.nombre)}»"><button type="button" data-n="-1" data-id="${id}" aria-label="Menos de «${s(p.nombre)}»" ${n <= 1 ? "disabled" : ""}>${P.icono("menos")}</button><span class="cuanta">${B.num(n)} <small>${n === 1 ? p.unidad : p.unidades}</small></span><button type="button" data-n="1" data-id="${id}" aria-label="Más de «${s(p.nombre)}»">${P.icono("mas")}</button></div><button type="button" class="boton llano" data-coger="${id}" aria-label="Soltar «${s(p.nombre)}»">Soltar</button></div></li>`;
      })
      .join("");
    const mover =
      panel === "mover"
        ? `<form data-mover class="escribir mover">${P.campoLugar("", "Llevar a")}<div class="botones"><button type="submit" class="boton lleno">Llevarlo ahí</button><button type="button" class="boton" data-panel="">Cerrar</button></div></form>`
        : "";
    return `<h2 class="rot">En la mano <span class="suave">${mano.size}</span></h2><ul class="tenidas">${cosas}</ul>${mover || `<div class="jugadas" role="group" aria-label="Qué has hecho con ello"><button type="button" class="boton lleno" data-jugar="usar">He usado</button><button type="button" class="boton lleno" data-jugar="traer">He traído</button><button type="button" class="boton" data-jugar="apuntar">A la lista</button><button type="button" class="boton" data-panel="mover">Cambiar de sitio</button></div>`}`;
  };

  const resultados = () => {
    if (panel !== "buscar" && panel !== "apuntar") return "";
    if (panel === "buscar") return C.resultados(texto, verbosFila);
    const r = B.buscar(texto).slice(0, 4);
    return r.length
      ? `<p class="suave">¿Es uno de estos?</p><ul>${r.map((p) => `<li><button type="button" class="boton ancho" data-apuntar="${p.id}">Apuntar «${s(p.nombre)}»</button></li>`).join("")}</ul>`
      : "";
  };

  /* ---- Pintar -------------------------------------------------------------- */
  const pintar = () => {
    const { ancho, alto } = C.medidas();
    const forma =
      ancho >= 64
        ? "tres"
        : ancho >= 46
          ? "dos"
          : alto < 34
            ? "suelta"
            : "pila";
    document.documentElement.dataset.forma = forma;
    const v = vista();
    const tres = forma === "tres";
    const h1 = $("#donde");
    h1.textContent = titulo(v);
    P.poner(
      $("#vuelve"),
      v === "mesa" || tres
        ? `<a class="boton" href="#ajustes">${P.icono("persona")}Ajustes</a>`
        : `<a class="boton" href="#mesa">${P.icono("izquierda")}La mesa</a>`,
    );
    const faltan = B.lista().filter((i) => !i.marcado).length;
    P.poner(
      $("#compra-ir"),
      `<a class="boton" href="#compra" ${v === "compra" ? 'aria-current="page"' : ""}>${P.icono("cesta")}Compra <b>${faltan}</b></a>`,
    );
    const mesa = $("#mesa");
    mesa.hidden = !tres;
    P.poner(
      mesa,
      tres
        ? `<a class="boton" href="#mesa">Lo de hoy</a>${cartas()}${demas()}`
        : "",
    );
    P.poner($("#sitio"), cuerpo(v, tres));
    P.poner(
      $("#aviso"),
      hecho
        ? `<div class="aviso"><p>${s(hecho.texto)}</p>${hecho.veces ? '<button type="button" data-deshacer>Deshacer</button>' : ""}</div>`
        : "",
    );
    P.poner($("#enmano"), enMano());
    P.poner($("#resultados"), resultados());
  };

  const abrir = (cual) => {
    const antes = panel;
    panel = cual;
    texto = "";
    pintar();
    (cual
      ? ($("#escrito") ?? $("#enmano select"))
      : ($(`#enmano [data-panel="${antes}"]`) ?? $("#enmano button"))
    )?.focus();
  };

  /* ---- Jugar --------------------------------------------------------------- */
  const jugar = (que, donde) => {
    const textos = [];
    enLote = true;
    for (const [id, n] of mano) {
      const t =
        que === "usar"
          ? B.usar(id, Math.min(n, B.producto(id).stock))
          : que === "traer"
            ? B.guardar(id, n)
            : que === "apuntar"
              ? B.lista().some((i) => i.id === id && !i.marcado)
                ? ""
                : B.apuntar(id)
              : B.mover(id, donde);
      if (t) textos.push(t);
    }
    enLote = false;
    const todo = textos.join(" ") || "No había nada que hacer.";
    hecho = textos.length
      ? { texto: todo, veces: textos.length }
      : { texto: todo, veces: 0 };
    mano.clear();
    panel = "";
    B.decir(todo);
    pintar();
    $("#aviso button")?.focus({ preventScroll: true });
  };

  /* Con teclado, la mano está a un paso desde el principio de la página. */
  $("[data-salta]").addEventListener("click", (e) => {
    e.preventDefault();
    $("#enmano button:not([data-n]), #enmano a")?.focus();
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el) return;
    const d = el.dataset;
    if (d.coger) {
      const p = B.producto(d.coger);
      if (mano.delete(p.id)) B.decir(`Has soltado «${p.nombre}».`);
      else {
        mano.set(p.id, Math.min(1, p.stock || 1));
        B.decir(`«${p.nombre}» en la mano. ${mano.size} en total.`);
      }
      panel = "";
      hecho = null;
      pintar();
    } else if ("aLaMano" in d) {
      $("#enmano").scrollIntoView();
      $("#enmano button").focus();
    } else if (d.n) {
      const p = B.producto(d.id);
      mano.set(d.id, Math.max(1, Math.floor(mano.get(d.id)) + Number(d.n)));
      B.decir(B.cantidad(p, mano.get(d.id)));
      pintar();
    } else if ("panel" in d) abrir(d.panel);
    else if (d.jugar) jugar(d.jugar);
    else if ("carro" in d) {
      for (const i of B.lista())
        if (i.marcado && B.producto(i.id)) mano.set(i.id, 1);
      B.decir(`${mano.size} cosas en la mano. Ahora pulsa «He traído».`);
      pintar();
      $("#enmano button:not([data-n])")?.focus();
    } else if (d.apuntar) {
      B.apuntar(d.apuntar);
      abrir("");
    } else if ("deshacer" in d) {
      enLote = true;
      for (let i = 0; i < hecho.veces; i++) B.deshacer();
      enLote = false;
      hecho = null;
      B.decir("Deshecho.");
      pintar();
    }
  });
  document.addEventListener("submit", (e) => {
    if ("escribir" in e.target.dataset) {
      e.preventDefault();
      if (panel === "apuntar" && texto.trim()) {
        B.apuntar(texto);
        abrir("");
      }
    } else if ("mover" in e.target.dataset) {
      e.preventDefault();
      jugar("mover", e.target.elements.lugar.value);
    }
  });
  document.addEventListener("input", (e) => {
    if (e.target.id !== "escrito") return;
    texto = e.target.value;
    P.poner($("#resultados"), resultados());
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel) abrir("");
  });
  addEventListener("hashchange", () => {
    hecho = null;
    panel = "";
    pintar();
    $("#sitio").scrollTop = 0;
    scrollTo(0, 0);
    $("#donde").focus();
  });
  addEventListener("resize", pintar);

  P.atender();
  C.atender(pintar);
  /* Lo que hacen las piezas (ficha, ticket, lista) también deja su Deshacer. */
  B.alCambiar(({ que, texto: t }) => {
    if (enLote) return;
    if (que !== "deshacer") hecho = { texto: t, veces: 1 };
    else hecho = null;
    pintar();
  });
  pintar();
})();
