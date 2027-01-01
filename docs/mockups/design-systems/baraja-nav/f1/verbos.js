/**
 * Dicho y hecho: five verbs, always in sight. Each one deals the same deck in
 * the order that verb wants, and every row does it with one touch.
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

  $("#casa-de").innerHTML = `${P.marca()}<span>${P.seguro(B.hogar)}</span>`;
  $("#quien").innerHTML = `${P.icono("persona")}Cuenta`;
  $("#verbos").innerHTML = VERBOS.map(([ruta, nombre, dibujo]) =>
    ruta === null
      ? `<li><button type="button" id="abre-apunte" aria-expanded="false" aria-controls="apunte">${P.icono(dibujo)}<span>${nombre}</span></button></li>`
      : `<li><a href="#/${ruta}" data-verbo="${ruta}">${P.icono(dibujo)}<span>${nombre}</span></a></li>`,
  ).join("");
  $("#apunte").innerHTML =
    H.apunte("Apuntar en la lista", "Añadir") +
    `<button type="button" class="boton llano" data-cerrar>Cerrar</button>`;
  const apuntar = H.panel($("#abre-apunte"), $("#apunte"));

  const usar = () =>
    H.h1("Usar") +
    H.porGastar() +
    H.renglones(
      H.renglon("#/buscar", "He usado otra cosa", "Búscala por su nombre o por su lugar", "lupa"),
      H.renglon("#/cocina", "Verlo de lejos", "Con letra grande, para la cocina", "olla"),
    );

  /* The way back out of a sheet that hangs from another. */
  const vuelta = (r) => {
    if (r.nombre === "producto") {
      const p = B.producto(r.arg);
      return p ? [H.aLugar(p.lugar), B.lugar(p.lugar).nombre] : ["#/buscar", "Buscar"];
    }
    if (r.nombre === "lugar") {
      const l = B.lugar(r.arg === "sin" ? "" : r.arg);
      return l.padre ? [H.aLugar(l.padre), B.lugar(l.padre).nombre] : ["#/buscar", "Buscar"];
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
      (v ? `<a class="atras" href="${v[0]}">${P.icono("izquierda")}${v[1]}</a>` : "") +
      (SUYAS[r.nombre] ?? H.vista)(r)
    );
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
          H.renglon("#/productos", "Todos los productos y sus precios", "", "lista"),
        ),
    },
    alPintar(r, nueva) {
      for (const a of document.querySelectorAll("[data-verbo]")) {
        const mio = DE[r.nombre] === a.dataset.verbo;
        if (mio) a.setAttribute("aria-current", a.getAttribute("href") === `#/${r.nombre}` ? "page" : "true");
        else a.removeAttribute("aria-current");
      }
      $("#quien").toggleAttribute("aria-current", r.nombre === "cuenta");
      if (nueva) apuntar(false);
      /* With room to spare, the list stays beside whatever is being done. */
      alLado.hidden = DE[r.nombre] === "comprar";
      P.poner(alLado, `<h2>La lista de la compra</h2>${H.laLista()}`);
    },
  });

  /* The bar takes its own room at the foot: nothing is ever under it. */
  const pie = $(".zocalo");
  const medir = () =>
    document.documentElement.style.setProperty(
      "--pie",
      `${getComputedStyle(pie).position === "fixed" ? pie.offsetHeight : 0}px`,
    );
  new ResizeObserver(medir).observe(pie);
  addEventListener("resize", medir);
  medir();
})();
