/* The three versions of Reparto to choose the finalist from, and the seven ways
   of getting about that were compared, for probador.html: each is Baraja, with
   its palettes and typefaces, and has screens of its own instead of the six the
   other systems share. */
for (const [id, nombre] of [
  ["r1", "Reparto 1, Dorso"],
  ["r2", "Reparto 2, La carta sacada"],
  ["r3", "Reparto 3, La baraja vuelta"],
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
