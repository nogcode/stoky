/**
 * The pieces: each function returns the HTML of one, with its accessible names.
 * They say nothing of what goes beside what. `LEEME.md` has a line for each.
 *
 * Loaded after `datos.js`. `atender()` makes their controls work, and `poner()`
 * writes them in the page without losing the keyboard's place.
 */
(() => {
  "use strict";
  const B = window.BARAJA;

  const seguro = (s) =>
    String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  /* Heard and not seen: the pause between two things drawn side by side. */
  const oido = (texto) => `<span class="oculto">${texto}</span>`;
  /* A piece can be twice in a page, and an id cannot. */
  let cuenta = 0;
  const nuevoId = () => `p${++cuenta}`;
  const titulo = (nivel, texto, mas = "") =>
    `<h${nivel}${mas}>${seguro(texto)}</h${nivel}>`;

  /* ---- Drawings ------------------------------------------------------------- */

  const DIBUJOS = {
    /* The María biscuit: the coin. */
    galleta:
      '<circle cx="16" cy="16" r="13"/>' +
      [
        [16, 16],
        [16, 9],
        [22, 12.5],
        [22, 19.5],
        [16, 23],
        [10, 19.5],
        [10, 12.5],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.6" class="miga"/>`)
        .join(""),
    /* The milk jug: the cup. */
    jarra:
      '<path d="M22 12h6v11h-5" fill="none"/><path d="M5 4h17l-2 6 3 18H7l3-18z" class="hueco"/><path d="M9 16h12l2 12H7z"/>',
    /* Six blades of ice: the sword. */
    hielo: [0, 60, 120, 180, 240, 300]
      .map(
        (g) =>
          `<path d="m16 16-3.5-7L16 2l3.5 7z" transform="rotate(${g} 16 16)"/>`,
      )
      .join(""),
    /* The broom: the club. */
    escoba:
      '<path d="M16 2v13" fill="none"/><path d="M11 13h10v4H11z" class="hueco"/><path d="M11 17h10l4 12H7z"/><path d="m13.5 22-1 7M18.5 22l1 7" fill="none"/>',
    armario:
      '<path d="M4 3h24v23H4z"/><path d="M16 3v23M7 26v4M25 26v4" fill="none"/><path d="M8 7h4v8H8zM20 7h4v8h-4z" class="hueco"/>',
    maletin:
      '<path d="M11 9V3h10v6" fill="none"/><path d="M2 9h28v20H2z"/><path d="M13 12h6v4h4v6h-4v4h-6v-4H9v-6h4z" class="hueco"/>',
    banera:
      '<path d="M6 16V7c0-5 8-5 8 0" fill="none"/><path d="M10 7h8" fill="none"/><path d="M2 16h28l-4 11H6z"/><path d="M8 27v3M24 27v3" fill="none"/>',
    lavadora:
      '<path d="M4 2h24v28H4z" class="hueco"/><path d="M4 2h24v6H4z"/><circle cx="16" cy="19" r="7.5"/><path d="M11 19c3-3 6 3 10 0" fill="none"/>',
    garaje:
      '<path d="M2 13 16 3l14 10v17H2z"/><path d="M8 16h16v14H8z" class="hueco"/><path d="M8 21h16M8 25.5h16" fill="none"/>',
    /* What belongs to no suit carries its initials. */
    CP: '<path d="M4 2h24v28H4z" class="hueco"/><text x="16" y="21.5">CP</text>',
    blanca: '<path d="M6 2h20v28H6z" class="hueco" stroke-dasharray="4 3.2"/>',
  };

  /* 24 grid, 2px, mitred. In alphabetical order, named for what they draw. */
  const ICONOS = {
    abajo: "m5 9 7 7 7-7",
    arriba: "m5 15 7-7 7 7",
    aviso: "M12 3 22 21H2zM12 10v5M12 17v2",
    balda: "M4 3v18M20 3v18M4 10h16M4 18h16M7 10V5h5v5M14 18v-4h3v4",
    carta: "M6 2h12v20H6zM9 6h6M9 18h6",
    casa: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6",
    cesta: "M2 9h20l-2.5 11h-15zM7 9l4-6M17 9l-4-6M9 13v3M15 13v3",
    codigo: "M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 8v8M11 8v8M14 8v8M17 8v8",
    derecha: "m9 5 7 7-7 7",
    deshacer: "M8 4 3 9l5 5M3 9h12a5 5 0 0 1 0 10H8",
    equis: "m5 5 14 14M19 5 5 19",
    foto: "M3 7h5l2-3h4l2 3h5v13H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
    hecho: "m4 12 6 6L20 6",
    izquierda: "m15 5-7 7 7 7",
    lapiz: "M4 20v-4L16 4l4 4L8 20zM13 7l4 4",
    lista: "M9 6h12M9 12h12M9 18h12M3 6h2M3 12h2M3 18h2",
    lupa: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21",
    mandos: "M3 7h10M17 7h4M3 17h4M11 17h10M13 4h4v6h-4zM7 14h4v6H7z",
    mas: "M12 4v16M4 12h16",
    menos: "M4 12h16",
    olla: "M4 9h16v11H4zM1 12h3M20 12h3M8 9V6h8v3M12 6V3",
    persona: "M12 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM3 21c0-8 18-8 18 0z",
    reloj: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 3",
    ticket: "M5 3h14v18l-3.5-2.5L12 21l-3.5-2.5L5 21zM9 8h6M9 12h6",
  };
  const icono = (nombre, clase = "") =>
    `<svg class="ico ${clase}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONOS[nombre]}"/></svg>`;

  /* The mark is the code itself: whole, one cut, two, three. */
  const marca = () => {
    const tintas = ["amarillo", "bermellon", "azul", "verde"];
    const lineas = tintas.map((tinta, n) => {
      const largo = (36 - n * 5) / (n + 1);
      return Array.from(
        { length: n + 1 },
        (_, i) =>
          `<rect x="${(14 + i * (largo + 5)).toFixed(2)}" y="${13 + n * 10.5}" width="${largo.toFixed(2)}" height="6.5" fill="var(--${tinta})"/>`,
      ).join("");
    });
    return `<svg class="marca" viewBox="0 0 64 64" role="img" aria-label="Stoky"><rect x="1" y="1" width="62" height="62" rx="9" fill="var(--dorso)" stroke="var(--sobre-dorso)" stroke-width="2"/><rect x="7" y="7" width="50" height="50" fill="none" stroke="var(--sobre-dorso)" stroke-width="1.5"/>${lineas.join("")}</svg>`;
  };

  /* ---- Places ------------------------------------------------------------------ */

  const simbolo = (id) =>
    `<svg class="simbolo" viewBox="0 0 32 32" aria-hidden="true">${DIBUJOS[B.lugar(id).dibujo]}</svg>`;
  const pinta = (id, clase = "") =>
    `<span class="pinta ${clase}" aria-hidden="true">${"<i></i>".repeat(B.PALOS[B.lugar(id).palo].cortes + 1)}</span>`;
  const lugar = (id) => {
    const l = B.lugar(id);
    return `<span class="lugar" data-palo="${l.palo}">${pinta(id)}<span class="nombre-l">${simbolo(id)}<span>${oido("Lugar: ")}${l.camino}</span></span></span>`;
  };
  const cuantos = (n) =>
    n === 0 ? "Ningún producto" : `${n} ${n === 1 ? "producto" : "productos"}`;

  /* `naipe`, the whole card, and `carta`, the small one. Drawn and no more, or
     an `a` or a `button` with the attributes it is given. */
  const suelta =
    (clase) =>
    (
      id,
      { nota = cuantos(B.deLugar(id).length), es = "div", atributos = "" } = {},
    ) =>
      `<${es} class="${clase}" data-palo="${B.lugar(id).palo}" ${atributos}>${pinta(id)}<span class="cara">${simbolo(id)}<span>${B.lugar(id).nombre}</span>${oido(". ")}<small>${seguro(nota)}</small></span>${clase === "naipe" ? pinta(id, "pie") : ""}</${es}>`;
  const naipe = suelta("naipe");
  const carta = suelta("carta");

  /* The frame, with whatever HTML it is given inside. */
  const marco = (
    id,
    dentro,
    { nota = cuantos(B.deLugar(id).length), nivel = 2 } = {},
  ) =>
    `<section class="marco" data-palo="${B.lugar(id).palo}" data-lugar="${id}" aria-label="${B.lugar(id).camino}">${pinta(id)}<div class="dentro"><header>${simbolo(id)}${titulo(nivel, B.lugar(id).nombre)}<p>${seguro(nota)}</p></header>${dentro}</div>${pinta(id, "pie")}</section>`;
  /* A place inside another, to go inside its frame. */
  const sitio = (id, dentro, { nivel = 3 } = {}) =>
    `<div class="sitio" data-palo="${B.lugar(id).palo}">${pinta(id)}${titulo(nivel, B.lugar(id).nombre)}${dentro}</div>`;

  /* ---- States -------------------------------------------------------------------- */

  /* `tono`: "ya" cannot wait, "pronto" is worth a look, "bien" is as it should. */
  const estado = (texto, tono) =>
    `<span class="estado ${tono}">${seguro(texto)}</span>${oido(". ")}`;
  const deCaducidad = (p) =>
    estado(
      B.caducidad(p),
      p.caducaEn === null || p.caducaEn > 3
        ? "bien"
        : p.caducaEn <= 0
          ? "ya"
          : "pronto",
    );
  /* What cannot wait turns over and shows the back of the card. */
  const vuelta = (p) => p.caducaEn !== null && p.caducaEn <= 0 && p.stock > 0;
  /* What has gone off is never "Correcto", however much of it there is. */
  const deStock = (p) =>
    ({
      nada: estado("Sin stock", "ya"),
      poco: estado("Queda poco", "pronto"),
      bien: vuelta(p) ? "" : estado("Correcto", "bien"),
    })[B.situacion(p)];

  /* ---- Controls ---------------------------------------------------------------------- */

  /* `dicho`, when what is seen does not say of which thing it is. */
  const boton = (
    texto,
    {
      hacer = "",
      id = "",
      dicho = "",
      clase = "",
      dibujo = "",
      atributos = "",
    } = {},
  ) =>
    `<button type="${hacer ? "button" : "submit"}" class="boton ${clase}" ${hacer ? `data-hacer="${hacer}" data-id="${seguro(id)}"` : ""} ${dicho ? `aria-label="${seguro(dicho)}"` : ""} ${atributos}>${dibujo ? icono(dibujo) : ""}${seguro(texto)}</button>`;

  /* `campo("Nombre", { name: "nombre", value: "", pista: "…" })`. With
     `opciones`, [[value, text]…], it is one to choose from. */
  const campo = (
    rotulo,
    {
      name = "",
      value = "",
      pista = "",
      opciones = null,
      dibujo = "",
      atributos = "",
    } = {},
  ) => {
    const id = nuevoId();
    const de = `class="entrada" id="${id}" name="${name}" ${pista ? `aria-describedby="${id}-p"` : ""} ${atributos}`;
    const control = opciones
      ? `<div class="elige"><select ${de}>${opciones.map(([v, t]) => `<option value="${seguro(v)}" ${v === value ? "selected" : ""}>${seguro(t)}</option>`).join("")}</select>${icono("abajo")}</div>`
      : `<input ${de} value="${seguro(value)}">`;
    return `<div class="campo"><label for="${id}">${rotulo}</label>${dibujo ? `<div class="busca">${icono(dibujo)}${control}</div>` : control}${pista ? `<small id="${id}-p">${pista}</small>` : ""}</div>`;
  };
  const campoLugar = (id = "", rotulo = "Se guarda en") =>
    campo(rotulo, {
      name: "lugar",
      value: id,
      opciones: B.lugares.map((l) => [l.id, l.camino]),
    });
  /* Says what is wrong and what to write; without words, it is right. */
  const fallo = (control, texto) => {
    const id = `${control.id}-e`;
    let nota = document.getElementById(id);
    if (!nota) {
      if (!texto) return;
      nota = document.createElement("p");
      nota.className = "error";
      nota.id = id;
      control.after(nota);
      const pistas = control.getAttribute("aria-describedby") ?? "";
      control.setAttribute("aria-describedby", `${id} ${pistas}`.trim());
    }
    nota.hidden = !texto;
    nota.innerHTML = texto
      ? `${icono("aviso")}<span>${seguro(texto)}</span>`
      : "";
    control.setAttribute("aria-invalid", String(Boolean(texto)));
  };

  const casilla = (
    texto,
    { name = "", marcada = false, atributos = "" } = {},
  ) =>
    `<label class="opcion-marca"><input type="checkbox" name="${name}" ${marcada ? "checked" : ""} ${atributos}>${seguro(texto)}</label>`;
  const redonda = (texto, { name, value, marcada = false } = {}) =>
    `<label class="opcion-marca"><input type="radio" name="${name}" value="${seguro(value)}" ${marcada ? "checked" : ""}>${seguro(texto)}</label>`;

  /* The amount that has just changed comes in from the side it moved to. */
  let cambiada = null;
  const paso = (p) =>
    `<div class="paso" role="group" aria-label="Cantidad de «${seguro(p.nombre)}»"><button type="button" data-hacer="usar" data-id="${p.id}" aria-label="Usar ${B.cantidad(p, Math.min(1, p.stock || 1))} de «${seguro(p.nombre)}»" ${p.stock <= 0 ? "disabled" : ""}>${icono("menos")}</button><span class="cuanta" ${cambiada?.id === p.id ? `data-cambio="${cambiada.hacia}"` : ""}>${B.num(p.stock)} <small>${p.stock === 1 ? p.unidad : p.unidades}</small></span><button type="button" data-hacer="guardar" data-id="${p.id}" aria-label="Guardar ${B.cantidad(p, 1)} más de «${seguro(p.nombre)}»">${icono("mas")}</button></div>`;

  /* ---- A product -------------------------------------------------------------------------- */

  const enLista = (p) => B.lista().some((i) => i.id === p.id && !i.marcado);
  const VERBOS = {
    usar: (p) => {
      if (p.stock <= 0) return VERBOS.apuntar(p);
      const cuanto = B.cantidad(p, Math.min(1, p.stock));
      return boton(`He usado ${cuanto}`, {
        hacer: "usar",
        id: p.id,
        dicho: `He usado ${cuanto} de «${p.nombre}»`,
      });
    },
    guardar: (p) =>
      boton(`Guardar ${B.cantidad(p, 1)}`, {
        hacer: "guardar",
        id: p.id,
        dicho: `Guardar ${B.cantidad(p, 1)} de «${p.nombre}»`,
      }),
    apuntar: (p) =>
      enLista(p)
        ? '<p class="estado bien">Ya en la lista</p>'
        : boton("Añadir a la lista", {
            hacer: "apuntar",
            id: p.id,
            dicho: `Añadir a la lista: «${p.nombre}»`,
          }),
    contar: paso,
  };
  /* `verbo`: "usar", "guardar", "apuntar", "contar" or none. */
  const fila = (p, { verbo = "", lugar: conLugar = true, nivel = 3 } = {}) => {
    const hay =
      p.minimo !== null && p.stock < p.minimo
        ? `${B.num(p.stock)} de ${B.cantidad(p, p.minimo)}`
        : B.cantidad(p);
    return `<li class="fila ${vuelta(p) ? "dorso" : ""}"><div>${titulo(nivel, p.nombre)}<p class="suave">${[p.marca, hay].filter(Boolean).map(seguro).join(". ")}</p></div><div class="datos">${conLugar ? lugar(p.lugar) : ""}${B.situacion(p) === "bien" ? "" : deStock(p)}${p.stock > 0 && p.caducaEn !== null ? deCaducidad(p) : ""}</div>${verbo ? `<div class="verbo">${VERBOS[verbo](p)}</div>` : ""}</li>`;
  };
  /* All there is to know of one, and what can be done with it. */
  const ficha = (p, { nivel = 2 } = {}) => {
    const pares = [
      ["Marca", p.marca ?? "Sin marca"],
      ["Categoría", p.categoria],
      ["Mínimo", p.minimo === null ? "Sin mínimo" : B.cantidad(p, p.minimo)],
      [
        "Mejor precio",
        p.mejor ? `${p.mejor.precio} en ${p.mejor.tienda}` : "Sin precios",
      ],
    ];
    const id = nuevoId();
    return `<article class="ficha" aria-labelledby="${id}"><div>${titulo(nivel, p.nombre, ` id="${id}"`)}<div class="datos">${deStock(p)}${deCaducidad(p)}</div>${lugar(p.lugar)}${paso(p)}<dl class="pares">${pares.map(([que, cual]) => `<dt>${que}</dt><dd>${seguro(cual)}</dd>`).join("")}</dl>${VERBOS.apuntar(p)}<form novalidate data-hacer="mover" data-id="${p.id}">${campoLugar(p.lugar)}<div class="botones">${boton("Guardar lugar")}</div></form></div></article>`;
  };

  /* ---- The shopping list --------------------------------------------------------------------- */

  const filaCompra = (i) => {
    const id = nuevoId();
    const mejor = i.mejor
      ? `Mejor precio: ${i.mejor.precio} en ${i.mejor.tienda}`
      : "No hay precios registrados";
    return `<li class="compra"><label><input type="checkbox" data-hacer="marcar" data-id="${i.id}" ${i.marcado ? "checked" : ""} aria-labelledby="${id}-q ${id}-n" aria-describedby="${id}-h ${id}-t ${id}-m"><span class="que"><b id="${id}-q">${seguro(i.nombre)}</b><span id="${id}-h">${i.casa}${oido(". ")}</span></span><span class="cuanto"><b id="${id}-n">${i.cantidad}</b><span id="${id}-t">${i.tienda ?? "En cualquier sitio"}${oido(". ")}</span></span>${
      i.marcado && i.lugar !== null
        ? `<span class="donde" id="${id}-m"><span>Se guarda en</span>${lugar(i.lugar)}</span>`
        : `<span class="mejor" id="${id}-m">${mejor}</span>`
    }</label></li>`;
  };

  /* ---- The receipt ------------------------------------------------------------------------------- */

  const SIN_IMPORTE = "Sin importe";
  const lineaTicket = (l, { nivel = 3 } = {}) => {
    const de = `novalidate data-id="${l.id}"`;
    const corregir = `<details class="corregir"><summary class="boton llano" aria-label="Corregir la línea «${seguro(l.nombre)}»">${icono("lapiz")}Corregir</summary><form ${de} data-hacer="corregir">${campo("Producto", { name: "nombre", value: l.nombre, atributos: "required" })}${campo("Importe", { name: "precio", value: l.precio === SIN_IMPORTE ? "" : l.precio, atributos: 'inputmode="decimal"', pista: "Lo que costó la línea entera, no cada unidad. Déjalo vacío si no se lee." })}<div class="botones">${boton("Guardar corrección")}</div></form></details>`;
    const suyo = {
      elegir: () =>
        `<form ${de} data-hacer="elegir"><fieldset><legend>¿Cuál de estos productos es?</legend>${l.candidatos.map((c, n) => redonda(c, { name: `cual-${l.id}`, value: c, marcada: n === 0 })).join("")}</fieldset><div class="botones">${boton("Confirmar", { dicho: `Confirmar la línea «${l.nombre}»` })}</div></form>`,
      nuevo: () =>
        `<form ${de} data-hacer="crear">${campo("Nombre del producto", { name: "nombre", value: l.nombre, atributos: "required", pista: "Cómo lo llamáis en casa. Se creará en tu catálogo con este nombre." })}${campoLugar()}<div class="botones">${boton("Crear producto")}</div></form>`,
    }[l.estado];
    const donde = suyo
      ? null
      : (l.lugar ?? B.productos().find((p) => p.nombre === l.producto)?.lugar);
    return `<li class="linea"><div class="cab">${titulo(nivel, l.nombre)}<b>${seguro(l.precio)}</b></div>${
      suyo
        ? suyo()
        : `<p class="suave">${l.estado === "auto" ? "Reconocido automáticamente" : "Confirmado"}: ${seguro(l.producto)}</p>${donde === undefined ? "" : `<div class="donde"><span class="suave">Se guarda en</span>${lugar(donde)}</div>`}`
    }${corregir}</li>`;
  };
  const resumenTicket = () =>
    `<dl class="pares"><dt>Tienda</dt><dd>${B.ticket.tienda}</dd><dt>Fecha de compra</dt><dd>${B.ticket.fecha}</dd><dt>Importe total</dt><dd>${B.ticket.total}</dd></dl>`;

  /* ---- Prices ---------------------------------------------------------------------------------------- */

  const MESES = { oct: "octubre", nov: "noviembre", dic: "diciembre" };
  const precios = () => {
    const datos = B.precios();
    const mejor = Math.min(...datos.map((d) => d.precio));
    return `<table class="precios" role="table"><caption>Un litro de leche entera</caption><thead><tr><th scope="col">Mes</th><th scope="col">Tienda</th><th scope="col">De 0,80 a 1,10 €</th><th scope="col">Precio</th></tr></thead><tbody>${datos
      .map((d) => {
        const euros = `${d.precio.toLocaleString("es-ES", { minimumFractionDigits: 2 })} €`;
        const buena = d.precio === mejor;
        return `<tr role="row" class="${buena ? "mejor-precio" : ""}"><td role="cell">${MESES[d.mes]}</td><td role="cell">${d.tienda}</td><td role="cell"><span class="via" aria-hidden="true"><i style="left:${((d.precio - 0.8) / 0.3) * 100}%"></i></span></td><td role="cell">${buena ? `<b>${euros}</b>${oido(", el mejor precio")}` : euros}</td></tr>`;
      })
      .join("")}</tbody></table>`;
  };

  /* ---- The rest ------------------------------------------------------------------------------------------ */

  /* What was just done, in sight, with its undo. It is not said again: whoever
     listens has heard it from `decir`. */
  const aviso = (texto, { deshacer = true } = {}) =>
    texto
      ? `<div class="aviso"><p>${seguro(texto)}</p>${deshacer ? '<button type="button" data-hacer="deshacer" data-id="">Deshacer</button>' : ""}</div>`
      : "";
  const vacio = (texto) => `<p class="vacio">${seguro(texto)}</p>`;
  const cargando = () =>
    `<div class="esqueleto" role="status">${oido("Cargando")}<i></i><i style="width:80%"></i><i style="width:55%"></i></div>`;

  const apariencia = () => {
    const { estado: puesto, sistema } = window.Ajustes;
    const grupo = nuevoId();
    const opcion = (que, id, texto, extra = "", letra = "") =>
      `<label class="opcion-marca" ${letra}><input type="radio" name="${grupo}-${que}" data-ajuste="${que}" value="${id}" ${puesto[que] === id ? "checked" : ""}>${texto}${extra}</label>`;
    const juntas = (que, nombre, dentro) =>
      `<fieldset class="${que}"><legend class="rotulo">${nombre}</legend>${dentro}</fieldset>`;
    return `<div class="apariencia">${juntas(
      "tema",
      "Tema",
      `<div class="temas">${opcion("tema", "sistema", "Dispositivo")}${opcion("tema", "light", "Claro")}${opcion("tema", "dark", "Oscuro")}</div>`,
    )}${juntas(
      "paleta",
      "Paleta",
      sistema.paletas
        .map((p) =>
          opcion(
            "paleta",
            p.id,
            p.nombre,
            `<span class="muestras" aria-hidden="true">${p.muestra.map((c) => `<i style="background:${c}"></i>`).join("")}</span>`,
          ),
        )
        .join(""),
    )}${juntas(
      "tipografia",
      "Tipografía",
      sistema.tipografias
        .map((t) =>
          opcion(
            "tipografia",
            t.id,
            `<span class="en-su-letra">${t.nombre}</span>`,
            "",
            `data-tipografia="${t.id}"`,
          ),
        )
        .join(""),
    )}</div>`;
  };

  /* ---- In the page ------------------------------------------------------------------------------------------- */

  /* Writing again what an element holds would lose the keyboard's place, what
     was half written and the corrections left open. A control is the same one if
     it does the same to the same thing. */
  const clave = (el) => {
    const f = el.form ?? el.closest("form");
    return [
      el.tagName,
      el.dataset.hacer ?? "",
      el.dataset.id ?? "",
      f?.dataset.hacer ?? "",
      f?.dataset.id ?? "",
      el.name?.replace(/^p\d+-/, "") ?? "",
      el.type === "radio" ? el.value : "",
    ].join("|");
  };
  const MANDOS = "a[href], button, input, select, summary";
  const mandos = (el) => [...el.querySelectorAll(MANDOS)];
  const mismo = (el, de) => {
    const iguales = de.filter((x) => clave(x) === clave(el));
    return (nuevos) =>
      nuevos.filter((x) => clave(x) === clave(el))[iguales.indexOf(el)];
  };
  const poner = (el, html) => {
    const antes = mandos(el);
    const foco = antes.includes(document.activeElement)
      ? document.activeElement
      : null;
    const sitio = antes.filter((x) => !x.disabled).indexOf(foco);
    const buscaFoco = foco && mismo(foco, antes);
    const escrito = antes
      .filter((x) => x.form && !x.form.dataset.enviado)
      .filter((x) =>
        x.type === "radio"
          ? x.checked
          : x.type === "text" && x.value !== x.defaultValue
            ? true
            : x.tagName === "SELECT",
      )
      .map((x) => [mismo(x, antes), x.type === "radio" ? null : x.value]);
    const abiertas = antes
      .filter((x) => x.tagName === "SUMMARY" && x.parentElement.open)
      .filter((x) => !x.parentElement.querySelector("form[data-enviado]"))
      .map((x) => x.nextElementSibling.dataset.id);
    /* What is wrong stays said: on a phone the keyboard coming up writes the
       page again, and the message went before it was read. */
    const malos = antes
      .filter((x) => x.ariaInvalid === "true" && !x.form?.dataset.enviado)
      .map((x) => [
        mismo(x, antes),
        document.getElementById(`${x.id}-e`).textContent,
      ]);

    el.innerHTML = html;

    const ahora = mandos(el);
    for (const [cual, valor] of escrito) {
      const x = cual(ahora);
      if (!x) continue;
      if (valor === null) x.checked = true;
      else x.value = valor;
    }
    for (const d of el.querySelectorAll("details.corregir"))
      d.open = abiertas.includes(d.querySelector("form").dataset.id);
    for (const [cual, texto] of malos) {
      const x = cual(ahora);
      if (x) fallo(x, texto);
    }
    if (!foco) return;
    /* Gone: the one that took its place, or whatever holds them. */
    const vivos = ahora.filter((x) => !x.disabled && x.checkVisibility());
    const igual = buscaFoco(ahora);
    const aqui =
      (vivos.includes(igual) && igual) ||
      vivos[Math.min(sitio, vivos.length - 1)] ||
      el;
    if (aqui === el) el.tabIndex = -1;
    aqui.focus({ preventScroll: true });
  };

  const FALTA =
    "Falta el nombre. Escribe cómo llamáis a este producto, por ejemplo: Servilletas.";
  /* Every field at once, and the hand on the first one that is wrong. */
  const revisar = (f, reglas) => {
    for (const [control, texto] of reglas) fallo(control, texto);
    const mal = f.querySelector('[aria-invalid="true"]');
    mal?.focus();
    return !mal;
  };
  const ENVIAR = {
    mover: (f, id) => B.mover(id, f.elements.lugar.value),
    elegir: (f, id) => B.resolver(id, new FormData(f).get(`cual-${id}`)),
    crear: (f, id) => {
      const { nombre, lugar: donde } = f.elements;
      if (revisar(f, [[nombre, nombre.value.trim() ? "" : FALTA]]))
        B.resolver(id, nombre.value, donde.value);
    },
    corregir: (f, id) => {
      const { nombre, precio } = f.elements;
      const importe = /^(\d+)(?:[.,](\d{1,2}))?\s*€?$/.exec(
        precio.value.trim(),
      );
      const bien = revisar(f, [
        [nombre, nombre.value.trim() ? "" : FALTA],
        [
          precio,
          importe || !precio.value.trim()
            ? ""
            : "Esto no es un importe. Escribe solo números, por ejemplo: 1,30. Si no se lee, déjalo vacío.",
        ],
      ]);
      if (bien)
        B.corregir(id, {
          nombre: nombre.value.trim(),
          precio: importe
            ? `${importe[1]},${(importe[2] ?? "").padEnd(2, "0")} €`
            : SIN_IMPORTE,
        });
    },
  };
  /* Once in a page: from then on every piece in it works, whenever it is put. */
  const atender = () => {
    document.addEventListener("click", (e) => {
      const el = e.target.closest("button[data-hacer]");
      const { hacer, id } = el?.dataset ?? {};
      if (/^(usar|guardar|apuntar|deshacer|guardarTicket)$/.test(hacer))
        B[hacer](...(id ? [id] : []));
    });
    /* A key held down is one press, not one for each egg in the box. */
    document.addEventListener("keydown", (e) => {
      if (e.repeat && e.key === "Enter" && e.target.closest("button"))
        e.preventDefault();
    });
    document.addEventListener("change", ({ target: el }) => {
      if (el.dataset.hacer === "marcar") B.marcar(el.dataset.id, el.checked);
      if (el.dataset.ajuste)
        window.Ajustes.aplicar({ [el.dataset.ajuste]: el.value });
    });
    document.addEventListener("submit", (e) => {
      const { hacer, id } = e.target.dataset;
      if (!(hacer in ENVIAR)) return;
      e.preventDefault();
      e.target.dataset.enviado = "si";
      ENVIAR[hacer](e.target, id);
      delete e.target.dataset.enviado;
    });
    document.addEventListener("ajustes", () => {
      for (const r of document.querySelectorAll("[data-ajuste]"))
        r.checked = window.Ajustes.estado[r.dataset.ajuste] === r.value;
    });
  };
  /* Before anybody draws: this one listens first. */
  B.alCambiar(({ que, id }) => {
    cambiada =
      que === "usar" || que === "guardar"
        ? { id, hacia: que === "usar" ? -1 : 1 }
        : null;
  });

  window.PIEZAS = {
    seguro,
    oido,
    ICONOS: Object.keys(ICONOS),
    icono,
    marca,
    simbolo,
    pinta,
    lugar,
    naipe,
    carta,
    marco,
    sitio,
    estado,
    deStock,
    deCaducidad,
    boton,
    campo,
    campoLugar,
    fallo,
    casilla,
    redonda,
    paso,
    fila,
    ficha,
    filaCompra,
    lineaTicket,
    resumenTicket,
    precios,
    aviso,
    vacio,
    cargando,
    apariencia,
    poner,
    atender,
  };
})();
