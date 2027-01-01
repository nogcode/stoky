/**
 * The sheets: what is inside each destination. Loaded after `piezas.js`; says
 * nothing of bars or menus.
 *
 * A destination is a hash (`#/lugar/nevera`), so every way to it is a real link
 * and the browser's own Back works.
 */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const s = P.seguro;

  const llano = (t) =>
    t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const minuscula = (t) => t[0].toLowerCase() + t.slice(1);
  const cuantos = (n, uno, varios) =>
    n === 0 ? `Ningún ${uno}` : `${n} ${n === 1 ? uno : varios}`;

  const ruta = () => {
    const [camino, consulta = ""] = location.hash
      .replace(/^#\/?/, "")
      .split("?");
    const [nombre = "", arg = ""] = camino.split("/");
    return {
      nombre,
      arg: decodeURIComponent(arg),
      q: new URLSearchParams(consulta).get("q") ?? "",
    };
  };
  /* "Sin ubicación" has no id, and a link needs a word. */
  const aLugar = (id) => `#/lugar/${id || "sin"}`;
  /* Written by hand, it is a word of the list and never a product's id. */
  const propio = (t) => t[0].toUpperCase() + t.slice(1);

  /* ---- Small pieces the sheets share ----------------------------------------- */

  const h1 = (texto) => `<h1>${s(texto)}</h1>`;
  const ul = (filas) => `<ul>${filas.join("")}</ul>`;
  const seccion = (titulo, nota, dentro, atributos = "") =>
    `<section ${atributos}><div class="titulo"><h2>${titulo}</h2>${nota ? `<p class="suave">${nota}</p>` : ""}</div>${dentro}</section>`;

  /* A row whose name leads to the whole product. `fin` marks it for the ruler. */
  const fila = (p, o = {}) => {
    const n = o.nivel ?? 3;
    const h = P.fila(p, o).replace(
      new RegExp(`<h${n}>(.*?)</h${n}>`),
      `<h${n}><a href="#/producto/${p.id}">$1</a></h${n}>`,
    );
    return o.fin ? h.replace("<li ", `<li data-fin="${p.id}" `) : h;
  };

  /* What has just been done stays where it was, said as done, until the person
     moves on: nothing else comes up under the same finger. */
  let visita = {};
  const fijo = (clave, ids) => (visita[clave] ??= ids());
  const dicho = (texto, de) =>
    `<p class="hecha" data-hecha="${s(de)}" tabindex="-1">${P.icono("hecho")}${s(texto)}</p>`;
  const hecha = (p, texto, o = {}) =>
    fila(p, { ...o, verbo: "" }).replace(
      /<\/li>$/,
      `<div class="verbo">${dicho(texto, p.id)}</div></li>`,
    );

  /* A line that goes somewhere: its words, a note under them, and the arrow. */
  const renglon = (href, texto, nota = "", dibujo = "", actual = false) =>
    `<li><a class="renglon" href="${href}" ${actual ? 'aria-current="page"' : ""}>${dibujo ? P.icono(dibujo) : ""}<span><b>${texto}</b>${nota ? `${P.oido(". ")}<small>${nota}</small>` : ""}</span>${P.icono("derecha", "va")}</a></li>`;
  const renglones = (...r) => `<ul class="renglones">${r.join("")}</ul>`;

  const caducan = (ps) =>
    ps.filter((p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7);
  const notaLugar = (id) => {
    const ps = B.deLugar(id);
    const semana = caducan(ps);
    const ya = semana.filter((p) => p.caducaEn <= 0).length;
    const falta = ps.filter(
      (p) => p.minimo !== null && p.stock < p.minimo,
    ).length;
    return [
      cuantos(ps.length, "producto", "productos"),
      ya
        ? `${ya} no ${ya === 1 ? "puede" : "pueden"} esperar`
        : semana.length
          ? `${semana.length} por gastar`
          : "",
      falta ? `${falta} con poco` : "",
    ]
      .filter(Boolean)
      .join(", ");
  };
  /* A place seen from the edge: its pinta, its drawing, its name and what it
     holds. Turned over when something inside cannot wait, and the note says so
     in words. One inside another is heard with the one that holds it. */
  const canto = (id, { actual = false } = {}) => {
    const l = B.lugar(id);
    const vuelta = B.deLugar(id).some(
      (p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 0,
    );
    const carta = P.carta(id, {
      nota: notaLugar(id),
      es: "a",
      atributos: `href="${aLugar(l.id)}" ${vuelta ? 'data-vuelta=""' : ""} ${actual ? 'aria-current="page"' : ""}`,
    });
    return `<li class="${l.padre ? "dentro" : ""}">${
      l.padre
        ? carta.replace(
            `<span>${l.nombre}</span>`,
            `<span>${P.oido(`${B.lugar(l.padre).nombre}, `)}${l.nombre}</span>`,
          )
        : carta
    }</li>`;
  };
  const cantos = ({ actual = null, de = B.lugares } = {}) =>
    `<ul class="cantos">${de.map((l) => canto(l.id, { actual: l.id === actual })).join("")}</ul>`;

  /* One line to write on the list from. */
  const apunte = (rotulo = "Apuntar en la lista", boton = "Apuntar") =>
    `<form class="apunte" data-apunte novalidate>${P.campo(rotulo, {
      name: "que",
      dibujo: "lapiz",
      atributos:
        'autocomplete="off" enterkeyhint="done" placeholder="Por ejemplo: pan"',
    })}${P.boton(boton)}</form>`;

  /* ---- The sheets ---------------------------------------------------------------- */

  const porGastar = ({ solo = Infinity } = {}) => {
    const u = fijo(`gastar-${solo}`, () =>
      B.urgentes()
        .filter((p) => p.caducaEn <= solo)
        .map((p) => p.id),
    )
      .map((id) => B.producto(id))
      .filter(Boolean);
    return seccion(
      solo === Infinity ? "Caduca esta semana" : "No puede esperar",
      u.length ? "Lo primero, arriba" : "",
      u.length
        ? ul(
            u.map((p) =>
              p.stock > 0 ? fila(p, { verbo: "usar" }) : hecha(p, "Gastado"),
            ),
          )
        : P.vacio("No hay nada a punto de caducar."),
      'data-fin="comer"',
    );
  };
  const seAcaba = ({ fuera = false } = {}) => {
    const enLista = new Set(
      B.lista()
        .filter((i) => !i.marcado)
        .map((i) => i.id),
    );
    const f = fijo(`acaba-${fuera}`, () =>
      B.faltan()
        .filter((p) => !fuera || !enLista.has(p.id))
        .map((p) => p.id),
    )
      .map((id) => B.producto(id))
      .filter(Boolean);
    if (fuera && !f.length) return "";
    return seccion(
      fuera ? "Se acaba y no está en la lista" : "Se está acabando",
      "",
      f.length
        ? ul(f.map((p) => fila(p, { verbo: "apuntar" })))
        : P.vacio("No falta nada."),
    );
  };
  const gastar = () => h1("Hay que gastar") + porGastar() + seAcaba();

  /* The list keeps its order while it is in sight: what is ticked stays under
     the thumb, crossed out, as on paper. It is sorted again on coming back. */
  let orden = [];
  const ordenar = () => {
    visita = {};
    const l = B.lista();
    orden = [...l.filter((i) => !i.marcado), ...l.filter((i) => i.marcado)].map(
      (i) => i.id,
    );
  };
  const laLista = () => {
    /* Bought and put away: it has nothing left to do on the list. */
    const l = B.lista().filter((i) => !(i.marcado && guardados.has(i.id)));
    const sitio = (i) => orden.indexOf(i.id);
    const filas = [
      ...l.filter((i) => sitio(i) < 0).reverse(),
      ...l.filter((i) => sitio(i) >= 0).sort((a, b) => sitio(a) - sitio(b)),
    ];
    const quedan = l.filter((i) => !i.marcado).length;
    return `<div data-fin="compra">${seccion(
      "Por coger",
      quedan ? `Quedan ${quedan} de ${l.length}` : "Está todo en el carro",
      l.length
        ? ul(filas.map(P.filaCompra))
        : P.vacio("La lista está vacía. Apunta lo que haga falta."),
    )}</div>`;
  };
  const lista = ({ titulo = "La lista de la compra", campo = true } = {}) =>
    h1(titulo) + (campo ? apunte() : "") + laLista() + seAcaba({ fuera: true });

  const archivo = (texto, { lleno = false, camara = false } = {}) =>
    `<label class="boton archivo ${lleno ? "lleno" : ""}">${camara ? P.icono("foto") : ""}${texto}<input class="oculto" type="file" data-ticket accept="image/*" ${camara ? 'capture="environment"' : ""}></label>`;
  /* Put away from the list: id → the stock it was left with. It is off the
     list from then on, until that is undone or it is noted again. */
  const guardados = new Map();
  const redondo = (n) => Math.round(n * 100) / 100;
  const guardado = (p) => guardados.has(p.id);
  B.alCambiar((c) => {
    if (
      c.que === "apuntar" ||
      (c.que === "deshacer" && guardados.get(c.id) > B.producto(c.id)?.stock)
    )
      guardados.delete(c.id);
  });
  /* What is in the trolley and not yet in the house, with the list's amount:
     two tins on the list are two tins put away. */
  const comprado = () =>
    B.lista()
      .filter((i) => i.marcado)
      .map((i) => [
        B.producto(i.id),
        Number.parseFloat(i.cantidad.replace(",", ".")) || 1,
      ])
      .filter(([p]) => p && !guardado(p));
  const filaGuardar = ([id, cuanto]) => {
    const p = B.producto(id);
    if (!cuanto) return fila(p, { verbo: "guardar" });
    if (guardado(p)) return hecha(p, "Guardado");
    return fila(p, { verbo: "" }).replace(
      /<\/li>$/,
      `<div class="verbo">${P.boton(`Guardar ${B.cantidad(p, cuanto)}`, {
        hacer: "meter",
        id,
        dicho: `Guardar ${B.cantidad(p, cuanto)} de «${p.nombre}»`,
        atributos: `data-cuanto="${cuanto}"`,
      })}</div></li>`,
    );
  };
  const compra = ({ titulo = "Traigo la compra" } = {}) => {
    const t = B.ticket;
    /* [id, the list's amount]; without one, it is what is running out. */
    const sin = fijo("guardar", () => {
      const c = comprado();
      return [
        ...c.map(([p, cuanto]) => [p.id, cuanto]),
        ...B.faltan()
          .filter((p) => !c.some(([x]) => x.id === p.id))
          .map((p) => [p.id, 0]),
      ];
    });
    return (
      h1(titulo) +
      `<section data-fin="ticket"><div class="titulo"><h2>Con el ticket</h2></div><p>Hazle una foto y Stoky lee lo que has comprado.</p><div class="botones">${archivo("Fotografiar el ticket", { lleno: true, camara: true })}${archivo("Elegir una foto guardada")}</div>${
        t.guardado
          ? ""
          : renglones(
              renglon(
                "#/ticket",
                `Ticket de ${t.tienda}, a medias`,
                t.pendientes
                  ? `Quedan ${cuantos(t.pendientes, "línea", "líneas")} por revisar`
                  : "Revisado: falta guardarlo en casa",
                "ticket",
              ),
            )
      }</section>` +
      seccion(
        "Con el código de barras",
        "",
        renglones(
          renglon(
            "#/escanear",
            "Escanear un código",
            "Para no escribir el nombre",
            "codigo",
          ),
        ),
      ) +
      seccion(
        "Sin ticket",
        "Lo comprado y lo que falta, primero",
        ul(sin.map(filaGuardar)) +
          renglones(
            renglon(
              "#/buscar",
              "Guardar otra cosa",
              "Búscala por su nombre",
              "lupa",
            ),
          ),
      )
    );
  };

  const ticket = () => {
    const t = B.ticket;
    const papel = t.lineas
      .map(
        (l) => `<li><span>${s(l.leido)}</span><span>${s(l.precio)}</span></li>`,
      )
      .join("");
    return (
      h1(`Ticket de ${t.tienda}`) +
      P.resumenTicket() +
      `<details class="foto-ticket"><summary class="boton llano">${P.icono("foto")}Ver la foto del ticket</summary><figure><figcaption>Lo que se lee en la foto</figcaption><ul>${papel}</ul></figure></details>` +
      sinDeMas(ul(t.lineas.map((l) => P.lineaTicket(l, { nivel: 2 })))) +
      `<p>${
        t.guardado
          ? "Este ticket ya está guardado en casa."
          : t.pendientes
            ? `Antes de guardar, resuelve ${t.pendientes === 1 ? "la línea que queda" : `las ${t.pendientes} líneas que quedan`}.`
            : "Todo revisado. Ya puedes guardarlo."
      }</p><div class="botones">${P.boton("Guardar todo en casa", {
        hacer: "guardarTicket",
        clase: "lleno",
        atributos: t.pendientes || t.guardado ? "disabled" : "",
      })}</div>`
    );
  };

  const casa = () => h1("La casa") + cantos();

  /* `nivel`: 1 when the place is the sheet, 2 when it stands beside another. */
  const marcoLugar = (arg, { nivel = 1 } = {}) => {
    const l = B.lugar(arg === "sin" ? "" : arg);
    const filas = (id, n) => {
      const ps = B.productos().filter((p) => p.lugar === id);
      return ps.length
        ? ul(
            ps.map((p) => fila(p, { verbo: "contar", lugar: false, nivel: n })),
          )
        : P.vacio("Aquí no hay nada guardado.");
    };
    const dentro = B.lugares.filter((x) => l.id && x.padre === l.id);
    return `<div data-fin="${l.id || "sin"}">${P.marco(
      l.id,
      filas(l.id, nivel + 1) +
        dentro
          .map((x) =>
            P.sitio(x.id, filas(x.id, nivel + 2), { nivel: nivel + 1 }),
          )
          .join(""),
      { nota: notaLugar(l.id), nivel },
    )}</div>`;
  };
  const lugar = (arg) => marcoLugar(arg);
  /* With `?veinte=1`: the places this prototype cannot put anything in. */
  const sinDeMas = (html) =>
    html.replace(/<option value="([^"]*)"[^>]*>[^<]*<\/option>/g, (o, id) =>
      B.deMas?.has(id) ? "" : o,
    );

  const producto = (id) => {
    const p = B.producto(id);
    if (!p) return noEsta();
    return (
      `<div data-fin="${p.id}">${sinDeMas(P.ficha(p, { nivel: 1 }))}</div>` +
      (p.id === "leche" ? seccion("Lo que ha costado", "", P.precios()) : "") +
      renglones(
        renglon(
          aLugar(p.lugar),
          `Todo lo que hay en: ${minuscula(B.lugar(p.lugar).camino)}`,
        ),
      )
    );
  };

  const halla = (texto) => [
    B.buscar(texto),
    B.lugares.filter((l) => llano(l.camino).includes(llano(texto))),
  ];
  /* The same, for who hears it and does not see it. */
  const enPalabras = (q) => {
    const texto = q.trim();
    if (!texto) return "";
    const [ps, ls] = halla(texto);
    return ps.length || ls.length
      ? `${[
          ps.length && cuantos(ps.length, "producto", "productos"),
          ls.length && cuantos(ls.length, "lugar", "lugares"),
        ]
          .filter(Boolean)
          .join(" y ")} para «${texto}».`
      : `En casa no hay nada que se llame «${texto}». Puedes apuntarlo en la lista.`;
  };
  /* What answers to a few letters: products, places, and always the way to
     write it on the list as it was written: "sal" is salt, whatever was found. */
  const respuestas = (
    q,
    { verbo = "contar", nivel = 3, otras = false } = {},
  ) => {
    const texto = q.trim();
    if (!texto) return "";
    const [ps, ls] = halla(texto);
    const suyo = propio(texto);
    const ya = B.lista().some(
      (i) => !i.marcado && llano(i.nombre) === llano(texto),
    );
    return (
      (ps.length
        ? seccion(
            "Productos",
            cuantos(ps.length, "producto", "productos"),
            ul(ps.map((p) => fila(p, { verbo, nivel, fin: true }))),
          )
        : "") +
      (ls.length ? seccion("Lugares", "", cantos({ de: ls })) : "") +
      (ps.length || ls.length || otras
        ? ""
        : P.vacio(`En casa no hay nada que se llame «${texto}».`)) +
      (otras
        ? ""
        : ya
          ? dicho(`«${suyo}» está en la lista`, suyo)
          : `<div class="botones">${P.boton(`Apuntar «${suyo}» en la lista`, { hacer: "apuntar", id: suyo, dibujo: "lapiz" })}</div>`)
    );
  };
  /* What the search shows before anything is written, and the verb of its rows:
     each proposal's own. */
  const deBuscar = {
    vacio: () => seccion("Por lugares", "", cantos()),
    verbo: "contar",
  };
  const hallado = (q) =>
    q.trim() ? respuestas(q, { verbo: deBuscar.verbo }) : deBuscar.vacio();
  const buscar = (q) =>
    h1("Buscar") +
    `<form role="search" class="buscador" data-buscar novalidate>${P.campo(
      "Nombre, marca o lugar",
      {
        name: "q",
        value: q,
        dibujo: "lupa",
        atributos:
          'type="search" autocomplete="off" enterkeyhint="search" placeholder="Por ejemplo: leche"',
      },
    )}</form><div id="respuestas" class="respuestas">${hallado(q)}</div>`;

  const productos = () =>
    h1("Productos y precios") +
    seccion("Lo que ha costado la leche", "", P.precios()) +
    seccion(
      "Todos los productos",
      cuantos(B.productos().length, "producto", "productos"),
      ul(
        B.productos().map(
          (p) =>
            `<li class="fila"><div><h3><a href="#/producto/${p.id}">${s(p.nombre)}</a></h3><p class="suave">${s([p.marca, p.categoria].filter(Boolean).join(". "))}</p></div><div class="datos">${P.lugar(p.lugar)}<span>${p.mejor ? `Mejor precio: ${s(p.mejor.precio)} en ${s(p.mejor.tienda)}` : "Sin precios todavía"}</span></div></li>`,
        ),
      ),
    );

  const cuenta = () =>
    h1("Cuenta y casa") +
    `<dl class="pares"><dt>Tú</dt><dd>${s(B.persona.nombre)}</dd><dt>La casa</dt><dd>${s(B.hogar)}</dd></dl>` +
    seccion("Apariencia", "", P.apariencia()) +
    `<div class="botones"><button type="button" class="boton" data-decir="En este prototipo no se cierra la sesión.">Cerrar la sesión</button></div>`;

  const cocina = () =>
    `<div class="de-lejos">${h1("En la cocina")}${porGastar()}${seAcaba({ fuera: true })}</div>`;

  const escanear = () =>
    h1("Escanear un código") +
    `<figure class="visor">${P.icono("codigo")}<figcaption>Aquí se ve la cámara. Pon el código de barras dentro del recuadro.</figcaption></figure>` +
    seccion(
      "En este prototipo no hay cámara",
      "",
      renglones(
        renglon("#/producto/leche", "Hacer como que lee la leche entera"),
        renglon("#/producto/cafe", "Hacer como que lee el café molido"),
      ),
    );

  const noEsta = () =>
    h1("Esto no está") +
    `<p>No hay nada en esta dirección. Puede que se haya borrado.</p>` +
    renglones(renglon("#/", "Volver al principio"));

  const VISTAS = {
    gastar,
    lista,
    compra,
    ticket,
    casa,
    lugar: (r) => lugar(r.arg),
    producto: (r) => producto(r.arg),
    buscar: (r) => buscar(r.q),
    productos,
    cuenta,
    cocina,
    escanear,
  };
  const vista = (r) => (VISTAS[r.nombre] ?? noEsta)(r);

  /* ---- In the page ------------------------------------------------------------------ */

  /* What is open closes before the page is left, with Escape and with the
     browser's Atrás: each open thing is one step of history, and no more. */
  const cierres = new WeakMap();
  const capas = () => history.state?.capas ?? 0;
  const abiertos = () => [
    ...document.querySelectorAll(
      "[data-capa]:not([hidden]), main details[open]",
    ),
  ];
  const cerrar = (el) => {
    if (cierres.has(el)) return cierres.get(el)();
    el.open = false;
    el.querySelector("summary")?.focus();
  };
  let yendo = false;
  const ajustar = () => {
    const n = abiertos().length;
    if (yendo || n === capas()) return;
    if (n > capas()) history.pushState({ ...history.state, capas: n }, "");
    else {
      yendo = true;
      history.go(n - capas());
    }
  };
  addEventListener("popstate", () => {
    yendo = false;
    const a = abiertos();
    while (a.length > capas()) cerrar(a.pop());
  });
  /* `toggle` does not bubble. */
  document.addEventListener("toggle", ajustar, true);
  document.addEventListener("keydown", (e) => {
    const d = e.key === "Escape" && e.target.closest?.("main details[open]");
    if (d) cerrar(d);
  });
  /* Leaving with something open: its step goes first, so that Atrás comes
     back to the page and not to a step of it. */
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href^='#/']");
    if (!a || !capas() || e.button || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    e.preventDefault();
    const href = a.getAttribute("href");
    addEventListener("popstate", () => (location.hash = href), { once: true });
    yendo = true;
    history.go(-capas());
  });

  /* A button that opens a panel beside it, and gives the keyboard back. What
     was written in it stays written while it is closed. */
  const panel = (boton, caja, { alAbrir } = {}) => {
    caja.dataset.capa = "";
    const poner = (abierto) => {
      caja.hidden = !abierto;
      boton.setAttribute("aria-expanded", String(abierto));
      if (abierto)
        (alAbrir?.() ?? caja.querySelector("input, a[href]"))?.focus();
      ajustar();
    };
    const cierra = () => {
      poner(false);
      boton.focus();
    };
    cierres.set(caja, cierra);
    boton.addEventListener("click", () => poner(caja.hidden));
    caja.addEventListener("keydown", (e) => {
      if (e.key === "Escape") cierra();
    });
    caja.querySelector("[data-cerrar]")?.addEventListener("click", cierra);
    return poner;
  };

  /**
   * `hoja`: the <main>. `pinta(ruta)`: its HTML. `aviso`: where what was just
   * done is shown, with its undo. `alPintar(ruta, nueva)`: the rest of the page.
   */
  const montar = ({ hoja, pinta, aviso, alPintar, buscar: suyo = {} }) => {
    Object.assign(deBuscar, suyo);
    P.atender();
    let primera = true;
    /* `que`: a change, or words alone. With little room, and once the page
       where it was done is left (`pasado`), the notice is one line, so that
       its undo stays in sight and takes little: what was done and to what. */
    const BREVE = {
      usar: "Usado",
      guardar: "Guardado",
      mover: "Cambiado de lugar",
      apuntar: "Apuntado",
      resolver: "Confirmado",
      corregir: "Corregido",
      ticket: "Ticket guardado",
      deshacer: "Deshecho",
    };
    const breve = (c) =>
      `${BREVE[c.que] ?? (/vuelve/.test(c.texto) ? "De vuelta a la lista" : "En el carro")}: ${c.nombre}`;
    const avisar = (que, deshacer = true, pasado = false) => {
      const texto = que?.texto ?? que ?? "";
      aviso.toggleAttribute("data-pasado", pasado);
      const dentro = aviso.contains(document.activeElement);
      aviso.innerHTML = P.aviso(texto, { deshacer }).replace(
        /<p>.*<\/p>/,
        `<p><span class="entero">${s(texto)}</span><span class="breve">${s(que?.que ? breve(que) : texto)}</span></p>`,
      );
      aviso.hidden = !texto;
      /* The undo that was pressed is gone: the keyboard stays on what it did. */
      const p = aviso.querySelector("p");
      if (dentro && p) {
        p.tabIndex = -1;
        p.focus();
      }
    };
    /* Where you are, for the tab and for who hears it. */
    const titular = () => {
      const r = ruta();
      const suyo =
        r.nombre === "buscar" && r.q.trim()
          ? `Buscar «${r.q.trim()}»`
          : r.nombre === "lugar"
            ? B.lugar(r.arg === "sin" ? "" : r.arg).camino
            : hoja.querySelector("h1")?.textContent;
      document.title = `${suyo ?? "Stoky"}: Stoky`;
    };
    /* Atrás comes back to the same point: how far down each step was left,
       and the link it was left by. */
    history.scrollRestoration = "manual";
    const alturas = new Map();
    const salidas = new Map();
    let aqui = null;
    const pintar = (nueva) => {
      const r = ruta();
      if (nueva) {
        if (aqui !== null) alturas.set(aqui, scrollY);
        if (!history.state?.n)
          history.replaceState({ ...history.state, n: Math.random() }, "");
        aqui = history.state.n;
        ordenar();
      }
      /* The line of a place opens into its cuts once, on arriving at it. */
      hoja.classList.toggle("corta", nueva && r.nombre === "lugar");
      P.poner(hoja, pinta(r));
      const h = hoja.querySelector("h1");
      h?.setAttribute("tabindex", "-1");
      titular();
      alPintar?.(r, nueva);
      ajustar();
      if (!nueva) return;
      /* The last thing done can still be undone from the next page. */
      avisar(B.ultimos()[0], true, true);
      scrollTo(0, alturas.get(aqui) ?? 0);
      const campo =
        r.nombre === "buscar" && hoja.querySelector("[data-buscar] input");
      const vuelve =
        salidas.has(aqui) &&
        [...hoja.querySelectorAll("a[href]")].find(
          (a) => a.getAttribute("href") === salidas.get(aqui),
        );
      if (vuelve) vuelve.focus({ preventScroll: true });
      else if (campo) {
        campo.focus({ preventScroll: true });
        campo.setSelectionRange(campo.value.length, campo.value.length);
      } else if (!primera) h?.focus({ preventScroll: true });
      if (campo && r.q.trim()) B.decir(enPalabras(r.q));
      primera = false;
    };

    addEventListener("hashchange", () => pintar(true));
    /* Where the finger last came down on the sheet, and when. */
    const toque = { y: 0, t: -Infinity };
    addEventListener(
      "pointerdown",
      (e) =>
        Object.assign(toque, {
          y: e.clientY,
          t: hoja.contains(e.target) ? e.timeStamp : -Infinity,
        }),
      true,
    );
    B.alCambiar((c) => {
      const antes = document.activeElement;
      const suyo = hoja.contains(antes) && antes.closest("button[data-hacer]");
      pintar(false);
      avisar(c, c.que !== "deshacer");
      /* The notice never lies on what was just pressed: the page goes up by
         what it would cover, and no more. */
      const tope = aviso.getBoundingClientRect().top;
      const foco = document.activeElement;
      const pie =
        performance.now() - toque.t < 1000
          ? toque.y + 28
          : hoja.contains(foco)
            ? foco.getBoundingClientRect().bottom
            : 0;
      if (getComputedStyle(aviso).position === "sticky" && pie > tope - 8)
        scrollBy(0, pie - tope + 8);
      /* The button that was pressed is gone and its row says it is done: the
         keyboard stays on that, not on the row that comes after. */
      const ahora = document.activeElement;
      if (
        suyo &&
        !(
          ahora.dataset.hacer === suyo.dataset.hacer &&
          ahora.dataset.id === suyo.dataset.id
        )
      )
        [...hoja.querySelectorAll("[data-hecha]")]
          .find((x) => x.dataset.hecha === suyo.dataset.id)
          ?.focus({ preventScroll: true });
    });

    let porDecir = 0;
    document.addEventListener("submit", (e) => {
      if (e.target.matches("[data-buscar]")) e.preventDefault();
      if (!e.target.matches("[data-apunte]")) return;
      e.preventDefault();
      const campo = e.target.elements.que;
      const texto = campo.value.trim();
      P.fallo(campo, texto ? "" : "Escribe qué hace falta. Por ejemplo: pan.");
      if (!texto) return campo.focus();
      campo.value = "";
      /* "Ya estaba en la lista" changes nothing, and still has to be seen. */
      const resultado = B.apuntar(propio(texto));
      if (/ya estaba/.test(resultado)) avisar(resultado, false);
    });
    document.addEventListener("input", (e) => {
      const campo = e.target;
      if (campo.matches("[data-apunte] input")) P.fallo(campo, "");
      if (!campo.closest?.("[data-buscar]") || !hoja.contains(campo)) return;
      history.replaceState(
        history.state,
        "",
        `#/buscar${campo.value ? `?q=${encodeURIComponent(campo.value)}` : ""}`,
      );
      P.poner(hoja.querySelector("#respuestas"), hallado(campo.value));
      titular();
      /* Heard as well as seen, once the writing stops. */
      clearTimeout(porDecir);
      porDecir = setTimeout(() => B.decir(enPalabras(campo.value)), 600);
    });
    document.addEventListener("change", (e) => {
      if (!e.target.matches("[data-ticket]")) return;
      location.hash = "#/ticket";
      B.decir("Ticket leído. Revisa las líneas antes de guardarlo.");
    });
    document.addEventListener("click", (e) => {
      const dice = e.target.closest("[data-decir]");
      if (dice) {
        B.decir(dice.dataset.decir);
        avisar(dice.dataset.decir, false);
      }
      const mete = e.target.closest("button[data-hacer='meter']");
      if (mete) {
        const { id, cuanto } = mete.dataset;
        guardados.set(id, redondo(B.producto(id).stock + Number(cuanto)));
        B.guardar(id, Number(cuanto));
      }
      const sale = e.target.closest("a[href^='#/']");
      if (sale && hoja.contains(sale))
        salidas.set(aqui, sale.getAttribute("href"));
      if (e.target.closest("a.salto")) {
        e.preventDefault();
        hoja.focus();
      }
    });
    pintar(true);
    return { avisar, pintar };
  };

  window.HOJAS = {
    ruta,
    aLugar,
    llano,
    cuantos,
    h1,
    ul,
    seccion,
    fila,
    renglon,
    renglones,
    canto,
    cantos,
    notaLugar,
    apunte,
    porGastar,
    seAcaba,
    laLista,
    lista,
    compra,
    comprado,
    marcoLugar,
    respuestas,
    buscar,
    vista,
    panel,
    ajustar,
    montar,
  };
})();
