/**
 * The five working screens, drawn from ../fixture.js. State lives in one object
 * and every change redraws the screen it happens on; the sheet is sistema.js.
 */
window.Taco = (() => {
  const datos = window.STOKY;
  const icon = window.icon;
  const ANO = 2026;
  const MESES =
    "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(
      " ",
    );
  const DIAS = "domingo lunes martes miércoles jueves viernes sábado".split(
    " ",
  );

  /**
   * No abbreviations: "2 L" is heard as a letter, and "€/L" as nothing at all.
   * What is printed on the ticket itself stays as it was printed.
   */
  const MEDIDAS = {
    l: ["litro", "litros"],
    kg: ["kilo", "kilos"],
    u: ["unidad", "unidades"],
  };
  const claro = (s) =>
    s
      .replace(
        /(\d+) ?(kg|l|u)\b/gi,
        (_, n, m) => `${n} ${MEDIDAS[m.toLowerCase()][n === "1" ? 0 : 1]}`,
      )
      .replace(/€\/(\S+)/, (_, u) => {
        const que = MEDIDAS[u.toLowerCase()]?.[0] ?? u;
        return `€ ${/(a|dad)$/.test(que) ? "la" : "el"} ${que}`;
      });

  const estado = {
    productos: datos.productos.map((p) => {
      const [unidad, unidades] = MEDIDAS[p.unidad.toLowerCase()] ?? [
        p.unidad,
        p.unidades,
      ];
      return { ...p, unidad, unidades };
    }),
    lista: datos.lista.items.map((i) => ({
      ...i,
      cantidad: claro(i.cantidad),
      casa: claro(i.casa),
      mejor: i.mejor && { ...i.mejor, precio: claro(i.mejor.precio) },
    })),
    lineas: datos.ticket.lineas.map((l, i) => ({
      ...l,
      nombre: claro(l.nombre),
      id: `l${i}`,
    })),
    apuntados: [],
    aplicado: false,
    vista: { inventario: "existencias", compra: "listas" },
    buscar: "",
    orden: "caduca",
    /** Ids in the order drawn: a row must not move under the finger on it. */
    sitios: null,
    /** Later products somebody has opened, on a phone. */
    abiertos: new Set(),
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
  const num = (n) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
  const unidad = (p, n) => (n === 1 ? p.unidad : p.unidades);
  const cuanto = (p, n) => `${num(n)} ${unidad(p, n)}`;
  /** Width counted in letters, like the container queries of taco.css. */
  const raiz = document.documentElement;
  const enRem = () =>
    raiz.clientWidth / Number.parseFloat(getComputedStyle(raiz).fontSize);
  const talla = () => {
    const w = enRem();
    return w >= 64 ? "ancho" : w >= 48 ? "medio" : "telefono";
  };
  const quedan = (p) =>
    p.stock === 0
      ? "No queda nada"
      : `${p.stock === 1 ? "Queda" : "Quedan"} ${cuanto(p, p.stock)}`;

  // ---- Days ----------------------------------------------------------------

  const fecha = (en) =>
    new Date(ANO, MESES.indexOf(datos.hoy.mes), datos.hoy.dia + en);

  /** The words the app already uses, in months once days stop meaning much. */
  function plazo(en) {
    if (en === null) return "No caduca";
    if (en < -1) return `Caducó hace ${-en} días`;
    if (en === -1) return "Caducó ayer";
    if (en === 0) return "Caduca hoy";
    if (en === 1) return "Caduca mañana";
    if (en < 31) return `Caduca en ${en} días`;
    const meses = Math.round(en / 30.4);
    if (meses < 12)
      return `Caduca en ${meses} ${meses === 1 ? "mes" : "meses"}`;
    const anos = Math.floor(meses / 12);
    return `Caduca en más de ${anos} ${anos === 1 ? "año" : "años"}`;
  }

  /**
   * The signature: the day a thing hangs from, set as a calendar sets it, the
   * month over the numeral and the weekday under it. Past the week a weekday
   * says nothing, so the year takes its place and the leaf loses its paper.
   * A calendar is not read in the order it is printed, so the date is also there
   * as it is said.
   */
  function hoja(en, sin = "No<br> caduca") {
    if (en === null) return `<span class="leaf leaf--none">${sin}</span>`;
    const d = fecha(en);
    const cual =
      en < 0 ? "late" : en === 0 ? "today" : en <= 7 ? "week" : "later";
    const lejos = cual === "later";
    const pie = lejos ? d.getFullYear() : DIAS[d.getDay()];
    const dicho = `${lejos ? "" : `${DIAS[d.getDay()]} `}${d.getDate()} de ${MESES[d.getMonth()]}${lejos ? ` de ${d.getFullYear()}` : ""}`;
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return `<time class="leaf leaf--${cual}" datetime="${iso}"><span class="sr">${dicho}</span><span class="leaf-m" aria-hidden="true">${MESES[d.getMonth()]}</span><span class="leaf-n" aria-hidden="true">${d.getDate()}</span><span class="leaf-w" aria-hidden="true">${pie}</span></time>`;
  }
  const tarde = (en) => en !== null && en <= 0;
  const conPlazo = (en) =>
    `<span class="${tarde(en) ? "tarde" : ""}">${plazo(en)}</span>`;

  const caducan = (desde, hasta) =>
    estado.productos
      .filter(
        (p) =>
          p.stock > 0 &&
          p.caducaEn !== null &&
          p.caducaEn >= desde &&
          p.caducaEn <= hasta,
      )
      .sort((a, b) => a.caducaEn - b.caducaEn);
  const acabandose = () =>
    estado.productos
      .filter((p) => p.estado !== "ok")
      .sort((a, b) => a.stock / a.minimo - b.stock / b.minimo);

  function fijar(p, stock) {
    p.stock = Math.round(Math.max(0, stock) * 100) / 100;
    p.estado =
      p.stock === 0
        ? "nada"
        : p.minimo !== null && p.stock < p.minimo
          ? "poco"
          : "ok";
  }

  // ---- Parts ---------------------------------------------------------------

  /** The app's three answers about stock; "Correcto" gives way to a date gone by. */
  const chapa = (e, en = null) =>
    ({
      ok:
        en !== null && en < 0
          ? `<span class="badge badge--tarde">Caducado</span>`
          : `<span class="badge badge--ok">Correcto</span>`,
      poco: `<span class="badge">Queda poco</span>`,
      nada: `<span class="badge badge--nada">No queda</span>`,
    })[e];

  const boton = (texto, hacer, { clase = "", icono, id, mas = "" } = {}) =>
    `<button type="button" class="btn ${clase}" data-do="${hacer}" ${id ? `data-id="${id}" id="${hacer}-${id}"` : ""} ${mas}>${icono ? icon(icono) : ""}<span>${texto}</span></button>`;

  const contador = (p) => `
    <div class="step" role="group" aria-label="Cantidad de ${esc(p.nombre)}">
      <button type="button" data-do="menos" data-id="${p.id}" id="menos-${p.id}" aria-label="Quitar 1 de «${esc(p.nombre)}»"${p.stock === 0 ? " disabled" : ""}>${icon("menos")}</button>
      <span class="step-n"><b>${num(p.stock)}</b> ${unidad(p, p.stock)}</span>
      <button type="button" data-do="mas" data-id="${p.id}" id="mas-${p.id}" aria-label="Añadir 1 de «${esc(p.nombre)}»">${icon("mas")}</button>
    </div>`;

  const vistas = (seccion, nombre, opciones) => `
    <div class="views" role="group" aria-label="Vistas de ${nombre}">
      ${opciones.map(([id, texto]) => `<button type="button" data-do="vista" data-id="${id}" id="vista-${id}" aria-pressed="${estado.vista[seccion] === id}">${icon("hecho")}${texto}</button>`).join("")}
    </div>`;

  const cabeza = (titulo, dato = "", mas = "", clase = "") => `
    <div class="head ${clase}"><div><h1 id="titulo" tabindex="-1">${titulo}</h1>${dato}</div>${mas ? `<div class="head-more">${mas}</div>` : ""}</div>`;

  /** Where a field says what is wrong with it: read out as soon as it is filled. */
  const fallo = (id) =>
    `<span class="error" id="${id}" role="alert" hidden></span>`;

  const vacio = (titulo, texto, accion) =>
    `<div class="empty"><h2>${titulo}</h2><p>${texto}</p>${accion}</div>`;

  // ---- Screens -------------------------------------------------------------

  function inicio() {
    const dias = [];
    const pasados = caducan(-60, -1);
    for (const p of pasados) {
      const ya = dias.find((d) => d.en === p.caducaEn);
      if (ya) ya.cosas.push(p);
      else dias.push({ en: p.caducaEn, cosas: [p] });
    }
    for (let en = 0; en <= 7; en++) dias.push({ en, cosas: caducan(en, en) });
    // The run stops at the last day something hangs from.
    while (dias.length > 1 && dias.at(-1).cosas.length === 0) dias.pop();

    const cuelga = (p) =>
      `<li><h3>${esc(p.nombre)}</h3><p>${conPlazo(p.caducaEn)}</p><p class="suave">${cuanto(p, p.stock)}, ${p.ubicacion.toLowerCase()}</p></li>`;
    const semana = dias.some((d) => d.cosas.length)
      ? `<ol class="week">${dias
          .map((d) =>
            d.cosas.length
              ? `<li class="day">${hoja(d.en)}<ul class="hang">${d.cosas.map(cuelga).join("")}</ul></li>`
              : `<li class="day day--empty">${hoja(d.en)}<span class="sr">No caduca nada</span></li>`,
          )
          .join("")}</ol>`
      : `<p>No hay nada caducado ni a punto de caducar.</p>`;

    const falta = acabandose()
      .map(
        (p) =>
          `<li><div><h3>${esc(p.nombre)}</h3><p>${p.stock === 0 ? `No queda nada (mínimo ${cuanto(p, p.minimo)})` : `${quedan(p)} (mínimo ${num(p.minimo)})`}</p></div>${chapa(p.estado)}</li>`,
      )
      .join("");

    return `
      ${cabeza("Inicio", "", `<a class="btn" href="#ticket"><span>Subir un ticket</span></a>${boton("Apuntar consumo", "consumo", { mas: 'id="consumo"' })}`, "head--inicio")}
      <section class="sec" aria-labelledby="s-caduca">
        <div class="sec-head"><h2 id="s-caduca">Caducado o a punto de caducar</h2><a class="link" href="#inventario">Ver el inventario</a></div>
        ${semana}
      </section>
      <section class="sec" aria-labelledby="s-falta">
        <div class="sec-head"><h2 id="s-falta">Se está acabando</h2><a class="link" href="#compra">Ver la lista de la compra</a></div>
        ${falta ? `<ul class="short">${falta}</ul>` : "<p>No falta nada: todo está por encima de su mínimo.</p>"}
      </section>`;
  }

  const ORDENES = {
    caduca: [
      "Caduca antes",
      (a, b) =>
        (a.caducaEn ?? Infinity) - (b.caducaEn ?? Infinity) ||
        a.nombre.localeCompare(b.nombre, "es"),
    ],
    az: [
      "Nombre, de la A a la Z",
      (a, b) => a.nombre.localeCompare(b.nombre, "es"),
    ],
    za: [
      "Nombre, de la Z a la A",
      (a, b) => b.nombre.localeCompare(a.nombre, "es"),
    ],
    menos: ["Lo que menos queda", (a, b) => a.stock - b.stock],
    mas: ["Lo que más queda", (a, b) => b.stock - a.stock],
  };
  const llano = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

  const hallados = () => {
    const q = llano(estado.buscar.trim());
    return estado.productos.filter((p) =>
      llano(`${p.nombre} ${p.marca ?? ""}`).includes(q),
    );
  };

  function filas() {
    const [, orden] = ORDENES[estado.orden];
    if (!estado.sitios) {
      estado.sitios = [...estado.productos].sort(orden).map((p) => p.id);
      estado.semana = new Set(caducan(-60, 7).map((p) => p.id));
    }
    const lista = hallados().sort(
      (a, b) => estado.sitios.indexOf(a.id) - estado.sitios.indexOf(b.id),
    );
    if (lista.length === 0)
      return vacio(
        "Ningún producto coincide",
        `No hay nada que se llame «${esc(estado.buscar)}». Prueba con otras palabras.`,
        boton("Quitar la búsqueda", "limpiar"),
      );
    // Nothing left is nothing dated, which is not the same as never expiring.
    const hojaDe = (p) =>
      p.stock === 0 ? hoja(null, "Sin<br> fecha") : hoja(p.caducaEn);
    const minimo = (p) =>
      p.minimo === null ? "Sin mínimo" : `Mínimo ${num(p.minimo)}`;

    if (estado.vista.inventario === "productos")
      return `<ul class="short short--one">${lista
        .map(
          (p) =>
            `<li><div><h2>${esc(p.nombre)}</h2><p>${p.marca ? esc(p.marca) : "Sin marca"}</p></div><p class="suave">${p.categoria}</p></li>`,
        )
        .join("")}</ul>`;

    if (talla() === "ancho")
      return `
      <table class="table">
        <caption class="sr">Existencias en casa</caption>
        <thead><tr><th scope="col">Caduca</th><th scope="col">Producto</th><th scope="col">Ubicación</th><th scope="col">Estado</th><th scope="col" class="num">Mínimo</th><th scope="col">En casa</th></tr></thead>
        <tbody>${lista
          .map(
            (p) =>
              `<tr data-fila="${p.id}"><td>${hojaDe(p)}</td><th scope="row" class="cell"><b>${esc(p.nombre)}</b><span class="${tarde(p.caducaEn) ? "tarde" : ""}">${p.caducaEn === null ? "" : plazo(p.caducaEn)}</span></th><td>${p.ubicacion}</td><td>${chapa(p.estado, p.caducaEn)}</td><td class="num">${p.minimo === null ? "Sin mínimo" : cuanto(p, p.minimo)}</td><td>${contador(p)}</td></tr>`,
          )
          .join("")}</tbody>
      </table>`;

    // By date the list falls into two: what the week asks for, and the rest.
    const porFecha = estado.orden === "caduca";
    const h = porFecha ? "h3" : "h2";
    const apremia = (p) =>
      p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7;

    const entera = (p) => `
      <li class="row" data-fila="${p.id}">
        ${hojaDe(p)}
        <div class="row-head"><${h}>${esc(p.nombre)}</${h}><p>${p.ubicacion}${p.caducaEn === null ? "" : `, <span class="${tarde(p.caducaEn) ? "tarde" : ""}">${plazo(p.caducaEn).replace(/^C/, "c")}</span>`}</p></div>
        <div class="row-state">${chapa(p.estado, p.caducaEn)}<span class="suave">${minimo(p)}</span></div>
        ${contador(p)}
      </li>`;

    /** One line for what can wait; it opens on its stepper. */
    const plegada = (p) => {
      const fechado = p.stock > 0 && p.caducaEn !== null;
      return `
      <li data-fila="${p.id}"><details class="far" data-id="${p.id}"${estado.abiertos.has(p.id) ? " open" : ""}>
        <summary id="ver-${p.id}">
          ${hojaDe(p)}
          <span class="far-name"><${h}>${esc(p.nombre)}</${h}><span class="far-at">${p.ubicacion}${p.estado === "ok" ? "" : chapa(p.estado)}</span></span>
          <span class="far-n"><b>${cuanto(p, p.stock)}</b></span>${icon("abajo")}
        </summary>
        <div class="far-more"><p>${p.estado === "ok" ? "Correcto. " : ""}${minimo(p)}${fechado ? `<br />${plazo(p.caducaEn)}` : ""}</p>${contador(p)}</div>
      </details></li>`;
    };
    const fila = (p) =>
      talla() === "telefono" &&
      !(porFecha ? estado.semana.has(p.id) : apremia(p))
        ? plegada(p)
        : entera(p);
    const grupo = (titulo, cosas, clase = "") =>
      cosas.length
        ? `<h2 class="${clase}">${titulo}</h2><ul class="rows">${cosas.map(fila).join("")}</ul>`
        : "";

    if (!porFecha) return `<ul class="rows">${lista.map(fila).join("")}</ul>`;
    // The first group is told by its leaves; its name is for a screen reader.
    // A row keeps its group until the list is sorted again, like its place.
    const cerca = lista.filter((p) => estado.semana.has(p.id));
    return (
      grupo("Caducado o a punto de caducar", cerca, "sr") +
      grupo(
        "Más adelante",
        lista.filter((p) => !estado.semana.has(p.id)),
        "later-head",
      )
    );
  }

  function inventario() {
    return `
      ${cabeza("Inventario", `<p class="suave">${estado.productos.length} productos</p>`, boton("Apuntar consumo", "consumo", { mas: 'id="consumo"' }))}
      <div class="controls">
        ${vistas("inventario", "Inventario", [
          ["existencias", "Existencias"],
          ["productos", "Productos"],
        ])}
        <div class="tools">
          <div class="field" role="search"><label for="buscar">Buscar</label><input class="input" id="buscar" type="search" placeholder="Por ejemplo: leche" value="${esc(estado.buscar)}" autocomplete="off" /></div>
          <div class="field pick"><label for="orden">Ordenar</label><select class="input" id="orden">${Object.entries(
            ORDENES,
          )
            .map(
              ([id, [texto]]) =>
                `<option value="${id}"${id === estado.orden ? " selected" : ""}>${texto}</option>`,
            )
            .join("")}</select>${icon("abajo")}</div>
        </div>
      </div>
      <div id="filas">${filas()}</div>`;
  }

  const progreso = () =>
    `${estado.lista.filter((i) => i.comprado).length} de ${estado.lista.length} comprados`;

  function compra() {
    const hechos = estado.lista.filter((i) => i.comprado);
    const enCasa = (i) => producto(i.id);
    // What has run out comes first; the rest keep the order they were put in.
    const faltan = estado.lista
      .filter((i) => !i.comprado)
      .sort(
        (a, b) =>
          Number(enCasa(b)?.stock === 0) - Number(enCasa(a)?.stock === 0),
      );
    /** How long what is at home will last decides how much to take. */
    const dura = (i) => {
      const p = enCasa(i);
      if (!p?.stock || p.caducaEn === null || p.caducaEn > 7) return "";
      return `, ${plazo(p.caducaEn).replace(/^C/, "c")}`;
    };
    const cuerpo =
      estado.vista.compra === "precios"
        ? `<h2 class="sec">Mejor precio reciente</h2><ul class="short short--one">${estado.lista
            .map(
              (i) =>
                `<li><div><h3>${esc(i.nombre)}</h3><p>${i.mejor ? i.mejor.tienda : "Todavía no hay precios"}</p></div>${i.mejor ? `<b>${i.mejor.precio}</b>` : ""}</li>`,
            )
            .join("")}</ul>`
        : `
        <div class="split"><section aria-labelledby="s-comprar"><h2 class="sec" id="s-comprar">Para comprar</h2>
          ${
            faltan.length
              ? `<ul class="tear">${faltan
                  .map(
                    (i) => `
            <li data-fila="${i.id}"><label class="buy"><input class="box" type="checkbox" data-do="marcar" data-id="${i.id}" id="marcar-${i.id}" aria-labelledby="que-${i.id} cuanto-${i.id}" aria-describedby="casa-${i.id} donde-${i.id} precio-${i.id}" />
              <span class="buy-l"><b id="que-${i.id}">${esc(i.nombre)}</b> <span class="suave" id="casa-${i.id}">${i.casa}${dura(i)}</span></span>
              <span class="buy-r"><b id="cuanto-${i.id}">${i.cantidad}</b> <span class="suave" id="donde-${i.id}">${i.tienda ?? ""}</span></span>
              <span class="buy-p" id="precio-${i.id}">${i.mejor ? `Mejor precio: <span>${i.mejor.precio} en&nbsp;${i.mejor.tienda}</span>` : "Todavía no hay precios"}</span></label></li>`,
                  )
                  .join("")}</ul>`
              : `<p>Ya está todo en el carro.</p>`
          }
        </section>
        ${
          hechos.length
            ? `<section aria-labelledby="s-carro"><h2 class="sec" id="s-carro">En el carro</h2><ul class="cart">${hechos
                .map(
                  (i) => `
            <li data-fila="${i.id}"><label class="buy buy--done"><input class="box" type="checkbox" checked data-do="marcar" data-id="${i.id}" id="marcar-${i.id}" /><b>${esc(i.nombre)}</b><span class="buy-r">${i.cantidad}</span></label></li>`,
                )
                .join("")}</ul></section>`
            : ""
        }</div>`;
    return `
      ${cabeza("Compra semanal", `<p id="progreso">${progreso()}</p>`)}
      ${vistas("compra", "Compra", [
        ["listas", "Listas"],
        ["precios", "Precios"],
      ])}
      ${cuerpo}`;
  }

  const pendiente = (l) => l.estado === "elegir" || l.estado === "nuevo";

  function ticket() {
    const t = datos.ticket;
    const [dia, mes, ano] = t.fecha.split(" de ");
    const compraEn = Math.round(
      (new Date(+ano, MESES.indexOf(mes), +dia) - fecha(0)) / 864e5,
    );
    const quedan = estado.lineas.filter(pendiente);
    const resueltas = estado.lineas.filter((l) => !pendiente(l));
    const n = quedan.length;
    const aviso =
      n === 0
        ? "Todo revisado: ya puedes añadirlo al inventario."
        : n === 1
          ? "Falta revisar 1 producto"
          : `Falta revisar ${n} productos`;
    const alto = (l) =>
      `<div class="line-top"><h3>${esc(l.nombre)}</h3><b>${l.precio}</b><p class="suave">En el ticket: ${esc(l.leido)}</p></div>`;
    const corregir = (l, clase = "btn--quiet") =>
      boton("Corregir", "corregir", {
        clase,
        id: l.id,
        icono: "corregir",
        mas: `aria-label="Corregir la línea «${esc(l.nombre)}»"`,
      });

    const falta = (l) =>
      l.estado === "elegir"
        ? `<li class="line">${alto(l)}<div class="line-act" role="group" aria-labelledby="q-${l.id}"><p class="line-ask" id="q-${l.id}">¿Cuál de estos productos es?</p>${l.candidatos
            .map((c, i) =>
              boton(c, "elegir", { id: `${l.id}-${i}`, mas: `data-c="${c}"` }),
            )
            .join("")}${corregir(l)}</div></li>`
        : `<li class="line">${alto(l)}<form class="line-act" data-form="crear" data-id="${l.id}" novalidate><div class="field"><label for="n-${l.id}">Nombre del producto</label><span class="hint" id="h-${l.id}">Cómo lo llamáis en casa.</span><input class="input" id="n-${l.id}" name="nombre" autocomplete="off" value="${esc(l.nombre.replace(/ \d+ unidades$/, ""))}" aria-describedby="h-${l.id} e-${l.id}" />${fallo(`e-${l.id}`)}</div><button class="btn" id="crear-${l.id}"><span>Crear producto</span></button>${corregir(l)}</form></li>`;

    const lista = (l) =>
      `<li class="line line--ok"><div><h3>${esc(l.nombre)}</h3> <span>${l.precio}</span><p class="suave">${l.estado === "confirmado" ? "Confirmado" : "Reconocido automáticamente"}: ${esc(l.producto)}</p></div>${corregir(l)}</li>`;

    return `
      ${cabeza("Revisar ticket")}
      <div class="bill">${hoja(compraEn).replace("leaf--late", "leaf--week")}<div><p class="bill-total"><b>${t.tienda}</b></p><p>${estado.lineas.length} productos, total <b>${t.total}</b></p></div>${boton("Ver la foto", "foto", { icono: "foto", mas: 'id="foto"' })}</div>
      <div class="split">${
        n
          ? `<section class="sec" aria-labelledby="s-pend"><h2 id="s-pend">${aviso}</h2><ul class="lines">${quedan.map(falta).join("")}</ul></section>`
          : `<p class="sec"><b>${aviso}</b></p>`
      }
      <section class="sec" aria-labelledby="s-ok"><h2 id="s-ok">Ya reconocidos</h2><ul class="lines">${resueltas.map(lista).join("")}</ul></section></div>`;
  }

  function cocina() {
    const ya = caducan(-60, 3);
    const semana = caducan(4, 7);
    const falta = acabandose();
    const uno = (p) => Math.min(1, p.stock);
    const usar = (p, principal) => `
      <li class="use" data-fila="${p.id}">${hoja(p.caducaEn)}<div><h3>${esc(p.nombre)}</h3><p>${conPlazo(p.caducaEn)}</p><p class="suave">${quedan(p)}</p></div>${boton(`He usado ${cuanto(p, uno(p))}`, "usar", { id: p.id, clase: principal ? "btn--main" : "", mas: `aria-label="He usado ${cuanto(p, uno(p))} de «${esc(p.nombre)}»"` })}</li>`;
    return `<div class="kitchen">
      ${cabeza("Cocina", `<p class="suave">Actualizado a las ${datos.hoy.hora}</p>`)}
      <section class="sec" aria-labelledby="c-ya"><h2 id="c-ya">Usar ya</h2>
        ${ya.length ? `<ul class="run">${ya.map((p) => usar(p, true)).join("")}</ul>` : "<p>No hay nada a punto de caducar.</p>"}
      </section>
      <div class="rest">
      <section class="sec" aria-labelledby="c-sem"><h2 id="c-sem">Esta semana</h2>
        ${semana.length ? `<ul>${semana.map((p) => usar(p, false)).join("")}</ul>` : "<p>Nada más caduca esta semana.</p>"}
      </section>
      <section class="sec" aria-labelledby="c-falta"><h2 id="c-falta">Se está acabando</h2>
        ${
          falta.length
            ? `<ul class="low">${falta
                .map(
                  (p) =>
                    `<li><div><h3>${esc(p.nombre)}</h3><p>${p.stock === 0 ? "No queda nada" : `${num(p.stock)} de ${cuanto(p, p.minimo)}`}</p></div>${
                      estado.apuntados.includes(p.id)
                        ? `<p class="listed">${icon("hecho")}Ya en la lista</p>`
                        : boton("Añadir a la lista", "apuntar", {
                            id: p.id,
                            mas: `aria-label="Añadir a la lista: «${esc(p.nombre)}»"`,
                          })
                    }</li>`,
                )
                .join("")}</ul>`
            : "<p>No falta nada.</p>"
        }
      </section></div></div>`;
  }

  // ---- The three choices, in the account sheet and on the specimen sheet ---

  function apariencia() {
    const { estado: e, sistema } = window.Ajustes;
    const opcion = (que, id, dentro) =>
      `<button type="button" data-do="ajuste" data-que="${que}" data-id="${id}" aria-pressed="${e[que] === id}">${icon("hecho")}${dentro}</button>`;
    return `<div class="look">
      <div role="group" aria-label="Tema"><p><b>Tema</b></p><div class="opts opts--tema">${[
        ["sistema", "El del dispositivo"],
        ["light", "Claro"],
        ["dark", "Oscuro"],
      ]
        .map(([id, t]) => opcion("tema", id, t))
        .join("")}</div></div>
      <div role="group" aria-label="Paleta"><p><b>Paleta</b></p><div class="opts">${sistema.paletas
        .map((p) =>
          opcion(
            "paleta",
            p.id,
            `${p.nombre}<span class="swatch" aria-hidden="true">${p.muestra.map((c) => `<i style="background:${c}"></i>`).join("")}</span>`,
          ),
        )
        .join("")}</div></div>
      <div role="group" aria-label="Tipografía"><p><b>Tipografía</b></p><div class="opts">${sistema.tipografias
        .map((t) =>
          opcion(
            "tipografia",
            t.id,
            `<span class="face" data-muestra="${t.id}">${t.nombre}</span><span class="cifra" data-muestra="${t.id}" aria-hidden="true">${datos.hoy.dia}</span>`,
          ),
        )
        .join("")}</div></div>
    </div>`;
  }

  // ---- Laid over the page --------------------------------------------------

  /** Says a change that has no place of its own on the screen. */
  let turno;
  function decir(texto, espera = 80) {
    clearTimeout(turno);
    $("#voz").textContent = "";
    // Emptied first and filled later, or the same words twice are not read twice.
    turno = setTimeout(() => {
      $("#voz").textContent = texto;
    }, espera);
  }

  let deshacer = null;
  /** The control that made the last change, to go back to. */
  let tocado = "titulo";
  let origen = tocado;
  /**
   * It stays until it is closed or something else happens: nobody has to read,
   * think or reach for "Deshacer" against a clock.
   */
  function avisar(texto, vuelta) {
    deshacer = vuelta ? { vuelta, texto } : null;
    origen = tocado;
    $("#snack").innerHTML =
      `<div class="snack-in"><p>${esc(texto)}</p>${vuelta ? boton("Deshacer", "deshacer", { mas: 'aria-keyshortcuts="Control+Z"' }) : ""}${boton("", "callar", { clase: "btn--x", icono: "cerrar", mas: 'aria-label="Cerrar el aviso"' })}</div>`;
    // What takes the focus is scrolled clear of it, however tall it came out.
    raiz.style.setProperty("--aviso", `${$("#snack").offsetHeight}px`);
  }
  function callar() {
    $("#snack").innerHTML = "";
    deshacer = null;
    const el = document.getElementById(origen);
    (el?.checkVisibility() && !el.disabled ? el : $("#titulo")).focus();
  }

  function hojear(titulo, dentro) {
    const d = $("#sheet");
    d.innerHTML = `<div class="sheet-head"><h2 id="sheet-title">${titulo}</h2><button type="button" data-do="cerrar" aria-label="Cerrar">${icon("cerrar")}</button></div>${dentro}`;
    if (!d.open) d.showModal();
  }
  const pie = (texto) =>
    `<div class="sheet-act">${boton("Cancelar", "cerrar")}<button class="btn btn--main"><span>${texto}</span></button></div>`;

  function hojaCuenta() {
    hojear(
      "Tu cuenta",
      `<p>${datos.hogar}</p><nav class="menu" aria-label="Tu cuenta"><a href="#cocina">${icon("cocina")}Pantalla de cocina</a><a href="#sistema">${icon("hoja")}El sistema, por piezas</a><button type="button" data-do="config">${icon("ajustes")}Configuración</button></nav>
       <div class="sheet-body"><h3>Apariencia</h3>${apariencia()}</div>`,
    );
  }

  const cuenta = (p) => `En ${p.unidades}. ${quedan(p)}.`;
  function hojaStock(modo) {
    const gasta = modo === "consumo";
    const hay = estado.productos
      .filter((p) => !gasta || p.stock > 0)
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    const opciones = hay
      .map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`)
      .join("");
    hojear(
      gasta ? "Apuntar consumo" : "Añadir existencias",
      `<form data-form="${modo}" novalidate>
        <div class="field pick"><label for="f-prod">Producto</label><select class="input" id="f-prod" name="producto">${opciones}</select>${icon("abajo")}</div>
        <div class="field"><label for="f-cant">${gasta ? "Cantidad usada" : "Cantidad"}</label><input class="input" id="f-cant" name="cantidad" inputmode="decimal" value="1" autocomplete="off" aria-describedby="f-uni f-err" /><span class="hint" id="f-uni">${cuenta(hay[0])}</span>${fallo("f-err")}</div>
        ${gasta ? "" : `<div class="field"><label for="f-dias">Fecha de caducidad (opcional)</label><input class="input" id="f-dias" name="caduca" type="date" min="${ANO}-12-29" aria-describedby="f-hint f-err2" /><span class="hint" id="f-hint">Déjalo en blanco si el producto no caduca.</span>${fallo("f-err2")}</div>`}
        ${pie(gasta ? "Apuntar consumo" : "Añadir existencias")}
      </form>`,
    );
  }

  function hojaCorregir(l) {
    hojear(
      "Corregir la línea",
      `<form data-form="corregir" data-id="${l.id}" novalidate>
        <p class="suave">En el ticket: ${esc(l.leido)}</p>
        <div class="field"><label for="f-nom">Producto</label><input class="input" id="f-nom" name="nombre" autocomplete="off" value="${esc(l.nombre)}" aria-describedby="f-err" />${fallo("f-err")}</div>
        <div class="field"><label for="f-pre">Importe</label><input class="input" id="f-pre" name="precio" inputmode="decimal" autocomplete="off" value="${l.precio}" aria-describedby="f-ph f-err2" /><span class="hint" id="f-ph">Lo que costó la línea entera, no cada unidad.</span>${fallo("f-err2")}</div>
        ${pie("Guardar")}
      </form>`,
    );
  }

  function hojaFoto() {
    const t = datos.ticket;
    hojear(
      "Foto del ticket",
      `<div class="sheet-body"><div class="photo"><p><b>${t.tienda}</b></p><p>${t.fecha}</p>${datos.ticket.lineas.map((l) => `<p><span>${l.leido}</span><span>${l.precio}</span></p>`).join("")}<p><b>Total</b><b>${t.total}</b></p></div></div>`,
    );
  }

  // ---- What a tap does -----------------------------------------------------

  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  /**
   * Make the change at once, and let a copy of what left tear off over it. The
   * copy keeps its ancestors' classes, which is where its size comes from.
   */
  function arrancar(el, cambiar) {
    if (!el || quieto.matches) return cambiar();
    const r = el.getBoundingClientRect();
    const copia = el.cloneNode(true);
    copia.classList.add("torn");
    copia.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px${el.matches(".leaf") ? "" : `;background-color:var(--${el.closest(".tear") ? "hoja" : "papel"})`}`;
    copia.removeAttribute("data-fila");
    for (const x of copia.querySelectorAll("[id]")) x.removeAttribute("id");
    let raiz = copia;
    for (let p = el.parentElement; p && p.id !== "main"; p = p.parentElement) {
      const capa = p.cloneNode(false);
      capa.removeAttribute("id");
      capa.removeAttribute("data-fila");
      capa.style.display = "contents";
      capa.append(raiz);
      raiz = capa;
    }
    const fuera = document.createElement("div");
    fuera.inert = true;
    fuera.ariaHidden = "true";
    fuera.append(raiz);
    cambiar();
    document.body.append(fuera);
    Promise.allSettled(copia.getAnimations().map((x) => x.finished)).then(() =>
      fuera.remove(),
    );
  }
  /** A row leaves its list; in Inventario it stays, and only its leaf goes. */
  const loQueSeVa = (id) =>
    $(
      pantalla() === "inventario"
        ? `[data-fila="${id}"] .leaf:not(.leaf--none)`
        : `[data-fila="${id}"]`,
    );

  const contar = (p) =>
    decir(
      `${p.nombre}: ${cuanto(p, p.stock)}.${p.estado === "poco" ? " Queda poco." : ""}`,
    );

  function gastar(p, cuantoGasta, mensaje) {
    const caducaba = p.caducaEn;
    const gastado = Math.min(p.stock, cuantoGasta);
    const seAcaba = p.stock - cuantoGasta <= 0;
    const hacer = () => {
      fijar(p, p.stock - cuantoGasta);
      if (p.stock === 0) p.caducaEn = null;
      pintar();
      if (mensaje || seAcaba)
        avisar(mensaje ?? `Ya no queda «${p.nombre}».`, () => {
          // Given back, not put back: it may have changed since.
          p.caducaEn ??= caducaba;
          fijar(p, p.stock + gastado);
        });
      else contar(p);
    };
    if (seAcaba) arrancar(loQueSeVa(p.id), hacer);
    else hacer();
  }

  const producto = (id) => estado.productos.find((p) => p.id === id);
  const linea = (id) => estado.lineas.find((l) => l.id === id);

  const acciones = {
    skip: () => $("#titulo")?.focus(),
    cuenta: hojaCuenta,
    cerrar: () => $("#sheet").close(),
    config: () => {
      $("#sheet").close();
      avisar("Configuración no está dibujada en este prototipo.");
    },
    anadir: () => hojaStock("anadir"),
    consumo: () => hojaStock("consumo"),
    escanear: () =>
      hojear(
        "Escanear código de barras",
        `<form data-form="codigo" novalidate><p>No se ha encontrado ninguna cámara en este dispositivo. Escribe el código abajo.</p><div class="field"><label for="f-cod">Código de barras</label><input class="input" id="f-cod" name="codigo" inputmode="numeric" autocomplete="off" aria-describedby="f-cod-h f-err" autofocus /><span class="hint" id="f-cod-h">Los números que hay debajo de las barras, entre 8 y 14.</span>${fallo("f-err")}</div>${pie("Buscar")}</form>`,
      ),
    foto: hojaFoto,
    ajuste: (el) => window.Ajustes.aplicar({ [el.dataset.que]: el.dataset.id }),
    vista: (el) => {
      estado.vista[pantalla()] = el.dataset.id;
      pintar();
    },
    limpiar: () => {
      estado.buscar = "";
      pintar();
      $("#buscar").focus();
    },
    mas: (el) => {
      const p = producto(el.dataset.id);
      fijar(p, p.stock + 1);
      pintar();
      contar(p);
    },
    menos: (el) => gastar(producto(el.dataset.id), 1),
    usar: (el) => {
      const p = producto(el.dataset.id);
      const n = Math.min(1, p.stock);
      gastar(p, n, `Has usado ${cuanto(p, n)} de «${p.nombre}».`);
    },
    apuntar: (el) => {
      const p = producto(el.dataset.id);
      estado.apuntados.push(p.id);
      pintar();
      avisar(`«${p.nombre}» está en la lista.`, () => {
        estado.apuntados = estado.apuntados.filter((x) => x !== p.id);
      });
    },
    marcar: (el) => {
      const i = estado.lista.find((x) => x.id === el.dataset.id);
      const hacer = () => {
        i.comprado = !i.comprado;
        pintar();
        const cuenta = progreso();
        avisar(
          i.comprado
            ? `«${i.nombre}» está en el carro. ${cuenta}.`
            : `«${i.nombre}» vuelve a la lista. ${cuenta}.`,
          () => {
            i.comprado = !i.comprado;
          },
        );
      };
      if (i.comprado) hacer();
      else arrancar(loQueSeVa(i.id), hacer);
    },
    probar: () => {
      const caja = $("#prueba");
      arrancar($(".leaf", caja), () => {
        const en = caja.dataset.en === "7" ? -2 : Number(caja.dataset.en) + 1;
        caja.dataset.en = en;
        caja.innerHTML = hoja(en);
      });
    },
    corregir: (el) => hojaCorregir(linea(el.dataset.id)),
    elegir: (el) => {
      const l = linea(el.dataset.id.split("-")[0]);
      resolver(l, el.dataset.c, `«${l.nombre}» es ${el.dataset.c}.`);
    },
    aplicar: () => {
      const n = estado.lineas.filter(pendiente).length;
      if (estado.aplicado) avisar("Este ticket ya está en el inventario.");
      else if (n) {
        avisar(
          n === 1
            ? "Antes falta revisar 1 producto."
            : `Antes falta revisar ${n} productos.`,
        );
        $(".lines button, .lines input")?.focus();
      } else {
        estado.aplicado = true;
        avisar("El ticket está en el inventario.", () => {
          estado.aplicado = false;
        });
      }
    },
    callar,
    deshacer: () => {
      const { vuelta, texto } = deshacer;
      vuelta();
      pintar();
      callar();
      decir(`Deshecho: ${texto}`);
    },
  };

  function resolver(l, nombre, mensaje) {
    const antes = { ...l };
    Object.assign(l, { estado: "confirmado", producto: nombre });
    pintar();
    const n = estado.lineas.filter(pendiente).length;
    avisar(
      `${mensaje} ${n === 0 ? "Todo revisado: ya puedes añadirlo al inventario." : n === 1 ? "Falta revisar 1 producto." : `Falta revisar ${n} productos.`}`,
      () => Object.assign(l, antes),
    );
  }

  function error(texto, campo) {
    const e = $(".error", campo.closest(".field"));
    e.hidden = false;
    e.innerHTML = `${icon("aviso")}<span>${texto}</span>`;
    campo.setAttribute("aria-invalid", "true");
    campo.focus();
  }

  function enviar(form) {
    const v = Object.fromEntries(new FormData(form));
    const cual = form.dataset.form;
    for (const e of form.querySelectorAll(".error")) e.hidden = true;
    for (const c of form.querySelectorAll("[aria-invalid]"))
      c.removeAttribute("aria-invalid");
    if (cual === "crear") {
      const l = linea(form.dataset.id);
      const nombre = v.nombre.trim();
      if (!nombre)
        return error(
          "Escribe un nombre para el producto. Por ejemplo: Servilletas.",
          form.elements.nombre,
        );
      return resolver(l, nombre, `Has creado «${nombre}».`);
    }
    if (cual === "codigo") {
      if (!/^\d{8,14}$/.test(v.codigo.trim()))
        return error(
          "Escribe los números que hay debajo del código, entre 8 y 14.",
          form.elements.codigo,
        );
      $("#sheet").close();
      return avisar("Ese código no es de ningún producto de tu casa.");
    }
    if (cual === "corregir") {
      const l = linea(form.dataset.id);
      const antes = { ...l };
      const importe = v.precio.replace("€", "").trim().replace(",", ".");
      const nombre = v.nombre.trim();
      if (!nombre)
        return error(
          `Escribe el nombre del producto. Por ejemplo: ${esc(l.nombre)}.`,
          form.elements.nombre,
        );
      if (!/^\d+(\.\d{1,2})?$/.test(importe))
        return error(
          "Escribe el importe en euros, con números. Por ejemplo: 1,85.",
          form.elements.precio,
        );
      l.nombre = nombre;
      l.precio = `${Number(importe).toFixed(2).replace(".", ",")} €`;
      $("#sheet").close();
      pintar();
      return avisar("Línea corregida.", () => Object.assign(l, antes));
    }
    const n = Number(v.cantidad.replace(",", "."));
    const p = producto(v.producto);
    if (!(n > 0))
      return error(
        "Escribe un número mayor que cero. Por ejemplo: 2 o 0,5.",
        form.elements.cantidad,
      );
    if (cual === "consumo" && n > p.stock)
      return error(
        `${quedan(p)} de este producto. Escribe esa cantidad o menos.`,
        form.elements.cantidad,
      );
    const dia = form.elements.caduca;
    if (dia?.validity.badInput)
      return error(
        "Falta el día, el mes o el año. Complétala o bórrala entera.",
        dia,
      );
    if (dia?.validity.rangeUnderflow)
      return error(
        "Esa fecha ya ha pasado. Escribe una de hoy en adelante, o bórrala.",
        dia,
      );
    $("#sheet").close();
    if (cual === "consumo")
      return gastar(p, n, `Has usado ${cuanto(p, n)} de «${p.nombre}».`);
    const caducaba = p.caducaEn;
    fijar(p, p.stock + n);
    if (v.caduca) {
      const en = Math.round((new Date(`${v.caduca}T00:00`) - fecha(0)) / 864e5);
      p.caducaEn = p.caducaEn === null ? en : Math.min(p.caducaEn, en);
      estado.sitios = null;
    }
    pintar();
    avisar(`Has añadido ${cuanto(p, n)} de «${p.nombre}».`, () => {
      p.caducaEn = caducaba;
      fijar(p, p.stock - n);
    });
  }

  // ---- Drawing and moving --------------------------------------------------

  /** Title, drawing and, where there is one, the action the spine carries. */
  const PANTALLAS = {
    inicio: ["Inicio", inicio, ["Añadir existencias", "anadir", "mas"]],
    inventario: [
      "Inventario",
      inventario,
      ["Añadir existencias", "anadir", "mas"],
    ],
    compra: ["Compra semanal", compra, ["Escanear", "escanear", "codigo"]],
    ticket: [
      "Revisar ticket",
      ticket,
      ["Añadir al inventario", "aplicar", "mas"],
    ],
    cocina: ["Cocina", cocina],
    sistema: ["Sistema", () => window.Sistema(piezas)],
  };
  const pantalla = () => {
    const h = location.hash.slice(1);
    return h in PANTALLAS ? h : "inicio";
  };

  function cartera() {
    const aqui = pantalla();
    const { diaSemana, dia, mes } = datos.hoy;
    const accion = PANTALLAS[aqui][2];
    const destino = (id, texto, icono, clase = "") =>
      `<li class="${clase}"><a href="#${id}"${aqui === id ? ' aria-current="page"' : ""}>${icon(icono)}<span>${texto}</span></a></li>`;
    $("#shell").innerHTML = `
      <p class="today"><span class="sr">Hoy es ${diaSemana}, ${dia} de ${mes}</span><span class="today-n" aria-hidden="true">${dia}</span><span class="today-w" aria-hidden="true">${diaSemana}</span><span class="today-m" aria-hidden="true">${mes}</span></p>
      <div class="spine"><nav class="nav" aria-label="Navegación principal"><ul>
        ${destino("inicio", "Inicio", "inicio")}${destino("compra", "Compra", "compra")}${destino("inventario", "Inventario", "inventario")}${destino("ticket", "Tickets", "tickets")}${destino("cocina", "Cocina", "cocina", "nav-cocina")}
      </ul></nav>
      ${
        accion
          ? `<button type="button" class="act" id="accion" data-do="${accion[1]}">${icon(accion[2])}<span>${accion[0]}</span></button>`
          : `<p class="act act--day" aria-hidden="true"><span class="today-n">${dia}</span>${diaSemana}</p>`
      }</div>
      <button type="button" class="account" data-do="cuenta" aria-label="Tu cuenta: ${datos.persona.nombre}" aria-haspopup="dialog"><span class="account-i">${datos.persona.inicial}</span></button>`;
  }

  /**
   * Draws the screen again and leaves the focus where the hand was: on the same
   * control if it is still in its place, or on the next one in that list, never
   * back at the top because a row went away.
   */
  const MANDOS =
    "main :is(a, button, select, summary, [type=checkbox], [type=search])[id]";
  const trozo = (el) => el.closest("section")?.getAttribute("aria-labelledby");
  function pintar() {
    const foco = document.activeElement;
    const dentro = foco.closest("main") !== null;
    const antes = [...document.querySelectorAll(MANDOS)].map((el) => [
      el.id,
      trozo(el),
    ]);
    const [titulo, dibujar] = PANTALLAS[pantalla()];
    $("#main").innerHTML = dibujar();
    document.title = `${titulo} | Stoky`;
    if (!dentro) return;
    const i = antes.findIndex(([id]) => id === foco.id);
    const sigue = ([id, donde]) => {
      const el = document.getElementById(id);
      return el?.checkVisibility() && !el.disabled && trozo(el) === donde;
    };
    const cerca = [
      ...antes.slice(i),
      ...antes.slice(0, Math.max(i, 0)).reverse(),
    ];
    const [id] = (i >= 0 &&
      (cerca.find((x) => x[1] === antes[i][1] && sigue(x)) ??
        cerca.find(sigue))) || ["titulo"];
    document.getElementById(id).focus({ preventScroll: id === foco.id });
  }

  function ir() {
    if ($("#sheet").open) $("#sheet").close();
    estado.sitios = null;
    cartera();
    pintar();
    scrollTo(0, 0);
    $("#titulo").focus({ preventScroll: true });
  }

  function start() {
    cartera();
    pintar();
    addEventListener("hashchange", ir);
    let era = talla();
    new ResizeObserver(() => {
      if (era === talla()) return;
      era = talla();
      pintar();
    }).observe(document.body);
    // How much of the window the spine keeps, however many lines it took.
    const lomo = new ResizeObserver(([{ target }]) => {
      const fijo = getComputedStyle(target).position === "fixed";
      raiz.style.setProperty("--alto", `${fijo ? target.offsetHeight : 0}px`);
    });
    new MutationObserver(() => lomo.observe($(".spine"))).observe($("#shell"), {
      childList: true,
    });
    lomo.observe($(".spine"));
    document.addEventListener("ajustes", () => {
      for (const b of document.querySelectorAll('[data-do="ajuste"]'))
        b.setAttribute(
          "aria-pressed",
          window.Ajustes.estado[b.dataset.que] === b.dataset.id,
        );
      window.Sistema.medir?.();
    });
    // A row that leaves pulls the next one under the finger: the second tap of a
    // hand that shakes must not land on it.
    let ultima = { t: -1e4 };
    document.addEventListener(
      "click",
      (ev) => {
        const quien =
          ev.target.closest("[data-fila]")?.dataset.fila ??
          ev.target.closest("[id]")?.id;
        const { t, x, y } = ultima;
        if (
          ev.detail > 0 &&
          ev.timeStamp - t < 500 &&
          Math.hypot(ev.clientX - x, ev.clientY - y) < 40 &&
          quien !== ultima.quien
        ) {
          ev.preventDefault();
          ev.stopPropagation();
          return;
        }
        if (ev.detail > 0)
          ultima = { quien, t: ev.timeStamp, x: ev.clientX, y: ev.clientY };
        const mando = ev.target.closest("main [id], .shell [id]");
        if (mando) tocado = mando.id;
      },
      true,
    );
    document.addEventListener("keydown", (ev) => {
      const escribe = ev.target.matches("input:not([type=checkbox])");
      if (ev.key.toLowerCase() === "z" && (ev.ctrlKey || ev.metaKey))
        if (deshacer && !ev.shiftKey && !escribe && !$("#sheet").open) {
          ev.preventDefault();
          acciones.deshacer();
        }
    });
    document.addEventListener("click", (ev) => {
      // Also to the screen it was opened from, which does not change the address.
      if (ev.target.closest(".sheet a")) $("#sheet").close();
      const el = ev.target.closest("[data-do]");
      if (!el || el.type === "checkbox") return;
      if (el.tagName === "A") ev.preventDefault();
      acciones[el.dataset.do]?.(el);
    });
    document.addEventListener("change", (ev) => {
      const el = ev.target;
      if (el.type === "checkbox" && el.dataset.do) acciones[el.dataset.do](el);
      if (el.id === "orden") {
        estado.orden = el.value;
        estado.sitios = null;
        $("#filas").innerHTML = filas();
        decir(`Ordenado: ${ORDENES[estado.orden][0]}.`);
      }
      if (el.id === "f-prod")
        $("#f-uni").textContent = cuenta(producto(el.value));
    });
    document.addEventListener("input", (ev) => {
      if (ev.target.id !== "buscar") return;
      estado.buscar = ev.target.value;
      $("#filas").innerHTML = filas();
      const n = hallados().length;
      // Once they stop typing, not at every letter.
      decir(
        n === 0
          ? "Ningún producto coincide."
          : n === 1
            ? "1 producto."
            : `${n} productos.`,
        700,
      );
    });
    // "toggle" does not bubble, so it is caught on the way down.
    document.addEventListener(
      "toggle",
      (ev) => {
        const id = ev.target.matches?.(".far") && ev.target.dataset.id;
        if (id) estado.abiertos[ev.target.open ? "add" : "delete"](id);
      },
      true,
    );
    document.addEventListener("submit", (ev) => {
      ev.preventDefault();
      if (ev.target.dataset.form) enviar(ev.target);
    });
    $("#sheet").addEventListener("click", (ev) => {
      if (ev.target === ev.currentTarget) ev.currentTarget.close();
    });
  }

  const piezas = {
    claro,
    hoja,
    chapa,
    boton,
    contador,
    vistas,
    vacio,
    apariencia,
    cabeza,
    producto,
    plazo,
    conPlazo,
    esc,
    datos,
  };
  return { start };
})();
