/* What can be combined. Read by ../ajustes.js, ../probador.html and review.ts.
   Four pairs out of the same fridge: the page is one, the ink is the other.
   muestra: page, foot, ink, "falta", "corre prisa". */
(window.SISTEMAS ??= {}).frase = {
  nombre: "Frase",
  paletas: [
    {
      id: "pistacho",
      nombre: "Pistacho y berenjena",
      muestra: ["#cfefae", "#b9e08f", "#2b0830", "#d6c2ff", "#ffb765"],
    },
    {
      id: "limon",
      nombre: "Limón y lombarda",
      muestra: ["#fbee74", "#efdc3f", "#22104f", "#d3c8ff", "#ffa98f"],
    },
    {
      id: "arandano",
      nombre: "Arándano y granada",
      muestra: ["#cdd6ff", "#b3c0fb", "#45061f", "#f1c6f7", "#ffc163"],
    },
    {
      id: "mandarina",
      nombre: "Mandarina y acelga",
      muestra: ["#ffc582", "#fbb263", "#04301f", "#dccdff", "#ff9f8f"],
    },
  ],
  tipografias: [
    { id: "familjen", nombre: "Familjen Grotesk" },
    { id: "radio", nombre: "Radio Canada" },
    { id: "epunda", nombre: "Epunda Slab" },
  ],
};
