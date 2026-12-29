/* Read by ajustes.js, probador.html and review.ts: it declares, nothing else.
   The palettes are four stalls of one market; the typefaces, three ways of
   writing its signs. */
(window.SISTEMAS ??= {}).mercado = {
  nombre: "Mercado",
  // Wall, crate, ink, "look at this" sign, "now" sign.
  paletas: [
    {
      id: "fruteria",
      nombre: "Frutería",
      muestra: ["#ffffff", "#eaeff7", "#161f7a", "#eaff1a", "#ff70b1"],
    },
    {
      id: "carniceria",
      nombre: "Carnicería",
      muestra: ["#ffffff", "#eceff2", "#85091b", "#ffe926", "#ff9cc4"],
    },
    {
      id: "pescaderia",
      nombre: "Pescadería",
      muestra: ["#dceef5", "#c6e1eb", "#073243", "#0d2a36", "#ff9180"],
    },
    {
      id: "variantes",
      nombre: "Aceitunas y variantes",
      muestra: ["#e6f0c8", "#d4e3aa", "#2a3b0a", "#ffe21a", "#ff8fae"],
    },
  ],
  tipografias: [
    { id: "rotulador", nombre: "Rotulador y Asap" },
    { id: "librillo", nombre: "Librillo y Sofia Sans" },
    { id: "pincel", nombre: "Pincel, Sansita y Asap" },
  ],
};
