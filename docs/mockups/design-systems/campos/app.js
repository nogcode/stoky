/** The prototype itself: one house in memory, five places, one dock. */
(() => {
  const $ = (s) => document.querySelector(s);
  const S = window.STOKY;
  const esc = (t) =>
    String(t).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const num = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
  /** Units in full: a screen reader spells "L", and not everybody reads "kg". */
  const LARGO = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
  const ud = (p, n) =>
    LARGO[p.unidad]?.[n === 1 ? 0 : 1] ?? (n === 1 ? p.unidad : p.unidades);
  /** The same for "6 L" and "0,85 €/L", which come written. */
  const largo = (t) =>
    t
      .replace("/L", "/litro")
      .replace("/kg", "/kilo")
      .replace("/", " por ")
      .replace(
        /^([\d,]+) (L|kg)$/,
        (_, n, u) => `${n} ${LARGO[u][n === "1" ? 0 : 1]}`,
      );
  const llano = (t) =>
    t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

  let datos = structuredClone({
    productos: S.productos,
    lista: S.lista.items,
    lineas: S.ticket.lineas.map((l, i) => ({ ...l, id: `l${i}` })),
    guardado: false,
  });
  const ui = {
    pantalla: "casa",
    elegida: null,
    filtro: null,
    busca: "",
    editando: null,
    buscando: false,
  };
  let antes = null;
  /** The control that made the change, to go back to it on undoing. */
  let deshaceEn = null;
  let abreBuscar = false;

  /* ---------- What each thing is ---------- */
  const ESTADOS = {
    falta: "Falta",
    ya: "Comer ya",
    caducado: "Caducado",
    bien: "Bien",
  };
  function estado(p) {
    if (p.stock === 0) return "nada";
    if (p.caducaEn !== null && p.caducaEn < 0) return "caducado";
    if (p.caducaEn !== null && p.caducaEn <= 3) return "ya";
    if (p.minimo !== null && p.stock < p.minimo) return "poco";
    return "bien";
  }
  const grupo = (p) => {
    const e = estado(p);
    return e === "nada" || e === "poco" ? "falta" : e;
  };
  function caduca(n) {
    if (n === null) return "No caduca";
    if (n < -1) return `Caducó hace ${-n} días`;
    if (n === -1) return "Caducó ayer";
    if (n === 0) return "Caduca hoy";
    if (n === 1) return "Caduca mañana";
    if (n < 60) return `Caduca en ${n} días`;
    if (n < 365) return `Caduca en ${Math.round(n / 30)} meses`;
    return n < 545
      ? "Caduca en 1 año"
      : `Caduca en ${Math.round(n / 365)} años`;
  }
  const falta = (p) => {
    const n = p.minimo - p.stock;
    return `${n === 1 ? "falta" : "faltan"} ${num(n)}`;
  };
  function dice(p) {
    const e = estado(p);
    if (e === "nada") return "no queda";
    if (e === "poco") return falta(p);
    if (e === "bien") return "";
    const corta = p.minimo !== null && p.stock < p.minimo;
    return caduca(p.caducaEn).toLowerCase() + (corta ? `, ${falta(p)}` : "");
  }
  const hay = (p) =>
    [`${num(p.stock)} ${ud(p, p.stock)}`, dice(p)].filter(Boolean).join(", ");
  const paso = (p) => (Number.isInteger(p.stock) ? 1 : 0.1);
  const enLista = (id) => datos.lista.some((i) => i.id === id && !i.comprado);
  const producto = (id) => datos.productos.find((p) => p.id === id);

  /* ---------- Pieces ---------- */
  const TRAZOS = {
    casa: "M3 11.5 12 4l9 7.5M5.5 9.8V20h13V9.8M12 20v-6.5",
    compra: "M3 9h18l-2 11H5L3 9ZM8 9l3-6M16 9l-3-6M9.5 13v3.5M14.5 13v3.5",
    ticket: "M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9.5 8h5M9.5 12h5",
    cocina:
      "M4 10h14v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-6ZM18 11.5h3M8 3v3.5M13 3v3.5",
    mas: "M12 5v14M5 12h14",
    menos: "M5 12h14",
    cerrar: "m6 6 12 12M18 6 6 18",
    hecho: "m4.5 12.5 5 5 10-11",
    lupa: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 21 21",
  };
  const icono = (n) =>
    `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;
  /** One tree per unit there should be: planted, or the hole where it goes. */
  const olivos = (hay, minimo) =>
    minimo && minimo <= 12
      ? `<span class="olivos" aria-hidden="true">${Array.from({ length: minimo }, (_, i) => `<i${i < hay ? ' class="si"' : ""}></i>`).join("")}</span>`
      : "";
  /** A field with its label always in sight, and room for what went wrong. */
  const campo = (f, rotulo, { dibujo = "", valor = "" } = {}) =>
    `<label class="campo-texto"><span>${dibujo}${rotulo}</span><input name="q" data-f="${f}" autocomplete="off" aria-describedby="error-${f}" value="${esc(valor)}"></label>`;
  const error = (f) => `<p class="error" id="error-${f}" role="alert"></p>`;
  /** Says what the button does next, and not whether it is "pressed" too. */
  const botonLista = (p, clase) =>
    boton(
      "lista",
      enLista(p.id)
        ? `${icono("hecho")}En la lista<span class="vh">: ${esc(p.nombre)}. Quitar de la lista</span>`
        : `A la lista<span class="vh">: ${esc(p.nombre)}</span>`,
      { id: p.id, clase: `${clase} ${enLista(p.id) ? "puesto" : ""}` },
    );
  const boton = (accion, texto, { clase = "", id = "", extra = "" } = {}) =>
    `<button type="button" class="boton ${clase}" data-a="${accion}" data-id="${id}" data-f="${accion}-${id}" ${extra}>${texto}</button>`;

  /** The pause a line break makes for the eye, for the ear. */
  const COMA = '<span class="vh">, </span>';

  /* ---------- Casa ---------- */
  function parcela(p) {
    const e = estado(p);
    const elegida = ui.elegida === p.id;
    return `<li class="campo ${e}" data-k="${p.id}" data-estado="${e}" ${elegida ? "data-elegida" : ""}>
      <button type="button" data-a="elegir" data-id="${p.id}" data-f="p-${p.id}" aria-pressed="${elegida}">
        <span class="nombre">${esc(p.nombre)}${COMA}</span>
        <span class="cuenta"><b>${num(p.stock)} <small${p.unidad === "unidad" ? ' class="vh"' : ""}>${esc(ud(p, p.stock))}</small>${COMA}</b>
        ${dice(p) ? `<span class="dice">${dice(p)}</span>` : ""}
        ${e === "bien" ? "<span>bien</span>" : ""}
        ${grupo(p) === "falta" ? olivos(p.stock, p.minimo) : ""}</span>
      </button></li>`;
  }
  function visibles() {
    const q = llano(ui.busca);
    return datos.productos.filter(
      (p) =>
        (!ui.filtro || grupo(p) === ui.filtro) &&
        (!q ||
          llano(`${p.nombre} ${p.marca ?? ""} ${p.ubicacion}`).includes(q)),
    );
  }
  function casa() {
    const ver = visibles();
    const lugar = (u) => {
      const suyos = ver.filter((p) => p.ubicacion === u);
      return suyos.length
        ? `<section class="lugar" style="--filas:${Math.ceil(suyos.length / 2)}"><h2>${u}</h2><ul class="campos">${suyos.map(parcela).join("")}</ul></section>`
        : "";
    };
    const [a, b, c, d] = S.ubicaciones;
    const nada = ui.busca
      ? `<p class="vacio">No hay nada en casa que se llame «${esc(ui.busca)}». Con «Añadir» lo guardas en la despensa.</p>`
      : `<p class="vacio">Ahora mismo no hay nada en «${ESTADOS[ui.filtro]}».</p>`;
    const mitades = [lugar(a) + lugar(b), lugar(c) + lugar(d)].filter(Boolean);
    $("#tierra").innerHTML = ver.length
      ? mitades.map((m) => `<div class="mitad">${m}</div>`).join("")
      : nada;
  }
  /** What the search would open: the exact name, or the only one left. */
  const hallado = () => {
    if (!ui.busca) return undefined;
    const ver = visibles();
    return (
      datos.productos.find((p) => llano(p.nombre) === llano(ui.busca)) ??
      (ver.length === 1 ? ver[0] : undefined)
    );
  };
  const rotuloBuscar = () => (hallado() ? "Abrir" : `${icono("mas")}Añadir`);
  function mandoCasa() {
    const p = producto(ui.elegida);
    if (!p)
      return `<form class="fila buscar ${ui.buscando || ui.busca ? "" : "plegada"}" data-envia="buscar">
        ${campo("buscar", "Buscar o añadir", { dibujo: icono("lupa"), valor: ui.busca })}
        <button class="boton principal" data-f="anadir">${rotuloBuscar()}</button>${error("buscar")}</form>`;
    const detalle = [
      dice(p) || "bien",
      p.ubicacion.toLowerCase(),
      p.minimo === null ? "sin mínimo" : `mínimo ${num(p.minimo)}`,
      ...(["ya", "caducado"].includes(estado(p))
        ? []
        : [caduca(p.caducaEn).toLowerCase()]),
    ].join(", ");
    return `<section class="ficha ${estado(p)}" aria-labelledby="ficha-nombre">
      <div class="fila"><div class="quien"><h2 id="ficha-nombre" data-f="ficha-nombre" tabindex="-1">${esc(p.nombre)}</h2><p>${detalle[0].toUpperCase()}${detalle.slice(1)}</p></div>
      ${boton("detalle", `Ficha<span class="vh"> de ${esc(p.nombre)}</span>`, { id: p.id, clase: "linea" })}
      ${boton("soltar", `${icono("cerrar")}<span class="vh">Cerrar ${esc(p.nombre)}</span>`, { clase: "solo" })}</div>
      <div class="fila">
        <div class="paso">${boton("quitar", `${icono("menos")}<span class="vh">Quitar ${num(paso(p))} ${esc(ud(p, paso(p)))} de ${esc(p.nombre)}</span>`, { id: p.id, clase: "principal", extra: p.stock === 0 ? 'aria-disabled="true"' : "" })}
        <p class="hay"><b>${num(p.stock)}</b> ${esc(ud(p, p.stock))}</p>
        ${boton("poner", `${icono("mas")}<span class="vh">Poner ${num(paso(p))} ${esc(ud(p, paso(p)))} de ${esc(p.nombre)}</span>`, { id: p.id, clase: "principal" })}</div>
        ${botonLista(p, "linea")}
      </div></section>`;
  }

  /* ---------- Compra ---------- */
  const CUALQUIERA = "En cualquier tienda";
  function compra() {
    const tiendas = [
      ...new Set(datos.lista.map((i) => i.tienda ?? CUALQUIERA)),
    ];
    const linea = (i) => {
      const e = i.comprado ? "bien" : "poco";
      const mejor = i.mejor
        ? i.mejor.tienda === i.tienda
          ? `${largo(i.mejor.precio)}, el mejor precio`
          : `Más barato en ${i.mejor.tienda}: ${largo(i.mejor.precio)}`
        : "Sin precios todavía";
      return `<li class="campo ${e} ancho" data-k="c-${i.id}" data-estado="${e}"><label>
        <input type="checkbox" data-a="tachar" data-id="${i.id}" data-f="t-${i.id}" ${i.comprado ? "checked" : ""}>
        <span class="aro" aria-hidden="true">${icono("hecho")}</span>
        <span class="texto"><span class="nombre">${esc(i.nombre)}${COMA}</span>
        <span class="cuenta"><b>${esc(largo(i.cantidad))}${COMA}</b> ${i.comprado ? '<span class="dice">en el carro</span>' : ""}</span>
        ${i.comprado ? "" : `<span class="menor">${esc(mejor)}</span>`}</span>
      </label></li>`;
    };
    $("#tierra").innerHTML = datos.lista.length
      ? tiendas
          .map(
            (t) =>
              `<section class="lugar"><h2>${esc(t)}</h2><ul class="campos">${datos.lista
                .filter((i) => (i.tienda ?? CUALQUIERA) === t)
                .map(linea)
                .join("")}</ul></section>`,
          )
          .join("")
      : '<p class="vacio">La lista está vacía. Escribe abajo lo que haga falta.</p>';
  }
  function mandoCompra() {
    const n = datos.lista.filter((i) => i.comprado).length;
    return `${n ? `<div class="fila">${boton("guardar-compra", `Guardar en casa ${n === 1 ? "lo comprado" : `las ${n} compradas`}`, { clase: "principal todo" })}</div>` : ""}
      <form class="fila buscar" data-envia="apuntar">${campo("apuntar", "¿Qué falta?")}
      <button class="boton ${n ? "linea" : "principal"}" data-f="apuntar-boton">${icono("mas")}Apuntar</button>${error("apuntar")}</form>`;
  }

  /* ---------- Ticket ---------- */
  const pendiente = (l) => l.estado === "elegir" || l.estado === "nuevo";
  function ticket() {
    const T = S.ticket;
    const linea = (l) => {
      const e = pendiente(l) ? (l.estado === "nuevo" ? "poco" : "ya") : "bien";
      const cabeza = `<div class="cuenta"><h3 class="nombre" data-f="linea-${l.id}" tabindex="-1">${esc(l.producto ?? l.nombre)}</h3> <b>${l.precio}</b></div>
        <p class="menor">${l.estado === "auto" ? "Reconocido. " : l.estado === "confirmado" ? "Revisado. " : ""}En el ticket: ${esc(l.leido)}</p>`;
      let pie;
      if (ui.editando === l.id)
        pie = `<form class="fila" data-envia="corregir" data-id="${l.id}">${campo("corregir", "Nombre del producto", { valor: l.producto ?? l.nombre })}<button class="boton solido">Guardar</button>${boton("no-corregir", "Dejarlo como estaba", { id: l.id, clase: "claro" })}${error("corregir")}</form>`;
      else if (datos.guardado) pie = "";
      else if (l.estado === "elegir")
        pie = `<p class="dice" id="cual-${l.id}">¿Cuál de los dos es?</p><div class="fila" role="group" aria-labelledby="cual-${l.id}">${l.candidatos.map((c, i) => `<button type="button" class="boton solido" data-a="candidato" data-id="${l.id}" data-valor="${esc(c)}" data-f="cand-${i}">${esc(c)}</button>`).join("")}</div>`;
      else if (l.estado === "nuevo")
        pie = `<p class="dice">No lo tienes en casa todavía.</p><div class="fila">${boton("crear", `${icono("mas")}Crear «${esc(l.nombre)}»`, { id: l.id, clase: "solido" })}${boton("corregir", `Corregir<span class="vh"> ${esc(l.nombre)}</span>`, { id: l.id, clase: "claro" })}</div>`;
      else
        pie = `<div class="fila">${l.estado === "auto" ? boton("aceptar", `${icono("hecho")}Está bien<span class="vh">: ${esc(l.nombre)}</span>`, { id: l.id, clase: "solido" }) : ""}${boton("corregir", `Corregir<span class="vh"> ${esc(l.nombre)}</span>`, { id: l.id, clase: "claro" })}</div>`;
      return `<li class="campo ${e} ancho" data-k="${l.id}" data-estado="${e}"><div class="linea-ticket">${cabeza}${pie}</div></li>`;
    };
    $("#tierra").innerHTML =
      `<section class="lugar"><h2>${T.tienda}, ${T.fecha}</h2><ul class="campos">${datos.lineas.map(linea).join("")}</ul></section>`;
  }
  function mandoTicket() {
    const n = datos.lineas.filter(pendiente).length;
    if (datos.guardado)
      return `<div class="fila"><a class="boton principal todo" href="#inicio">Ver la casa</a></div>`;
    return `<div class="fila">${boton("foto", "Ver la foto", { clase: "linea" })}${
      n
        ? boton(
            "ir-pendiente",
            `Revisar ${n === 1 ? "la que falta" : `las ${n} que faltan`}`,
            { clase: "principal todo" },
          )
        : boton("guardar-ticket", "Guardar en casa", {
            clase: "principal todo",
          })
    }</div>`;
  }

  /* ---------- Cocina ---------- */
  function cocina() {
    const urgente = datos.productos
      .filter((p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7)
      .sort((a, b) => a.caducaEn - b.caducaEn);
    const usar = (p) =>
      estado(p) === "caducado"
        ? "Ya no está"
        : p.stock <= 1
          ? "Usado"
          : `Usar 1 ${ud(p, 1)}`;
    $("#tierra").innerHTML = urgente.length
      ? `<section class="lugar"><h2>Para comer primero</h2><ul class="campos">${urgente
          .map((p) => {
            const e = estado(p);
            return `<li class="campo ${e}" data-k="k-${p.id}" data-estado="${e}"><div class="plato">
            <h3 class="nombre" data-f="plato-${p.id}" tabindex="-1">${esc(p.nombre)}</h3><p class="dice">${caduca(p.caducaEn)}</p><p class="menor">${num(p.stock)} ${esc(ud(p, p.stock))} en ${p.ubicacion.endsWith("a") ? "la" : "el"} ${p.ubicacion.toLowerCase()}${p.minimo !== null && p.stock < p.minimo ? `, ${falta(p)}` : ""}</p>
            <div class="fila">${boton("usar", `${usar(p)}<span class="vh">: ${esc(p.nombre)}</span>`, { id: p.id, clase: "solido" })}
            ${botonLista(p, "claro")}</div></div></li>`;
          })
          .join("")}</ul></section>`
      : '<p class="vacio">No hay nada que corra prisa esta semana.</p>';
  }

  /* ---------- Hoja del sistema ---------- */
  const grupoRadios = (que, titulo, lista, prefijo) =>
    `<fieldset><legend>${titulo}</legend><div class="opciones">${lista
      .map(
        (o) =>
          `<label class="opcion"><input type="radio" name="${prefijo}-${que}" data-ajuste="${que}" data-f="${prefijo}-${o.id}" value="${o.id}" ${Ajustes.estado[que] === o.id ? "checked" : ""}><span>${o.muestra ? `<span class="tira" aria-hidden="true">${o.muestra.map((c) => `<i style="background:${c}"></i>`).join("")}</span>` : ""}${o.nombre}</span></label>`,
      )
      .join("")}</div></fieldset>`;
  const apariencia = (prefijo) =>
    grupoRadios(
      "tema",
      "Tema",
      [
        { id: "light", nombre: "Claro" },
        { id: "dark", nombre: "Oscuro" },
        { id: "sistema", nombre: "Como el aparato" },
      ],
      prefijo,
    ) +
    grupoRadios("paleta", "Paisaje", Ajustes.sistema.paletas, prefijo) +
    grupoRadios("tipografia", "Letra", Ajustes.sistema.tipografias, prefijo);

  const lienzo = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  function rgb(nombre, sobre) {
    lienzo.clearRect(0, 0, 1, 1);
    const css = getComputedStyle(document.documentElement);
    for (const n of [sobre, nombre].filter(Boolean)) {
      lienzo.fillStyle = css.getPropertyValue(n).trim();
      lienzo.fillRect(0, 0, 1, 1);
    }
    return [...lienzo.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }
  const luz = (c) => {
    const [r, g, b] = c.map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const razon = (a, b) => {
    const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  /** [what, ink, ground, the crop drawn over the ground, minimum] */
  const PARES = [
    ["Texto", "--tinta", "--camino", null, 7],
    ["Texto menor", "--tinta-2", "--camino", null, 7],
    ["Texto menor en papel", "--tinta-2", "--papel", null, 7],
    ["Borde para escribir", "--linde", "--camino", null, 3],
    ["Borde para escribir, en papel", "--linde", "--papel", null, 3],
    ["Botón principal", "--sobre-accion", "--accion", null, 7],
    ["Bien, tono 1", "--sobre-verde", "--verde-1", "--verde-hilo", 7],
    ["Bien, tono 2", "--sobre-verde", "--verde-2", "--verde-hilo", 7],
    ["Bien, tono 3", "--sobre-verde", "--verde-3", "--verde-hilo", 7],
    ["Comer ya", "--sobre-oro", "--oro", "--oro-hilo", 7],
    ["Queda poco", "--sobre-tierra", "--tierra", "--tierra-hilo", 7],
    ["No queda", "--sobre-hoyo", "--hoyo", "--hoyo-hilo", 7],
    ["Caducado", "--sobre-amapola", "--amapola", "--amapola-hilo", 7],
    ["Olivo plantado", "--brote", "--tierra", "--tierra-hilo", 3],
    ["Borde de «no queda»", "--hoyo-borde", "--camino", null, 3],
  ];
  /** The worst of the ink on the bare field and on the crop drawn over it. */
  const medida = ([, tinta, fondo, hilo]) =>
    Math.min(
      razon(rgb(tinta), rgb(fondo)),
      hilo ? razon(rgb(tinta), rgb(hilo, fondo)) : 99,
    );
  const num2 = (n) => (Math.floor(n * 10) / 10).toFixed(1).replace(".", ",");

  const leyenda = () => `<dl class="leyenda">
      <div class="bien"><dt>Bien</dt><dd>Hay de sobra y no corre prisa.</dd></div>
      <div class="ya"><dt>Comer ya</dt><dd>Caduca en tres días o menos.</dd></div>
      <div class="poco"><dt>Falta</dt><dd>Queda menos del mínimo. Cada círculo lleno es una unidad que hay. Cada círculo vacío, una que falta. ${olivos(2, 6)}</dd></div>
      <div class="nada"><dt>Falta: no queda</dt><dd>Se ha acabado.</dd></div>
      <div class="caducado"><dt>Caducado</dt><dd>Ya no se debe comer.</dd></div></dl>`;

  function hoja() {
    const muestras = PARES.map(
      (par) =>
        `<tr><th scope="row"><span class="muestra" style="background:var(${par[2]});color:var(${par[1]})" aria-hidden="true">${par[4] === 3 ? "<i></i>" : "Aa"}</span>${par[0]}</th><td>${num2(medida(par))}:1</td><td>${par[4]}:1</td></tr>`,
    ).join("");
    $("#hoja").innerHTML = `
    <section><p class="entrada">Desde un avión se ve de un golpe qué campo está verde, cuál amarillea y cuál está sin sembrar. Aquí la casa entera es ese paisaje: se mira, no se lee.</p>
      <p>Cada producto es una parcela y no se mueve de su sitio. Lo que pide algo ocupa más tierra y cambia de color; lo que está bien ocupa menos y lo dice en voz baja. El color va siempre con su palabra.</p></section>
    <section><h2>Probar paisajes y letras</h2>${apariencia("hoja")}</section>
    <section><h2>Leyenda</h2><p>Falta es tierra arada, y lo que no queda, un yermo. En los campos, los círculos son olivos y hoyos.</p>${leyenda()}</section>
    <section><h2>Movimiento</h2><p>Al comprar, reponer o gastar, el color nuevo nace bajo el dedo y se extiende hasta la linde. Cuando algo cambia de tamaño, las lindes se corren. Con el movimiento reducido, el cambio es inmediato.</p>
      <div class="bancal"><div class="siembra" id="siembra"><span>Sin sembrar</span></div></div>${boton("sembrar", "Sembrar", { clase: "principal" })}</section>
    <section><h2>Contraste medido</h2><p>Se calcula aquí mismo para el paisaje y el tema que ves, contando también el dibujo del cultivo que pasa por debajo del texto.</p>
      <table><thead><tr><th scope="col">Pareja</th><th scope="col">Tiene</th><th scope="col">Pide</th></tr></thead><tbody>${muestras}</tbody></table></section>
    <section><h2>Letra</h2><p class="t-grande">Aceite de oliva virgen extra</p><p class="t-titulo">Faltan 4 litros de leche</p><p class="t-cuerpo">Caduca en 3 días, 24 unidades en la nevera. 0,85 € por litro, 1.234.567.890</p><p class="t-menor">Lo más pequeño: Más barato en Lidl, 2,55 € por paquete</p></section>
    <section><h2>Piezas</h2>
      <div class="piezas" inert><span class="boton principal">Principal</span><span class="boton linea">Secundario</span><span class="boton principal" aria-disabled="true">No disponible</span><span class="boton linea puesto">${icono("hecho")}En la lista</span>
      ${campo("ejemplo", "Buscar o añadir", { dibujo: icono("lupa"), valor: "arroz" })}</div>
      <p>Los botones son parcelas: cuatro lados y ninguno paralelo a otro. Solo hay una forma y ninguna sombra.</p></section>`;
  }

  /* ---------- Chrome ---------- */
  const TITULOS = {
    casa: S.hogar,
    compra: S.lista.nombre,
    ticket: "Revisar ticket",
    cocina: "Cocina",
    sistema: "Campos",
  };
  function cabecera() {
    const cuenta = `<button type="button" class="cuenta-boton" data-a="ayuda" data-f="ayuda" aria-label="Ayuda">?</button><button type="button" class="cuenta-boton" data-a="cuenta" data-f="cuenta" aria-label="Cuenta de ${S.persona.nombre} y apariencia">${S.persona.inicial}</button>`;
    let extra = "";
    if (ui.pantalla === "casa") {
      const n = Object.groupBy(datos.productos, grupo);
      extra = `<div class="filtros" role="group" aria-label="Ver solo">${Object.entries(
        ESTADOS,
      )
        .map(
          ([id, t]) =>
            `<button type="button" class="filtro ${id === "falta" ? "poco" : id}" data-a="filtrar" data-id="${id}" data-f="f-${id}" aria-pressed="${ui.filtro === id}"><b>${n[id]?.length ?? 0}</b> ${t}</button>`,
        )
        .join("")}</div>`;
    }
    const sub = {
      casa: `${S.hoy.diaSemana} ${S.hoy.dia} de ${S.hoy.mes}`,
      compra: `${datos.lista.filter((i) => i.comprado).length} de ${datos.lista.length} en el carro`,
      ticket: datos.guardado ? "Guardado en casa" : `Total ${S.ticket.total}`,
      cocina: `${S.hoy.diaSemana} ${S.hoy.dia}, ${S.hoy.hora}`,
      sistema: "Hoja del sistema",
    }[ui.pantalla];
    $("#cabecera").innerHTML =
      `<div class="titulo"><h1 data-f="titulo" tabindex="-1">${TITULOS[ui.pantalla]}</h1><p>${sub}</p></div>${cuenta}${extra}`;
    document.title = `${TITULOS[ui.pantalla]}, Stoky`;
  }
  function nav() {
    $("#nav").innerHTML = [
      ["casa", "inicio", "Casa"],
      ["compra", "compra", "Compra"],
      ["ticket", "ticket", "Tickets"],
      ["cocina", "cocina", "Cocina"],
    ]
      .map(
        ([id, ruta, t]) =>
          `<a href="#${ruta}" data-f="n-${id}" ${ui.pantalla === id ? 'aria-current="page"' : ""}>${icono(id)}${t}</a>`,
      )
      .join("");
    // On every screen, so that the other four never change place.
    $("#nav").insertAdjacentHTML(
      "beforeend",
      `<button type="button" class="nav-buscar" data-a="buscar" data-f="nav-buscar" aria-expanded="${ui.buscando}">${icono("lupa")}Buscar</button>`,
    );
  }

  const VISTAS = { casa, compra, ticket, cocina, sistema: hoja };
  const MANDOS = { casa: mandoCasa, compra: mandoCompra, ticket: mandoTicket };
  function dibujar({ foco, ...como } = {}) {
    const f = foco ?? document.activeElement?.dataset?.f;
    document.body.dataset.pantalla = ui.pantalla;
    document.body.toggleAttribute("data-ficha", Boolean(ui.elegida));
    $("#hoja").replaceChildren();
    $("#tierra").replaceChildren();
    $(".mapa").hidden = ui.pantalla === "sistema";
    cabecera();
    nav();
    VISTAS[ui.pantalla]();
    $("#mando").innerHTML = MANDOS[ui.pantalla]?.() ?? "";
    medirMano();
    // What had the focus may be gone; it goes to the title, never to nowhere.
    if (f) {
      const el = document.querySelector(`[data-f="${f}"]`) ?? $("h1");
      el.focus({ preventScroll: true });
      if (!el.closest(".mano")) el.scrollIntoView({ block: "nearest" });
    }
    if (ui.pantalla !== "sistema") Mapa.pintar(como);
  }
  /** The notice in sight. It has no timer: it goes when closed or outdated. */
  function aviso(texto) {
    $("#aviso-texto").textContent = texto;
    $("#aviso-botones").innerHTML = texto
      ? `${antes ? boton("deshacer", "Deshacer", { clase: "linea" }) : ""}${boton("cerrar-aviso", `${icono("cerrar")}<span class="vh">Cerrar el aviso</span>`, { clase: "solo" })}`
      : "";
  }
  /** What the screen already shows, for whoever does not see it. */
  const voz = (texto) => ($("#voz").textContent = texto);

  /* ---------- What can be done ---------- */
  /** `callado`: the same control takes it back, so it needs no notice. */
  function cambiar(hacer, { texto, callado = false, ...como } = {}) {
    antes = callado ? null : structuredClone(datos);
    deshaceEn = document.activeElement?.dataset?.f ?? null;
    hacer();
    dibujar({ animado: true, ...como });
    aviso(callado ? "" : texto());
    voz(callado ? texto() : "");
  }
  function poner(id, n) {
    const p = producto(id);
    p.stock = Math.max(0, Math.round((p.stock + n) * 100) / 100);
  }
  function apuntar(p) {
    if (enLista(p.id)) {
      datos.lista = datos.lista.filter((i) => i.id !== p.id);
      return;
    }
    const n = Math.max(1, (p.minimo ?? 0) - p.stock);
    datos.lista = datos.lista.filter((i) => i.id !== p.id);
    datos.lista.push({
      id: p.id,
      nombre: p.nombre,
      cantidad: `${num(n)} ${ud(p, n)}`,
      tienda: null,
      mejor: S.lista.items.find((i) => i.id === p.id)?.mejor ?? null,
      comprado: false,
    });
  }
  function abrir(titulo, cuerpo) {
    $("#dialogo").innerHTML =
      `<div class="fila"><h2 id="dialogo-titulo">${titulo}</h2>${boton("cerrar", `${icono("cerrar")}<span class="vh">Cerrar</span>`, { clase: "solo" })}</div>${cuerpo}`;
    if (!$("#dialogo").open) $("#dialogo").showModal();
  }
  const enseña = (clave) =>
    document
      .querySelector(`[data-k="${clave}"]`)
      ?.scrollIntoView({ block: "nearest" });

  const ACCIONES = {
    elegir(id, desde) {
      ui.elegida = ui.elegida === id ? null : id;
      dibujar({ animado: true, desde });
      if (ui.elegida) {
        const suelta = document.body.hasAttribute("data-suelta");
        $("#ficha-nombre").focus({ preventScroll: true });
        if (suelta) $(".ficha").scrollIntoView({ block: "nearest" });
        else enseña(id);
      }
    },
    buscar() {
      if (ui.pantalla !== "casa") {
        abreBuscar = true;
        location.hash = "inicio";
        return;
      }
      const abre = !ui.buscando;
      Object.assign(ui, { buscando: abre, elegida: null, busca: "" });
      dibujar({ animado: true, foco: abre ? "buscar" : "nav-buscar" });
    },
    soltar() {
      const f = `p-${ui.elegida}`;
      ui.elegida = null;
      dibujar({ foco: f });
    },
    filtrar(id) {
      ui.filtro = ui.filtro === id ? null : id;
      ui.elegida = null;
      dibujar({ animado: true });
      arriba();
      voz(cuantos());
    },
    quitar(id) {
      if (producto(id).stock > 0)
        cambiar(() => poner(id, -paso(producto(id))), {
          texto: () => `${producto(id).nombre}: ${hay(producto(id))}`,
          callado: true,
        });
    },
    poner(id) {
      cambiar(() => poner(id, paso(producto(id))), {
        texto: () => `${producto(id).nombre}: ${hay(producto(id))}`,
        callado: true,
      });
    },
    lista(id) {
      const p = producto(id);
      const estaba = enLista(id);
      cambiar(() => apuntar(p), {
        texto: () =>
          estaba
            ? `${p.nombre}: quitado de la lista`
            : `${p.nombre}: apuntado en la lista`,
      });
    },
    usar(id) {
      const p = producto(id);
      const n = p.stock <= 1 ? p.stock : 1;
      // When it goes, the focus moves to the name of the next one and not to
      // its button, which a second press by mistake would use as well.
      const platos = [...document.querySelectorAll(".plato h3")].map(
        (h) => h.dataset.f,
      );
      const i = platos.indexOf(`plato-${id}`);
      cambiar(() => poner(id, -n), {
        texto: () =>
          `${p.nombre}: ${producto(id).stock ? hay(producto(id)) : "no queda"}`,
        ...(p.stock === n
          ? { foco: platos[i + 1] ?? platos[i - 1] ?? "titulo" }
          : {}),
      });
    },
    tachar(id, desde) {
      const i = datos.lista.find((x) => x.id === id);
      cambiar(() => (i.comprado = !i.comprado), {
        desde,
        callado: true,
        texto: () =>
          `${i.nombre}: ${i.comprado ? "en el carro" : "por comprar"}. Llevas ${datos.lista.filter((x) => x.comprado).length} de ${datos.lista.length}.`,
      });
    },
    "guardar-compra"() {
      cambiar(
        () => {
          for (const i of datos.lista.filter((x) => x.comprado)) {
            const n = Number.parseFloat(i.cantidad.replace(",", "."));
            if (producto(i.id)) poner(i.id, n);
            else producto(nuevo(i.nombre)).stock = n;
          }
          datos.lista = datos.lista.filter((x) => !x.comprado);
        },
        { texto: () => "Compra guardada en casa", foco: "titulo" },
      );
    },
    "ir-pendiente"() {
      const l = datos.lineas.find(pendiente);
      const li = document.querySelector(`[data-k="${l.id}"]`);
      li.scrollIntoView({ block: "center" });
      li.querySelector("h3").focus({ preventScroll: true });
    },
    candidato(id, desde, el) {
      const l = datos.lineas.find((x) => x.id === id);
      const producto = el.dataset.valor;
      cambiar(() => Object.assign(l, { producto, estado: "confirmado" }), {
        desde,
        texto: () => `${l.nombre}: apuntado como ${producto}`,
        foco: `linea-${id}`,
      });
    },
    crear(id, desde) {
      const l = datos.lineas.find((x) => x.id === id);
      cambiar(
        () =>
          Object.assign(l, {
            producto: l.nombre,
            estado: "confirmado",
            creado: true,
          }),
        { desde, texto: () => `${l.nombre}: creado`, foco: `linea-${id}` },
      );
    },
    aceptar(id, desde) {
      const l = datos.lineas.find((x) => x.id === id);
      cambiar(() => (l.estado = "confirmado"), {
        desde,
        texto: () => `${l.producto}: revisado`,
        foco: `linea-${id}`,
      });
    },
    corregir(id) {
      ui.editando = id;
      dibujar({ foco: "corregir" });
    },
    "no-corregir"() {
      const foco = `corregir-${ui.editando}`;
      ui.editando = null;
      dibujar({ foco });
    },
    "guardar-ticket"() {
      cambiar(
        () => {
          for (const l of datos.lineas) {
            const p = datos.productos.find((x) => x.nombre === l.producto);
            if (p) poner(p.id, 1);
            else nuevo(l.producto);
          }
          datos.guardado = true;
        },
        { texto: () => "El ticket está guardado en casa", foco: "titulo" },
      );
    },
    foto() {
      const T = S.ticket;
      abrir(
        "Foto del ticket",
        `<div class="foto"><div><p>${T.tienda.toUpperCase()}</p><p>${T.fecha}</p>${T.lineas.map((l) => `<p><span>${l.leido}</span><span>${l.precio}</span></p>`).join("")}<p><span>TOTAL</span><span>${T.total}</span></p></div></div>`,
      );
    },
    detalle(id) {
      const p = producto(id);
      const mejor = S.lista.items.find((i) => i.id === id)?.mejor;
      const MESES = { oct: "octubre", nov: "noviembre", dic: "diciembre" };
      const precios =
        id === "leche"
          ? `<table><caption>Precio por litro</caption><thead><tr><th scope="col">Mes</th><th scope="col">Tienda</th><th scope="col">Precio</th></tr></thead><tbody>${S.precioLeche
              .toReversed()
              .map(
                (x) =>
                  `<tr><td>${MESES[x.mes]}</td><td>${x.tienda}</td><td>${x.precio.toFixed(2).replace(".", ",")} €</td></tr>`,
              )
              .join("")}</tbody></table>`
          : "";
      abrir(
        esc(p.nombre),
        `<dl class="datos"><div><dt>Hay</dt><dd>${num(p.stock)} ${ud(p, p.stock)}</dd></div><div><dt>Mínimo</dt><dd>${p.minimo === null ? "Sin fijar" : `${num(p.minimo)} ${ud(p, p.minimo)}`}</dd></div><div><dt>Está en</dt><dd>${p.ubicacion}</dd></div><div><dt>Caducidad</dt><dd>${caduca(p.caducaEn)}</dd></div>${p.marca ? `<div><dt>Marca</dt><dd>${esc(p.marca)}</dd></div>` : ""}<div><dt>Mejor precio</dt><dd>${mejor ? `${largo(mejor.precio)} en ${mejor.tienda}` : "Sin precios todavía"}</dd></div></dl>${precios}`,
      );
    },
    ayuda() {
      abrir(
        "Ayuda",
        `<p>Cada producto es un campo. Su color y su palabra dicen cómo está.</p>${leyenda()}
        <h3>Qué puedes hacer</h3><ul class="pasos">
          <li><b>Cambiar cuánto hay.</b> En Casa, toca un producto. Salen los botones de quitar y poner.</li>
          <li><b>Ver solo una cosa.</b> Toca «Falta», «Comer ya», «Caducado» o «Bien». Tócalo otra vez para verlo todo.</li>
          <li><b>Buscar o añadir.</b> Escribe el nombre en «Buscar o añadir». Si no lo tienes, lo añades.</li>
          <li><b>Comprar.</b> En Compra, marca lo que echas al carro. Al acabar, guárdalo en casa.</li>
          <li><b>Revisar un ticket.</b> En Tickets, di qué es cada línea. En los tickets, «U» es unidades, «L» litros y «kg» kilos.</li>
          <li><b>Si te equivocas.</b> Pulsa «Deshacer». El aviso no se va solo.</li></ul>`,
      );
    },
    cuenta() {
      const pronto = [
        "Personas de la casa",
        "Avisos",
        "Seguridad",
        "Tus datos",
      ];
      abrir(
        `Cuenta de ${S.persona.nombre}`,
        `${apariencia("cuenta")}<h3>Ajustes</h3><ul class="ajustes">${pronto.map((t) => `<li>${boton("sin-dibujar", t, { clase: "linea todo", id: t })}</li>`).join("")}<li><a class="boton linea todo" href="${location.pathname}${location.search}#sistema" data-a="cerrar">Hoja del sistema</a></li></ul><p id="nota" role="status"></p>`,
      );
    },
    "sin-dibujar"(id) {
      $("#nota").textContent = `«${id}» no está dibujado en este prototipo.`;
      $("#nota").scrollIntoView({ block: "nearest" });
    },
    cerrar() {
      $("#dialogo").close();
    },
    "cerrar-aviso"() {
      antes = null;
      aviso("");
      (document.querySelector(`[data-f="${deshaceEn}"]`) ?? $("h1")).focus({
        preventScroll: true,
      });
    },
    deshacer() {
      datos = antes;
      antes = null;
      dibujar({ animado: true, foco: deshaceEn ?? "titulo" });
      aviso("Deshecho");
    },
    sembrar() {
      const caja = $("#siembra");
      const verde = caja.classList.toggle("bien");
      caja.firstElementChild.textContent = verde ? "Sembrado" : "Sin sembrar";
      voz(caja.textContent);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        caja.animate(
          [
            { clipPath: "circle(0 at 20% 50%)" },
            { clipPath: "circle(120% at 20% 50%)" },
          ],
          { duration: 620, easing: "cubic-bezier(.3,0,.2,1)" },
        );
    },
  };
  function nuevo(nombre) {
    const id = `n${datos.productos.length}`;
    datos.productos.push({
      id,
      nombre,
      marca: null,
      ubicacion: "Despensa",
      stock: 1,
      minimo: null,
      unidad: "unidad",
      unidades: "unidades",
      caducaEn: null,
    });
    return id;
  }
  /** Says which field, what is wrong and how to put it right; keeps the text. */
  function falla(f, q, ejemplo) {
    const mal = !q
      ? `Está vacío. Escribe un nombre, por ejemplo «${ejemplo}».`
      : /\p{L}/u.test(q)
        ? ""
        : `«${q}» no tiene letras. Escribe un nombre, por ejemplo «${ejemplo}».`;
    if (!mal) return false;
    const input = $(`input[data-f="${f}"]`);
    input.setAttribute("aria-invalid", "true");
    $(`#error-${f}`).textContent = mal;
    input.focus();
    $(`#error-${f}`).scrollIntoView({ block: "nearest" });
    return true;
  }
  const cuantos = () => {
    const n = visibles().length;
    return `${n === 1 ? "1 producto" : `${n} productos`}${ui.filtro ? ` en «${ESTADOS[ui.filtro]}»` : ""}`;
  };
  const ENVIOS = {
    buscar(q) {
      ui.busca = q;
      const este = hallado();
      if (!este && falla("buscar", q, "arroz")) return;
      ui.busca = "";
      ui.buscando = false;
      ui.filtro = null;
      if (este) return ACCIONES.elegir(este.id);
      let id;
      cambiar(() => (id = nuevo(q)), {
        texto: () => `${q}: añadido a la despensa`,
      });
      ui.elegida = id;
      dibujar({ foco: "ficha-nombre" });
      enseña(id);
    },
    apuntar(q) {
      if (falla("apuntar", q, "pan")) return;
      const p = datos.productos.find((x) => llano(x.nombre) === llano(q));
      if (p && enLista(p.id)) {
        antes = null;
        aviso(`${p.nombre}: ya estaba en la lista`);
        return enseña(`c-${p.id}`);
      }
      const suelto = {
        id: `s${datos.lista.length}-${llano(q)}`,
        nombre: q,
        cantidad: "1 unidad",
        tienda: null,
        mejor: null,
        comprado: false,
      };
      cambiar(() => (p ? apuntar(p) : datos.lista.push(suelto)), {
        texto: () => `${q}: apuntado en la lista`,
        foco: "apuntar",
      });
      enseña(`c-${p?.id ?? suelto.id}`);
    },
    corregir(q, id) {
      if (falla("corregir", q, "Leche entera")) return;
      const l = datos.lineas.find((x) => x.id === id);
      ui.editando = null;
      cambiar(() => Object.assign(l, { producto: q, estado: "confirmado" }), {
        texto: () => `${l.leido}: corregido a ${q}`,
        foco: `linea-${id}`,
      });
    },
  };

  /* ---------- Events ---------- */
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-a]");
    if (!el || el.type === "checkbox" || el.ariaDisabled === "true") return;
    ACCIONES[el.dataset.a](el.dataset.id, punto(ev, el), el);
  });
  const punto = (ev, el) => {
    if (ev.clientX || ev.clientY) return [ev.clientX, ev.clientY];
    const r = (el.closest("li") ?? el).getBoundingClientRect();
    return [r.left + 30, r.top + r.height / 2];
  };
  let dedo = null;
  document.addEventListener("pointerdown", (ev) => {
    dedo = [ev.clientX, ev.clientY];
  });
  document.addEventListener("keydown", (ev) => {
    dedo = null;
    if (ev.key !== "Escape" || $("#dialogo").open) return;
    if (ui.elegida) ACCIONES.soltar();
    else if (ui.editando) ACCIONES["no-corregir"]();
    else if (ui.buscando || ui.busca) ACCIONES.buscar();
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target;
    if (el.dataset.a === "tachar")
      ACCIONES.tachar(el.dataset.id, dedo ?? punto({}, el));
    if (el.dataset.ajuste) Ajustes.aplicar({ [el.dataset.ajuste]: el.value });
  });
  document.addEventListener("input", (ev) => {
    if (ev.target.ariaInvalid) {
      ev.target.removeAttribute("aria-invalid");
      $(`#error-${ev.target.dataset.f}`).textContent = "";
    }
    if (ev.target.dataset.f !== "buscar") return;
    ui.busca = ev.target.value.trim();
    casa();
    $('[data-f="anadir"]').innerHTML = rotuloBuscar();
    voz(visibles().length ? cuantos() : "Ningún producto con ese nombre");
    Mapa.pintar({ animado: true });
  });
  document.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = ev.target;
    ENVIOS[f.dataset.envia]?.(f.elements.q.value.trim(), f.dataset.id);
  });
  $("#dialogo").addEventListener("click", (ev) => {
    // Only outside it: its own edge is where an unsteady finger lands.
    const r = ev.currentTarget.getBoundingClientRect();
    const fuera =
      ev.clientX < r.left ||
      ev.clientX > r.right ||
      ev.clientY < r.top ||
      ev.clientY > r.bottom;
    if (ev.target === ev.currentTarget && fuera) ev.currentTarget.close();
  });
  document.addEventListener("ajustes", () => {
    if (ui.pantalla !== "sistema") return;
    // Only the sheet: a dialog may be open, and it has to find its button.
    const [y, z] = [scrollY, $("main").scrollTop];
    const f = $("#hoja").contains(document.activeElement)
      ? document.activeElement.dataset.f
      : null;
    hoja();
    if (f) $(`[data-f="${f}"]`)?.focus({ preventScroll: true });
    scrollTo(0, y);
    $("main").scrollTop = z;
  });

  const RUTAS = {
    inicio: "casa",
    inventario: "casa",
    compra: "compra",
    ticket: "ticket",
    cocina: "cocina",
    sistema: "sistema",
  };
  function ir() {
    const ruta = location.hash.slice(1);
    // The skip link is a hash too, and must not change the place.
    if (ruta && !(ruta in RUTAS)) return;
    const primera = !document.body.dataset.pantalla;
    Object.assign(ui, {
      pantalla: RUTAS[ruta] ?? "casa",
      elegida: null,
      filtro: null,
      busca: "",
      buscando: abreBuscar,
      editando: null,
    });
    voz("");
    if (!antes) aviso("");
    dibujar({ foco: abreBuscar ? "buscar" : primera ? undefined : "titulo" });
    abreBuscar = false;
    arriba();
  }
  function arriba() {
    scrollTo(0, 0);
    $("main").scrollTop = 0;
  }

  /* ---------- How much the dock may keep ---------- */
  /**
   * What stays put at the bottom never takes the screen: with big text, a zoom
   * or a phone on its side it goes to the end of the page (`data-suelta`). What
   * it does keep is told to the scroll, so that nothing is focused under it.
   */
  const lado = matchMedia(
    "(min-width: 68.75rem), (min-width: 43.75rem) and (max-height: 30rem)",
  );
  const partes = ["#aviso", "#mando", "#nav"].map($);
  function medirMano() {
    const [a, m, n] = partes.map((el) => el.offsetHeight);
    const suelta = !lado.matches && a + m + n > innerHeight * 0.45;
    document.body.toggleAttribute("data-suelta", suelta);
    document.documentElement.style.setProperty(
      "--mano",
      `${lado.matches ? 0 : suelta ? a : a + m + n}px`,
    );
  }
  const ojo = new ResizeObserver(medirMano);
  for (const el of partes) ojo.observe(el);
  addEventListener("resize", medirMano);
  addEventListener("hashchange", ir);
  ir();
})();
