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
  const ud = (p, n) => (n === 1 ? p.unidad : p.unidades);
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
  const boton = (accion, texto, { clase = "", id = "", extra = "" } = {}) =>
    `<button type="button" class="boton ${clase}" data-a="${accion}" data-id="${id}" data-f="${accion}-${id}" ${extra}>${texto}</button>`;

  /* ---------- Casa ---------- */
  function parcela(p) {
    const e = estado(p);
    const elegida = ui.elegida === p.id;
    return `<li class="campo ${e}" data-k="${p.id}" data-estado="${e}" ${elegida ? "data-elegida" : ""}>
      <button type="button" data-a="elegir" data-id="${p.id}" data-f="p-${p.id}" aria-pressed="${elegida}">
        <span class="nombre">${esc(p.nombre)}</span>
        <span class="cuenta"><b>${num(p.stock)} <small${p.unidad === "unidad" ? ' class="vh"' : ""}>${esc(ud(p, p.stock))}</small></b>
        ${dice(p) ? `<span class="dice">${dice(p)}</span>` : ""}
        ${e === "bien" ? '<span class="vh">bien</span>' : ""}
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
      ? `<p class="vacio">No hay nada en casa que se llame «${esc(ui.busca)}».</p>`
      : `<p class="vacio">Ahora mismo no hay nada en «${ESTADOS[ui.filtro]}».</p>`;
    const mitades = [lugar(a) + lugar(b), lugar(c) + lugar(d)].filter(Boolean);
    $("#tierra").innerHTML = ver.length
      ? mitades.map((m) => `<div class="mitad">${m}</div>`).join("")
      : nada;
  }
  function mandoCasa() {
    const p = producto(ui.elegida);
    if (!p)
      return `<form class="fila buscar ${ui.buscando || ui.busca ? "" : "plegada"}" data-envia="buscar">
        <label class="campo-texto">${icono("lupa")}<span class="vh">Buscar en casa o añadir algo nuevo</span>
        <input name="q" data-f="buscar" placeholder="Buscar o añadir" autocomplete="off" value="${esc(ui.busca)}"></label>
        <button class="boton principal" data-f="anadir">${icono("mas")}Añadir</button></form>`;
    const detalle = [
      p.ubicacion,
      p.minimo === null ? "sin mínimo" : `mínimo ${num(p.minimo)}`,
      caduca(p.caducaEn).toLowerCase(),
    ].join(", ");
    return `<section class="ficha ${estado(p)}" aria-labelledby="ficha-nombre">
      <div class="fila"><div class="quien"><h2 id="ficha-nombre" tabindex="-1">${esc(p.nombre)}</h2><p>${detalle}</p></div>
      ${boton("detalle", `Ficha<span class="vh"> de ${esc(p.nombre)}</span>`, { id: p.id, clase: "linea" })}
      ${boton("soltar", `${icono("cerrar")}<span class="vh">Cerrar ${esc(p.nombre)}</span>`, { clase: "solo" })}</div>
      <div class="fila">
        <div class="paso">${boton("quitar", `${icono("menos")}<span class="vh">Quitar ${num(paso(p))}</span>`, { id: p.id, clase: "principal", extra: p.stock === 0 ? 'aria-disabled="true"' : "" })}
        <output><b>${num(p.stock)}</b> ${esc(ud(p, p.stock))}</output>
        ${boton("poner", `${icono("mas")}<span class="vh">Poner ${num(paso(p))}</span>`, { id: p.id, clase: "principal" })}</div>
        ${boton("lista", enLista(p.id) ? `${icono("hecho")}En la lista` : "A la lista", { id: p.id, clase: "linea", extra: `aria-pressed="${enLista(p.id)}"` })}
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
          ? `${i.mejor.precio}, el mejor precio`
          : `Más barato en ${i.mejor.tienda}: ${i.mejor.precio}`
        : "Sin precios todavía";
      return `<li class="campo ${e} ancho" data-k="c-${i.id}" data-estado="${e}"><label>
        <input type="checkbox" class="vh" data-a="tachar" data-id="${i.id}" data-f="t-${i.id}" ${i.comprado ? "checked" : ""}>
        <span class="aro" aria-hidden="true">${icono("hecho")}</span>
        <span class="texto"><span class="nombre">${esc(i.nombre)}</span>
        <span class="cuenta"><b>${esc(i.cantidad)}</b> ${i.comprado ? '<span class="dice">en el carro</span>' : ""}</span>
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
      <form class="fila buscar" data-envia="apuntar"><label class="campo-texto"><span class="vh">Apuntar algo en la lista</span>
      <input name="q" data-f="apuntar" placeholder="¿Qué falta?" autocomplete="off"></label>
      <button class="boton ${n ? "linea" : "principal"}" data-f="apuntar-boton">${icono("mas")}Apuntar</button></form>`;
  }

  /* ---------- Ticket ---------- */
  const pendiente = (l) => l.estado === "elegir" || l.estado === "nuevo";
  function ticket() {
    const T = S.ticket;
    const linea = (l) => {
      const e = pendiente(l) ? (l.estado === "nuevo" ? "poco" : "ya") : "bien";
      const cabeza = `<p class="cuenta"><span class="nombre">${esc(l.producto ?? l.nombre)}</span> <b>${l.precio}</b></p>
        <p class="menor">${l.estado === "auto" ? "Reconocido. " : l.estado === "confirmado" ? "Revisado. " : ""}En el ticket: ${esc(l.leido)}</p>`;
      let pie;
      if (ui.editando === l.id)
        pie = `<form class="fila" data-envia="corregir" data-id="${l.id}"><label class="campo-texto"><span class="vh">Nombre del producto</span><input name="q" data-f="corregir" value="${esc(l.producto ?? l.nombre)}"></label><button class="boton solido">Guardar</button></form>`;
      else if (datos.guardado) pie = "";
      else if (l.estado === "elegir")
        pie = `<p class="dice">¿Cuál de los dos es?</p><div class="fila">${l.candidatos.map((c, i) => `<button type="button" class="boton solido" data-a="candidato" data-id="${l.id}" data-valor="${esc(c)}" data-f="cand-${i}">${esc(c)}</button>`).join("")}</div>`;
      else if (l.estado === "nuevo")
        pie = `<p class="dice">No lo tienes en casa todavía.</p><div class="fila">${boton("crear", `${icono("mas")}Crear «${esc(l.nombre)}»`, { id: l.id, clase: "solido" })}${boton("corregir", "Corregir", { id: l.id, clase: "claro" })}</div>`;
      else
        pie = `<div class="fila">${l.estado === "auto" ? boton("aceptar", `${icono("hecho")}Está bien`, { id: l.id, clase: "solido" }) : ""}${boton("corregir", `Corregir<span class="vh"> ${esc(l.nombre)}</span>`, { id: l.id, clase: "claro" })}</div>`;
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
          : `Usar 1 ${p.unidad}`;
    $("#tierra").innerHTML = urgente.length
      ? `<section class="lugar"><h2>Para comer primero</h2><ul class="campos">${urgente
          .map((p) => {
            const e = estado(p);
            return `<li class="campo ${e}" data-k="k-${p.id}" data-estado="${e}"><div class="plato">
            <h3 class="nombre">${esc(p.nombre)}</h3><p class="dice">${caduca(p.caducaEn)}</p><p class="cuenta">${num(p.stock)} ${esc(ud(p, p.stock))} en ${p.ubicacion.toLowerCase()}</p>
            <div class="fila">${boton("usar", `${usar(p)}<span class="vh">: ${esc(p.nombre)}</span>`, { id: p.id, clase: "solido" })}
            ${boton("lista", `${enLista(p.id) ? `${icono("hecho")}En la lista` : "A la lista"}<span class="vh">: ${esc(p.nombre)}</span>`, { id: p.id, clase: "claro", extra: `aria-pressed="${enLista(p.id)}"` })}</div></div></li>`;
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

  function hoja() {
    const muestras = PARES.map(
      (par) =>
        `<tr><th scope="row"><span class="muestra" style="background:var(${par[2]});color:var(${par[1]})" aria-hidden="true">${par[4] === 3 ? "<i></i>" : "Aa"}</span>${par[0]}</th><td>${num2(medida(par))}:1</td><td>${par[4]}:1</td></tr>`,
    ).join("");
    $("#hoja").innerHTML = `
    <section><p class="entrada">Desde un avión se ve de un golpe qué campo está verde, cuál amarillea y cuál está sin sembrar. Aquí la casa entera es ese paisaje: se mira, no se lee.</p>
      <p>Cada producto es una parcela y no se mueve de su sitio. Lo que pide algo ocupa más tierra y cambia de color; lo que está bien ocupa menos y calla. El color va siempre con su palabra.</p></section>
    <section><h2>Probar paisajes y letras</h2>${apariencia("hoja")}</section>
    <section><h2>Leyenda</h2><dl class="leyenda">
      <div class="bien"><dt>Bien</dt><dd>Hay de sobra y no corre prisa.</dd></div>
      <div class="ya"><dt>Comer ya</dt><dd>En su punto: caduca en tres días o menos.</dd></div>
      <div class="poco"><dt>Falta, tierra arada</dt><dd>Queda menos del mínimo. Cada olivo es una unidad; cada hoyo, una que falta. ${olivos(2, 6)}</dd></div>
      <div class="nada"><dt>Falta, yermo</dt><dd>No queda nada.</dd></div>
      <div class="caducado"><dt>Caducado</dt><dd>Ya no se debe comer.</dd></div></dl></section>
    <section><h2>Movimiento</h2><p>Al comprar, reponer o gastar, el color nuevo nace bajo el dedo y se extiende hasta la linde. Cuando algo cambia de tamaño, las lindes se corren. Con el movimiento reducido, el cambio es inmediato.</p>
      <div class="bancal"><div class="siembra" id="siembra"><span>Sin sembrar</span></div></div>${boton("sembrar", "Sembrar", { clase: "principal" })}</section>
    <section><h2>Contraste medido</h2><p>Se calcula aquí mismo para el paisaje y el tema que ves, contando también el dibujo del cultivo que pasa por debajo del texto.</p>
      <table><thead><tr><th scope="col">Pareja</th><th scope="col">Tiene</th><th scope="col">Pide</th></tr></thead><tbody>${muestras}</tbody></table></section>
    <section><h2>Letra</h2><p class="t-grande">Aceite de oliva virgen extra</p><p class="t-titulo">Faltan 4 L de leche</p><p class="t-cuerpo">Caduca en 3 días, 24 unidades en la nevera. 0,85 €/L, 1.234.567.890</p><p class="t-menor">Lo más pequeño: Más barato en Lidl, 2,55 €/paquete</p></section>
    <section><h2>Piezas</h2>
      <div class="piezas">${boton("nada", "Principal", { clase: "principal", id: 1 })}${boton("nada", "Secundario", { clase: "linea", id: 2 })}${boton("nada", "No disponible", { clase: "principal", id: 3, extra: 'aria-disabled="true"' })}${boton("nada", `${icono("hecho")}En la lista`, { clase: "linea", id: 4, extra: 'aria-pressed="true"' })}
      <label class="campo-texto">${icono("lupa")}<span class="vh">Ejemplo de campo de texto</span><input placeholder="Buscar o añadir"></label></div>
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
    const cuenta = `<button type="button" class="cuenta-boton" data-a="cuenta" data-f="cuenta" aria-label="Cuenta de ${S.persona.nombre} y apariencia">${S.persona.inicial}</button>`;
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
      `<div class="titulo"><h1>${TITULOS[ui.pantalla]}</h1><p>${sub}</p></div>${cuenta}${extra}`;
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
    if (ui.pantalla === "casa")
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
    if (f)
      document.querySelector(`[data-f="${f}"]`)?.focus({ preventScroll: true });
    if (ui.pantalla !== "sistema") Mapa.pintar(como);
  }
  function aviso(texto) {
    $("#aviso").innerHTML = texto
      ? `<span>${esc(texto)}</span>${antes ? boton("deshacer", "Deshacer", { clase: "linea" }) : ""}`
      : "";
  }

  /* ---------- What can be done ---------- */
  function cambiar(hacer, { texto, ...como } = {}) {
    antes = structuredClone(datos);
    hacer();
    dibujar({ animado: true, ...como });
    aviso(texto);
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
      aviso("");
      dibujar({ animado: true, desde });
      if (ui.elegida) {
        $("#ficha-nombre").focus({ preventScroll: true });
        enseña(id);
      }
    },
    buscar() {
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
      window.scrollTo(0, 0);
    },
    quitar(id) {
      if (producto(id).stock > 0) cambiar(() => poner(id, -paso(producto(id))));
    },
    poner(id) {
      cambiar(() => poner(id, paso(producto(id))));
    },
    lista(id) {
      const p = producto(id);
      const estaba = enLista(id);
      cambiar(() => apuntar(p), {
        texto: estaba
          ? `${p.nombre}: quitado de la lista`
          : `${p.nombre}: apuntado en la lista`,
      });
    },
    usar(id) {
      const p = producto(id);
      const n = p.stock <= 1 ? p.stock : 1;
      cambiar(() => poner(id, -n), {
        texto: `${p.nombre}: ${p.stock - n === 0 ? "no queda" : `quedan ${num(p.stock - n)}`}`,
      });
    },
    tachar(id, desde) {
      const i = datos.lista.find((x) => x.id === id);
      cambiar(() => (i.comprado = !i.comprado), { desde });
    },
    "guardar-compra"() {
      cambiar(
        () => {
          for (const i of datos.lista.filter((x) => x.comprado))
            if (producto(i.id))
              poner(i.id, Number.parseFloat(i.cantidad.replace(",", ".")));
          datos.lista = datos.lista.filter((x) => !x.comprado);
        },
        { texto: "Guardado en casa", foco: "apuntar" },
      );
    },
    "ir-pendiente"() {
      const l = datos.lineas.find(pendiente);
      const li = document.querySelector(`[data-k="${l.id}"]`);
      li.scrollIntoView({ block: "center" });
      li.querySelector("button").focus({ preventScroll: true });
    },
    candidato(id, desde, el) {
      const l = datos.lineas.find((x) => x.id === id);
      const producto = el.dataset.valor;
      cambiar(() => Object.assign(l, { producto, estado: "confirmado" }), {
        desde,
        texto: `Apuntado como ${producto}`,
        foco: `corregir-${id}`,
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
        { desde, texto: `${l.nombre}: creado`, foco: `corregir-${id}` },
      );
    },
    aceptar(id, desde) {
      cambiar(
        () => (datos.lineas.find((x) => x.id === id).estado = "confirmado"),
        { desde, foco: `corregir-${id}` },
      );
    },
    corregir(id) {
      ui.editando = id;
      dibujar({ foco: "corregir" });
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
        { texto: "El ticket está guardado en casa" },
      );
    },
    foto() {
      const T = S.ticket;
      abrir(
        "Foto del ticket",
        `<div class="foto" role="img" aria-label="Foto del ticket de ${T.tienda}, total ${T.total}"><div aria-hidden="true"><p>${T.tienda.toUpperCase()}</p><p>${T.fecha}</p>${T.lineas.map((l) => `<p><span>${l.leido}</span><span>${l.precio}</span></p>`).join("")}<p><span>TOTAL</span><span>${T.total}</span></p></div></div>`,
      );
    },
    detalle(id) {
      const p = producto(id);
      const mejor = S.lista.items.find((i) => i.id === id)?.mejor;
      const precios =
        id === "leche"
          ? `<table><caption>Precio por litro</caption><thead><tr><th scope="col">Mes</th><th scope="col">Tienda</th><th scope="col">Precio</th></tr></thead><tbody>${S.precioLeche
              .toReversed()
              .map(
                (x) =>
                  `<tr><td>${x.mes}</td><td>${x.tienda}</td><td>${x.precio.toFixed(2).replace(".", ",")} €</td></tr>`,
              )
              .join("")}</tbody></table>`
          : "";
      abrir(
        esc(p.nombre),
        `<dl class="datos"><div><dt>Hay</dt><dd>${num(p.stock)} ${ud(p, p.stock)}</dd></div><div><dt>Mínimo</dt><dd>${p.minimo === null ? "Sin fijar" : `${num(p.minimo)} ${ud(p, p.minimo)}`}</dd></div><div><dt>Está en</dt><dd>${p.ubicacion}</dd></div><div><dt>Caducidad</dt><dd>${caduca(p.caducaEn)}</dd></div>${p.marca ? `<div><dt>Marca</dt><dd>${esc(p.marca)}</dd></div>` : ""}<div><dt>Mejor precio</dt><dd>${mejor ? `${mejor.precio} en ${mejor.tienda}` : "Sin precios todavía"}</dd></div></dl>${precios}`,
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
        `${apariencia("cuenta")}<h3>Ajustes</h3><ul class="ajustes">${pronto.map((t) => `<li>${boton("sin-dibujar", t, { clase: "linea todo", id: t })}</li>`).join("")}<li><a class="boton linea todo" href="#sistema" data-a="cerrar">Hoja del sistema</a></li></ul><p id="nota" role="status"></p>`,
      );
    },
    "sin-dibujar"(id) {
      $("#nota").textContent = `«${id}» no está dibujado en este prototipo.`;
    },
    cerrar() {
      $("#dialogo").close();
    },
    deshacer() {
      datos = antes;
      antes = null;
      dibujar({ animado: true });
      aviso("Deshecho");
      $("#principal").focus({ preventScroll: true });
    },
    sembrar() {
      const caja = $("#siembra");
      const verde = caja.classList.toggle("bien");
      caja.firstElementChild.textContent = verde ? "Sembrado" : "Sin sembrar";
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        caja.animate(
          [
            { clipPath: "circle(0 at 20% 50%)" },
            { clipPath: "circle(120% at 20% 50%)" },
          ],
          { duration: 620, easing: "cubic-bezier(.3,0,.2,1)" },
        );
    },
    nada() {},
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
  const ENVIOS = {
    buscar(q) {
      const exacto = datos.productos.find((p) => llano(p.nombre) === llano(q));
      const ver = visibles();
      if (!q) return $('[data-f="buscar"]').focus();
      ui.busca = "";
      ui.buscando = false;
      ui.filtro = null;
      if (exacto || ver.length === 1)
        return ACCIONES.elegir((exacto ?? ver[0]).id);
      let id;
      cambiar(() => (id = nuevo(q)), { texto: `${q}: añadido a la despensa` });
      ui.elegida = id;
      dibujar();
      enseña(id);
    },
    apuntar(q) {
      if (!q) return $('[data-f="apuntar"]').focus();
      const p = datos.productos.find((x) => llano(x.nombre) === llano(q));
      if (p && enLista(p.id)) {
        aviso(`${p.nombre} ya estaba en la lista`);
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
        texto: `${q}: apuntado en la lista`,
        foco: "apuntar",
      });
      enseña(`c-${p?.id ?? suelto.id}`);
    },
    corregir(q, id) {
      const l = datos.lineas.find((x) => x.id === id);
      ui.editando = null;
      cambiar(
        () => q && Object.assign(l, { producto: q, estado: "confirmado" }),
        {
          foco: `corregir-${id}`,
        },
      );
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
    if (ev.key === "Escape" && ui.elegida && !$("#dialogo").open)
      ACCIONES.soltar();
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target;
    if (el.dataset.a === "tachar")
      ACCIONES.tachar(el.dataset.id, dedo ?? punto({}, el));
    if (el.dataset.ajuste) Ajustes.aplicar({ [el.dataset.ajuste]: el.value });
  });
  document.addEventListener("input", (ev) => {
    if (ev.target.dataset.f !== "buscar") return;
    ui.busca = ev.target.value;
    casa();
    Mapa.pintar({ animado: true });
  });
  document.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = ev.target;
    ENVIOS[f.dataset.envia]?.(f.elements.q.value.trim(), f.dataset.id);
  });
  $("#dialogo").addEventListener("click", (ev) => {
    if (ev.target === ev.currentTarget) ev.currentTarget.close();
  });
  document.addEventListener("ajustes", () => {
    if (ui.pantalla !== "sistema") return;
    const y = scrollY;
    dibujar();
    scrollTo(0, y);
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
      buscando: false,
      editando: null,
    });
    aviso("");
    dibujar();
    scrollTo(0, 0);
    if (!primera) $("#principal").focus({ preventScroll: true });
  }
  addEventListener("hashchange", ir);
  ir();
})();
