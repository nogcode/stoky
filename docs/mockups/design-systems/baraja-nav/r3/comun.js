/**
 * What does not depend on how one gets about: the inside of each destination,
 * going back to the same point, what was just done and its undo. How one gets
 * there, and how a thing is done, is in `app.js`.
 *
 * The same file in each folder that has it: each one has to stand on its own.
 */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  dispatchEvent(new Event("stoky-base"));

  /* Before every address: `app.js` changes it where it needs to. */
  const C = { base: "" };
  const a = (ruta) => `#/${C.base}${ruta}`;
  const ul = (filas, atributos = "") =>
    filas.length ? `<ul ${atributos}>${filas.join("")}</ul>` : "";
  const ir = (ruta, texto, { clase = "", dibujo = "", dicho = "" } = {}) =>
    `<a class="boton ${clase}" href="${a(ruta)}" ${dicho ? `aria-label="${P.seguro(dicho)}"` : ""}>${dibujo ? P.icono(dibujo) : ""}<span>${P.seguro(texto)}</span></a>`;
  /* A figure and its euro go on the same line. */
  const junto = (html) => html.replaceAll(" €", "\u00a0€");
  const cosas = (n) => `${n} ${n === 1 ? "cosa" : "cosas"}`;
  const enLista = (id) => B.lista().some((i) => i.id === id && !i.marcado);

  /* ---- What was just done ---------------------------------------------------- */

  /* `C.seccion`: the part of the page being drawn, its `data-m`. */
  /* `aqui`: it was done on the page in sight, so it is said beside the thing.
     On the next page it goes first, until something else is done. */
  let ultimo = null;
  let aqui = true;
  let recien = false;
  let juntando = null;
  const tocadas = new Set();
  const guardadas = new Set();
  B.alCambiar(({ que, id, nombre, texto }) => {
    if (que === "deshacer" || que === "apuntar") guardadas.delete(id);
    /* What was being corrected has been, and what is chosen is what there is. */
    if (que === "corregir") hecha(id);
    escritos.delete(`${que} ${id}`);
    if (juntando) return juntando.n++;
    if (que === "deshacer") return;
    /* A tick is its own undo: it says so itself and needs no notice. */
    if (que === "marcar") return guardadas.delete(id);
    tocadas.add(id);
    anotar({
      id,
      que,
      nombre,
      texto: texto.replace(` de «${nombre}»`, ""),
      entero: texto,
    });
  });
  const anotar = (nota) => {
    ultimo = { n: 1, entero: nota.texto, ...nota };
    recien = true;
    aqui = true;
    donde = pisada;
  };
  /* Several changes that are one for whoever made them. */
  const juntar = (hacer) => {
    juntando = { n: 0 };
    hacer();
    const { n } = juntando;
    juntando = null;
    return n;
  };
  /* How things are once it is undone: what was done is no longer true. */
  const QUEDA = {
    usar: (id, nombre) => {
      const p = B.producto(id);
      return p.stock
        ? `Ahora hay ${B.cantidad(p)} de «${nombre}».`
        : `No queda nada de «${nombre}».`;
    },
    guardar: (id, nombre) => QUEDA.usar(id, nombre),
    mover: (id, nombre) => {
      const { camino } = B.lugar(B.producto(id).lugar);
      return `«${nombre}» se guarda en: ${camino[0].toLowerCase()}${camino.slice(1)}.`;
    },
    apuntar: (id, nombre) =>
      B.lista().some((i) => i.id === id)
        ? `«${nombre}» sigue en el carro.`
        : `«${nombre}» ya no está en la lista.`,
    resolver: (id) =>
      `«${B.ticket.lineas[id].nombre}» está otra vez por repasar.`,
    corregir: (id) =>
      `La línea «${B.ticket.lineas[id].nombre}» está como antes.`,
    ticket: () => "El ticket está otra vez sin guardar.",
  };
  const deshacer = () => {
    const { n, volver, id, que, nombre, queda, guardo = [] } = ultimo;
    if (volver) volver();
    else
      juntar(() => {
        for (let i = 0; i < n; i++) B.deshacer();
      });
    for (const g of guardo) guardadas.delete(g);
    const texto =
      `Deshecho. ${(queda ?? QUEDA[que])?.(id, nombre) ?? ""}`.trim();
    ultimo = { id, que, texto, entero: texto, n: 0 };
    recien = true;
    tocadas.delete(id);
    B.decir(texto);
  };
  const BOTON_DESHACER =
    '<button type="button" class="boton llano" data-mio="deshacer">Deshacer</button>';
  const deVuelta = () => (ultimo.n || ultimo.volver ? BOTON_DESHACER : "");
  /* Beside the thing. What is used up can go to the list from here. */
  const nota = (id) => {
    if (!aqui || String(ultimo?.id) !== String(id)) return "";
    const p = B.producto(id);
    const falta = ultimo.que === "usar" && p?.stock <= 0 && !enLista(id);
    return `<div class="nota" ${ultimo.alto ? `style="min-height:${ultimo.alto}px"` : ""}><p>${P.seguro(ultimo.texto)}</p>${deVuelta()}${falta ? P.boton("Añadir a la lista", { hacer: "apuntar", id, clase: "llano", dicho: `Añadir a la lista «${p.nombre}»` }) : ""}</div>`;
  };
  /* Once it goes, its room stays: what is under it is not to come up. */
  let hueco = 0;
  const aviso = () =>
    aqui || !ultimo
      ? hueco
        ? `<div class="hueco" style="height:${hueco}px"></div>`
        : ""
      : `<div class="nota llega"><p>${P.seguro(ultimo.entero)}</p>${deVuelta()}<button type="button" class="boton llano" data-mio="vale">Vale</button></div>`;

  /* ---- Nothing moves under the finger ------------------------------------------- */

  /* A list is the one there was on arriving: what is done stays in its place,
     and goes when one moves on. */
  let fijas = {};
  const fijo = (clave, ids, { crece = false } = {}) => {
    const ya = (fijas[clave] ??= [...ids]);
    if (crece) for (const id of ids) if (!ya.includes(id)) ya.push(id);
    return ya;
  };
  const fijos = (clave, productos, o) =>
    fijo(
      clave,
      productos.map((p) => p.id),
      o,
    )
      .map(B.producto)
      .filter(Boolean);
  /* A row that says less than before keeps the room it had. */
  let altos = new Map();
  let tocada = null;
  /* Where the hand is, and where the last thing was done: the same thing can be
     in two rows, and it is said only in that one. */
  let pisada = null;
  let donde = null;
  /* The control just used, and the finger that used it: none with the keyboard. */
  let mando = "";
  let dedo = null;
  /* Where what was just done is said over the thing, and the room it has. */
  let subidas = new Map();
  /* The part of its row that was used: which one, and how high it was. */
  let trozo = { sobre: 0, altura: null };
  let rodado = null;
  let cerrando = false;
  const claveDe = (li) => {
    const seccion = li.closest("[data-m]");
    const suyo = li.querySelector("[data-id]")?.dataset.id;
    return `${seccion.dataset.m}|${[...seccion.querySelectorAll("ul")].indexOf(li.parentElement)}|${suyo}`;
  };
  const FILAS = "[data-m] li:not(.cartas li):has([data-id])";
  const MANDOS = "a[href], button, input, select, summary, label";
  const senas = (el) => {
    const de = el?.form?.dataset.hacer ? el.form : el;
    const suyas = ["hacer", "mio", "id"]
      .filter((x) => de?.dataset[x])
      .map((x) => `[data-${x}="${de.dataset[x]}"]`)
      .join("");
    return suyas && de !== el ? `${suyas} button` : suyas;
  };
  const casilla = (el) => {
    const li = el.closest?.(FILAS);
    if (li) return claveDe(li);
    if (el.closest?.("#mano")) return "mano";
    const de = el.closest?.(".una, .tras, .apunte, #apunte");
    return de
      ? `${de.closest("[data-m]")?.dataset.m}|${de.className || de.id}`
      : null;
  };
  /* And in a line of the ticket, how far down its «Corregir» was. */
  const medir = (li) => {
    const r = li.getBoundingClientRect();
    const d = li.querySelector("details")?.getBoundingClientRect();
    altos.set(claveDe(li), { alto: r.height, baja: d ? d.top - r.top : 0 });
  };
  /* What is put over the thing goes over the button, or over the whole row when
     the name is beside it. */
  const CAJAS = `.ficha > div, .tras, ${FILAS}`;
  const cualTrozo = (el) => {
    const caja = el?.closest(CAJAS);
    if (!caja) return { sobre: 0, altura: null };
    const hijos = [...caja.children].filter((x) => !x.matches(".nota"));
    const alto = (x) => x.getBoundingClientRect().top;
    let suyo = hijos.findIndex((x) => x.contains(el));
    /* From what is said over it, it is the one under it. */
    if (suyo < 0) suyo = hijos.indexOf(el.closest(".nota").nextElementSibling);
    if (alto(hijos[suyo] ?? el) < hijos[0].getBoundingClientRect().bottom)
      suyo = 0;
    /* A line of the ticket changes whole, and stays by its top. */
    const quieto = suyo < 0 || caja.matches(".linea");
    return {
      sobre: Math.max(0, suyo),
      altura: quieto ? null : alto(hijos[suyo]),
    };
  };
  const medirFila = (e) => {
    const li = e.target.closest?.(FILAS);
    pisada = casilla(e.target);
    tocada = li ? claveDe(li) : null;
    /* To open or shut a correction changes only what is under it. */
    if (e.target.closest?.("summary")) altos.delete(tocada);
    else if (li) medir(li);
    for (const d of document.querySelectorAll("main details[open]"))
      if (d.closest("li") !== li) medir(d.closest("li"));
    const el = e.submitter ?? e.target.closest?.("button, summary, input");
    mando = senas(el);
    trozo = cualTrozo(el);
    const hoja = corre(e.target);
    rodado = hoja && { hoja, alto: hoja.scrollTop };
    /* A form is sent by the click that has just been heard. */
    if (e.type === "click")
      dedo = e.detail ? { x: e.clientX, y: e.clientY } : null;
  };
  for (const que of ["click", "submit"])
    document.addEventListener(que, medirFila, true);
  /* Something else to press, where the finger will be when the page has gone up. */
  const estorba = (hoja, sube) =>
    dedo &&
    [...hoja.querySelectorAll(MANDOS)].some((x) => {
      if (x.disabled || (mando && x.matches(mando))) return false;
      const r = x.getBoundingClientRect();
      return (
        dedo.x > r.left - 8 &&
        dedo.x < r.right + 8 &&
        dedo.y > r.top - sube - 8 &&
        dedo.y < r.bottom - sube + 8
      );
    });
  const corre = (el) => {
    while (el && !/auto|scroll/.test(getComputedStyle(el).overflowY))
      el = el.parentElement;
    return el;
  };
  /* What was just done and its undo, in sight. If the page cannot go up without
     leaving another button under the finger, it is said over the thing, and the
     thing stays where it was. */
  const mostrar = (nota) => {
    const de = nota.parentElement;
    const caja = de.querySelector(CAJAS) ?? de;
    const hoja = corre(de);
    if (!hoja) return;
    const marco = hoja.getBoundingClientRect();
    const r = nota.getBoundingClientRect();
    const falta = Math.max(0, Math.ceil(r.bottom - marco.bottom));
    if (!subidas.has(donde)) {
      if (!recien) return;
      /* The button does not leave the finger if it can be said over it, and
         the thing itself does not leave the page. */
      const cabe = trozo.altura - r.height >= marco.top;
      const arriba = Math.min(r.top, trozo.altura ?? r.top);
      if (
        !estorba(hoja, falta) &&
        arriba - falta >= marco.top &&
        !(falta && dedo && trozo.altura !== null && cabe)
      ) {
        hoja.scrollTop += falta;
        return;
      }
      /* A long form has shrunk to a line: back up to it, or to what is said. */
      for (const x of [de, nota]) {
        const baja = marco.top - x.getBoundingClientRect().top;
        if (
          r.top < marco.top &&
          r.bottom + baja <= marco.bottom &&
          !estorba(hoja, -baja)
        ) {
          hoja.scrollTop -= baja;
          return;
        }
      }
      subidas.set(donde, { alto: 0, sobre: trozo.sobre });
    }
    const { alto, sobre } = subidas.get(donde);
    nota.style.minHeight = `${alto}px`;
    nota.classList.add("sube");
    nota.remove();
    caja.insertBefore(nota, caja.children[sobre] ?? caja.lastElementChild);
    subidas.set(donde, { alto: nota.getBoundingClientRect().height, sobre });
    if (trozo.altura !== null)
      hoja.scrollTop +=
        nota.nextElementSibling.getBoundingClientRect().top - trozo.altura;
    const corta = Math.ceil(marco.top - nota.getBoundingClientRect().top);
    if (corta > 0 && !estorba(hoja, -corta)) hoja.scrollTop -= corta;
  };
  const sujetar = () => {
    reponer();
    for (const n of document.querySelectorAll(".nota:not(.llega)"))
      if (![donde, "mano"].includes(casilla(n))) n.remove();
    const nota = document.querySelector(".nota:not(.llega)");
    const filas = altos.size
      ? [...document.querySelectorAll(FILAS)].filter((li) =>
          altos.has(claveDe(li)),
        )
      : [];
    for (const li of filas) {
      const { alto, baja } = altos.get(claveDe(li));
      li.style.minHeight = `${alto}px`;
      const d = li.querySelector("details");
      const sube =
        d &&
        baja - d.getBoundingClientRect().top + li.getBoundingClientRect().top;
      if (sube > 0) d.style.marginTop = `${sube}px`;
    }
    /* Shorter for a moment, the page had gone up by itself. */
    if (recien && rodado) rodado.hoja.scrollTop = rodado.alto;
    if (nota?.closest("main, li") && !nota.closest("#mano")) mostrar(nota);
    filas.forEach(medir);
    const llega = document.querySelector("main .llega");
    if (llega) hueco = llega.getBoundingClientRect().height;
    /* The button is no longer there: the hand stays on what it has done. */
    if (!nota || !recien) return;
    recien = false;
    const suyo = mando && nota.closest("li, .una, .tras")?.querySelector(mando);
    if (!(suyo && !suyo.disabled && suyo.checkVisibility())) coger(nota);
    /* What was said has moved it, and the keyboard has no finger to follow. */
    else if (!dedo) suyo.scrollIntoView({ block: "nearest" });
  };
  const coger = (el) => {
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
  };

  /* ---- What is half written ---------------------------------------------------- */

  /* It outlives its page, and a correction that is shut. */
  const escritos = new Map();
  let linea = null;
  const DE_ALGO = "form[data-hacer][data-id]";
  const deForm = (f) => `${f.dataset.hacer} ${f.dataset.id}`;
  document.addEventListener("input", ({ target: el }) => {
    if (!el.form?.matches(DE_ALGO)) return;
    const k = deForm(el.form);
    escritos.set(k, { ...escritos.get(k), [el.name]: el.value });
  });
  const reponer = () => {
    for (const f of document.querySelectorAll(DE_ALGO)) {
      const suyo = escritos.get(deForm(f)) ?? {};
      for (const el of [...f.elements].filter((x) => x.name)) {
        const puesto = suyo[el.name];
        if (el.type === "radio")
          el.checked = puesto ? el.value === puesto : el.defaultChecked;
        else
          el.value =
            puesto ??
            el.defaultValue ??
            [...el.options].find((o) => o.defaultSelected)?.value ??
            "";
      }
      if (f.parentElement.matches("details"))
        f.parentElement.open = f.dataset.id === linea;
    }
  };

  /* ---- Rows ----------------------------------------------------------------------- */

  /* The row of a product, and its name opens it. */
  const fila = (p, o = {}) =>
    P.fila(p, o)
      .replace(
        /<div>(<h\d>.*?<\/p>)<\/div>/,
        `<a class="abre" href="${a(`producto/${p.id}`)}">$1</a>`,
      )
      .replace(
        "<li ",
        p.id === "detergente" && o.lugar !== false
          ? '<li data-fin="detergente" '
          : "<li ",
      )
      .replace(/<\/li>$/, `${nota(p.id)}</li>`);

  /* The name and how much on a line, and the rest as one sentence under it. */
  let cuenta = 0;
  const filaCompra = (i) => {
    const id = `k${++cuenta}`;
    const donde = i.tienda ? `Comprar en ${i.tienda}.` : "En cualquier sitio.";
    const mejor = i.mejor
      ? ` Mejor precio: ${junto(i.mejor.precio)} en ${i.mejor.tienda}.`
      : "";
    const como = guardadas.has(i.id)
      ? "Ya está guardado en casa."
      : i.marcado
        ? `En el carro.${i.lugar === null ? "" : ` Se guarda en: ${P.lugar(i.lugar)}`}`
        : `${i.casa}. ${donde}${mejor}`;
    return `<li class="compra"><label><input type="checkbox" data-hacer="marcar" data-id="${i.id}" ${i.marcado ? "checked" : ""} ${guardadas.has(i.id) ? "disabled" : ""} aria-labelledby="${id}-q ${id}-n" aria-describedby="${id}-c"><span class="que"><b id="${id}-q">${P.seguro(i.nombre)}</b> <b id="${id}-n">${i.cantidad}</b></span><span class="como" id="${id}-c">${como}</span></label></li>`;
  };
  /* What was put away is no longer to buy: it goes on the next visit. */
  const lista = () => {
    const todas = B.lista();
    return fijo(
      "compra",
      todas.filter((i) => !guardadas.has(i.id)).map((i) => i.id),
      { crece: true },
    )
      .map((id) => todas.find((i) => i.id === id))
      .filter(Boolean);
  };
  const compra = () =>
    ul(lista().map(filaCompra), 'data-fin="compra"') ||
    P.vacio("No hay nada que comprar.");
  const cuantos = (i) =>
    Number(i?.cantidad.match(/^[\d,]+/)?.[0].replace(",", ".") ?? 1);

  /* ---- To write something down ------------------------------------------------------ */

  /* As it was written: «sal» is salt. Only the whole name of a product is that
     product, and the capital keeps it from being read as one of their keys. */
  const apuntar = (texto) => {
    const t = texto.trim();
    return t ? B.apuntar(t[0].toUpperCase() + t.slice(1)) : "";
  };

  /* ---- The pages ----------------------------------------------------------------------- */

  const producto = (id, nivel = 1) => {
    const p = B.producto(id);
    if (!p)
      return `<h${nivel}>Producto</h${nivel}>${P.vacio("Ese producto ya no está.")}`;
    return `<div class="una" data-fin="${id}">${junto(P.ficha(p, { nivel }))}${nota(id)}</div><p class="tras">${ir(`lugar/${p.lugar || "sin"}`, `Qué más hay en: ${B.lugar(p.lugar).nombre.toLowerCase()}`)}</p>`;
  };

  /* A place with what is in it, and the places inside it. */
  const lugar = (
    cual,
    { verbo = "contar", nivel = 1, hacerFila = fila } = {},
  ) => {
    const { id } = B.lugar(cual);
    const filas = (donde, n) =>
      ul(
        fijos(
          `lugar ${donde}`,
          B.productos().filter((p) => p.lugar === donde),
        ).map((p) => hacerFila(p, { verbo, lugar: false, nivel: n })),
      );
    const hijos = B.lugares
      .filter((l) => id && l.padre === id)
      .map((l) => P.sitio(l.id, filas(l.id, nivel + 2), { nivel: nivel + 1 }));
    return `<div ${id === "bano" ? 'data-fin="bano"' : ""}>${P.marco(id, (filas(id, nivel + 1) || (hijos.length ? "" : P.vacio("Aquí no hay nada guardado."))) + hijos.join(""), { nivel })}</div>`;
  };
  /* All the places, as small cards; what is inside another goes beside it. */
  const lugares = () => {
    const carta = (l) =>
      P.carta(l.id, {
        es: "a",
        atributos: `href="${a(`lugar/${l.id || "sin"}`)}"`,
      });
    const dentro = (l) => B.lugares.filter((h) => l.id && h.padre === l.id);
    /* A box of two waits for the one before it to have company: no gaps. */
    const orden = [];
    const esperan = [];
    let sueltas = 0;
    for (const l of B.lugares.filter((x) => !x.padre)) {
      if (dentro(l).length && sueltas % 2) {
        esperan.push(l);
        continue;
      }
      orden.push(l);
      if (!dentro(l).length) sueltas++;
      if (sueltas % 2 === 0) orden.push(...esperan.splice(0));
    }
    return `<ul class="cartas casa">${[...orden, ...esperan]
      .map((l) => {
        const hijos = dentro(l);
        return `<li class="${hijos.length ? "con-dentro" : ""}">${carta(l)}${hijos.length ? ul(hijos.map((h) => `<li>${carta(h)}</li>`)) : ""}</li>`;
      })
      .join("")}</ul>`;
  };

  /* A photograph, or a file somebody already has. */
  const foto = (nivel = 1) => {
    const entrada = (texto, dibujo, clase, mas) =>
      `<label class="boton ${clase}">${P.icono(dibujo)}${texto}<input class="oculto" type="file" data-foto ${mas}></label>`;
    return `<h${nivel}>Foto del ticket</h${nivel}><div class="camara" data-fin="ticket"><p>Pon el ticket entero dentro de la foto, aunque salga arrugado. Stoky lo lee y tú repasas lo que no entienda.</p><div class="botones">${entrada("Hacer la foto", "foto", "lleno", 'accept="image/*" capture="environment"')}${entrada("Elegir un archivo", "ticket", "", 'accept="image/*,application/pdf"')}</div></div>${pendiente()}`;
  };
  const pendiente = () =>
    B.ticket.guardado
      ? ""
      : `<p class="tras pendiente">${ir("revisar", B.ticket.pendientes ? `Ticket de ${B.ticket.tienda}: ${B.ticket.pendientes === 1 ? "queda 1 línea" : `quedan ${B.ticket.pendientes} líneas`} por repasar` : `Ticket de ${B.ticket.tienda}: listo para guardar`, { dibujo: "ticket" })}</p>`;
  const revisar = (nivel = 1) => {
    const { guardado, pendientes, tienda, lineas } = B.ticket;
    const ahora = guardado && tocadas.has("ticket");
    return `<h${nivel}>Ticket de ${tienda}</h${nivel}>${P.resumenTicket()}${
      guardado && !ahora
        ? P.vacio("Está guardado, y todo lo que traía está ya en casa.")
        : `${ul(lineas.map((l) => P.lineaTicket(l, { nivel: nivel + 1 }).replace("<details", `${nota(l.id)}<details`)))}<div class="tras">${pendientes ? `<p>${pendientes === 1 ? "Falta 1 línea" : `Faltan ${pendientes} líneas`} por repasar.</p>` : ""}${P.boton(ahora ? "Guardado en casa" : "Guardar todo en casa", { hacer: "guardarTicket", clase: "lleno", atributos: pendientes || ahora ? "disabled" : "" })}${nota("ticket")}</div>`
    }`;
  };

  /* The prototype has no camera to read with: it is tried with a carton. */
  let leido = null;
  const codigo = (nivel = 1, hacerFila = fila) =>
    `<h${nivel}>Código de barras</h${nivel}><div class="camara"><div class="visor">${P.icono("codigo")}<p>Acerca el código al marco. Se lee solo.</p></div><div class="botones">${P.boton("Probar con un cartón de leche", { hacer: "leer", id: "leche" })}</div></div>${leido ? `<h${nivel + 1}>Es esto</h${nivel + 1}>${ul([hacerFila(B.producto(leido), { verbo: "contar", nivel: nivel + 2 })])}` : ""}`;

  const precios = (nivel = 1) =>
    `<h${nivel}>Precios</h${nivel}>${junto(P.precios())}<h${nivel + 1}>El mejor de cada cosa</h${nivel + 1}><dl class="pares mejores">${B.productos()
      .filter((p) => p.mejor)
      .map(
        (p) =>
          `<dt>${P.seguro(p.nombre)}</dt><dd>${junto(p.mejor.precio)} en ${p.mejor.tienda}</dd>`,
      )
      .join(
        "",
      )}</dl><p class="tras">${ir("productos", "Todos los productos", { dibujo: "lista" })}</p>`;
  const productos = (nivel = 1, hacerFila = fila) =>
    `<h${nivel}>Todos los productos</h${nivel}>${ul(B.productos().map((p) => hacerFila(p, { verbo: "contar", nivel: nivel + 1 })))}`;
  const ajustes = (nivel = 1) =>
    `<h${nivel}>Ajustes</h${nivel}><h${nivel + 1}>Apariencia</h${nivel + 1}>${P.apariencia()}<h${nivel + 1}>La casa y tu cuenta</h${nivel + 1}><dl class="pares"><dt>Casa</dt><dd>${B.hogar}</dd><dt>Sitios</dt><dd>${B.lugares.length - 1}</dd><dt>Entras como</dt><dd>${B.persona.nombre}</dd></dl>`;

  const titulo = ([que, id]) =>
    ({
      producto: () => B.producto(id)?.nombre ?? "Producto",
      lugar: () => B.lugar(id).nombre,
      buscar: () => "Buscar",
      foto: () => "Foto del ticket",
      revisar: () => `Ticket de ${B.ticket.tienda}`,
      codigo: () => "Código de barras",
      precios: () => "Precios",
      productos: () => "Todos los productos",
      ajustes: () => "Ajustes",
    })[que]?.() ?? "";
  /* Said, and not only seen: how many there are, or that there is none. */
  const contarHallados = (texto) => {
    const n = B.buscar(texto).length;
    if (texto.trim())
      B.decir(
        n
          ? `${n} ${n === 1 ? "resultado" : "resultados"} de «${texto.trim()}».`
          : `No hay nada en casa que se llame «${texto.trim()}».`,
      );
  };

  /* ---- Going, and coming back to the same point ------------------------------------------ */

  /* What `app.js` knows of a page travels in the history with it, and so does
     what is open over it: «Atrás» shuts that first. */
  const ruta = () =>
    decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/");
  const puntos = {};
  let capa = null;
  let antes = location.hash;
  const control = (el) =>
    el?.closest?.("main")
      ? el.matches("a[href]")
        ? `a[href="${el.getAttribute("href")}"]`
        : el.name && el.form?.matches(DE_ALGO)
          ? `form[data-hacer="${el.form.dataset.hacer}"][data-id="${el.form.dataset.id}"] [name="${el.name}"]`
          : el.dataset.id
            ? `${el.tagName}[data-id="${el.dataset.id}"]${el.dataset.hacer ? `[data-hacer="${el.dataset.hacer}"]` : ""}`
            : null
      : null;
  const guardarEstado = (mas) =>
    history.replaceState({ ...history.state, ...mas }, "");
  /* `leer(state or null)` makes the page's own sense of the address and gives
     back what has to travel; `hoja()` is what scrolls. */
  const navegar = ({ leer, hoja, pintar }) => {
    const leerCapa = (s) => {
      capa = s?.capa ?? null;
      linea = s?.linea ?? null;
    };
    leerCapa(history.state);
    guardarEstado(leer(history.state));
    addEventListener("hashchange", () => {
      puntos[antes] = {
        alto: hoja().scrollTop,
        foco: control(document.activeElement),
      };
      const vuelve = history.state?.camino ? history.state : null;
      aqui = false;
      if (ultimo && !deVuelta()) ultimo = null;
      fijas = {};
      altos = new Map();
      subidas = new Map();
      hueco = 0;
      donde = null;
      recien = false;
      tocadas.clear();
      leido = null;
      leerCapa(vuelve);
      const suyo = leer(vuelve);
      if (!vuelve) guardarEstado({ ...suyo, desde: antes });
      antes = location.hash;
      pintar();
      const punto = vuelve && puntos[antes];
      hoja().scrollTop = punto?.alto ?? 0;
      const h1 = hoja().querySelector("h1, h2");
      if (h1) h1.tabIndex = -1;
      const foco = punto?.foco && hoja().querySelector(punto.foco);
      (foco || C.alLlegar?.() || h1)?.focus({ preventScroll: true });
      scrollTo(0, 0);
    });
    addEventListener("popstate", () => {
      if (location.hash !== antes) return;
      const era = capa;
      const fue = linea;
      leerCapa(history.state);
      if (era === capa && fue === linea) return;
      pintar();
      if (era === "corregir") {
        const suyo = document.querySelector(
          `details:has(form[data-id="${fue}"]) > summary`,
        );
        /* At the end of the page it would go down, away from the finger. */
        const baja = cerrando ? rodado.alto - rodado.hoja.scrollTop : 0;
        cerrando = false;
        if (suyo && baja > 0) {
          const li = suyo.closest("li");
          li.style.minHeight = `${li.getBoundingClientRect().height + baja}px`;
          medir(li);
          rodado.hoja.scrollTop = rodado.alto;
        }
        suyo?.focus();
      } else if (era) C.alCerrar?.(era);
    });
    addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      /* The browser would also empty the field. */
      if (e.target.type === "search") e.preventDefault();
      if (capa) {
        e.preventDefault();
        history.back();
      }
    });
    document.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      /* Back by the page's own link is the same as by the browser's. */
      const vuelta = e.target.closest("a.volver");
      if (vuelta && (history.state?.desde || "#/") === vuelta.hash) {
        e.preventDefault();
        history.go(-1 - (history.state.hondo ?? 0));
      }
      const corrige = e.target.closest(".corregir > summary");
      if (corrige) {
        e.preventDefault();
        const { id } = corrige.nextElementSibling.dataset;
        if (linea !== id) abrir("corregir", { linea: id });
        else if (capa === "corregir") {
          cerrando = true;
          return history.back();
        } else guardarEstado({ linea: (linea = null) });
        pintar();
      }
      const salto = e.target.closest("a[data-salto]");
      if (!salto) return;
      e.preventDefault();
      const el = document.querySelector(salto.dataset.salto);
      if (!el) return;
      if (!el.matches("a, button, input")) el.tabIndex = -1;
      el.focus();
    });
  };
  /* Seen only by whoever goes with the keyboard: [where to, what it says]. */
  const saltos = (cuales) =>
    `<div class="saltos">${cuales.map(([a, texto]) => `<a class="boton" href="${P.seguro(location.hash || "#/")}" data-salto="${P.seguro(a)}">${texto}</a>`).join("")}</div>`;
  /* One layer at a time, but over a correction: that one waits under it. */
  const abrir = (que, mas = {}) => {
    if (capa === que && !mas.linea) return;
    const sobre = !capa || (capa === "corregir" && que !== capa);
    const hondo = (history.state?.hondo ?? 0) + (sobre ? 1 : 0);
    history[sobre ? "pushState" : "replaceState"](
      { ...history.state, ...mas, capa: que, hondo },
      "",
    );
    capa = que;
    linea = mas.linea ?? linea;
  };
  /* Shut from inside: what is under it is drawn now and not in a moment. */
  const cerrar = () => {
    if (!capa) return;
    if (capa === "corregir") linea = null;
    capa = null;
    history.back();
  };
  const hecha = (id) => {
    if (linea !== String(id)) return;
    if (capa === "corregir") cerrar();
    else guardarEstado({ linea: (linea = null) });
  };

  /* Room, counted in letters of the size the reader has chosen. */
  const sitio = (alCambiar) => {
    const una = document.createElement("i");
    una.style.cssText =
      "position:fixed;top:0;visibility:hidden;width:1rem;height:1rem";
    una.setAttribute("aria-hidden", "true");
    document.body.append(una);
    const medir = () => {
      const r = una.getBoundingClientRect().width || 16;
      alCambiar(innerWidth / r, innerHeight / r);
    };
    new ResizeObserver(medir).observe(una);
    addEventListener("resize", medir);
    medir();
  };

  /* Listens once. `pintar` draws again what is in sight. */
  const atender = (pintar) => {
    P.atender();
    document.addEventListener("click", (e) => {
      const el = e.target.closest(
        '[data-hacer="leer"], [data-mio="deshacer"], [data-mio="vale"]',
      );
      if (!el) return;
      if (el.dataset.hacer === "leer") {
        leido = el.dataset.id;
        pintar();
        return B.decir(`Es «${B.producto(leido).nombre}».`);
      }
      const en =
        el.closest("main [data-m], body > :not(main)") ??
        document.querySelector("main");
      const vale = el.dataset.mio === "vale";
      if (vale) ultimo = null;
      else {
        /* Without its button it keeps its room. */
        const alto = el.closest(".nota").getBoundingClientRect().height;
        deshacer();
        ultimo.alto = alto;
      }
      pintar();
      /* The hand stays on what it says now, or goes to where one is. */
      const ahi = [...en.querySelectorAll(vale ? "h1, h2" : ".nota, h1, h2")];
      const a = ahi.find((x) => x.matches(".nota")) ?? ahi[0];
      if (a) coger(a);
    });
    document.addEventListener("change", ({ target }) => {
      if (target.matches("[data-foto]") && target.files.length)
        location.hash = a("revisar");
    });
    B.alCambiar(() => juntando || pintar());
  };

  window.COMUN = Object.assign(C, {
    a,
    ul,
    ir,
    cosas,
    enLista,
    fila,
    producto,
    lugar,
    lugares,
    foto,
    pendiente,
    revisar,
    codigo,
    compra,
    lista,
    cuantos,
    precios,
    productos,
    ajustes,
    ruta,
    titulo,
    contarHallados,
    apuntar,
    nota,
    aviso,
    anotar,
    juntar,
    fijo,
    fijos,
    sujetar,
    saltos,
    tocadas,
    guardadas,
    navegar,
    abrir,
    cerrar,
    guardarEstado,
    sitio,
    atender,
  });
  Object.defineProperties(C, {
    capa: { get: () => capa },
    ultimo: { get: () => ultimo },
    aqui: { get: () => aqui },
  });
})();
