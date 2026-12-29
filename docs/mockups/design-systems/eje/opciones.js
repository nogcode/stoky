/** What can be combined. Read by `../ajustes.js` and `../probador.html`. */
(window.SISTEMAS ??= {})["eje"] = {
  nombre: "Eje",
  // Ground, what is missing, what is to spare, ink, field.
  paletas: [
    {
      id: "hielo",
      nombre: "Hielo",
      muestra: ["#dff0f8", "#dc1259", "#0c31b8", "#0a1840", "#ffffff"],
    },
    {
      id: "puor",
      nombre: "Naranja y morado (PuOr)",
      muestra: ["#e9e4f6", "#c04e00", "#54278f", "#241041", "#ffffff"],
    },
    {
      id: "brbg",
      nombre: "Ocre y verdeazul (BrBG)",
      muestra: ["#cfece6", "#ad6000", "#004f48", "#06302c", "#ffffff"],
    },
    {
      id: "viena",
      nombre: "Rojo y negro, Viena",
      muestra: ["#dcdfe2", "#cc1420", "#16181b", "#16181b", "#ffffff"],
    },
  ],
  tipografias: [
    { id: "anybody", nombre: "Anybody" },
    { id: "anek", nombre: "Anek Latin" },
    { id: "science", nombre: "Science Gothic y Encode Sans" },
  ],
};
