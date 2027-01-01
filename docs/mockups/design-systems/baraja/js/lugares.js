/**
 * The places of the house, and the card each one gets.
 *
 * A suit is a family of places: it gives the ink and the cuts. The drawing says
 * which place it is. Anything a household invents gets both from its name, or
 * from where it is, without anybody drawing it.
 *
 * It also moves some of the products of `../fixture.js`, which other designs
 * share and has four places only, and adds the few the new places need.
 */
(() => {
  "use strict";
  const D = window.STOKY;

  /* In the order of the code: whole line, one cut, two, three. The joker is for
     what belongs to no suit, and the blank card for what has no place yet. */
  const PALOS = {
    oros: { nombre: "Oros", roturas: 0, guarda: "Comida que aguanta" },
    copas: { nombre: "Copas", roturas: 1, guarda: "Lo delicado" },
    espadas: { nombre: "Espadas", roturas: 2, guarda: "Hielo y agua" },
    bastos: { nombre: "Bastos", roturas: 3, guarda: "Trastos y fuera" },
    comodin: { nombre: "Comodín", roturas: 0, guarda: "Cualquier otro" },
    blanca: { nombre: "Carta en blanco", roturas: 0, guarda: "Sin ubicación" },
  };

  const DIBUJOS = {
    /* The María biscuit: the coin. */
    galleta:
      '<circle cx="16" cy="16" r="13"/>' +
      [
        [16, 16],
        [16, 9],
        [22, 12.5],
        [22, 19.5],
        [16, 23],
        [10, 19.5],
        [10, 12.5],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.6" class="miga"/>`)
        .join(""),
    /* The milk jug: the cup. */
    jarra:
      '<path d="M22 12h6v11h-5" fill="none"/><path d="M5 4h17l-2 6 3 18H7l3-18z" class="hueco"/><path d="M9 16h12l2 12H7z"/>',
    /* Six blades of ice: the sword. */
    hielo: [0, 60, 120, 180, 240, 300]
      .map(
        (g) =>
          `<path d="m16 16-3.5-7L16 2l3.5 7z" transform="rotate(${g} 16 16)"/>`,
      )
      .join(""),
    /* The broom: the club. */
    escoba:
      '<path d="M16 2v13" fill="none"/><path d="M11 13h10v4H11z" class="hueco"/><path d="M11 17h10l4 12H7z"/><path d="m13.5 22-1 7M18.5 22l1 7" fill="none"/>',
    armario:
      '<path d="M4 3h24v23H4z"/><path d="M16 3v23M7 26v4M25 26v4" fill="none"/><path d="M8 7h4v8H8zM20 7h4v8h-4z" class="hueco"/>',
    botella:
      '<path d="M12 2h8v8l4 6v14H8V16l4-6z"/><path d="M8 18h16v7H8z" class="hueco"/>',
    maletin:
      '<path d="M11 9V3h10v6" fill="none"/><path d="M2 9h28v20H2z"/><path d="M13 12h6v4h4v6h-4v4h-6v-4H9v-6h4z" class="hueco"/>',
    banera:
      '<path d="M6 16V7c0-5 8-5 8 0" fill="none"/><path d="M10 7h8" fill="none"/><path d="M2 16h28l-4 11H6z"/><path d="M8 27v3M24 27v3" fill="none"/>',
    lavadora:
      '<path d="M4 2h24v28H4z" class="hueco"/><path d="M4 2h24v6H4z"/><circle cx="16" cy="19" r="7.5"/><path d="M11 19c3-3 6 3 10 0" fill="none"/>',
    garaje:
      '<path d="M2 13 16 3l14 10v17H2z"/><path d="M8 16h16v14H8z" class="hueco"/><path d="M8 21h16M8 25.5h16" fill="none"/>',
    maceta:
      '<path d="M16 20V10" fill="none"/><path d="M16 14C8 14 6 9 6 3c7 0 10 4 10 11zM16 17c0-6 4-9 10-9 0 6-4 9-10 9z"/><path d="M7 20h18l-3 10H10z" class="hueco"/>',
    blanca: '<path d="M6 2h20v28H6z" class="hueco" stroke-dasharray="4 3.2"/>',
  };

  /* What a name says by itself. Things come before rooms: "Nevera del garaje"
     is a fridge. */
  const SEGUN_NOMBRE = [
    [/nevera|frigo|vinoteca/, "copas", "jarra"],
    [/congelador|arcon/, "espadas", "hielo"],
    [/botiquin|medicin|farmacia/, "copas", "maletin"],
    [/despensa|fresquera/, "oros", "galleta"],
    [/bodega|vinos?\b/, "oros", "botella"],
    [/lavadero|lavadora|colada|plancha/, "espadas", "lavadora"],
    [/bano\b|aseo|ducha/, "espadas", "banera"],
    [/garaje|cochera|coche\b|taller/, "bastos", "garaje"],
    [/terraza|balcon|jardin|patio|huerto/, "bastos", "maceta"],
    [/trastero|desvan|buhardilla|sotano|altillo|limpieza/, "bastos", "escoba"],
    [/armario|alacena|aparador|mueble|estanteria/, "oros", "armario"],
  ];
  const llano = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

  /* Two initials, and a letter more when another joker already has them: after
     "Casa del pueblo", CP, comes "Caseta del perro", CPe. */
  const VACIAS = /^(de|del|la|las|el|los|y|en|a|al)$/;
  const iniciales = (nombre, usadas) => {
    const palabras = nombre
      .split(/[^\p{L}\p{N}]+/u)
      .filter((p) => p && !VACIAS.test(llano(p)))
      .map((p) => [...p.toLocaleLowerCase("es")]);
    const [una = [...(nombre.trim() || "?")], otra] = palabras;
    const grande = (l) => l.toLocaleUpperCase("es");
    const A = grande(una[0]);
    const candidatas = otra
      ? [
          A + grande(otra[0]),
          ...otra.slice(1).map((l) => A + grande(otra[0]) + l),
          ...una.slice(1).map((l) => A + l + grande(otra[0])),
        ]
      : [A + (una[1] ?? ""), ...una.slice(2).map((l) => A + una[1] + l)];
    for (let n = 2; n < 100; n++) candidatas.push(A + n);
    return candidatas.find((s) => !usadas.has(s)) ?? candidatas[0];
  };

  const escapar = (s) => s.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
  /* Three letters get a wider card, and are pressed to fit in it. */
  const figura = (letras) =>
    [...letras].length > 2
      ? `<path d="M1 2h30v28H1z" class="hueco"/><text x="16" y="21" class="tres" textLength="24" lengthAdjust="spacingAndGlyphs">${escapar(letras)}</text>`
      : `<path d="M4 2h24v28H4z" class="hueco"/><text x="16" y="21.5">${escapar(letras)}</text>`;

  /* `elegido`: the suit the household chose, if it did not like ours. */
  const carta = (nombre, elegido, usadas = new Set()) => {
    const [, palo, dibujo] =
      SEGUN_NOMBRE.find(([re]) => re.test(llano(nombre))) ?? [];
    if (dibujo) return { palo: elegido ?? palo, dibujo: DIBUJOS[dibujo] };
    const letras = iniciales(nombre, usadas);
    usadas.add(letras);
    return { palo: elegido ?? "comodin", dibujo: figura(letras) };
  };

  /* ---- This household ------------------------------------------------------- */

  /* As the application keeps them: a name and, maybe, a place it is in.
     `aMano` are the ones the household wants one press away. */
  const DE_CASA = [
    { id: "despensa", nombre: "Despensa", aMano: true },
    { id: "armario", nombre: "Armario de la cocina" },
    { id: "nevera", nombre: "Nevera", aMano: true },
    { id: "cajon", nombre: "Cajón de la verdura", padre: "nevera" },
    { id: "botiquin", nombre: "Botiquín" },
    { id: "congelador", nombre: "Congelador", aMano: true },
    { id: "bano", nombre: "Baño" },
    { id: "lavadero", nombre: "Lavadero" },
    { id: "trastero", nombre: "Trastero" },
    { id: "garaje", nombre: "Garaje" },
    { id: "pueblo", nombre: "Casa del pueblo" },
  ];
  const SIN = {
    id: "",
    nombre: "Sin ubicación",
    palo: "blanca",
    dibujo: DIBUJOS.blanca,
  };

  const usadas = new Set();
  const porId = new Map([["", SIN]]);
  for (const l of DE_CASA) {
    const padre = porId.get(l.padre);
    /* What is inside a place is of that place: same suit, same drawing. */
    porId.set(l.id, {
      ...l,
      ...(padre
        ? { palo: padre.palo, dibujo: padre.dibujo }
        : carta(l.nombre, l.palo, usadas)),
    });
  }
  const de = (id) => porId.get(id) ?? SIN;
  const raiz = (id) => (de(id).padre ? raiz(de(id).padre) : de(id).id);
  const minuscula = (s) => s[0].toLowerCase() + s.slice(1);
  /* From the outside in: "Nevera, cajón de la verdura". */
  const camino = (id) => {
    const l = de(id);
    return l.padre ? `${camino(l.padre)}, ${minuscula(l.nombre)}` : l.nombre;
  };
  /* The way in from the root, without it: "Cajón de la verdura". */
  const dentro = (id) => {
    const l = de(id);
    if (!l.padre) return "";
    const antes = dentro(l.padre);
    return antes ? `${antes}, ${minuscula(l.nombre)}` : l.nombre;
  };
  const orden = Object.keys(PALOS);
  const raices = [...porId.values()]
    .filter((l) => !l.padre)
    .sort((a, b) => orden.indexOf(a.palo) - orden.indexOf(b.palo));
  const arbol = (id) => [
    id,
    ...DE_CASA.filter((l) => l.padre === id).flatMap((l) => arbol(l.id)),
  ];

  window.LUGARES = {
    PALOS,
    carta,
    usadas,
    de,
    raiz,
    camino,
    dentro,
    arbol,
    raices: raices.map((l) => l.id),
    todos: raices.flatMap((l) => arbol(l.id)),
  };

  /* ---- What is kept in them --------------------------------------------------- */

  const DE_ANTES = {
    Nevera: "nevera",
    Congelador: "congelador",
    Despensa: "despensa",
    Trastero: "trastero",
  };
  const MUDANZA = {
    espinacas: "cajon",
    cafe: "armario",
    galletas: "armario",
    papel: "bano",
    detergente: "lavadero",
  };
  for (const p of D.productos)
    p.lugar = MUDANZA[p.id] ?? DE_ANTES[p.ubicacion] ?? "";

  const nuevo = (
    id,
    nombre,
    marca,
    categoria,
    lugar,
    stock,
    minimo,
    [unidad, unidades],
    caducaEn = null,
  ) => ({
    id,
    nombre,
    marca,
    categoria,
    lugar,
    stock,
    minimo,
    unidad,
    unidades,
    caducaEn,
  });
  D.productos.push(
    nuevo(
      "zanahorias",
      "Zanahorias",
      null,
      "Frescos",
      "cajon",
      1,
      1,
      ["bolsa", "bolsas"],
      12,
    ),
    nuevo(
      "paracetamol",
      "Paracetamol",
      "Cinfa",
      "Salud",
      "botiquin",
      1,
      1,
      ["caja", "cajas"],
      240,
    ),
    nuevo("tiritas", "Tiritas", null, "Salud", "botiquin", 2, 1, [
      "caja",
      "cajas",
    ]),
    nuevo("gel", "Gel de ducha", "Sanex", "Hogar", "bano", 2, 1, [
      "bote",
      "botes",
    ]),
    nuevo("suavizante", "Suavizante", "Flor", "Hogar", "lavadero", 1, 1, [
      "botella",
      "botellas",
    ]),
    nuevo("bombillas", "Bombillas LED", null, "Hogar", "trastero", 1, null, [
      "unidad",
      "unidades",
    ]),
    nuevo("pilas", "Pilas AA", "Duracell", "Hogar", "trastero", 8, 4, [
      "unidad",
      "unidades",
    ]),
    nuevo(
      "agua",
      "Agua mineral",
      "Font Vella",
      "Bebidas",
      "garaje",
      2,
      6,
      ["garrafa", "garrafas"],
      330,
    ),
    nuevo("lena", "Leña", null, "Hogar", "pueblo", 3, null, ["saco", "sacos"]),
    nuevo(
      "miel",
      "Miel de romero",
      null,
      "Despensa",
      "",
      1,
      null,
      ["tarro", "tarros"],
      420,
    ),
  );
})();
