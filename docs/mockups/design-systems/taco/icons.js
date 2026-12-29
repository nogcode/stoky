/**
 * One family: 24px box, 2px line, straight cuts and mitred corners, the way a
 * guillotine leaves paper. Decorative always; the word beside it is the name.
 */
window.ICONS = {
  inicio: "M4 11 12 4l8 7v9h-6v-6h-4v6H4z",
  compra: "M2 4h4l2 11h11l2-8H7M9 18v3M17 18v3",
  inventario: "M4 3h16v18H4zM4 9h16M4 15h16M9 6h6M9 12h6M9 18h6",
  tickets: "M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 8h6M9 12h6",
  cocina: "M5 9h14v11H5zM2 12h3M19 12h3M9 3v3M12 2v4M15 3v3",
  cuenta: "M8 4h8v7H8zM4 21v-6h16v6",
  mas: "M12 4v16M4 12h16",
  menos: "M4 12h16",
  buscar: "M5 5h10v10H5zM15 15l6 6",
  codigo: "M3 5v14M7 5v14M11 5v14M14 5v14M18 5v14M21 5v14",
  hecho: "M4 12l5 6L20 6",
  cerrar: "M5 5l14 14M19 5 5 19",
  foto: "M3 7h5l2-3h4l2 3h5v13H3zM9 10h6v6H9z",
  corregir: "M4 20v-5L15 4l5 5L9 20zM12 7l5 5",
  deshacer: "M9 4 4 9l5 5M4 9h16v10H9",
  usar: "M4 4h16v9l-5 7H4zM20 13h-5v7",
  subir: "M12 16V4M6 10l6-6 6 6M4 20h16",
  abajo: "M5 9l7 7 7-7",
  aviso: "M12 3 22 20H2zM12 9v5M12 16v2",
  ajustes: "M3 7h10M17 7h4M13 4v6M3 17h4M11 17h10M11 14v6",
  hoja: "M4 7h16v13H4zM8 4v6M16 4v6",
};

window.icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${window.ICONS[name]}"/></svg>`;
