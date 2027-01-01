/** What can be combined. Read by `../ajustes.js` and `../probador.html`. */
(window.SISTEMAS ??= {})["eje"] = {
  nombre: "Eje",
  // Ground, what is missing, what is to spare, ink, field.
  paletas: [
    {
      id: "hielo",
      nombre: "Hielo",
      muestra: ["#eaf4fb", "#c81e56", "#2a51b8", "#0e1b45", "#ffffff"],
    },
    {
      id: "puor",
      nombre: "Naranja y morado",
      muestra: ["#faf8fd", "#bf4d00", "#6a41ad", "#25133f", "#ffffff"],
    },
    {
      id: "brbg",
      nombre: "Ocre y verdeazul",
      muestra: ["#f0f8f6", "#a65c00", "#0b7268", "#0a312d", "#ffffff"],
    },
    {
      id: "viena",
      nombre: "Rojo y negro, Viena",
      muestra: ["#ffffff", "#c4141f", "#4a5058", "#16181b", "#ffffff"],
    },
  ],
  tipografias: [
    { id: "merriweather", nombre: "Merriweather Sans" },
    { id: "anek", nombre: "Anek Latin" },
    { id: "encode", nombre: "Encode Sans" },
  ],
};
