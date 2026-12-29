/**
 * The parts every screen is made of: icons, the sign, the sticker, the stepper.
 * Each returns markup. All text comes from `fixture.js` or from this folder, so
 * nothing here escapes HTML; bringing it into the app means JSX, which does.
 */
(() => {
  const TRAZOS = {
    inicio: "M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5.5h4V20",
    compra:
      "M3 9.5h18L19 20H5L3 9.5ZM8 9.5 11 4M16 9.5 13 4M9.5 13v3.5M14.5 13v3.5",
    inventario: "M4 4v16M20 4v16M4 11h16M4 18.5h16M8 7.5h4M12 15h4",
    tickets: "M6 3.5h12v17l-3-2-3 2-3-2-3 2v-17ZM9.5 8h5M9.5 12h5",
    cocina:
      "M5 10h14v7.5c0 1.4-1 2.5-2.5 2.5h-9A2.4 2.4 0 0 1 5 17.5V10ZM2.5 12.5H5M19 12.5h2.5M9 6.5V4M12 6.5V3M15 6.5V4",
    mas: "M12 5v14M5 12h14",
    menos: "M5 12h14",
    visto: "m5 12.5 4.5 4.5L19 7",
    buscar:
      "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20.5 20.5",
    escanear:
      "M4 8V4.5h4M16 4.5h4V8M20 16v3.5h-4M8 19.5H4V16M8 8.5v7M12 8.5v7M16 8.5v7",
    usar: "M12 4v11M7.5 11l4.5 4.5L16.5 11M5 20h14",
    subir: "M12 15.5V5M7.5 9 12 4.5 16.5 9M5 20h14",
    foto: "M4 7.5h4L9.5 5h5L16 7.5h4V19H4V7.5ZM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
    corregir: "M5 19l1-4L16 5l3 3L9 18l-4 1ZM13.5 7.5l3 3",
    abrir: "m6 9.5 6 6 6-6",
    cerrar: "M6 6l12 12M18 6 6 18",
    aviso: "M12 4 21 20H3L12 4ZM12 10v4.5M12 17v.2",
    ajustes:
      "M4 7.5h9M18 7.5h2M4 16.5h2M11 16.5h9M15.5 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8.5 19a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
    muestras: "M5 4h14v7H5V4ZM5 15h4v5H5v-5ZM13 15h6v5h-6v-5Z",
    pincel:
      "M14 4.5 19.5 10 11 15 9 13l5-8.5ZM9 13c-3 0-3.5 2.5-5 6 3.5.5 7-.5 7-4",
  };

  const icono = (nombre) =>
    `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[nombre]}"/></svg>`;

  const decimal = (n) => String(n).replace(".", ",");
  const unidad = (p, n = p.stock) => (n === 1 ? p.unidad : p.unidades);
  const cantidad = (p, n = p.stock) => `${decimal(n)} ${unidad(p, n)}`;

  /**
   * A figure as a stallholder writes it: whole number large, decimals raised and
   * underlined, the unit small. Drawn in pieces it is heard in pieces ("0, 85"),
   * so a price is drawn for the eye and said whole beside it.
   */
  const hablado = (valor, ud) =>
    `${valor} ${ud.replace("€/", "euros por ").replace("€", "euros")}`;
  function cifra(valor, ud = "") {
    const [entero, decimales] = valor.split(",");
    return decimales
      ? `<span class="oculto">${hablado(valor, ud)}</span><span class="cifra con-decimales" aria-hidden="true"><span class="entero">${entero}<span class="coma">,</span></span><span class="decimales">${decimales}</span>${ud && ` <span class="ud">${ud}</span>`}</span>`
      : `<span class="cifra${entero.length > 1 && ud.length > 3 ? " apilada" : ""}"><span class="entero">${entero}</span>${ud && ` <span class="ud">${ud}</span>`}</span>`;
  }

  /** The sign. `tono`: "amarillo" (look at this), "rosa" (now) or null (white). */
  const cartel = ({ palabra, valor, ud, tono, clase = "" }) =>
    `<span class="cartel ${tono ?? "sin-carton"} ${clase}"><span class="palabra">${palabra}</span> ${cifra(valor, ud)}</span>`;

  /** The oval fruit sticker: a state on a thing that already has its place. */
  const pegatina = (texto, tono = "blanca", icon = "") =>
    `<span class="pegatina ${tono}">${icon && icono(icon)}<span>${texto}</span></span>`;

  const precio = (texto) => {
    const [valor, ud] = texto.split(" ");
    return { valor, ud };
  };

  /* ---- What a product says ------------------------------------------------ */

  const estadoDe = (p) =>
    p.stock <= 0
      ? "nada"
      : p.minimo !== null && p.stock < p.minimo
        ? "poco"
        : "ok";
  const PALABRA = { nada: "Sin stock", poco: "Queda poco", ok: "Correcto" };
  const TONO = { nada: "rosa", poco: "amarillo", ok: null };

  const cartelStock = (p, clase) => {
    const estado = estadoDe(p);
    return cartel({
      palabra: PALABRA[estado],
      valor: decimal(p.stock),
      ud: unidad(p),
      tono: TONO[estado],
      clase,
    });
  };

  function caduca(dias) {
    if (dias === null) return "No caduca";
    if (dias < 0)
      return `Caducado hace ${-dias} ${dias === -1 ? "día" : "días"}`;
    if (dias === 0) return "Caduca hoy";
    if (dias === 1) return "Caduca mañana";
    if (dias < 60) return `Caduca en ${dias} días`;
    return `Caduca en ${Math.round(dias / 30)} meses`;
  }

  const caducidad = (p) =>
    p.caducaEn !== null && p.caducaEn <= 3 && p.stock > 0
      ? pegatina(caduca(p.caducaEn), p.caducaEn <= 0 ? "rosa" : "amarillo")
      : caduca(p.caducaEn);

  /** Days left, on a sign: it reads as a sentence from top to bottom. */
  function cartelDias(p, clase) {
    const d = p.caducaEn;
    const palabra =
      d < 0
        ? "Caducado hace"
        : d === 0
          ? "Caduca"
          : d === 1
            ? "Queda"
            : "Quedan";
    return cartel({
      palabra,
      valor: d === 0 ? "hoy" : String(Math.abs(d)),
      ud: d === 0 ? "" : Math.abs(d) === 1 ? "día" : "días",
      tono: d <= 0 ? "rosa" : "amarillo",
      clase,
    });
  }

  /** Without the unit: on the row, the figure beside it already says it. */
  const minimo = (p) =>
    p.minimo === null ? "sin mínimo" : `mínimo\u00a0${p.minimo}`;

  /** The figure of a row is ink on the wall: its crate already has the sign. The
      word goes with it for whoever cannot see the crate. */
  const cifraStock = (p, clase = "") =>
    `<span class="oculto">${PALABRA[estadoDe(p)]}</span><span class="${clase}">${cifra(decimal(p.stock), unidad(p))}</span>`;
  const existencia = (p) => `<div class="existencia">${cifraStock(p)}</div>`;

  /** The state in words, on the row only when its crate does not say it. */
  const estadoFila = (p, grupo) => {
    const estado = estadoDe(p);
    const dicho = grupo === PALABRA[estado];
    const deFalta = grupo === PALABRA.nada || grupo === PALABRA.poco;
    return dicho || (estado === "ok" && !deFalta)
      ? ""
      : pegatina(PALABRA[estado], TONO[estado] ?? "blanca");
  };
  const unPaso = (p) =>
    p.paso === 0.1 ? `0,1 ${p.unidades}` : `1 ${p.unidad}`;
  const paso = (
    p,
  ) => `<div class="paso" role="group" aria-label="Cantidad de ${p.nombre}">
    <button type="button" data-paso="-1" data-id="${p.id}" aria-label="Quitar ${unPaso(p)} de ${p.nombre}" ${p.stock <= 0 ? 'aria-disabled="true"' : ""}>${icono("menos")}</button>
    <button type="button" data-paso="1" data-id="${p.id}" aria-label="Añadir ${unPaso(p)} de ${p.nombre}">${icono("mas")}</button>
  </div>`;

  /* ---- Controls ----------------------------------------------------------- */

  const boton = (texto, { icon = "", clase = "", attrs = "" } = {}) =>
    `<button type="button" class="boton ${clase}" ${attrs}>${icon && icono(icon)}<span>${texto}</span></button>`;

  /** A field, what to write in it, and room for what is wrong with it. */
  const campo = (id, etiqueta, { valor = "", modo = "text", pista }) =>
    `<div class="campo"><label for="${id}">${etiqueta}</label><input id="${id}" inputmode="${modo}" autocomplete="off" required value="${valor}" aria-describedby="${id}-error ${id}-pista" /><p class="error" id="${id}-error" hidden></p><p class="pista" id="${id}-pista">${pista}</p></div>`;

  const enlace = (texto, href) =>
    `<a class="enlace" href="${href}">${texto}</a>`;

  const selector = (id, etiqueta, opciones, elegido) =>
    `<div class="campo"><label for="${id}">${etiqueta}</label>${selectorSolo(id, opciones, elegido)}</div>`;

  const selectorSolo = (id, opciones, elegido, attrs = "") =>
    `<span class="selector"><select id="${id}" ${attrs}>${opciones
      .map(
        ([v, t]) =>
          `<option value="${v}" ${v === elegido ? "selected" : ""}>${t}</option>`,
      )
      .join("")}</select>${icono("abrir")}</span>`;

  const vistas = (nombre, opciones, elegida, seccion) =>
    `<div class="vistas" role="group" aria-label="Vistas de ${seccion}">${opciones
      .map(
        ([v, t]) =>
          `<button type="button" data-vista="${nombre}:${v}" aria-pressed="${v === elegida}"><span>${t}</span></button>`,
      )
      .join("")}</div>`;

  /** Milk, per litre: a line for the usual shop, an oval for each other one, and
    the sign stuck into the best price. Drawn at phone size, one unit a pixel. */
  function graficaLeche() {
    const datos = STOKY.precioLeche;
    const x = { oct: 48, nov: 143, dic: 238 };
    const MES = { oct: "octubre", nov: "noviembre", dic: "diciembre" };
    const y = (v) => 176 - (v - 0.8) * 560;
    const casa = datos.filter((d) => d.tienda === "Mercadona");
    const euros = (v) => `${v.toFixed(2).replace(".", ",")} €`;
    const mejor = datos.reduce((a, b) => (b.precio < a.precio ? b : a));
    return `<figure class="grafica">
    <figcaption>Leche entera, precio por litro</figcaption>
    <div class="lienzo">
    <svg viewBox="0 0 358 240" role="img" aria-label="De octubre a diciembre la leche sube en Mercadona de 0,89 a 0,99 euros por litro. En noviembre, en Carrefour, 1,05. El mejor precio es de diciembre: 0,85 en Lidl.">
      ${[0.8, 0.9, 1].map((v) => `<path class="regla" d="M0 ${y(v)}H358"/>`).join("")}
      ${Object.entries(x)
        .map(
          ([m, px]) =>
            `<text x="${px}" y="206" text-anchor="middle">${MES[m]}</text>`,
        )
        .join("")}
      <path class="linea" d="M${casa.map((d) => `${x[d.mes]} ${y(d.precio)}`).join("L")}"/>
      ${casa
        .map(
          (d) =>
            `<circle class="punto" cx="${x[d.mes]}" cy="${y(d.precio)}" r="6"/><text class="dato" x="${x[d.mes]}" y="${y(d.precio) + (d.mes === "nov" ? 26 : -13)}" text-anchor="middle">${euros(d.precio)}</text>`,
        )
        .join("")}
      <text class="dato" x="252" y="${y(0.99) + 6}">Mercadona</text>
      <ellipse class="otro" cx="${x.nov}" cy="${y(1.05)}" rx="9" ry="6.5"/><text class="dato" x="${x.nov}" y="${y(1.05) - 13}" text-anchor="middle">Carrefour ${euros(1.05)}</text>
      <path class="palo-grafica" d="M${x.dic} ${y(mejor.precio)}H270"/>
      <ellipse class="otro" cx="${x.dic}" cy="${y(mejor.precio)}" rx="9" ry="6.5"/>
    </svg>
    ${cartel({ palabra: `en ${mejor.tienda}`, valor: decimal(mejor.precio), ud: "€/litro", tono: "amarillo", clase: "en-grafica" })}
    </div>
    <ul class="en-palabras" aria-label="Los mismos precios, uno a uno">${datos
      .map(
        (d) =>
          `<li><span>${MES[d.mes]}, ${d.tienda}</span> <strong>${euros(d.precio)}</strong></li>`,
      )
      .join("")}</ul>
  </figure>`;
  }

  /** The mark: one sign, stuck in its crate. */
  function cartelMarca() {
    return `<svg class="simbolo" viewBox="0 0 64 64" aria-hidden="true"><path class="palo" d="M29 44h6v18h-6z"/><path class="carton" d="M5 6 59 3 61 47 3 50Z"/><text x="32" y="43" text-anchor="middle">S</text></svg>`;
  }

  /** Theme, palette and typeface; the same three choices in the menu and on #sistema. */
  function apariencia(prefijo) {
    const grupo = (que, leyenda, opciones) =>
      `<fieldset class="ajuste"><legend>${leyenda}</legend>${opciones
        .map(
          ([v, t, extra = "", estilo = ""]) =>
            `<label class="opcion"><input type="radio" name="${prefijo}-${que}" data-ajuste="${que}" value="${v}" ${Ajustes.estado[que] === v ? "checked" : ""} /><span class="punto-radio" aria-hidden="true"></span><span class="ajuste-nombre" ${estilo}>${t}</span>${extra}</label>`,
        )
        .join("")}</fieldset>`;
    return `<div class="apariencia">
    ${grupo("tema", "Tema", [
      ["sistema", "El del dispositivo"],
      ["light", "Claro"],
      ["dark", "Oscuro"],
    ])}
    ${grupo(
      "paleta",
      "Paleta",
      Ajustes.sistema.paletas.map((p) => [
        p.id,
        p.nombre,
        `<span class="muestra" aria-hidden="true">${p.muestra.map((c) => `<i style="background:${c}"></i>`).join("")}</span>`,
      ]),
    )}
    ${grupo(
      "tipografia",
      "Tipografía",
      Ajustes.sistema.tipografias.map((t) => [
        t.id,
        t.nombre,
        `<span class="cifra muestra-letra" data-tipografia="${t.id}" aria-hidden="true"><span class="entero">179</span></span>`,
        `data-tipografia="${t.id}"`,
      ]),
    )}</div>`;
  }

  /* Units in full: "L" and "kg" are heard as letters, and not everybody reads
     them. Only this folder's copy of the data changes. */
  const enteras = (texto) =>
    texto
      .replace("€/L", "€/litro")
      .replace(/(\d+) L$/, (_, n) => `${n} ${n === "1" ? "litro" : "litros"}`);
  const UNIDADES = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
  for (const p of STOKY.productos)
    [p.unidad, p.unidades] = UNIDADES[p.unidad] ?? [p.unidad, p.unidades];
  for (const i of STOKY.lista.items) {
    i.cantidad = enteras(i.cantidad);
    i.casa = enteras(i.casa);
    if (i.mejor) i.mejor.precio = enteras(i.mejor.precio);
  }

  const $ = (q, en = document) => en.querySelector(q);

  // What is sold loose moves by tenths; a closed packet, one at a time.
  for (const p of STOKY.productos) p.paso = Number.isInteger(p.stock) ? 1 : 0.1;
  const porId = (id) => STOKY.productos.find((p) => p.id === id);

  /** Title, primary action and, where there is one, the second action beside it. */
  const titulo = (h1, { bajo = "" } = {}) =>
    `<div class="titulo"><div class="titulo-texto"><h1 tabindex="-1">${h1}</h1>${bajo && `<p>${bajo}</p>`}</div></div>`;

  window.Piezas = {
    TRAZOS,
    icono,
    decimal,
    unidad,
    cantidad,
    cifra,
    cartel,
    pegatina,
    precio,
    estadoDe,
    cartelStock,
    cifraStock,
    estadoFila,
    PALABRA,
    caduca,
    caducidad,
    cartelDias,
    minimo,
    paso,
    existencia,
    boton,
    campo,
    enlace,
    selector,
    selectorSolo,
    vistas,
    graficaLeche,
    cartelMarca,
    apariencia,
    $,
    porId,
    titulo,
  };
})();
