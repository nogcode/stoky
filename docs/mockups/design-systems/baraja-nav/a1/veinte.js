/**
 * `?veinte=1`: the same house with twenty places, to see whether the way of
 * getting about holds. Loaded after `../base/datos.js`.
 *
 * shortcut: the nine new places are empty and nothing can be moved into them,
 * because the base keeps its own list of places; it needs its own data when
 * somebody has to try more than getting about.
 */
(() => {
  "use strict";
  if (!new URLSearchParams(location.search).has("veinte")) return;
  const B = window.BARAJA;
  /* `[after which one, id, name, suit, drawing, inside which one]`. */
  const MAS = [
    ["despensa", "alacena", "Alacena", "oros", "galleta"],
    ["armario", "especiero", "Especiero", "oros", "armario", "armario"],
    ["cajon", "nevera2", "Nevera del garaje", "copas", "jarra"],
    ["botiquin", "neceser", "Neceser", "copas", "maletin"],
    ["congelador", "arcon", "Arcón", "espadas", "hielo"],
    ["bano", "aseo", "Aseo", "espadas", "banera"],
    ["trastero", "buhardilla", "Buhardilla", "bastos", "escoba"],
    ["garaje", "tornillos", "Caja de tornillos", "bastos", "garaje", "garaje"],
    ["tornillos", "terraza", "Terraza", "bastos", "escoba"],
  ];
  const lugares = [...B.lugares];
  for (const [tras, id, nombre, palo, dibujo, padre = null] of MAS) {
    const fuera = lugares.find((l) => l.id === padre);
    const camino = fuera ? `${fuera.nombre}, ${nombre.toLowerCase()}` : nombre;
    lugares.splice(
      lugares.findIndex((l) => l.id === tras) + 1,
      0,
      Object.freeze({ id, nombre, camino, padre, palo, dibujo }),
    );
  }
  const propios = new Set(MAS.map((m) => m[1]));
  B.lugares = Object.freeze(lugares);
  B.lugar = (id) => lugares.find((l) => l.id === id) ?? lugares.at(-1);
  /* Said, instead of losing the thing in "Sin ubicación". */
  const mover = B.mover;
  B.mover = (id, donde) => {
    if (!propios.has(donde)) return mover(id, donde);
    const texto = `En esta maqueta no se puede guardar nada en: ${B.lugar(donde).nombre.toLowerCase()}.`;
    B.decir(texto);
    window.VISTAS?.avisar(texto);
    return "";
  };
})();
