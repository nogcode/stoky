/**
 * `?veinte=1`: the same house with twenty places, three more of them inside
 * others. It goes before `datos.js`, which shuts its list of places with a
 * freeze: the new ones get in just before.
 */
(() => {
  "use strict";
  if (!new URLSearchParams(location.search).has("veinte")) return;
  const MAS = [
    /* id, nombre, palo, dibujo, padre */
    ["conservas", "Balda de las conservas", "oros", "galleta", "despensa"],
    ["bodega", "Bodega", "oros", "armario"],
    ["terraza", "Nevera de la terraza", "copas", "jarra"],
    ["mesilla", "Mesilla de noche", "copas", "maletin"],
    ["mueble", "Mueble del lavabo", "espadas", "banera", "bano"],
    ["fregadero", "Debajo del fregadero", "espadas", "lavadora"],
    ["altillo", "Altillo del pasillo", "bastos", "escoba"],
    ["herramientas", "Caja de herramientas", "bastos", "garaje", "garaje"],
    ["abuela", "Casa de la abuela", "comodin", "CP"],
  ];
  const MUDANZA = {
    garbanzos: "conservas",
    tomate: "conservas",
    aceite: "bodega",
    yogur: "terraza",
    paracetamol: "mesilla",
    gel: "mueble",
    suavizante: "fregadero",
    bombillas: "altillo",
    pilas: "herramientas",
  };
  const cerrar = Object.freeze;
  Object.freeze = (x) => {
    if (Array.isArray(x) && x.at(-1)?.id === "") {
      Object.freeze = cerrar;
      for (const [id, nombre, palo, dibujo, padre = null] of MAS) {
        const fuera = x.find((l) => l.id === padre);
        const camino = fuera
          ? `${fuera.nombre}, ${nombre[0].toLowerCase()}${nombre.slice(1)}`
          : nombre;
        x.splice(-1, 0, { id, nombre, camino, padre, palo, dibujo });
      }
    }
    return cerrar(x);
  };
  /* Everything is in its new place before anybody draws or listens. */
  addEventListener(
    "stoky-base",
    () => {
      for (const [id, donde] of Object.entries(MUDANZA))
        window.BARAJA.mover(id, donde);
      window.BARAJA.decir("");
    },
    { once: true },
  );
})();
