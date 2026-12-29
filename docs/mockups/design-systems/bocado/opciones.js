/** What can be combined. Read by `../ajustes.js` and `../probador.html`. */
(window.SISTEMAS ??= {})["bocado"] = {
  nombre: "Bocado",
  // Ground, then how a fruit goes over: green, ripe, past it. Last, the ink.
  paletas: [
    {
      id: "caqui",
      nombre: "Caqui",
      muestra: ["#e3d5f6", "#c3d68a", "#ff8b42", "#5e1238", "#2c0f33"],
    },
    {
      id: "platano",
      nombre: "Plátano",
      muestra: ["#d5dff9", "#a5d08f", "#ffd22e", "#4d2a10", "#151d4d"],
    },
    {
      id: "tomate",
      nombre: "Tomate",
      muestra: ["#c6eae6", "#a9d27c", "#ff7a66", "#74101a", "#07302f"],
    },
    {
      id: "higo",
      nombre: "Higo",
      muestra: ["#f9d5c8", "#b5cf8c", "#ea8fcb", "#3f1152", "#3a1020"],
    },
  ],
  tipografias: [
    { id: "gabarito", nombre: "Gabarito" },
    { id: "signika", nombre: "Signika" },
    { id: "piazzolla", nombre: "Piazzolla" },
  ],
};
