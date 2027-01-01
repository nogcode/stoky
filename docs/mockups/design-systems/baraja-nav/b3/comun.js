/* What is not the idea itself: how big the screen is in letters, the trial with
   twenty places, and the barcode and the receipt, which only pretend. */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;

  /* `?veinte=1`: the same house with nine places more. */
  if (new URLSearchParams(location.search).has("veinte")) {
    const mas = [
      ["galeria", "Galería", "oros", "armario"],
      ["bodega", "Bodega", "oros", "galleta"],
      ["neveragaraje", "Nevera del garaje", "copas", "jarra", "garaje"],
      ["aseo", "Aseo", "espadas", "banera"],
      ["arcon", "Arcón", "espadas", "hielo"],
      ["terraza", "Terraza", "bastos", "escoba"],
      ["altillo", "Altillo del pasillo", "bastos", "escoba"],
      ["despacho", "Despacho", "comodin", "CP"],
      ["coche", "Maletero del coche", "comodin", "CP"],
    ].map(([id, nombre, palo, dibujo, padre = null]) => ({
      id,
      nombre,
      camino: padre
        ? `${B.lugar(padre).nombre}, ${nombre.toLowerCase()}`
        : nombre,
      padre,
      palo,
      dibujo,
    }));
    const antes = B.lugar;
    B.lugares = [...B.lugares.slice(0, -1), ...mas, B.lugares.at(-1)];
    B.lugar = (id) => mas.find((l) => l.id === id) ?? antes(id);
  }

  /* In letters and not in points: large text gets a smaller screen's design.
     `minima` has no height for anything fixed; `tumbado` has one line for it. */
  const talla = () => {
    const letra = parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );
    const ancho = innerWidth / letra;
    const alto = innerHeight / letra;
    if (alto < 36) return ancho < 50 ? "minima" : "tumbado";
    return ancho < 44
      ? "movil"
      : ancho < 68
        ? "tablet"
        : ancho < 86
          ? "ancha"
          : "mesa";
  };
  const alMedir = (fn) => {
    let ancho = 0;
    const medir = () => {
      /* The phone's own keyboard takes half the height: that is no other screen. */
      const escribe = document.activeElement?.matches(
        "input:not([type=radio], [type=checkbox])",
      );
      if (escribe && innerWidth === ancho) return;
      ancho = innerWidth;
      const t = talla();
      if (document.documentElement.dataset.talla === t) return;
      document.documentElement.dataset.talla = t;
      fn(t);
    };
    addEventListener("resize", medir);
    medir();
  };

  /* Things of the list already ticked, with how much of each. */
  const delCarro = () =>
    B.lista()
      .filter((i) => i.marcado && B.producto(i.id))
      .map((i) => ({
        ...B.producto(i.id),
        trae: parseFloat(i.cantidad.replace(",", ".")) || 1,
      }));

  const ticket = (nivel) => {
    const { pendientes: n, guardado, lineas } = B.ticket;
    const falta =
      n === 1
        ? "Antes hay que resolver 1 línea."
        : `Antes hay que resolver ${n} líneas.`;
    return `${P.resumenTicket()}<ul>${lineas.map((l) => P.lineaTicket(l, { nivel })).join("")}</ul><div class="botones">${P.boton(guardado ? "Ya está guardado en casa" : "Guardar todo en casa", { hacer: "guardarTicket", clase: "lleno", atributos: n || guardado ? "disabled" : "" })}</div>${n ? `<p class="suave">${falta}</p>` : ""}`;
  };

  const cosas = (n) =>
    n ? `${n} ${n === 1 ? "cosa" : "cosas"}` : "Nada guardado";

  window.COMUN = { alMedir, delCarro, ticket, cosas };
})();
