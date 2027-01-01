/**
 * Dilo: one line to write on, always at the foot. Two or three letters bring
 * the product, the place or the screen, each with what can be done to it; and
 * what is not in the house goes on the list from the same line.
 */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const H = window.HOJAS;
  const $ = (s) => document.querySelector(s);

  /* Every destination as somebody would ask for it, and the other words
     people use for the same thing. */
  const FRASES = [
    [
      "#/lista",
      "La lista de la compra",
      "comprar tienda super falta apuntar",
      "cesta",
    ],
    [
      "#/gastar",
      "Lo que hay que gastar",
      "caduca caducar comer usar cenar acaba",
      "reloj",
    ],
    [
      "#/compra",
      "Traigo la compra",
      "ticket tique recibo foto guardar codigo barras escanear",
      "ticket",
    ],
    [
      "#/casa",
      "La casa, lugar por lugar",
      "lugares sitios donde habitaciones",
      "casa",
    ],
    [
      "#/productos",
      "Productos y precios",
      "catalogo cuesta barato caro todo",
      "lista",
    ],
    ["#/cocina", "La cocina, de lejos", "grande tablet encimera letra", "olla"],
    [
      "#/cuenta",
      "Cuenta, casa y apariencia",
      "ajustes tema oscuro claro tipografia paleta sesion salir",
      "persona",
    ],
  ];
  const nota = (href) => {
    const quedan = B.lista().filter((i) => !i.marcado).length;
    const ya = B.urgentes().filter((p) => p.caducaEn <= 0);
    return {
      "#/lista": quedan ? `Quedan ${quedan} por coger` : "Está todo cogido",
      "#/gastar": ya.length
        ? `${ya.map((p, i) => (i ? p.nombre.toLowerCase() : p.nombre)).join(" y ")}, ya`
        : "Nada que no pueda esperar",
      "#/compra": "Con ticket, con código o a mano",
      "#/casa": H.cuantos(B.lugares.length, "lugar", "lugares"),
    }[href];
  };
  const frases = (r, cuales = FRASES) =>
    H.renglones(
      ...cuales.map(([href, texto, , dibujo]) =>
        H.renglon(
          href,
          texto,
          nota(href) ?? "",
          dibujo,
          r && href === `#/${r.nombre}`,
        ),
      ),
    );

  $("#inicio").innerHTML = `${P.icono("casa")}Inicio`;
  $("#linea").innerHTML = P.campo("Busca o apunta", {
    name: "q",
    dibujo: "lupa",
    atributos:
      'type="search" autocomplete="off" enterkeyhint="search" placeholder="leche, baño, pilas"',
  });
  const campo = $("#linea").elements.q;
  const caja = $("#contesta");

  /* What the line answers: screens first, then what the house has, then the
     way to write it on the list. */
  const contestar = () => {
    const q = campo.value.trim();
    const llano = H.llano(q);
    const van = FRASES.filter(([, texto, mas]) =>
      H.llano(`${texto} ${mas}`)
        .split(/[\s,]+/)
        .some((palabra) => llano.length > 1 && palabra.startsWith(llano)),
    );
    const tema =
      /^(osc|cla|tem)/.test(llano) && llano.length > 2
        ? `<div class="botones">${["dark", "light"]
            .filter((t) => t !== document.documentElement.dataset.theme)
            .map(
              (t) =>
                `<button type="button" class="boton" data-tema="${t}">Poner el tema ${t === "dark" ? "oscuro" : "claro"}</button>`,
            )
            .join("")}</div>`
        : "";
    caja.hidden = !q;
    P.poner(
      caja,
      q
        ? `<div class="contesta-cab"><p class="rotulo">Para «${P.seguro(q)}»</p><button type="button" class="boton llano" data-cerrar>Cerrar</button></div>` +
            tema +
            (van.length ? frases(null, van) : "") +
            H.respuestas(q, {
              verbo: "apuntar",
              otras: Boolean(tema || van.length),
            })
        : "",
    );
  };
  const callar = () => {
    campo.value = "";
    contestar();
  };
  campo.addEventListener("input", contestar);
  $("#linea").addEventListener("submit", (e) => e.preventDefault());
  $("#pie").addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !campo.value) return;
    callar();
    campo.focus();
  });
  caja.addEventListener("click", (e) => {
    const tema = e.target.closest("[data-tema]")?.dataset.tema;
    if (tema) {
      window.Ajustes.aplicar({ tema });
      B.decir(`Tema ${tema === "dark" ? "oscuro" : "claro"}.`);
      contestar();
    }
    if (e.target.closest("[data-cerrar]")) {
      callar();
      campo.focus();
    }
  });

  const inicio = () =>
    H.h1(B.hogar) +
    `<div class="en-estrecha">${frases(null)}</div>` +
    H.porGastar() +
    `<div class="en-ancha">${H.seAcaba()}</div>`;

  H.montar({
    hoja: $("#hoja"),
    aviso: $("#hecho"),
    pinta: (r) =>
      r.nombre === "" || r.nombre === "buscar" ? inicio() : H.vista(r),
    alPintar(r, nueva) {
      $("#inicio").toggleAttribute("aria-current", r.nombre === "");
      P.poner($("#frases"), frases(r));
      if (!nueva) return contestar();
      callar();
      /* "Buscar", wherever a sheet says it, is this line. */
      if (r.nombre !== "buscar") return;
      history.replaceState(null, "", "#/");
      campo.focus();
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
