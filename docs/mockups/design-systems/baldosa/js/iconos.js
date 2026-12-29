/** One family: 24 grid, 2px stroke, square caps and mitred corners, no fills. */
window.ICONOS = (() => {
  const trazos = {
    inicio: "M3 11L12 3l9 8M5 9v12h14V9M10 21v-7h4v7",
    compra: "M2 4h4l3 12h10l2-9H7M9 21h1M18 21h1",
    inventario: "M4 2v20M20 2v20M4 10h16M4 19h16M7 10V5h4v5M14 19v-6h3v6",
    tickets: "M5 2h14v20l-3.500-2-3.500 2-3.500-2L5 22zM9 7h6M9 12h6",
    cocina: "M4 9h16v12H4zM1 12h3M20 12h3M4 9h16M9 5V2M15 5V2M12 6V4",
    buscar:
      "M10.500 3a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15zM16 16l5 5",
    mas: "M12 4v16M4 12h16",
    menos: "M4 12h16",
    hecho: "M4 12l6 6L20 6",
    escanear: "M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M8 8v8M12 8v8M16 8v8",
    foto: "M3 6h5l2-3h4l2 3h5v14H3zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    aviso: "M12 3L2 21h20zM12 10v5M12 18v.01",
    reloj: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 3",
    abrir: "M5 9l7 7 7-7",
    volver: "M20 12H4M11 5l-7 7 7 7",
    ir: "M4 12h16M13 5l7 7-7 7",
    cerrar: "M5 5l14 14M19 5L5 19",
    deshacer: "M8 4L3 9l5 5M3 9h12a6 6 0 0 1 0 12H8",
    corregir: "M4 20v-5L15 4l5 5L9 20zM12 7l5 5",
    ajustes: "M3 6h10M19 6h2M16 3v6M3 18h2M11 18h10M8 15v6",
    lista: "M3 6h12M3 12h8M3 18h8M18 11v10M13 16h10",
    usar: "M4 3h16l-2 18H6zM5 12h14",
  };
  return {
    nombres: Object.keys(trazos),
    icono: (nombre) =>
      `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${trazos[nombre]}"/></svg>`,
  };
})();
