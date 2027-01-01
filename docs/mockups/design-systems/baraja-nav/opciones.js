/* The seven ways of getting about that are still in the running, for
   probador.html: each is Baraja, with its palettes and typefaces, and has
   screens of its own instead of the six the other systems share. */
for (const [id, nombre] of [
  ["d1", "La ronda"],
  ["b3", "Cada cosa en su sitio"],
  ["f1", "Dicho y hecho"],
  ["a1", "Por su nombre"],
  ["e3", "Las jugadas"],
  ["d2", "Tres montones"],
  ["d4", "Reparto"],
])
  window.SISTEMAS[`baraja-nav/${id}`] = {
    ...window.SISTEMAS.baraja,
    nombre: `Baraja: ${nombre}`,
    pantallasPropias: true,
  };
