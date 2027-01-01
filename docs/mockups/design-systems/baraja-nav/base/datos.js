/**
 * The house: what there is, where, and what can be done with it. It draws
 * nothing. Loaded after `../../fixture.js`, which has the sixteen products every
 * design shares; the ten more and the places are here.
 *
 * Every read returns a copy. Every change says what it did to the screen reader,
 * tells who is listening (`alCambiar`) and can be undone.
 */
(() => {
  "use strict";
  const F = window.STOKY;

  /* ---- Places -------------------------------------------------------------- */

  /* A suit is a family of places: it gives the ink and the cuts of the line.
     The drawing (`piezas.js`) says which place it is. */
  const PALOS = {
    oros: { nombre: "Oros", cortes: 0, guarda: "Comida que aguanta" },
    copas: { nombre: "Copas", cortes: 1, guarda: "Lo delicado" },
    espadas: { nombre: "Espadas", cortes: 2, guarda: "Hielo y agua" },
    bastos: { nombre: "Bastos", cortes: 3, guarda: "Trastos y fuera" },
    comodin: { nombre: "Comodín", cortes: 0, guarda: "Cualquier otro" },
    blanca: { nombre: "Carta en blanco", cortes: 0, guarda: "Sin ubicación" },
  };
  const minuscula = (s) => s[0].toLowerCase() + s.slice(1);
  const CASA = [
    ["despensa", "Despensa", "oros", "galleta"],
    ["armario", "Armario de la cocina", "oros", "armario"],
    ["nevera", "Nevera", "copas", "jarra"],
    /* What is inside a place is of that place: same suit, same drawing. */
    ["cajon", "Cajón de la verdura", "copas", "jarra", "nevera"],
    ["botiquin", "Botiquín", "copas", "maletin"],
    ["congelador", "Congelador", "espadas", "hielo"],
    ["bano", "Baño", "espadas", "banera"],
    ["lavadero", "Lavadero", "espadas", "lavadora"],
    ["trastero", "Trastero", "bastos", "escoba"],
    ["garaje", "Garaje", "bastos", "garaje"],
    ["pueblo", "Casa del pueblo", "comodin", "CP"],
    ["", "Sin ubicación", "blanca", "blanca"],
  ];
  /* `camino`: from the outside in, "Nevera, cajón de la verdura". */
  const lugares = CASA.map(([id, nombre, palo, dibujo, padre = null]) => {
    const fuera = CASA.find((l) => l[0] === padre);
    const camino = fuera ? `${fuera[1]}, ${minuscula(nombre)}` : nombre;
    return Object.freeze({ id, nombre, camino, padre, palo, dibujo });
  });
  Object.freeze(lugares);
  const lugar = (id) => lugares.find((l) => l.id === id) ?? lugares.at(-1);

  /* ---- Products -------------------------------------------------------------- */

  const DE_FIXTURE = {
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
  /* In full: "2 L" is not a word to somebody who hears it. */
  const ENTERAS = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
  const enPalabras = (s) =>
    s
      .replace(/€\/(\p{L}+)/gu, (_, u) => `€ por ${ENTERAS[u]?.[0] ?? u}`)
      .replace(
        /([\d,]+) (L|kg)(?!\p{L})/gu,
        (_, n, u) => `${n} ${ENTERAS[u][n === "1" ? 0 : 1]}`,
      );
  const mejorDe = (id) => {
    const m = F.lista.items.find((i) => i.id === id)?.mejor;
    return m ? { precio: enPalabras(m.precio), tienda: m.tienda } : null;
  };

  const MAS = [
    /* id, nombre, marca, categoria, lugar, stock, minimo, unidad, unidades, caducaEn */
    [
      "zanahorias",
      "Zanahorias",
      null,
      "Frescos",
      "cajon",
      1,
      1,
      "bolsa",
      "bolsas",
      12,
    ],
    [
      "paracetamol",
      "Paracetamol",
      "Cinfa",
      "Salud",
      "botiquin",
      1,
      1,
      "caja",
      "cajas",
      240,
    ],
    [
      "tiritas",
      "Tiritas",
      null,
      "Salud",
      "botiquin",
      2,
      1,
      "caja",
      "cajas",
      null,
    ],
    [
      "gel",
      "Gel de ducha",
      "Sanex",
      "Hogar",
      "bano",
      2,
      1,
      "bote",
      "botes",
      null,
    ],
    [
      "suavizante",
      "Suavizante",
      "Flor",
      "Hogar",
      "lavadero",
      1,
      1,
      "botella",
      "botellas",
      null,
    ],
    [
      "bombillas",
      "Bombillas LED",
      null,
      "Hogar",
      "trastero",
      1,
      null,
      "unidad",
      "unidades",
      null,
    ],
    [
      "pilas",
      "Pilas AA",
      "Duracell",
      "Hogar",
      "trastero",
      8,
      4,
      "unidad",
      "unidades",
      null,
    ],
    [
      "agua",
      "Agua mineral",
      "Font Vella",
      "Bebidas",
      "garaje",
      2,
      6,
      "garrafa",
      "garrafas",
      330,
    ],
    ["lena", "Leña", null, "Hogar", "pueblo", 3, null, "saco", "sacos", null],
    [
      "miel",
      "Miel de romero",
      null,
      "Despensa",
      "",
      1,
      null,
      "tarro",
      "tarros",
      420,
    ],
  ];
  const nuevo = ([
    id,
    nombre,
    marca,
    categoria,
    donde,
    stock,
    minimo,
    unidad,
    unidades,
    caducaEn,
  ]) => ({
    id,
    nombre,
    marca,
    categoria,
    lugar: donde,
    stock,
    minimo,
    unidad,
    unidades,
    caducaEn,
    mejor: mejorDe(id),
  });

  /* Everything that changes. */
  let casa = {
    productos: [
      ...F.productos.map((p) =>
        nuevo([
          p.id,
          p.nombre,
          p.marca,
          p.categoria,
          MUDANZA[p.id] ?? DE_FIXTURE[p.ubicacion] ?? "",
          p.stock,
          p.minimo,
          ...(ENTERAS[p.unidad] ?? [p.unidad, p.unidades]),
          p.caducaEn,
        ]),
      ),
      ...MAS.map(nuevo),
    ],
    lista: F.lista.items.map((i) => ({
      id: i.id,
      nombre: i.nombre,
      cantidad: enPalabras(i.cantidad),
      tienda: i.tienda,
      marcado: i.comprado,
    })),
    lineas: F.ticket.lineas.map((l, id) => ({
      id,
      ...l,
      /* As the receipt says: the eggs come by the dozen. */
      unidades: l.leido.startsWith("HUEVOS") ? 12 : 1,
    })),
    guardado: false,
  };

  const AZ = (a, b) => a.nombre.localeCompare(b.nombre, "es");
  const copia = (x) => structuredClone(x);
  const real = (id) => casa.productos.find((p) => p.id === id);
  const productos = () => copia(casa.productos).sort(AZ);
  const producto = (id) => copia(real(id));
  /* With what is in the places inside it. */
  const deLugar = (id) =>
    productos().filter(
      (p) => p.lugar === id || (id && lugar(p.lugar).padre === id),
    );

  /* ---- Words ------------------------------------------------------------------- */

  const num = (n) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
  /* "2 litros", "0,6 kilos", "1 caja". */
  const cantidad = (p, n = p.stock) =>
    `${num(n)} ${n === 1 ? p.unidad : p.unidades}`;
  const caducidad = ({ caducaEn: d }) => {
    if (d === null) return "No caduca";
    if (d < -1) return `Caducó hace ${-d} días`;
    if (d === -1) return "Caducó ayer";
    if (d === 0) return "Caduca hoy";
    if (d === 1) return "Caduca mañana";
    if (d < 60) return `Caduca en ${d} días`;
    return `Caduca en ${Math.round(d / 30)} meses`;
  };
  const situacion = (p) =>
    p.stock <= 0
      ? "nada"
      : p.minimo !== null && p.stock < p.minimo
        ? "poco"
        : "bien";
  const enCasa = (p) =>
    !p
      ? "No está entre tus productos"
      : p.stock <= 0
        ? "No queda nada en casa"
        : `En casa: ${p.minimo === null ? cantidad(p) : `${num(p.stock)} de ${cantidad(p, p.minimo)}`}`;

  /* ---- What needs looking at ------------------------------------------------------ */

  /* Gone off, or about to within a week: the first one cannot wait. */
  const urgentes = () =>
    productos()
      .filter((p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7)
      .sort((a, b) => a.caducaEn - b.caducaEn);
  const faltan = () =>
    productos()
      .filter((p) => p.minimo !== null && p.stock < p.minimo)
      .sort((a, b) => a.stock / a.minimo - b.stock / b.minimo);
  const lista = () =>
    casa.lista.map((i) => ({
      ...i,
      casa: enCasa(real(i.id)),
      lugar: real(i.id)?.lugar ?? null,
      mejor: copia(real(i.id)?.mejor ?? null),
    }));

  const llano = (s) =>
    s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  /* By name, brand, kind or place, without minding accents. What begins as it
     was written goes first. */
  const buscar = (texto) => {
    const palabras = llano(texto).split(/\s+/).filter(Boolean);
    if (!palabras.length) return [];
    const empieza = (p) => (llano(p.nombre).startsWith(palabras[0]) ? 0 : 1);
    return productos()
      .filter((p) => {
        const todo = llano(
          [p.nombre, p.marca, p.categoria, lugar(p.lugar).camino].join(" "),
        );
        return palabras.every((x) => todo.includes(x));
      })
      .sort((a, b) => empieza(a) - empieza(b));
  };

  /* ---- The voice -------------------------------------------------------------------- */

  /* Somebody has to be listening before it is written, and what lies behind an
     open modal is not heard: so it goes inside, and a moment before. */
  const voz = document.createElement("div");
  voz.setAttribute("role", "status");
  voz.style.cssText =
    "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
  const ponerVoz = () => {
    const donde =
      [...document.querySelectorAll("dialog:modal")].at(-1) ?? document.body;
    if (voz.parentElement === donde && voz.isConnected) return false;
    donde.append(voz);
    return true;
  };
  let pendiente = 0;
  const decir = (texto) => {
    clearTimeout(pendiente);
    voz.textContent = "";
    ponerVoz();
    const hablar = () => {
      if (ponerVoz()) pendiente = setTimeout(hablar, 120);
      else voz.textContent = texto;
    };
    pendiente = setTimeout(hablar, 120);
  };
  if (document.body) ponerVoz();
  else addEventListener("DOMContentLoaded", ponerVoz);

  /* ---- Changes ------------------------------------------------------------------------ */

  const oyentes = new Set();
  const alCambiar = (fn) => {
    oyentes.add(fn);
    return () => oyentes.delete(fn);
  };
  const contar = (cambio) => {
    for (const fn of oyentes) fn(cambio);
  };
  /* Newest last, each with the house as it was before. */
  const hechos = [];
  const cambiar = (que, id, nombre, hacer) => {
    const antes = copia(casa);
    /* `ahora` is how things are left: not true any more once it is undone. */
    const [hecho, ahora = ""] = [hacer()].flat();
    const texto = `${hecho} ${ahora}`.trim();
    hechos.push({ que, id, nombre, texto, hecho, antes });
    contar({ que, id, nombre, texto });
    decir(texto);
    return texto;
  };
  const redondo = (n) => Math.round(n * 100) / 100;
  const valida = (n) => Number.isFinite(n) && n > 0;

  /* Without an amount, one, or what is left if it is less. */
  const usar = (id, cuanto = Math.min(1, real(id)?.stock ?? 0)) => {
    const p = real(id);
    const n = Math.min(cuanto, p?.stock ?? 0);
    if (!p || !valida(n)) return "";
    return cambiar("usar", id, p.nombre, () => {
      p.stock = redondo(p.stock - n);
      return [
        `Has usado ${cantidad(p, n)} de «${p.nombre}».`,
        p.stock ? `Ahora hay ${cantidad(p)}.` : "No queda nada.",
      ];
    });
  };
  const guardar = (id, cuanto = 1, donde = real(id)?.lugar) => {
    const p = real(id);
    if (!p || !valida(cuanto)) return "";
    return cambiar("guardar", id, p.nombre, () => {
      p.stock = redondo(p.stock + cuanto);
      const mudado = p.lugar !== donde;
      p.lugar = lugar(donde).id;
      return [
        `Has guardado ${cantidad(p, cuanto)} de «${p.nombre}».`,
        `Ahora hay ${cantidad(p)}${mudado ? ` en: ${minuscula(lugar(donde).camino)}` : ""}.`,
      ];
    });
  };
  const mover = (id, donde) => {
    const p = real(id);
    if (!p || p.lugar === lugar(donde).id) return "";
    return cambiar("mover", id, p.nombre, () => {
      p.lugar = lugar(donde).id;
      return `«${p.nombre}» se guarda ahora en: ${minuscula(lugar(donde).camino)}.`;
    });
  };

  /* A product by its id or its name, or anything written by hand. */
  const apuntar = (que) => {
    const escrito = String(que).trim();
    if (!escrito) return "";
    const p =
      real(escrito) ??
      casa.productos.find((x) => llano(x.nombre) === llano(escrito));
    const nombre = p?.nombre ?? escrito;
    const id = p?.id ?? `nota-${llano(escrito).replace(/[^a-z0-9]+/g, "-")}`;
    const ya = casa.lista.find((i) => i.id === id);
    if (ya && !ya.marcado) {
      const texto = `«${nombre}» ya estaba en la lista.`;
      decir(texto);
      return texto;
    }
    return cambiar("apuntar", id, nombre, () => {
      if (ya) ya.marcado = false;
      else
        casa.lista.push({
          id,
          nombre,
          cantidad: p
            ? cantidad(p, redondo(Math.max(1, (p.minimo ?? 0) - p.stock)))
            : "",
          tienda: null,
          marcado: false,
        });
      return `«${nombre}» está en la lista.`;
    });
  };
  const marcar = (id, si = true) => {
    const i = casa.lista.find((x) => x.id === id);
    if (!i || i.marcado === si) return "";
    return cambiar("marcar", id, i.nombre, () => {
      i.marcado = si;
      return si
        ? `«${i.nombre}» está en el carro.`
        : `«${i.nombre}» vuelve a la lista.`;
    });
  };

  /* ---- The receipt ------------------------------------------------------------------------ */

  const porResolver = (l) => l.estado === "elegir" || l.estado === "nuevo";
  const ticket = {
    tienda: F.ticket.tienda,
    fecha: F.ticket.fecha,
    total: F.ticket.total,
    get lineas() {
      return copia(casa.lineas);
    },
    get pendientes() {
      return casa.lineas.filter(porResolver).length;
    },
    get guardado() {
      return casa.guardado;
    },
  };
  /* Says which product a line is. `lugar`, for one the house did not have. */
  const resolver = (id, nombre, donde) => {
    const l = casa.lineas[id];
    const suyo = nombre.trim();
    if (!l || !suyo) return "";
    return cambiar("resolver", id, suyo, () => {
      Object.assign(l, { estado: "confirmado", producto: suyo, lugar: donde });
      return `Confirmado: ${suyo}.`;
    });
  };
  const corregir = (id, { nombre, precio }) => {
    const l = casa.lineas[id];
    if (!l) return "";
    return cambiar("corregir", id, nombre, () => {
      Object.assign(l, { nombre, precio });
      return `Línea corregida: ${nombre}.`;
    });
  };
  /* Once nothing is left to review, all of it goes into the house. */
  const guardarTicket = () => {
    if (casa.guardado || ticket.pendientes) return "";
    return cambiar("ticket", "ticket", F.ticket.tienda, () => {
      for (const l of casa.lineas) {
        let p = casa.productos.find(
          (x) => llano(x.nombre) === llano(l.producto),
        );
        if (!p) {
          p = nuevo([
            `nuevo-${l.id}`,
            l.producto,
            null,
            "Sin categoría",
            lugar(l.lugar).id,
            0,
            null,
            "paquete",
            "paquetes",
            null,
          ]);
          casa.productos.push(p);
        }
        p.stock = redondo(p.stock + l.unidades);
      }
      casa.guardado = true;
      return "El ticket está guardado en casa.";
    });
  };

  /* ---- Undo ------------------------------------------------------------------------------------ */

  const deshacer = () => {
    const h = hechos.pop();
    if (!h) return "";
    casa = h.antes;
    const texto = `Deshecho: ${minuscula(h.hecho)}`;
    contar({ que: "deshacer", id: h.id, nombre: h.nombre, texto });
    decir(texto);
    return texto;
  };
  /* What has been done since it was opened, the newest first. */
  const ultimos = () =>
    hechos
      .map(({ que, id, nombre, texto }) => ({ que, id, nombre, texto }))
      .reverse();

  window.BARAJA = {
    hogar: F.hogar,
    persona: F.persona,
    hoy: F.hoy,
    PALOS,
    lugares,
    lugar,
    productos,
    producto,
    deLugar,
    urgentes,
    faltan,
    lista,
    ticket,
    buscar,
    /* The litre of milk, the oldest first. */
    precios: () => copia(F.precioLeche),
    num,
    cantidad,
    caducidad,
    situacion,
    usar,
    guardar,
    mover,
    apuntar,
    marcar,
    resolver,
    corregir,
    guardarTicket,
    deshacer,
    ultimos,
    alCambiar,
    decir,
    /* For the script that measures: plain, and as things are now. */
    estado: () => ({
      casa: Object.fromEntries(casa.productos.map((p) => [p.id, p.stock])),
      lista: casa.lista.map(({ id, nombre, marcado }) => ({
        id,
        nombre,
        marcado,
      })),
      tema: document.documentElement.dataset.theme,
    }),
  };
})();
