/**
 * `?veinte=1`: the same house with twenty places, to see that it holds. Loaded
 * between `datos.js` and `piezas.js`.
 *
 * shortcut: the nine places added are empty and nothing can be put in them,
 * because the house keeps its own table of places. Upgrade when `datos.js` has
 * the flag itself.
 */
(() => {
  "use strict";
  if (new URLSearchParams(location.search).get("veinte") !== "1") return;
  const B = window.BARAJA;
  /* After which place each one goes: a family stays together, and what is
     inside another comes right after it. */
  const MAS = [
    ["armario", "alacena", "Alacena", "oros", "armario"],
    ["armario", "especiero", "Especiero", "oros", "armario", "armario"],
    ["armario", "frutero", "Frutero", "oros", "galleta"],
    ["cajon", "puerta", "Puerta de la nevera", "copas", "jarra", "nevera"],
    ["botiquin", "mesilla", "Mesilla de noche", "copas", "maletin"],
    ["congelador", "arcon", "Arcón congelador", "espadas", "hielo"],
    ["bano", "aseo", "Aseo", "espadas", "banera"],
    ["trastero", "limpieza", "Armario de la limpieza", "bastos", "escoba"],
    ["garaje", "terraza", "Terraza", "bastos", "escoba"],
  ];
  const lugares = B.lugares.flatMap((l) => [
    l,
    ...MAS.filter(([tras]) => tras === l.id)
      /* The one inside goes first, next to what holds it. */
      .sort((a, b) => Boolean(b[5]) - Boolean(a[5]))
      .map(([, id, nombre, palo, dibujo, padre = null]) =>
        Object.freeze({
          id,
          nombre,
          camino: padre
            ? `${B.lugar(padre).nombre}, ${nombre[0].toLowerCase()}${nombre.slice(1)}`
            : nombre,
          padre,
          palo,
          dibujo,
        }),
      ),
  ]);
  B.lugares = Object.freeze(lugares);
  B.lugar = (id) => lugares.find((l) => l.id === id) ?? lugares.at(-1);
  B.deMas = new Set(MAS.map((m) => m[1]));
})();
