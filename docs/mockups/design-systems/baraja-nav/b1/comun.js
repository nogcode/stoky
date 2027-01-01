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

  /* In letters and not in points: large text gets a smaller screen's design. */
  const talla = () => {
    const letra = parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );
    const ancho = innerWidth / letra;
    const alto = innerHeight / letra;
    if (ancho < 44) return alto < 36 ? "minima" : "movil";
    if (alto < 36) return ancho < 50 ? "minima" : "tumbado";
    return ancho < 80 ? "tablet" : "mesa";
  };
  const alMedir = (fn) => {
    const medir = () => {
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

  const ticket = (nivel) =>
    `${P.resumenTicket()}<ul>${B.ticket.lineas.map((l) => P.lineaTicket(l, { nivel })).join("")}</ul><div class="botones">${P.boton(B.ticket.guardado ? "Ya está guardado en casa" : "Guardar todo en casa", { hacer: "guardarTicket", clase: "lleno", atributos: B.ticket.pendientes || B.ticket.guardado ? "disabled" : "" })}</div>${B.ticket.pendientes ? `<p class="suave">Antes hay que resolver ${B.ticket.pendientes} líneas.</p>` : ""}`;

  const enfocar = (el) => {
    if (!el) return;
    if (!el.matches("a,button,input")) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  };
  const cosas = (n) => (n === 1 ? "1 cosa" : `${n} cosas`);

  /* Only what has changed something can be undone. */
  const aviso = (texto) =>
    P.aviso(texto, { deshacer: B.ultimos()[0]?.texto === texto });

  window.COMUN = { aviso, alMedir, delCarro, ticket, enfocar, cosas };
})();
