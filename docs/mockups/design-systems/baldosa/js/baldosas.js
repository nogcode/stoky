/**
 * The tiles, and the row they are laid in.
 *
 * One tile, one unit: a flat glaze with the thing drawn on it. A place with
 * nothing in it is an outline holding the pale shape of what goes there.
 */
window.BALDOSA = (() => {
  const { round, ceil, max, min } = Math;

  /**
   * 32-unit grid. `f` is the drawing, `t` and `tl` are cut out of it in the
   * colour of the tile, never thinner than 2.5 so that they hold at 28px.
   * By product, by category for the rest, and a box for a category nobody drew.
   */
  const FIGURAS = {
    leche: `<path class="f" d="M10 1h13v4H10zM10 6.500h12L26 14v17H6V14z"/><path class="t" d="M6 13.500h20V16H6zM16 19c2 2.700 3.200 4.200 3.200 6a3.200 3.200 0 0 1-6.400 0c0-1.800 1.200-3.300 3.200-6z"/>`,
    yogur: `<path class="f" d="M5 8h22v4H5zM7 14h18l-2.500 15h-13z"/><path class="f" d="M17 7l6-6 2.200 2.200L21.400 7z"/>`,
    huevos: `<path class="f" d="M16 2c6 0 10 9 10 16a10 11 0 0 1-20 0C6 11 10 2 16 2z"/><path class="tl" d="M11 17c0-4 1.500-7 3.500-9"/>`,
    espinacas: `<path class="f" d="M30 2c1 12-2 20-9 22-4 1-7 0-9-2l-8 8.500-2.500-2.500L10 20c-2-3-2-6 0-9C13 5 20 2 30 2z"/><path class="tl" d="M24 8L11 21M18.500 13.500V8.500M18.500 13.500l6 .2M14.500 17.500v-4.300M14.500 17.500l5.500.3"/>`,
    pollo: `<path class="f" d="M19 2c7 0 11 5 11 11 0 7-6 11-13 11l-5 .5-3 3a3.300 3.300 0 1 1-5-.5 3.300 3.300 0 1 1 .5-5l3-3 .5-5C8 7 12 2 19 2z"/><path class="tl" d="M14 12c.5-3 2.500-5 5.500-5.500"/>`,
    queso: `<path class="f" d="M2 15L21 4c5 1 9 5 9 11zM2 17.500h28V28H2z"/><path class="t" d="M9 20a2.600 2.600 0 1 0 .01 0zM20 22a2.300 2.300 0 1 0 .01 0zM20 8.500a2 2 0 1 0 .01 0z"/>`,
    guisantes: `<path class="f" d="M3 7c3-1 4-3 4-5l3 1c0 2-.5 3-1 4 11 0 20 8 20 21C14 30 3 21 3 7z"/><path class="t" d="M10 11a2.800 2.800 0 1 0 .01 0zM16 16a2.800 2.800 0 1 0 .01 0zM22 21.500a2.500 2.500 0 1 0 .01 0z"/>`,
    merluza: `<path class="f" d="M1 16C5 9 11 7 16 8c4 .8 6.500 3.500 9 6l6-6v16l-6-6c-2.500 2.500-5 5.200-9 6-5 1-11-1-15-8z"/><path class="t" d="M7 12.500a1.800 1.800 0 1 0 .01 0z"/><path class="tl" d="M13 11c2 3 2 7 0 10"/>`,
    arroz: `<path class="f" d="M2 17h28c0 6-4 10-8 12H10c-4-2-8-6-8-12z"/><path class="f" d="M5 15c0-3 2-4 4-4 1-4 4-6 7-6s6 2 7 6c2 0 4 1 4 4z"/><path class="tl" d="M13 9.500l-1 2M18.500 8.500l1 2M16 12.500v1"/>`,
    aceite: `<path class="f" d="M12 1h6v4h-6zM12.500 6.500h5C18 11 23 13 23 18v11c0 1-1 2-2 2H9c-1 0-2-1-2-2V18c0-5 5-7 5.500-11.500z"/><path class="f" d="M19 9c6-2 10 1 9 6-.5 2.500-2 4-4 5v-3c1.300-1 1.800-2 1.700-3.300-.2-2-2-2.700-4.200-2z"/><path class="t" d="M10.500 18h9v8h-9z"/>`,
    garbanzos: `<path class="f" d="M7 2h18v5H7zM8 9h16c2 1 3 3 3 5v13c0 2-1 3-3 3H8c-2 0-3-1-3-3V14c0-2 1-4 3-5z"/><path class="t" d="M11 14a2.300 2.300 0 1 0 .01 0zM20 14a2.300 2.300 0 1 0 .01 0zM15.700 20a2.300 2.300 0 1 0 .01 0z"/>`,
    tomate: `<path class="f" d="M16 9c9-4 14 1 14 8 0 8-6 13-14 13S2 25 2 17C2 10 7 5 16 9z"/><path class="t" d="M6 7l7 1 3-7 3 7 7-1-5 5 1 4-6-3-6 3 1-4z"/><path class="f" d="M9.500 8l5 1.300L16 5.500l1.500 3.800 5-1.300-3.500 3-3-.2-3 .2z"/>`,
    cafe: `<path class="f" d="M25 5c5 5 3 14-3 19S7 31 5 27 4 13 10 8 21 1 25 5z"/><path class="tl" d="M25 5c-2 7-5 7-9 10s-7 5-10 12"/>`,
    galletas: `<path class="f" d="M16 2l3.500 1.500 3.700-.3 2 3.100 3.300 1.700.2 3.800L30.500 15l-1.600 3.400.3 3.700-3.100 2.100-1.700 3.300-3.700.2L17.500 30l-3.400-1.600-3.700.3-2.100-3.100L5 23.900l-.2-3.700L2.500 17l1.600-3.400-.3-3.700 3.100-2.100L8.600 4.500l3.700-.2z"/><path class="t" d="M11 10a1.700 1.700 0 1 0 .01 0zM21 10a1.700 1.700 0 1 0 .01 0zM16 14.500a1.700 1.700 0 1 0 .01 0zM11 19a1.700 1.700 0 1 0 .01 0zM21 19a1.700 1.700 0 1 0 .01 0z"/>`,
    papel: `<path class="f" d="M10 3h13c4 0 6 5 6 9v18H16V12c0-4-2-9-6-9z"/><path class="f" d="M9 3c4 0 6 4 6 9s-2 9-6 9-6-4-6-9 2-9 6-9z"/><path class="t" d="M9 8.500c1.500 0 2.300 1.500 2.300 3.500S10.500 15.500 9 15.500 6.700 14 6.700 12 7.500 8.500 9 8.500z"/>`,
    detergente: `<path class="f" d="M8 1h8v5H8zM7 8h10c6 0 10 4 10 10v10c0 2-1 3-3 3H8c-2 0-3-1-3-3V12c0-2 .5-3 2-4z"/><path class="t" d="M18 12c3 0 5 2.500 5 6v4h-5z"/>`,
    bombillas: `<path class="f" d="M16 1c6 0 10 4.500 10 10 0 5-4 7-4.500 11h-11C10 18 6 16 6 11 6 5.500 10 1 16 1zM11 24h10v3H11zM13 28.500h6V31h-6z"/><path class="tl" d="M12 11l4 4 4-4M16 15v7"/>`,
    Lácteos: `<path class="f" d="M12 1h8v4h-8zM12.500 7h7c0 4 4.500 5 4.500 10v11c0 2-1 3-3 3H11c-2 0-3-1-3-3V17c0-5 4.500-6 4.500-10z"/><path class="t" d="M8 17h16v2.500H8z"/>`,
    Frescos: `<path class="f" d="M16 9c8-4 13 1 13 8 0 7-5 14-9 14-2 0-2.500-1-4-1s-2 1-4 1c-4 0-9-7-9-14 0-7 5-12 13-8z"/><path class="f" d="M16 7c0-4 3-6 7-6 0 4-3 6-7 6z"/>`,
    Congelados: `<path class="fl" d="M16 2v28M3.900 9l24.200 14M28.100 9L3.900 23M12 4l4 4 4-4M12 28l4-4 4 4M4.500 14l5.400-1.500L8.500 7M27.500 18l-5.400 1.500L23.500 25M27.500 14l-5.400-1.500L23.500 7M4.500 18l5.400 1.500L8.500 25"/>`,
    Despensa: `<path class="f" d="M7 2h18v5H7zM8 9h16c2 1 3 3 3 5v13c0 2-1 3-3 3H8c-2 0-3-1-3-3V14c0-2 1-4 3-5z"/><path class="t" d="M9 15h14v8H9z"/>`,
    Desayuno: `<path class="f" d="M3 11h20v3h2c3 0 5 2 5 5s-2 5-5 5h-3c-1 3-3 5-6 5h-6c-4 0-7-4-7-8zM8 2h3v6H8zM15 2h3v6h-3z"/><path class="t" d="M23 16.800h2c1.400 0 2.200 1 2.200 2.200s-.8 2.200-2.200 2.200h-2z"/>`,
    Hogar: `<path class="f" d="M8 2h13v3l5 2v3h-7v3c0 3 5 4 5 9v6c0 2-1 3-3 3H9c-2 0-3-1-3-3v-6c0-5 4-6 4-9v-3H8z"/><path class="t" d="M6 20h18v2.500H6z"/>`,
    otra: `<path class="f" d="M6 3h20l4 7H17.200V3h-2.400v7H2zM2 12.500h28V29H2z"/><path class="t" d="M12 16h8v2.500h-8z"/>`,
  };
  const CATEGORIAS = [
    "Lácteos",
    "Frescos",
    "Congelados",
    "Despensa",
    "Desayuno",
    "Hogar",
  ];
  const cual = (p) =>
    [p.id, p.categoria].find((que) => Object.hasOwn(FIGURAS, que)) ?? "otra";

  const simbolos = () =>
    `<svg width="0" height="0" class="figuras" aria-hidden="true" focusable="false"><defs>${Object.entries(
      FIGURAS,
    )
      .map(
        ([id, dibujo]) =>
          `<symbol id="f-${id}" viewBox="0 0 32 32">${dibujo}</symbol>`,
      )
      .join("")}</defs></svg>`;

  const PASOS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];

  /** What a row has to lay: places, how much one tile stands for, where the minimum falls. */
  function reparto(stock, minimo, plazasMax = 12) {
    const total = max(stock, minimo ?? 0);
    const paso =
      PASOS.find((p) => ceil(total / p) <= plazasMax) ??
      ceil(total / plazasMax);
    const hay = stock / paso;
    const hasta = minimo === null ? null : minimo / paso;
    return {
      paso,
      hay,
      hasta,
      plazas: max(ceil(hay), ceil(hasta ?? 0), 1),
    };
  }

  /** 48 units: 44 of tile and a joint of 4. `clase`: puesta | sobra | hueco. */
  const pieza = (clase, p) => {
    const borde = clase === "puesta" ? 0 : 1;
    const lado = 44 - borde * 2;
    return `<g class="${clase}"><rect class="canto" x="${2 + borde}" y="${2 + borde}" width="${lado}" height="${lado}" rx="4"/>${p ? `<use href="#f-${cual(p)}" x="7" y="7" width="34" height="34"/>` : ""}</g>`;
  };

  /**
   * The laid row. Six to a course, so that six and twelve are seen without
   * counting; `curso` changes that where the row is a single line.
   * `aria-hidden`: the words beside it always say the same.
   */
  function tira(p, stock, minimo, opciones = {}) {
    const { alto = 36, curso = 6, sale = -1, clase = "" } = opciones;
    const { nueva = -1, cuantas = 1 } = opciones;
    const { hay, hasta, plazas } = reparto(stock, minimo);
    const sitio = (i) =>
      `translate(${(i % curso) * 48} ${Math.floor(i / curso) * 48})`;
    const entera = (i) =>
      pieza(hasta !== null && i >= hasta ? "sobra" : "puesta", p);
    const piezas = Array.from({ length: plazas }, (_, i) => {
      const parte = min(1, max(0, round((hay - i) * 100) / 100));
      const x = 2 + parte * 44;
      const puesta =
        parte === 0
          ? ""
          : parte === 1
            ? entera(i)
            : `<svg width="${x}" height="48" viewBox="0 0 ${x} 48">${entera(i)}</svg>`;
      const llega = nueva >= 0 && i >= nueva && i < nueva + cuantas;
      return `<g transform="${sitio(i)}">${parte < 1 ? pieza("hueco", p) : ""}${
        llega
          ? `<g class="nueva" style="animation-delay:${(i - nueva) * 40}ms">${puesta}</g>`
          : puesta
      }${i === sale ? `<g class="quitada">${entera(i)}</g>` : ""}</g>`;
    }).join("");
    const w = min(plazas, curso) * 48;
    return `<svg class="tira ${clase}" aria-hidden="true" focusable="false" viewBox="0 0 ${w} ${ceil(plazas / curso) * 48}" style="width:${(w * alto) / 48 / 16}rem">${piezas}</svg>`;
  }

  /** One tile by itself: which one it is, where nothing is being counted. */
  const suelta = (p, alto = 48) => tira(p, 1, 1, { alto, clase: "suelta" });

  return { FIGURAS, CATEGORIAS, simbolos, tira, suelta, reparto };
})();
