/**
 * The sheets: what is inside each destination, the same in f1, f2 and f3, so
 * that what differs between the three is only how one gets about. Each folder
 * carries its own copy. Loaded after `piezas.js`; says nothing of bars or menus.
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
    const u = B.urgentes().filter((p) => p.caducaEn <= solo);
    return seccion(
      solo === Infinity ? "Caduca esta semana" : "No puede esperar",
      u.length ? "Lo primero, arriba" : "",
      u.length
        ? ul(u.map((p) => fila(p, { verbo: "usar" })))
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
    const f = B.faltan().filter((p) => !fuera || !enLista.has(p.id));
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
    const l = B.lista();
    orden = [...l.filter((i) => !i.marcado), ...l.filter((i) => i.marcado)].map(
      (i) => i.id,
    );
  };
  const laLista = () => {
    const l = B.lista();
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
  const compra = ({ titulo = "Traigo la compra" } = {}) => {
    const t = B.ticket;
    const comprado = B.lista()
      .filter((i) => i.marcado)
      .map((i) => B.producto(i.id))
      .filter(Boolean);
    const sin = [
      ...comprado,
      ...B.faltan().filter((p) => !comprado.some((c) => c.id === p.id)),
    ];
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
        ul(sin.map((p) => fila(p, { verbo: "guardar" }))) +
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
      ul(t.lineas.map((l) => P.lineaTicket(l, { nivel: 2 }))) +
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

  const producto = (id) => {
    const p = B.producto(id);
    if (!p) return noEsta();
    return (
      `<div data-fin="${p.id}">${P.ficha(p, { nivel: 1 })}</div>` +
      (p.id === "leche" ? seccion("Lo que ha costado", "", P.precios()) : "") +
      renglones(
        renglon(
          aLugar(p.lugar),
          `Todo lo que hay en: ${minuscula(B.lugar(p.lugar).camino)}`,
        ),
      )
    );
  };

  /* What answers to a few letters: products, places, and the way to write it
     on the list when it is none of them. */
  const respuestas = (
    q,
    { verbo = "contar", nivel = 3, otras = false } = {},
  ) => {
    const texto = q.trim();
    if (!texto) return "";
    const ps = B.buscar(texto);
    const ls = B.lugares.filter((l) => llano(l.camino).includes(llano(texto)));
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
      (ps.length || otras
        ? ""
        : `<div class="botones">${P.boton(`Apuntar «${texto}» en la lista`, { hacer: "apuntar", id: texto, dibujo: "lapiz" })}</div>`)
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

  /* A button that opens a panel beside it, and gives the keyboard back. */
  const panel = (boton, caja, { alAbrir } = {}) => {
    const poner = (abierto) => {
      caja.hidden = !abierto;
      boton.setAttribute("aria-expanded", String(abierto));
      if (abierto) (alAbrir?.() ?? caja.querySelector("input"))?.focus();
    };
    boton.addEventListener("click", () => poner(caja.hidden));
    caja.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      poner(false);
      boton.focus();
    });
    caja.querySelector("[data-cerrar]")?.addEventListener("click", () => {
      poner(false);
      boton.focus();
    });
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
    const avisar = (texto, deshacer = true) => {
      const dentro = aviso.contains(document.activeElement);
      aviso.innerHTML = P.aviso(texto, { deshacer });
      aviso.hidden = !texto;
      /* The undo that was pressed is gone: the keyboard stays on what it did. */
      const p = aviso.querySelector("p");
      if (dentro && p) {
        p.tabIndex = -1;
        p.focus();
      }
    };
    const pintar = (nueva) => {
      const r = ruta();
      if (nueva) ordenar();
      /* The line of a place opens into its cuts once, on arriving at it. */
      hoja.classList.toggle("corta", nueva && r.nombre === "lugar");
      P.poner(hoja, pinta(r));
      const h = hoja.querySelector("h1");
      h?.setAttribute("tabindex", "-1");
      document.title = `${h?.textContent ?? "Stoky"}: Stoky`;
      alPintar?.(r, nueva);
      if (!nueva) return;
      avisar("");
      scrollTo(0, 0);
      const campo =
        r.nombre === "buscar" && hoja.querySelector("[data-buscar] input");
      if (campo) {
        campo.focus();
        campo.setSelectionRange(campo.value.length, campo.value.length);
      } else if (!primera) h?.focus({ preventScroll: true });
      primera = false;
    };

    addEventListener("hashchange", () => pintar(true));
    B.alCambiar((c) => {
      pintar(false);
      avisar(c.texto, c.que !== "deshacer");
    });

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
      const dicho = B.apuntar(texto);
      if (/ya estaba/.test(dicho)) avisar(dicho, false);
    });
    document.addEventListener("input", (e) => {
      const campo = e.target;
      if (campo.matches("[data-apunte] input")) P.fallo(campo, "");
      if (!campo.closest?.("[data-buscar]") || !hoja.contains(campo)) return;
      history.replaceState(
        null,
        "",
        `#/buscar${campo.value ? `?q=${encodeURIComponent(campo.value)}` : ""}`,
      );
      P.poner(hoja.querySelector("#respuestas"), hallado(campo.value));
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
    marcoLugar,
    respuestas,
    buscar,
    vista,
    panel,
    montar,
  };
})();
