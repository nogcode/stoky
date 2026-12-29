/**
 * The tiles, and the row they are laid in.
 *
 * One mould per category, drawn in a 24-unit square the way a trepa divides it:
 * areas of pigment that meet edge to edge, never an outline. Something in every
 * drawing runs off the edge, and only its mirror image beside it closes the figure.
 */
window.BALDOSA = (() => {
  const { round, ceil, max } = Math;

  /** `lisa` is the pigment of the plain tile that lays what exceeds the minimum. */
  const MOLDES = {
    Lácteos: {
      id: "disco",
      lisa: "claro",
      dibujo: `<rect width="24" height="24" fill="var(--b-claro)"/><path d="M24 2a10 10 0 0 0 0 20z" fill="var(--b-cal)"/><path d="M24 7.5a4.5 4.5 0 0 0 0 9z" fill="var(--b-hondo)"/><path d="M0 7l5 5-5 5z" fill="var(--b-hondo)"/>`,
    },
    Frescos: {
      id: "hoja",
      lisa: "hondo",
      dibujo: `<rect width="24" height="24" fill="var(--b-hondo)"/><path d="M0 24A24 24 0 0 1 24 0 24 24 0 0 1 0 24z" fill="var(--b-cal)"/><path d="M4 20A17 17 0 0 1 20 4 17 17 0 0 1 4 20z" fill="var(--b-vivo)"/>`,
    },
    Congelados: {
      id: "estrella",
      lisa: "hondo",
      dibujo: `<rect width="24" height="24" fill="var(--b-cal)"/><path d="M12 1l3.200 3.200h4.600v4.600L23 12l-3.200 3.200v4.600h-4.600L12 23l-3.200-3.200H4.200v-4.600L1 12l3.200-3.200V4.200h4.600z" fill="var(--b-hondo)"/><path d="M12 7.500l4.500 4.500-4.500 4.500L7.500 12z" fill="var(--b-claro)"/><path d="M0 0h5L0 5zM24 0v5l-5-5zM0 24v-5l5 5zM24 24h-5l5-5z" fill="var(--b-claro)"/>`,
    },
    Despensa: {
      id: "rombo",
      lisa: "vivo",
      dibujo: `<rect width="24" height="24" fill="var(--b-vivo)"/><path d="M12 3l9 9-9 9-9-9z" fill="var(--b-cal)"/><path d="M12 7.500l4.500 4.500-4.500 4.500L7.500 12z" fill="var(--b-negro)"/><path d="M0 0h7L0 7zM24 0v7l-7-7zM0 24v-7l7 7zM24 24h-7l7-7z" fill="var(--b-negro)"/>`,
    },
    Desayuno: {
      id: "arco",
      lisa: "rojo",
      dibujo: `<rect width="24" height="24" fill="var(--b-rojo)"/><path d="M24 3A21 21 0 0 0 3 24H24z" fill="var(--b-cal)"/><path d="M24 9A15 15 0 0 0 9 24H24z" fill="var(--b-rojo)"/><path d="M24 15a9 9 0 0 0-9 9h9z" fill="var(--b-vivo)"/>`,
    },
    Hogar: {
      id: "escalera",
      lisa: "claro",
      dibujo: `<rect width="24" height="24" fill="var(--b-negro)"/><path d="M24 0h-4v4h-4v4h-4v8h4v4h4v4h4z" fill="var(--b-cal)"/><path d="M24 8h-4v8h4z" fill="var(--b-rojo)"/><path d="M0 4h4v4h4v8H4v4H0z" fill="var(--b-claro)"/>`,
    },
  };

  /** The shell's own tile: every section lays this same drawing another way. */
  const CASA = `<rect width="24" height="24" fill="var(--b-hondo)"/><path d="M0 0H24L0 24z" fill="var(--b-claro)"/><path d="M24 24V8A16 16 0 0 0 8 24z" fill="var(--b-cal)"/><path d="M24 24V15a9 9 0 0 0-9 9z" fill="var(--b-rojo)"/><path d="M0 0h9L0 9z" fill="var(--b-vivo)"/>`;

  /** Quarter turns of the house tile, two courses by up to four columns. */
  const COLOCACIONES = {
    inicio: [
      [0, 1],
      [3, 2],
    ],
    inventario: [
      [2, 3],
      [1, 0],
    ],
    compra: [
      [0, 1, 2, 3],
      [3, 2, 1, 0],
    ],
    ticket: [
      [0, 0],
      [2, 2],
    ],
    cocina: [
      [0, 2],
      [2, 0],
    ],
    sistema: [
      [0, 1, 2, 3],
      [0, 3, 2, 1],
    ],
  };

  const patron = (seccion, filas) =>
    `<pattern id="suelo-${seccion}" width="${filas[0].length * 24}" height="48" patternUnits="userSpaceOnUse">${filas
      .flatMap((fila, y) =>
        fila.map(
          (giro, x) =>
            `<use href="#m-casa" width="24" height="24" transform="translate(${x * 24} ${y * 24}) rotate(${giro * 90} 12 12)"/>`,
        ),
      )
      .join("")}</pattern>`;

  const simbolos = () =>
    `<svg width="0" height="0" class="moldes" aria-hidden="true" focusable="false"><defs>${Object.values(
      MOLDES,
    )
      .map(
        (m) =>
          `<symbol id="m-${m.id}" viewBox="0 0 24 24">${m.dibujo}</symbol>`,
      )
      .join(
        "",
      )}<symbol id="m-casa" viewBox="0 0 24 24">${CASA}</symbol>${Object.entries(
      COLOCACIONES,
    )
      .map(([seccion, filas]) => patron(seccion, filas))
      .join("")}</defs></svg>`;

  /** A stretch of the house floor, as wide and tall as its box. */
  const suelo = (seccion) =>
    `<svg class="cenefa" aria-hidden="true" focusable="false"><rect width="100%" height="100%" fill="url(#suelo-${seccion})"/></svg>`;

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

  const uso = (categoria, i) =>
    `<use href="#m-${(MOLDES[categoria] ?? MOLDES.Hogar).id}" width="24" height="24" transform="translate(${(i % 2 ? i + 1 : i) * 24})${i % 2 ? " scale(-1 1)" : ""}"/>`;

  const hueco = (i) =>
    `<g transform="translate(${i * 24})"><rect class="hueco" width="24" height="24"/><path class="grano" d="M5 6h2v2H5zM16 4h1v1h-1zM12 11h2v2h-2zM19 14h2v2h-2zM6 17h1v1H6zM14 19h2v1h-2z"/></g>`;

  /**
   * Tiles on a 24 pitch, the 1-unit joint drawn over them, so twelve tiles are
   * exactly six modules. `aria-hidden`: the words beside it always say the same.
   */
  function pintar(
    piezas,
    plazas,
    ancho,
    { alto = 24, nueva = -1, quitada = "", clase = "" },
  ) {
    const w = ancho + 1;
    const juntas = Array.from(
      { length: plazas },
      (_, i) => `<rect x="${i * 24}" width="1" height="25"/>`,
    ).join("");
    const marcadas = piezas
      .map((pieza, i) =>
        i === nueva ? `<g class="nueva">${pieza}</g>` : pieza,
      )
      .join("");
    return `<svg class="tira ${clase}" aria-hidden="true" focusable="false" viewBox="0 0 ${w} 25" style="width:${(w * alto) / 24}px">${marcadas}${quitada}<g class="junta"><rect width="${w}" height="1"/><rect y="24" width="${w}" height="1"/>${juntas}<rect x="${ancho}" width="1" height="25"/></g></svg>`;
  }

  /** The laid row of one product. */
  function tira(categoria, stock, minimo, opciones = {}) {
    const { hay, hasta, plazas } = reparto(stock, minimo);
    const lisa = (MOLDES[categoria] ?? MOLDES.Hogar).lisa;
    const abierta = minimo === null && stock > 0;
    const entera = (i) =>
      hasta !== null && i >= hasta
        ? `<rect x="${i * 24}" width="24" height="24" fill="var(--b-${lisa})"/>`
        : uso(categoria, i);
    const piezas = Array.from({ length: plazas }, (_, i) => {
      const parte = Math.min(1, max(0, round((hay - i) * 100) / 100));
      const base = parte < 1 && !abierta ? hueco(i) : "";
      if (parte === 0) return base;
      const pieza = entera(i);
      if (parte === 1) return pieza;
      const x = (i + parte) * 24;
      return `${base}<svg width="${x}" height="24" viewBox="0 0 ${x} 24">${pieza}</svg><rect class="junta" x="${x}" width="1" height="24"/>`;
    });
    // With no minimum nothing was promised, so a cut tile ends the row there.
    const ancho = abierta ? hay * 24 : plazas * 24;
    const { sale } = opciones;
    const quitada =
      sale < plazas && !abierta ? `<g class="quitada">${entera(sale)}</g>` : "";
    return pintar(piezas, plazas, ancho, { ...opciones, quitada });
  }

  /** Things done out of so many, laid with the house tile: a list, a ticket. */
  const avance = (hechas, plazas, opciones = {}) =>
    pintar(
      Array.from({ length: plazas }, (_, i) =>
        i < hechas
          ? `<use href="#m-casa" width="24" height="24" transform="translate(${i * 24}) rotate(${(i % 2) * 90} 12 12)"/>`
          : hueco(i),
      ),
      plazas,
      plazas * 24,
      opciones,
    );

  return { MOLDES, COLOCACIONES, simbolos, suelo, tira, avance, reparto };
})();
