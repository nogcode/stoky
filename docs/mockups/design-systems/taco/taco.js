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

  const estado = {
    productos: structuredClone(datos.productos),
    lista: structuredClone(datos.lista.items),
    lineas: structuredClone(datos.ticket.lineas).map((l, i) => ({
      ...l,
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
  const ancho = matchMedia("(min-width: 1024px)");
  const telefono = matchMedia("(max-width: 767px)");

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
   */
  function hoja(en, sin = "No<br> caduca") {
    if (en === null) return `<span class="leaf leaf--none">${sin}</span>`;
    const d = fecha(en);
    const cual =
      en < 0 ? "late" : en === 0 ? "today" : en <= 7 ? "week" : "later";
    const pie = cual === "later" ? d.getFullYear() : DIAS[d.getDay()];
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return `<time class="leaf leaf--${cual}" datetime="${iso}"><span class="leaf-m">${MESES[d.getMonth()]}</span> <span class="leaf-n">${d.getDate()}</span> <span class="leaf-w">${pie}</span></time>`;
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
      nada: `<span class="badge badge--nada">Sin stock</span>`,
    })[e];

  const boton = (texto, hacer, { clase = "", icono, id, mas = "" } = {}) =>
    `<button type="button" class="btn ${clase}" data-do="${hacer}"${id ? ` data-id="${id}" id="${hacer}-${id}"` : ""} ${mas}>${icono ? icon(icono) : ""}<span>${texto}</span></button>`;

  const contador = (p) => `
    <div class="step" role="group" aria-label="Cantidad de ${esc(p.nombre)}">
      <button type="button" data-do="menos" data-id="${p.id}" id="menos-${p.id}" aria-label="Quitar 1 de «${esc(p.nombre)}»"${p.stock === 0 ? " disabled" : ""}>${icon("menos")}</button>
      <span class="step-n"><b>${num(p.stock)}</b> ${unidad(p, p.stock)}</span>
      <button type="button" data-do="mas" data-id="${p.id}" id="mas-${p.id}" aria-label="Añadir 1 de «${esc(p.nombre)}»">${icon("mas")}</button>
    </div>`;

  const vistas = (seccion, nombre, opciones) => `
    <div class="views" role="group" aria-label="Vistas de ${nombre}">
      ${opciones.map(([id, texto]) => `<button type="button" data-do="vista" data-id="${id}" id="vista-${id}" aria-pressed="${estado.vista[seccion] === id}">${texto}</button>`).join("")}
    </div>`;

  const cabeza = (titulo, dato = "", mas = "", clase = "") => `
    <div class="head ${clase}"><div><h1 id="titulo" tabindex="-1">${titulo}</h1>${dato}</div>${mas ? `<div class="head-more">${mas}</div>` : ""}</div>`;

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
              : `<li class="day day--empty">${hoja(d.en)}</li>`,
          )
          .join("")}</ol>`
      : `<p>No hay nada caducado ni a punto de caducar.</p>`;

    const falta = acabandose()
      .map(
        (p) =>
          `<li><div><h3>${esc(p.nombre)}</h3><p>${p.stock === 0 ? `No queda nada (mínimo ${cuanto(p, p.minimo)})` : `Quedan ${cuanto(p, p.stock)} (mínimo ${num(p.minimo)})`}</p></div>${chapa(p.estado)}</li>`,
      )
      .join("");

    return `
      ${cabeza("Inicio", "", `<a class="btn" href="#ticket"><span>Subir un ticket</span></a>${boton("Apuntar consumo", "consumo")}`, "head--inicio")}
      <section class="sec" aria-labelledby="s-caduca">
        <div class="sec-head"><h2 id="s-caduca">Caduca en los próximos 7 días</h2><a class="link" href="#inventario">Ver el inventario</a></div>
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
    az: ["Nombre (A–Z)", (a, b) => a.nombre.localeCompare(b.nombre, "es")],
    za: ["Nombre (Z–A)", (a, b) => b.nombre.localeCompare(a.nombre, "es")],
    menos: ["Menos stock primero", (a, b) => a.stock - b.stock],
    mas: ["Más stock primero", (a, b) => b.stock - a.stock],
  };
  const llano = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

  function filas() {
    const q = llano(estado.buscar.trim());
    const [, orden] = ORDENES[estado.orden];
    if (!estado.sitios) {
      estado.sitios = [...estado.productos].sort(orden).map((p) => p.id);
      estado.semana = new Set(caducan(-60, 7).map((p) => p.id));
    }
    const lista = estado.productos
      .filter((p) => llano(`${p.nombre} ${p.marca ?? ""}`).includes(q))
      .sort(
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

    if (ancho.matches)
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
      const d = p.stock > 0 && p.caducaEn !== null ? fecha(p.caducaEn) : null;
      const mes = d && MESES[d.getMonth()];
      return `
      <li data-fila="${p.id}"><details class="far" data-id="${p.id}"${estado.abiertos.has(p.id) ? " open" : ""}>
        <summary>
          ${d ? `<span class="leaf leaf--later"><span class="leaf-n">${d.getDate()}</span> <span>${p.caducaEn < 330 ? mes : `${mes.slice(0, 3)} ${d.getFullYear()}`}</span></span>` : hojaDe(p)}
          <span class="far-name"><${h}>${esc(p.nombre)}</${h}><span class="far-at">${p.ubicacion}${p.estado === "ok" ? "" : chapa(p.estado)}</span></span>
          <span class="far-n"><b>${cuanto(p, p.stock)}</b></span>${icon("abajo")}
        </summary>
        <div class="far-more"><p>${p.estado === "ok" ? "Correcto. " : ""}${minimo(p)}${d ? `<br />${plazo(p.caducaEn)}` : ""}</p>${contador(p)}</div>
      </details></li>`;
    };
    const fila = (p) =>
      telefono.matches && !(porFecha ? estado.semana.has(p.id) : apremia(p))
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
      grupo("Caduca esta semana", cerca, "sr") +
      grupo(
        "Más adelante",
        lista.filter((p) => !estado.semana.has(p.id)),
        "later-head",
      )
    );
  }

  function inventario() {
    return `
      ${cabeza("Inventario", `<p class="suave">${estado.productos.length} productos</p>`, boton("Apuntar consumo", "consumo"))}
      <div class="controls">
        ${vistas("inventario", "Inventario", [
          ["existencias", "Existencias"],
          ["productos", "Productos"],
        ])}
        <div class="tools">
          <div class="field"><label for="buscar">Buscar</label><input class="input" id="buscar" type="search" placeholder="Por ejemplo: leche" value="${esc(estado.buscar)}" autocomplete="off" /></div>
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
    const progreso = `${hechos.length} de ${estado.lista.length} comprados`;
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
            <li data-fila="${i.id}"><label class="buy"><input class="box" type="checkbox" data-do="marcar" data-id="${i.id}" id="marcar-${i.id}" />
              <span class="buy-l"><b>${esc(i.nombre)}</b> <span class="suave">${i.casa}${dura(i)}</span></span>
              <span class="buy-r"><b>${i.cantidad}</b> <span class="suave">${i.tienda ?? ""}</span></span>
              <span class="buy-p">${i.mejor ? `Mejor precio: <span>${i.mejor.precio} en ${i.mejor.tienda}</span>` : "Todavía no hay precios"}</span></label></li>`,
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
            <li><label class="buy buy--done"><input class="box" type="checkbox" checked data-do="marcar" data-id="${i.id}" id="marcar-${i.id}" /><b>${esc(i.nombre)}</b><span class="buy-r">${i.cantidad}</span></label></li>`,
                )
                .join("")}</ul></section>`
            : ""
        }</div>`;
    return `
      ${cabeza("Compra semanal", `<p id="progreso">${progreso}</p>`)}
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
        : `${n} ${n === 1 ? "producto pendiente" : "productos pendientes"} de revisión`;
    const alto = (l) =>
      `<div class="line-top"><b>${esc(l.nombre)}</b><b>${l.precio}</b><p class="suave">En el ticket: ${esc(l.leido)}</p></div>`;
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
        : `<li class="line">${alto(l)}<div class="line-act"><div class="field"><label for="n-${l.id}">Nombre del producto</label><span class="hint" id="h-${l.id}">Cómo lo llamáis en casa.</span><input class="input" id="n-${l.id}" value="${esc(l.nombre.replace(/ \d+u$/, ""))}" aria-describedby="h-${l.id}" /></div>${boton("Crear producto", "crear", { id: l.id })}${corregir(l)}</div></li>`;

    const lista = (l) =>
      `<li class="line line--ok"><div><b>${esc(l.nombre)}</b> <span>${l.precio}</span><p class="suave">${l.estado === "confirmado" ? "Confirmado" : "Reconocido automáticamente"}: ${esc(l.producto)}</p></div>${corregir(l)}</li>`;

    return `
      ${cabeza("Revisar ticket")}
      <div class="bill">${hoja(compraEn).replace("leaf--late", "leaf--week")}<div><p class="bill-total"><b>${t.tienda}</b></p><p>${estado.lineas.length} productos, total <b>${t.total}</b></p></div>${boton("Ver la foto", "foto", { icono: "foto" })}</div>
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
      <li class="use" data-fila="${p.id}">${hoja(p.caducaEn)}<div><h3>${esc(p.nombre)}</h3><p>${conPlazo(p.caducaEn)}</p><p class="suave">${p.stock === 1 ? "Queda" : "Quedan"} ${cuanto(p, p.stock)}</p></div>${boton(`He usado ${cuanto(p, uno(p))}`, "usar", { id: p.id, clase: principal ? "btn--main" : "", mas: `aria-label="He usado ${cuanto(p, uno(p))} de «${esc(p.nombre)}»"` })}</li>`;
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
      `<button type="button" data-do="ajuste" data-que="${que}" data-id="${id}" aria-pressed="${e[que] === id}">${dentro}</button>`;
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

  let reloj;
  let deshacer = null;
  function avisar(texto, vuelta) {
    clearTimeout(reloj);
    deshacer = vuelta ?? null;
    $("#snack").innerHTML =
      `<div class="snack-in"><p>${esc(texto)}</p>${vuelta ? boton("Deshacer", "deshacer") : ""}</div>`;
    reloj = setTimeout(callar, 10_000);
  }
  function callar() {
    // Never from under somebody's finger or focus.
    if ($("#snack").matches(":hover, :focus-within")) {
      reloj = setTimeout(callar, 3000);
      return;
    }
    $("#snack").innerHTML = "";
    deshacer = null;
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
      datos.hogar,
      `<nav class="menu" aria-label="Tu cuenta"><a href="#cocina">${icon("cocina")}Pantalla de cocina</a><a href="#sistema">${icon("hoja")}El sistema, por piezas</a><a href="#inicio" data-do="config">${icon("ajustes")}Configuración</a></nav>
       <div class="sheet-body"><h3>Apariencia</h3>${apariencia()}</div>`,
    );
  }

  function hojaStock(modo) {
    const gasta = modo === "consumo";
    const opciones = estado.productos
      .filter((p) => !gasta || p.stock > 0)
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
      .map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`)
      .join("");
    hojear(
      gasta ? "Apuntar consumo" : "Añadir existencias",
      `<form data-form="${modo}" novalidate>
        <div class="field pick"><label for="f-prod">Producto</label><select class="input" id="f-prod" name="producto">${opciones}</select>${icon("abajo")}</div>
        <div class="field"><label for="f-cant">${gasta ? "Cantidad usada" : "Cantidad"}</label><input class="input" id="f-cant" name="cantidad" inputmode="decimal" value="1" aria-describedby="f-err" /><span class="error" id="f-err" hidden></span></div>
        ${gasta ? "" : `<div class="field"><label for="f-dias">Fecha de caducidad (opcional)</label><input class="input" id="f-dias" name="caduca" type="date" min="${ANO}-12-29" aria-describedby="f-hint" /><span class="hint" id="f-hint">Déjalo en blanco si el producto no caduca.</span></div>`}
        ${pie(gasta ? "Apuntar consumo" : "Añadir existencias")}
      </form>`,
    );
  }

  function hojaCorregir(l) {
    hojear(
      "Corregir la línea",
      `<form data-form="corregir" data-id="${l.id}" novalidate>
        <p class="suave">En el ticket: ${esc(l.leido)}</p>
        <div class="field"><label for="f-nom">Producto</label><input class="input" id="f-nom" name="nombre" value="${esc(l.nombre)}" /></div>
        <div class="field"><label for="f-pre">Importe</label><input class="input" id="f-pre" name="precio" inputmode="decimal" value="${l.precio}" aria-describedby="f-ph" /><span class="hint" id="f-ph">Lo que costó la línea entera, no cada unidad.</span></div>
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

  function gastar(p, cuantoGasta, mensaje) {
    const antes = { stock: p.stock, caducaEn: p.caducaEn };
    const seAcaba = p.stock - cuantoGasta <= 0;
    const hacer = () => {
      fijar(p, p.stock - cuantoGasta);
      if (p.stock === 0) p.caducaEn = null;
      pintar();
      if (mensaje || seAcaba)
        avisar(mensaje ?? `Ya no queda «${p.nombre}».`, () => {
          p.caducaEn = antes.caducaEn;
          fijar(p, antes.stock);
        });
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
        `<form data-form="codigo" novalidate><p>No se ha encontrado ninguna cámara en este dispositivo. Escribe el código abajo.</p><div class="field"><label for="f-cod">Código de barras</label><input class="input" id="f-cod" name="codigo" inputmode="numeric" autocomplete="off" aria-describedby="f-err" autofocus /><span class="error" id="f-err" hidden></span></div>${pie("Buscar")}</form>`,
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
        avisar(
          i.comprado
            ? `«${i.nombre}» está en el carro.`
            : `«${i.nombre}» vuelve a la lista.`,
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
    crear: (el) => {
      const l = linea(el.dataset.id);
      const nombre = $(`#n-${l.id}`).value.trim() || l.nombre;
      resolver(l, nombre, `Has creado «${nombre}».`);
    },
    aplicar: () => {
      const n = estado.lineas.filter(pendiente).length;
      if (n) {
        avisar(
          n === 1
            ? "Antes falta revisar 1 producto."
            : `Antes falta revisar ${n} productos.`,
        );
        $(".lines button, .lines input")?.focus();
      } else avisar("El ticket está en el inventario.");
    },
    deshacer: () => {
      const vuelta = deshacer;
      clearTimeout(reloj);
      $("#snack").innerHTML = "";
      deshacer = null;
      vuelta?.();
      pintar();
      if (document.activeElement === document.body) $("#titulo").focus();
    },
  };

  function resolver(l, nombre, mensaje) {
    const antes = { ...l };
    Object.assign(l, { estado: "confirmado", producto: nombre });
    pintar();
    avisar(mensaje, () => Object.assign(l, antes));
  }

  function error(texto, campo) {
    const e = $("#f-err");
    e.hidden = false;
    e.innerHTML = `${icon("aviso")}<span>${texto}</span>`;
    campo.setAttribute("aria-invalid", "true");
    campo.focus();
  }

  function enviar(form) {
    const v = Object.fromEntries(new FormData(form));
    const cual = form.dataset.form;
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
      l.nombre = v.nombre.trim() || l.nombre;
      l.precio = v.precio.trim() || l.precio;
      $("#sheet").close();
      pintar();
      return avisar("Línea corregida.", () => Object.assign(l, antes));
    }
    const n = Number(v.cantidad.replace(",", "."));
    const p = producto(v.producto);
    if (!(n > 0))
      return error(
        "Escribe una cantidad mayor que cero.",
        form.elements.cantidad,
      );
    if (cual === "consumo" && n > p.stock)
      return error(
        `De este producto solo quedan ${cuanto(p, p.stock)}. Escribe esa cantidad o menos.`,
        form.elements.cantidad,
      );
    $("#sheet").close();
    if (cual === "consumo")
      return gastar(p, n, `Has usado ${cuanto(p, n)} de «${p.nombre}».`);
    const antes = { ...p };
    fijar(p, p.stock + n);
    if (v.caduca) {
      const en = Math.round((new Date(`${v.caduca}T00:00`) - fecha(0)) / 864e5);
      p.caducaEn = p.caducaEn === null ? en : Math.min(p.caducaEn, en);
      estado.sitios = null;
    }
    pintar();
    avisar(`Has añadido ${cuanto(p, n)} de «${p.nombre}».`, () =>
      Object.assign(p, antes),
    );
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
      <p class="today"><span class="today-n">${dia}</span> <span class="today-w">${diaSemana}</span> <span class="today-m">${mes}</span></p>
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

  function pintar() {
    const foco = document.activeElement?.id;
    const [titulo, dibujar] = PANTALLAS[pantalla()];
    const main = $("#main");
    main.innerHTML = dibujar();
    document.title = `${titulo} | Stoky`;
    if (foco && document.activeElement === document.body) {
      const el = document.getElementById(foco);
      (el && !el.disabled ? el : $("#titulo"))?.focus({ preventScroll: true });
    }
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
    ancho.addEventListener("change", pintar);
    telefono.addEventListener("change", pintar);
    document.addEventListener("ajustes", () => {
      for (const b of document.querySelectorAll('[data-do="ajuste"]'))
        b.setAttribute(
          "aria-pressed",
          window.Ajustes.estado[b.dataset.que] === b.dataset.id,
        );
      window.Sistema.medir?.();
    });
    document.addEventListener("click", (ev) => {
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
      }
    });
    document.addEventListener("input", (ev) => {
      if (ev.target.id !== "buscar") return;
      estado.buscar = ev.target.value;
      $("#filas").innerHTML = filas();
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
