/**
 * De fuera adentro: the application is the house. One goes in through a place
 * to what it holds, and the foot always says the way back out.
 */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const H = window.HOJAS;
  const $ = (s) => document.querySelector(s);

  $("#abre-apunte").innerHTML = `${P.icono("lapiz")}Apuntar`;
  $("#apunte").innerHTML =
    H.apunte("Apuntar en la lista", "Añadir") +
    `<button type="button" class="boton llano" data-cerrar>Cerrar</button>`;
  const apuntar = H.panel($("#abre-apunte"), $("#apunte"));

  /* The place a sheet is in, and the places that hold it, from the outside in. */
  const lugarDe = (r) => {
    if (r.nombre === "lugar") return B.lugar(r.arg === "sin" ? "" : r.arg);
    const p = r.nombre === "producto" && B.producto(r.arg);
    return p ? B.lugar(p.lugar) : null;
  };
  const cadena = (l) =>
    l ? [...(l.padre ? cadena(B.lugar(l.padre)) : []), l] : [];
  const camino = (r) => {
    const casa = ["#/", "La casa"];
    const lugares = cadena(lugarDe(r)).map((l) => [H.aLugar(l.id), l.nombre]);
    if (r.nombre === "") return [];
    if (r.nombre === "lugar") return [casa, ...lugares.slice(0, -1)];
    if (r.nombre === "producto") return [casa, ...lugares];
    if (r.nombre === "ticket" || r.nombre === "escanear")
      return [casa, ["#/compra", "Traigo la compra"]];
    return [casa];
  };

  /* The whole house in one list: first what is done every day, then the places
     in the order of the deck, then what is seldom wanted. */
  const indice = (r) => {
    const quedan = B.lista().filter((i) => !i.marcado).length;
    const semana = B.urgentes().length;
    const l = lugarDe(r);
    return (
      H.renglones(
        H.renglon(
          "#/buscar",
          "Buscar",
          "Por nombre, marca o lugar",
          "lupa",
          r.nombre === "buscar",
        ),
        H.renglon(
          "#/lista",
          "La lista de la compra",
          quedan ? `Quedan ${quedan} por coger` : "Está todo cogido",
          "cesta",
          r.nombre === "lista",
        ),
        H.renglon(
          "#/compra",
          "Traigo la compra",
          "Con ticket, con código o a mano",
          "ticket",
          /^(compra|ticket|escanear)$/.test(r.nombre),
        ),
        H.renglon(
          "#/gastar",
          "Hay que gastar",
          semana
            ? `${H.cuantos(semana, "cosa caduca", "cosas caducan")} esta semana`
            : "Nada caduca esta semana",
          "reloj",
          r.nombre === "gastar",
        ),
      ) +
      `<h2 class="rotulo-lista">Lugares</h2>` +
      H.cantos({ actual: l?.id ?? null }) +
      H.renglones(
        H.renglon(
          "#/productos",
          "Productos y precios",
          "",
          "lista",
          r.nombre === "productos",
        ),
        H.renglon(
          "#/cocina",
          "La cocina, de lejos",
          "",
          "olla",
          r.nombre === "cocina",
        ),
        H.renglon(
          "#/cuenta",
          "Cuenta y apariencia",
          "",
          "persona",
          r.nombre === "cuenta",
        ),
      )
    );
  };

  const portada = (r) =>
    H.h1(B.hogar) +
    `<div class="en-estrecha">${H.porGastar({ solo: 0 })}${indice(r)}</div>` +
    `<div class="en-ancha">${H.porGastar()}${H.seAcaba()}</div>`;
  /* With room, a product is read beside the place it is kept in. */
  const producto = (r) => {
    const p = B.producto(r.arg);
    if (!p) return H.vista(r);
    const lugar = H.marcoLugar(p.lugar, { nivel: 2 }).replace(
      `href="#/producto/${p.id}"`,
      `href="#/producto/${p.id}" aria-current="true"`,
    );
    return `<div class="dos"><div class="al-lado recinto">${lugar}</div><div class="recinto">${H.vista(r)}</div></div>`;
  };
  const pinta = (r) =>
    r.nombre === ""
      ? portada(r)
      : r.nombre === "producto"
        ? producto(r)
        : H.vista(r);

  H.montar({
    hoja: $("#hoja"),
    aviso: $("#hecho"),
    pinta,
    alPintar(r, nueva) {
      const l = lugarDe(r);
      const pasos = camino(r);
      const aqui = $("#hoja h1")?.textContent ?? "";
      $("#pie").dataset.palo = l ? l.palo : "ninguno";
      $("#pie").classList.toggle("corta", nueva && Boolean(l));
      $("#pinta-pie").outerHTML =
        `<span id="pinta-pie">${l ? P.pinta(l.id, "pie") : '<span class="pinta pie" aria-hidden="true"><i></i></span>'}</span>`;
      P.poner(
        $("#camino"),
        pasos
          .map(
            ([href, texto], i) =>
              `<li>${i ? P.icono("derecha", "sep") : ""}<a href="${href}">${i ? "" : P.icono("casa")}${P.seguro(texto)}</a></li>`,
          )
          .join("") +
          `<li class="aqui" aria-current="page">${pasos.length ? P.icono("derecha", "sep") : P.icono("casa")}<span>${P.seguro(pasos.length ? aqui : "La casa")}</span></li>`,
      );
      P.poner($("#la-casa"), indice(r));
      if (nueva) apuntar(false);
    },
  });

  const pie = $("#pie");
  const medir = () =>
    document.documentElement.style.setProperty(
      "--pie",
      `${getComputedStyle(pie).position === "fixed" ? pie.offsetHeight : 0}px`,
    );
  new ResizeObserver(medir).observe(pie);
  addEventListener("resize", medir);
  medir();
})();
