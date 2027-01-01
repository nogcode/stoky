/**
 * Dicho y hecho: five verbs, always in sight, held as a hand of five cards.
 * Each one deals the same deck in the order that verb wants, and every row
 * does it with one touch.
 */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const H = window.HOJAS;
  const $ = (s) => document.querySelector(s);

  /* Four go, and one does: writing on the list never takes you away. */
  const VERBOS = [
    ["", "Usar", "olla"],
    ["guardar", "Guardar", "balda"],
    [null, "Apuntar", "lapiz"],
    ["comprar", "Comprar", "cesta"],
    ["buscar", "Buscar", "lupa"],
  ];
  /* Under which verb each sheet is. */
  const DE = {
    "": "",
    gastar: "",
    cocina: "",
    guardar: "guardar",
    compra: "guardar",
    ticket: "guardar",
    escanear: "guardar",
    comprar: "comprar",
    lista: "comprar",
    buscar: "buscar",
    casa: "buscar",
    lugar: "buscar",
    producto: "buscar",
    productos: "buscar",
  };
  /* What waits under each verb, as the number in the corner of a card: how
     many, of what, what to say when there is none, and what is only heard. */
  const ESPERA = {
    "": () => {
      const u = B.urgentes();
      const ya = u.filter((p) => p.caducaEn <= 0).length;
      return [
        u.length,
        "por gastar",
        "nada corre prisa",
        ya ? `, ${ya} no ${ya === 1 ? "puede" : "pueden"} esperar` : "",
      ];
    },
    guardar: () => [H.comprado().length, "por guardar", "la compra"],
    comprar: () => [
      B.lista().filter((i) => !i.marcado).length,
      "por coger",
      B.lista().length ? "todo en el carro" : "la lista",
    ],
    buscar: () => [0, "", "por nombre o lugar"],
  };

  $("#casa-de").innerHTML = `${P.marca()}<span>${P.seguro(B.hogar)}</span>`;
  $("#quien").innerHTML = `${P.icono("persona")}Cuenta`;
  $("#verbos").innerHTML = VERBOS.map(([ruta, nombre, dibujo]) => {
    const cara = `${P.icono(dibujo)}<span>${nombre}</span>`;
    return ruta === null
      ? `<li><button type="button" id="abre-apunte" aria-expanded="false" aria-controls="apunte">${cara}<small>${P.oido(". ")}<span>en la lista</span></small></button></li>`
      : `<li><a href="#/${ruta}" data-verbo="${ruta}">${cara}<small></small></a></li>`;
  }).join("");
  $("#abre-verbos").innerHTML = `${P.icono("carta")}<span>Qué hacer</span>`;
  $("#apunte").innerHTML =
    H.apunte("Apuntar en la lista", "Añadir") +
    `<button type="button" class="boton llano" data-cerrar>Cerrar</button>`;
  const apuntar = H.panel($("#abre-apunte"), $("#apunte"));
  const mano = H.panel($("#abre-verbos"), $("#verbos"));

  /* The bar takes its own room at the foot: nothing is ever under it. */
  const zocalo = $(".zocalo");
  const medir = () =>
    document.documentElement.style.setProperty(
      "--pie",
      `${getComputedStyle(zocalo).position === "fixed" ? zocalo.offsetHeight : 0}px`,
    );

  /* When five words do not fit side by side the hand is gathered into a pack
     of one line: «Qué hacer» fans it out, and «Apuntar» stays beside it. */
  const ul = $("#verbos");
  const apunta = $("#abre-apunte");
  const suSitio = apunta.parentElement;
  const recoger = (si) => {
    zocalo.toggleAttribute("data-mazo", si);
    $("#abre-verbos").hidden = !si;
    $("#abre-verbos").setAttribute("aria-expanded", "false");
    (si ? ul.parentElement : suSitio).append(apunta);
    ul.hidden = si;
    if (si) ul.dataset.capa = "";
    else delete ul.dataset.capa;
  };
  const caben = () => {
    const linea = $("#apunte");
    const abierta = !linea.hidden;
    linea.hidden = true;
    recoger(false);
    /* The drawing and the word of each card, clear of its edges. */
    const holgada = (x) => {
      const c = x.getBoundingClientRect();
      return [...x.children].slice(0, 2).every((h) => {
        const r = h.getBoundingClientRect();
        return r.left >= c.left + 2 && r.right <= c.right - 2;
      });
    };
    if (
      getComputedStyle(zocalo).position === "fixed" &&
      ![...ul.querySelectorAll("a, button")].every(holgada)
    )
      recoger(true);
    linea.hidden = !abierta;
    H.ajustar();
    medir();
  };
  /* Until it is measured, the hand is whole and is not something open. */
  recoger(false);
  const usar = () =>
    H.h1("Usar") +
    H.porGastar() +
    H.renglones(
      H.renglon(
        "#/buscar",
        "He usado otra cosa",
        "Búscala por su nombre o por su lugar",
        "lupa",
      ),
      H.renglon(
        "#/cocina",
        "Verlo de lejos",
        "Con letra grande, para la cocina",
        "olla",
      ),
    );

  /* The way back out of a sheet that hangs from another. */
  const vuelta = (r) => {
    if (r.nombre === "producto") {
      const p = B.producto(r.arg);
      return p
        ? [H.aLugar(p.lugar), B.lugar(p.lugar).nombre]
        : ["#/buscar", "Buscar"];
    }
    if (r.nombre === "lugar") {
      const l = B.lugar(r.arg === "sin" ? "" : r.arg);
      return l.padre
        ? [H.aLugar(l.padre), B.lugar(l.padre).nombre]
        : ["#/buscar", "Buscar"];
    }
    return {
      productos: ["#/buscar", "Buscar"],
      ticket: ["#/guardar", "Guardar"],
      escanear: ["#/guardar", "Guardar"],
      cocina: ["#/", "Usar"],
    }[r.nombre];
  };
  const SUYAS = {
    "": usar,
    gastar: usar,
    guardar: () => H.compra({ titulo: "Guardar" }),
    compra: () => H.compra({ titulo: "Guardar" }),
    comprar: () => H.lista({ titulo: "Comprar", campo: false }),
    lista: () => H.lista({ titulo: "Comprar", campo: false }),
  };
  const pinta = (r) => {
    const v = vuelta(r);
    return (
      (v
        ? `<a class="atras" href="${v[0]}">${P.icono("izquierda")}${v[1]}</a>`
        : "") + (SUYAS[r.nombre] ?? H.vista)(r)
    );
  };

  /* The place a sheet is of: its pinta goes on the edge of the table. */
  const lugarDe = (r) =>
    r.nombre === "lugar"
      ? B.lugar(r.arg === "sin" ? "" : r.arg)
      : r.nombre === "producto" && B.producto(r.arg)
        ? B.lugar(B.producto(r.arg).lugar)
        : null;
  const canto = $("#canto");
  const vestir = (r, nueva) => {
    const l = lugarDe(r);
    const suyo = l ? l.id || "sin" : "";
    if (canto.dataset.lugar !== suyo) {
      canto.dataset.lugar = suyo;
      canto.dataset.palo = l?.palo ?? "";
      canto.innerHTML = l
        ? P.pinta(l.id, "pie")
        : '<span class="pinta pie"><i></i></span>';
    }
    canto.classList.toggle("corta", nueva && Boolean(l));
  };

  /* The hand: the card that is played comes out of the row, and each says in
     its corner what waits under it, filled when some of it cannot wait. */
  const antes = {};
  const repartir = (r) => {
    for (const a of document.querySelectorAll("[data-verbo]")) {
      const v = a.dataset.verbo;
      const mio = DE[r.nombre] === v;
      if (mio)
        a.setAttribute(
          "aria-current",
          a.getAttribute("href") === `#/${r.nombre}` ? "page" : "true",
        );
      else a.removeAttribute("aria-current");
      const [n, que, nada, oido = ""] = ESPERA[v]();
      a.querySelector("small").innerHTML =
        P.oido(". ") +
        (n
          ? `<b class="${oido ? "ya" : ""} ${v in antes && antes[v] !== n ? "recien" : ""}">${n}</b> <span>${que}</span>${P.oido(oido)}`
          : `<span>${nada}</span>`);
      antes[v] = n;
    }
  };

  const alLado = $("#al-lado");
  H.montar({
    hoja: $("#hoja"),
    aviso: $("#hecho"),
    pinta,
    buscar: {
      vacio: () =>
        H.seccion("Por lugares", "", H.cantos()) +
        H.renglones(
          H.renglon(
            "#/productos",
            "Todos los productos y sus precios",
            "",
            "lista",
          ),
        ),
    },
    alPintar(r, nueva) {
      repartir(r);
      vestir(r, nueva);
      $("#quien").toggleAttribute("aria-current", r.nombre === "cuenta");
      if (nueva) {
        apuntar(false);
        if (zocalo.hasAttribute("data-mazo")) mano(false);
      }
      /* With room to spare, the list stays beside whatever is being done. */
      alLado.hidden = DE[r.nombre] === "comprar";
      P.poner(alLado, `<h2>La lista de la compra</h2>${H.laLista()}`);
    },
  });

  new ResizeObserver(medir).observe(zocalo);
  addEventListener("resize", caben);
  document.addEventListener("ajustes", caben);
  document.fonts?.ready.then(caben);
  caben();
})();
