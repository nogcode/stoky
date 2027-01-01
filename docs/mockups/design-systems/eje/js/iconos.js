/* One family: 24px grid, 2px line, rounded ends and corners. */
(() => {
  const trazos = {
    inicio: "M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-6h4v6",
    compra: "M2.5 4H6l2.5 11h10L21 7.5H7M9.5 19v1.5M17.5 19v1.5",
    inventario: "M4 3v18M20 3v18M4 11h16M4 19h16M8 11V6h4v5M14 19v-4h3v4",
    ticket: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5",
    cocina: "M4 10h16v10H4zM1.5 13H4M20 13h2.500M8 6.500h8M12 6.500V4",
    mas: "M12 5v14M5 12h14",
    menos: "M5 12h14",
    buscar:
      "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500 21 21",
    escanear: "M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M8 8v8M12 8v8M16 8v8",
    foto: "M3 7h4.500L9 4h6l1.500 3H21v13H3zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7",
    subir: "M12 16V4M7 9l5-5 5 5M4 15v5h16v-5",
    hecho: "M4 12.500 9.500 18 20 6.500",
    cerrar: "M5 5l14 14M19 5 5 19",
    editar: "M4 20v-4L16 4l4 4L8 20zM13 7l4 4",
    consumir: "M4 12h9M9 7.500 4 12l5 4.500M19 4v16",
    abajo: "M6 9l6 6 6-6",
    aviso: "M12 3 2 20.500h20zM12 10v5M12 17v1.500",
  };
  window.icono = (nombre) =>
    `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${trazos[nombre]}"/></svg>`;
  window.ICONOS = Object.keys(trazos);

  /* What is counted: one drawing for each way a thing is sold, 20 by 24. The
     outline is filled or hollow; the second path is its detail. */
  const piezas = {
    litro: ["M8 2h4v5l3 4v11H5V11l3-4z", ""],
    botella: ["M7 2h6v4h3v16H4V9l3-3z", "M7 14h6"],
    caja: ["M2 6h16v16H2z", "M2 11h16"],
    lata: ["M4 3h12v19H4z", "M4 7h12M4 18h12"],
    bote: ["M5 2h10v4h1v16H4V6h1z", "M4 7h12"],
    paquete: ["M4 7l2-5h8l2 5v15H4z", "M4 8h12"],
    bolsa: ["M2 2h16l-2 6 2 14H2L4 8z", "M6 8h8"],
    kilo: ["M7.500 8a3 3 0 1 1 5 0H15l3 14H2L5 8z", "M8 15h4"],
    cuña: ["M2 21V11L18 5v16z", "M2 13h16"],
    huevo: ["M10 2c4 0 7 7 7 12a7 8 0 0 1-14 0c0-5 3-12 7-12z", ""],
    vaso: ["M3 5h14l-2 17H5z", "M4 9h12"],
    unidad: ["M3 5h14v14H3z", ""],
    dia: ["M2 4h16v18H2z", "M2 10h16"],
    centimo: ["M10 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16", "M10 9v6"],
  };
  window.PIEZAS = Object.keys(piezas);
  /** `parte`: how much of it there is, for what goes by weight. */
  window.pieza = (que, parte = 1) => {
    const [forma, detalle] = piezas[que];
    return `<svg class="pieza" viewBox="0 0 20 24"${parte < 1 ? ` style="clip-path:inset(${Math.round((1 - parte) * 100)}% 0 0)"` : ""}><path d="${forma}"/>${detalle ? `<path class="detalle" d="${detalle}"/>` : ""}</svg>`;
  };
  window.marca = `<svg class="marca" viewBox="0 0 32 32" aria-hidden="true"><path class="m-falta" d="M4 8h8v8H4z"/><path class="m-sobra" d="M19 17h10v10H19z"/><path class="m-eje" d="M14.500 2h3v28h-3z"/></svg>`;
})();
