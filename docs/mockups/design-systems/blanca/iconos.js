/* One family, drawn for this system: 24px box, 1.75 line, square ends, and the
   same corners as the panels: open outside, tight inside. */
const TRAZOS = {
  inicio:
    '<path d="M4 11.2 12 4.5l8 6.7V17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/><path d="M9.5 20v-5.5h5V20"/>',
  compra:
    '<path d="M3.5 9.5h17l-1.4 7.9a3 3 0 0 1-3 2.6H7.9a3 3 0 0 1-3-2.6z"/><path d="M8 9.5 10.5 4M16 9.5 13.5 4M12 13v3.5"/>',
  inventario:
    '<rect x="5.5" y="3" width="13" height="18" rx="3"/><path d="M5.5 10h13M9 6v1.8M9 13v3.4"/>',
  tickets:
    '<path d="M6 21V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v15l-3-1.8L12 21l-3-1.8z"/><path d="M9.5 8h5M9.5 12h5"/>',
  cocina:
    '<path d="M5 9.5h14V16a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M2.5 12.5H5M19 12.5h2.5M5 6.5h14M12 6.5V4"/>',
  buscar: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  menos: '<path d="M5.5 12h13"/>',
  mas: '<path d="M5.5 12h13M12 5.5v13"/>',
  hecho: '<path d="m5 12.8 4.6 4.7L19.5 7"/>',
  abrir: '<path d="m6 9.5 6 6 6-6"/>',
  seguir: '<path d="m9.5 6 6 6-6 6"/>',
  cerrar: '<path d="m6 6 12 12M18 6 6 18"/>',
  foto: '<path d="M8 7l1.3-2.5h5.4L16 7h1.5a3 3 0 0 1 3 3v6.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V10a3 3 0 0 1 3-3z"/><circle cx="12" cy="13" r="3.4"/>',
  corregir: '<path d="M4.5 19.5v-4L15.8 4.2l4 4L8.5 19.5zM13 7l4 4"/>',
  falta: '<path d="M12 4 21 19.5H3zM12 10v4.2M12 16.4v1"/>',
  ajustes:
    '<path d="M4 7.5h9M17.5 7.5H20M4 16.5h2.5M11 16.5h9"/><rect x="13" y="5" width="4.5" height="5" rx="1.2"/><rect x="6.5" y="14" width="4.5" height="5" rx="1.2"/>',
};
const icono = (id, clase = "") =>
  `<svg class="icono ${clase}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${TRAZOS[id]}</svg>`;

/* Classic scripts share one scope; this says what the others use. */
Object.assign(window, { icono });
