/**
 * Every drawing of the system, on one 64-unit grid.
 *
 * A category is a list of solid pieces. Each piece is drawn twice: its outline,
 * which stays, and its solid, clipped to that outline. The solid turns 90° about
 * one corner of its own box, and a quarter turn about a corner takes anything
 * out of its box: that is the whole mechanism of the three states, and it holds
 * for any piece somebody draws later.
 *
 *   ok    every solid in place
 *   poco  the upper pieces have turned out, the lower half stays
 *   nada  they all have: only the outline is left
 */
(() => {
  /* d: the piece. eje: the corner it turns about. giro: which way.
     alta: it goes first, when only half is left. */
  const CATEGORIAS = {
    lacteos: [
      { d: "M21 2H43V10H21Z", eje: [21, 10], giro: -90, alta: true },
      {
        d: "M23 13H41V19A12 12 0 0 0 53 31V36H11V31A12 12 0 0 0 23 19Z",
        eje: [11, 36],
        giro: -90,
        alta: true,
      },
      {
        d: "M11 39H53V55A7 7 0 0 1 46 62H18A7 7 0 0 1 11 55Z",
        eje: [11, 62],
        giro: 90,
      },
    ],
    frescos: [
      {
        d: "M33 17A14 14 0 0 1 47 3A14 14 0 0 1 33 17Z",
        eje: [33, 17],
        giro: -90,
        alta: true,
      },
      {
        d: "M4 39A19 19 0 0 1 23 20A19 19 0 0 1 32 23A19 19 0 0 1 41 20A19 19 0 0 1 60 39Z",
        eje: [60, 39],
        giro: 90,
        alta: true,
      },
      {
        d: "M4 42H60A19 19 0 0 1 41 61H23A19 19 0 0 1 4 42Z",
        eje: [60, 61],
        giro: -90,
      },
    ],
    congelados: [
      {
        d: "M13 21A19 19 0 0 1 51 21V25H13Z",
        eje: [13, 25],
        giro: -90,
        alta: true,
      },
      { d: "M13 28H51V45H13Z", eje: [13, 45], giro: 90 },
      {
        d: "M27.5 48H36.5V57.500A4.500 4.500 0 0 1 27.500 57.500Z",
        eje: [27.5, 62],
        giro: 90,
      },
    ],
    despensa: [
      { d: "M12 3H52V12H12Z", eje: [52, 12], giro: 90, alta: true },
      {
        d: "M18 15H46A12 12 0 0 1 58 27V37H45A13 13 0 0 0 19 37H6V27A12 12 0 0 1 18 15Z",
        eje: [58, 37],
        giro: 90,
        alta: true,
      },
      {
        d: "M6 40H19A13 13 0 0 0 45 40H58V52A9 9 0 0 1 49 61H15A9 9 0 0 1 6 52Z",
        eje: [58, 61],
        giro: -90,
      },
    ],
    desayuno: [
      {
        d: "M14 16A11 11 0 0 1 25 5A11 11 0 0 1 14 16Z",
        eje: [14, 16],
        giro: -90,
        alta: true,
      },
      {
        d: "M29 16A11 11 0 0 1 40 5A11 11 0 0 1 29 16Z",
        eje: [29, 16],
        giro: -90,
        alta: true,
      },
      { d: "M4 20H48V33H4Z", eje: [4, 33], giro: -90, alta: true },
      {
        d: "M51 20A11 11 0 0 1 51 42V35A4 4 0 0 0 51 27Z",
        eje: [51, 42],
        giro: 90,
        alta: true,
      },
      {
        d: "M4 36H48A17 17 0 0 1 31 53H21A17 17 0 0 1 4 36Z",
        eje: [4, 53],
        giro: 90,
      },
      { d: "M4 56H56V62H4Z", eje: [4, 62], giro: 90 },
    ],
    hogar: [
      {
        d: "M27.500 2H36.500V22H27.500Z",
        eje: [27.5, 22],
        giro: -90,
        alta: true,
      },
      {
        d: "M8 42A17 17 0 0 1 25 25H39A17 17 0 0 1 56 42Z",
        eje: [8, 42],
        giro: -90,
        alta: true,
      },
      { d: "M8 45H22V61H8Z", eje: [8, 61], giro: 90 },
      { d: "M25 45H39V61H25Z", eje: [25, 61], giro: 90 },
      { d: "M42 45H56V61H42Z", eje: [42, 61], giro: 90 },
    ],
  };

  /**
   * Things everybody knows by sight have their own drawing, found by the first
   * words of the name. `x, y`: the lower left corner of the piece's box, which
   * is where it turns.
   */
  const alta = (d, x, y) => ({ d, eje: [x, y], giro: -90, alta: true });
  const baja = (d, x, y) => ({ d, eje: [x, y], giro: 90 });
  const PRODUCTOS = [
    [
      /^yogur/i,
      [
        alta("M17 13A40 12 0 0 1 57 1V13Z", 17, 13),
        alta("M7 16H57V25H7Z", 7, 25),
        alta("M11 28H53L51.500 41H12.500Z", 11, 41),
        baja(
          "M12.900 44H51.100L50 55A7 7 0 0 1 43 61H21A7 7 0 0 1 14 55Z",
          12.9,
          61,
        ),
      ],
    ],
    [
      /^huevo/i,
      [
        alta("M9 37A23 34 0 0 1 55 37Z", 9, 37),
        baja("M9 40H55A23 21 0 0 1 9 40Z", 9, 61),
      ],
    ],
    [
      /^(espinaca|lechuga|acelga)/i,
      [
        alta("M12 47V31A27 27 0 0 1 39 4H55Z", 12, 47),
        baja("M14.500 49.500L58 6V22A27 27 0 0 1 31 49.500Z", 14.5, 49.5),
        baja("M9 48L16 55L10 61L3 54Z", 3, 61),
      ],
    ],
    [
      /^(pechuga|pollo|muslo)/i,
      [
        alta("M20 22A20.500 20.500 0 0 1 61 22Z", 20, 22),
        baja("M20 25H61A19 19 0 0 1 42 44H20Z", 20, 44),
        baja(
          "M17 40L24 47L14 57L7 50ZM1 51A6 6 0 1 1 13 51A6 6 0 1 1 1 51ZM7 57A6 6 0 1 1 19 57A6 6 0 1 1 7 57Z",
          1,
          63,
        ),
      ],
    ],
    [
      /^queso/i,
      [
        alta("M4 30L48 8A12 12 0 0 1 60 20V30Z", 4, 30),
        baja(
          "M4 33H16A8 8 0 0 0 32 33H60V58H4ZM40 45A6 6 0 1 0 52 45A6 6 0 1 0 40 45Z",
          4,
          58,
        ),
      ],
    ],
    [
      /^guisante/i,
      [
        alta("M8 22A8 8 0 1 1 24 22A8 8 0 1 1 8 22Z", 8, 30),
        alta("M24 16A8 8 0 1 1 40 16A8 8 0 1 1 24 16Z", 24, 24),
        alta("M40 22A8 8 0 1 1 56 22A8 8 0 1 1 40 22Z", 40, 30),
        baja("M2 33H62A30 26 0 0 1 2 33Z", 2, 59),
      ],
    ],
    [
      /^(lomos de merluza|merluza|pescado|atún)/i,
      [
        alta(
          "M2 31A23 21 0 0 1 48 31ZM11 24A3.500 3.500 0 1 0 18 24A3.500 3.500 0 1 0 11 24Z",
          2,
          31,
        ),
        baja("M2 34H48A23 21 0 0 1 2 34Z", 2, 55),
        baja("M47 32.500L62 14V51Z", 47, 51),
      ],
    ],
    [
      /^arroz/i,
      [
        alta("M10 29A22 20 0 0 1 54 29Z", 10, 29),
        baja("M3 32H61A29 22 0 0 1 42 52H22A29 22 0 0 1 3 32Z", 3, 52),
        baja("M18 55H46V61H18Z", 18, 61),
      ],
    ],
    [
      /^aceite/i,
      [
        alta("M25 2H39V10H25Z", 25, 10),
        alta(
          "M27.500 13H36.500V22A12.500 12 0 0 1 49 34V37H15V34A12.500 12 0 0 1 27.500 22Z",
          15,
          37,
        ),
        baja(
          "M15 40H49V55A7 7 0 0 1 42 62H22A7 7 0 0 1 15 55ZM32 43L27.500 49.500A5.500 5.500 0 1 0 36.500 49.500Z",
          15,
          62,
        ),
      ],
    ],
    [
      /^tomate/i,
      [
        alta(
          "M32 15A15 13 0 0 1 17 2A15 13 0 0 1 32 15ZM32 15A15 13 0 0 0 47 2A15 13 0 0 0 32 15Z",
          17,
          15,
        ),
        alta("M4 38A28 21 0 0 1 60 38Z", 4, 38),
        baja("M4 41H60A28 21 0 0 1 4 41Z", 4, 62),
      ],
    ],
    [
      /^galleta/i,
      [
        alta(
          "M3 30.500A29 29 0 0 1 61 30.500ZM18 20A4 4 0 1 0 26 20A4 4 0 1 0 18 20ZM38 20A4 4 0 1 0 46 20A4 4 0 1 0 38 20Z",
          3,
          30.5,
        ),
        baja(
          "M3 33.500H61A29 29 0 0 1 3 33.500ZM18 44A4 4 0 1 0 26 44A4 4 0 1 0 18 44ZM38 44A4 4 0 1 0 46 44A4 4 0 1 0 38 44Z",
          3,
          62.5,
        ),
      ],
    ],
    [
      /^bombilla/i,
      [
        alta("M13 32A21 21 0 1 1 51 32Z", 11, 32),
        baja("M15 35H49C47 39 43 40 43 46H21C21 40 17 39 15 35Z", 15, 46),
        baja("M21 49H43V54H21Z", 21, 54),
        baja("M24 57H40A8 5 0 0 1 24 57Z", 24, 62),
      ],
    ],
    [
      /^servilleta/i,
      [
        alta("M19 30L10 5A13 13 0 0 0 32 5A13 13 0 0 0 54 5L45 30Z", 10, 30),
        baja(
          "M4 33H60V53A8 8 0 0 1 52 61H12A8 8 0 0 1 4 53ZM17 42V49H47V42Z",
          4,
          61,
        ),
      ],
    ],
    [
      /^(detergente|lejía|suavizante)/i,
      [
        alta("M14 2H32V10H14Z", 14, 10),
        alta(
          "M12 34V23A10 10 0 0 1 22 13H33A21 21 0 0 1 54 34ZM33 22V30H45A12 12 0 0 0 33 22Z",
          12,
          34,
        ),
        baja("M12 37H54V55A7 7 0 0 1 47 62H19A7 7 0 0 1 12 55Z", 12, 62),
      ],
    ],
    [
      /^papel/i,
      [
        alta("M2 23A21 21 0 0 1 44 23H31A8 8 0 0 0 15 23Z", 2, 23),
        alta("M30 2H42A20 20 0 0 1 62 22V23H47A24 24 0 0 0 30 2Z", 30, 23),
        baja("M2 26H15A8 8 0 0 0 31 26H44A21 21 0 0 1 2 26Z", 2, 47),
        baja("M47 26H62V61H38V49A24 24 0 0 0 47 26Z", 38, 61),
      ],
    ],
  ];

  /* Solid too, and always whole: an action or a place has no stock. */
  const ICONOS = {
    inicio: "M32 4L60 32H53V60H39V42H25V60H11V32H4Z",
    compra:
      "M3 7H13A6 6 0 0 1 19 13H60V26A17 17 0 0 1 43 43H29A17 17 0 0 1 12 26V14H3ZM19 54A6 6 0 1 0 31 54A6 6 0 1 0 19 54ZM41 54A6 6 0 1 0 53 54A6 6 0 1 0 41 54Z",
    inventario:
      "M4 27H60V34H4ZM4 55H60V62H4ZM8 14A10 10 0 1 0 28 14A10 10 0 1 0 8 14ZM35 4H55V24H35ZM10 37H26V52H10ZM33 52V52A22 15 0 0 1 55 37V52Z",
    tickets:
      "M10 3H54V61L46.7 54L39.3 61L32 54L24.7 61L17.3 54L10 61ZM19 14V20H45V14ZM19 27V33H45V27ZM19 40V46H33V40Z",
    cocina:
      "M27 5A5 5 0 1 0 37 5A5 5 0 1 0 27 5ZM10 13H54V21H10ZM2 25H62V33H54V46A14 14 0 0 1 40 60H24A14 14 0 0 1 10 46V33H2Z",
    cuenta:
      "M19 17A13 13 0 1 0 45 17A13 13 0 1 0 19 17ZM6 60A26 26 0 0 1 58 60Z",
    configuracion:
      "M4 12H29A9 9 0 0 1 46 12H60V20H46A9 9 0 0 1 29 20H4ZM4 44H18A9 9 0 0 1 35 44H60V52H35A9 9 0 0 1 18 52H4Z",
    mas: "M26 6H38V26H58V38H38V58H26V38H6V26H26Z",
    menos: "M6 26H58V38H6Z",
    tick: "M5 34L14 25L25 36L50 11L59 20L25 54Z",
    cerrar:
      "M8 17L17 8L32 23L47 8L56 17L41 32L56 47L47 56L32 41L17 56L8 47L23 32Z",
    /* What was used is the quarter that has slid out. */
    consumo: "M28 36V8A28 28 0 1 0 56 36ZM35 29V3A26 26 0 0 1 61 29Z",
    buscar:
      "M27 4A23 23 0 1 0 39.5 46.3L53 60L60 53L46.3 39.5A23 23 0 0 0 27 4ZM27 14A13 13 0 1 1 27 40A13 13 0 1 1 27 14Z",
    escanear:
      "M4 4H22V11H11V22H4ZM42 4H60V22H53V11H42ZM4 42H11V53H22V60H4ZM53 42H60V60H42V53H53ZM17 18H24V46H17ZM28 18H32V46H28ZM37 18H47V46H37Z",
    subir: "M32 4L56 28H40V46H24V28H8ZM6 52H58V60H6Z",
    foto: "M22 8H42V16H60V56H4V16H22ZM32 23A13 13 0 1 0 32 49A13 13 0 1 0 32 23Z",
    corregir: "M42 6L58 22L50 30L34 14ZM31 17L47 33L22 58H6V42Z",
    deshacer:
      "M26 4V16H36A20 20 0 0 1 36 56H12V46H36A10 10 0 0 0 36 26H26V38L8 21Z",
    abajo: "M8 20H56L32 46Z",
    volver: "M30 6V24H60V40H30V58L4 32Z",
    lista:
      "M4 6H16V18H4ZM22 7H60V17H22ZM4 26H16V38H4ZM22 27H60V37H22ZM4 46H16V58H4ZM22 47H60V57H22Z",
    todo: "M4 4H30V30H4ZM47 4A13 13 0 1 1 47 30A13 13 0 1 1 47 4ZM4 60V34A26 26 0 0 1 30 60ZM34 34H60V60H34Z",
    duda: "M32 3A29 29 0 1 0 32 61A29 29 0 1 0 32 3ZM19 25A13 13 0 1 1 36 37V41H28V31H32A5.500 5.500 0 1 0 27 25ZM28 45H36V53H28Z",
    aviso:
      "M32 3A29 29 0 1 0 32 61A29 29 0 1 0 32 3ZM27 14H37V38H27ZM27 43H37V52H27Z",
  };

  const NOMBRES = {
    Lácteos: "lacteos",
    Frescos: "frescos",
    Congelados: "congelados",
    Despensa: "despensa",
    Desayuno: "desayuno",
    Hogar: "hogar",
  };

  let serie = 0;

  const icono = (id, clase = "") =>
    `<svg class="icono ${clase}" viewBox="0 0 64 64" aria-hidden="true"><path fill-rule="evenodd" d="${ICONOS[id]}"/></svg>`;

  /**
   * A category nobody drew: the initial of its name in a disc made of two
   * halves, which is what a metro or a hospital does with a place that has no
   * picture. The half that has gone leaves its half of the letter in ink.
   */
  function inicial(nombre, estado) {
    const id = `s${++serie}`;
    const letra = `<text x="32" y="32" text-anchor="middle" dominant-baseline="central">${nombre.trim().charAt(0).toUpperCase()}</text>`;
    const alta = "M2 32A30 30 0 0 1 62 32Z";
    const baja = "M2 32A30 30 0 0 0 62 32Z";
    return `<svg class="simbolo simbolo-inicial" data-estado="${estado}" viewBox="0 0 64 64" aria-hidden="true">
      <clipPath id="${id}c"><circle cx="32" cy="32" r="30"/></clipPath>
      <clipPath id="${id}a"><path d="${alta}"/></clipPath><clipPath id="${id}b"><path d="${baja}"/></clipPath>
      <circle class="contorno" clip-path="url(#${id}c)" cx="32" cy="32" r="30"/>
      <g clip-path="url(#${id}a)"><path class="pieza alta" style="--giro:-90deg;transform-origin:2px 32px" d="${alta}"/><g class="letra alta">${letra}</g></g>
      <g clip-path="url(#${id}b)"><path class="pieza" style="--giro:90deg;transform-origin:2px 62px" d="${baja}"/><g class="letra">${letra}</g></g>
    </svg>`;
  }

  /**
   * A symbol in one of its three states: the product's own drawing if the set
   * has it, its category's if not, and the initial when nobody drew either.
   */
  function categoria(nombre, estado = "ok", producto = "") {
    const piezas =
      PRODUCTOS.find(([nombres]) => nombres.test(producto))?.[1] ??
      CATEGORIAS[NOMBRES[nombre]];
    if (!piezas) return inicial(nombre, estado);
    const partes = piezas.map(({ d, eje, giro, alta }) => {
      const id = `s${++serie}`;
      return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path class="contorno" d="${d}"/><path class="pieza${alta ? " alta" : ""}" style="--giro:${giro}deg;transform-origin:${eje[0]}px ${eje[1]}px" d="${d}"/></g>`;
    });
    return `<svg class="simbolo" data-estado="${estado}" viewBox="0 0 64 64" aria-hidden="true">${partes.join("")}</svg>`;
  }

  window.Simbolos = { categoria, icono, iconos: Object.keys(ICONOS) };
})();
