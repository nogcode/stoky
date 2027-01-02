/**
 * Reparto: «Tres montones» showed at once what is to buy, what is at home and
 * what is used up. Here each pile keeps it in cards, and deals them when it is
 * pressed: one is chosen, and only that is in the page.
 *
 * The place of a card never moves, and it can be pressed from the first moment:
 * what travels from the pile is only its drawing.
 */
const B = window.BARAJA;
const P = window.PIEZAS;
const C = window.COMUN;

const enElCarro = () =>
  B.lista().filter(
    (i) => i.marcado && B.producto(i.id) && !C.guardadas.has(i.id),
  );
const porComprar = () =>
  B.lista().filter((i) => !i.marcado && !C.guardadas.has(i.id));
const gastados = () => B.productos().filter((p) => p.stock <= 0);
const pocos = () => B.faltan().filter((p) => p.stock > 0);
const usadas = () => B.ultimos().filter((h) => h.que === "usar");
/* What goes off today or tomorrow, or already has: that is not put away in a
   pile, because nobody opens a pile to ask for bad news. */
const yaMismo = () => B.urgentes().filter((p) => p.caducaEn <= 1);

const estaSemana = () =>
  C.fijos(
    "semana",
    B.urgentes().filter((p) => p.caducaEn > 1),
  );

/* ---- The piles and their cards --------------------------------------------------- */

/* [address, name, what is said beside it, its drawing] */
const MONTONES = {
  compra: {
    nombre: "La compra",
    dibujo: "cesta",
    cuantas: () => porComprar().length,
    cartas: () => [
      ["compra", "La lista", `${porComprar().length} por coger`, "lista"],
      ["llegada", "Guardar la compra", "Con ticket o sin él", "ticket"],
      ["faltan", "Apuntar varias", "De lo que sueles tener", "lapiz"],
      ["precios", "Precios", "Dónde sale mejor", "cesta"],
    ],
  },
  casa: {
    nombre: "En casa",
    dibujo: "casa",
    cuantas: () => B.productos().filter((p) => p.stock > 0).length,
    cartas: () => [
      ...B.lugares.map((l) => [
        `lugar/${l.id || "sin"}`,
        l.nombre,
        B.productos().filter((p) => p.lugar === l.id).length,
        l,
      ]),
      ["productos", "Todos los productos", B.productos().length, "lista"],
    ],
  },
  gastado: {
    nombre: "Gastado",
    dibujo: "olla",
    cuantas: () => gastados().length,
    cartas: () => [
      ["usado", "He usado varias cosas", "Todas de una vez", "hecho"],
      ["codigo", "Leer un código", "El del envase vacío", "codigo"],
      ["nada", "No queda nada", C.cosas(gastados().length), "equis"],
      ["poco", "Queda poco", C.cosas(pocos().length), "menos"],
      ["usado-hoy", "Lo que has usado hoy", usadas().length || "Nada", "reloj"],
    ],
  },
};
const ORDEN = Object.keys(MONTONES);
const suMonton = (ruta) =>
  ORDEN.find((m) => MONTONES[m].cartas().some(([r]) => r === ruta));

const carta = ([ruta, nombre, nota, dibujo]) => {
  const lugar = typeof dibujo === "object" && dibujo;
  const dicho = typeof nota === "number" ? C.cosas(nota) : nota;
  return `<li class="${lugar?.padre ? "dentro" : ""}"><a href="${C.a(ruta)}" ${ruta === pagina() ? 'aria-current="page"' : ""}><span class="naipe-l ${typeof nota === "number" ? "con-cuenta" : ""}" ${lugar ? `data-palo="${lugar.palo}"` : ""}>${lugar ? P.pinta(lugar.id) : '<span class="raya"></span>'}${lugar ? P.simbolo(lugar.id) : P.icono(dibujo)}<b>${P.seguro(nombre)}</b>${P.oido(". ")}<small>${typeof nota === "number" ? `<span aria-hidden="true">${nota}</span>${P.oido(dicho)}` : dicho}</small>${lugar?.padre ? P.oido(`. Dentro de: ${B.lugar(lugar.padre).nombre.toLowerCase()}`) : ""}</span></a></li>`;
};

/* ---- Rows ------------------------------------------------------------------------ */

const hay = (p) =>
  p.minimo !== null && p.stock < p.minimo
    ? `${B.num(p.stock)} de ${B.cantidad(p, p.minimo)}`
    : B.cantidad(p);
const base = (p) => (p.stock > 0 ? Math.min(1, p.stock) : 1);
/* The one thing that is most done with it here, in a tap. */
const verbo = (p, falta) => {
  const ya = C.tocadas.has(p.id);
  if (p.stock > 0 && !falta) {
    const cuanto = B.cantidad(p, base(p));
    return `<button type="button" class="boton" data-hacer="usar" data-id="${p.id}" aria-label="He usado ${cuanto} de «${P.seguro(p.nombre)}»"><span>He usado <span>${cuanto}</span></span></button>`;
  }
  if (C.enLista(p.id) && !ya)
    return `<p class="estado bien">Ya en la lista</p>`;
  return ya
    ? `<button type="button" class="boton" data-hacer="usar" data-id="${p.id}" disabled>${C.enLista(p.id) ? "En la lista" : "Gastado"}</button>`
    : P.boton("Hace falta", {
        hacer: "apuntar",
        id: p.id,
        dicho: `Hace falta «${p.nombre}»`,
      });
};
const conFecha = (p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn < 60;
const cosa = (p, { lugar = true, falta = false } = {}) => {
  const yaVa = p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 0;
  const datos = `${lugar ? P.lugar(p.lugar) : ""}${B.situacion(p) === "bien" ? "" : P.deStock(p)}${conFecha(p) ? P.deCaducidad(p) : ""}`;
  return `<li class="cosa ${yaVa ? "dorso" : ""}" ${p.id === "detergente" ? 'data-fin="detergente"' : ""}><a class="abre" href="${C.a(`producto/${p.id}`)}"><b>${P.seguro(p.nombre)}</b>${P.oido(". ")}<span>${hay(p)}</span></a>${datos ? `<div class="datos">${datos}</div>` : ""}<div class="verbo">${verbo(p, falta)}</div>${C.nota(p.id)}</li>`;
};
const cosas = (productos, o) => C.ul(productos.map((p) => cosa(p, o)));

/* ---- Several at once --------------------------------------------------------------- */

/* The pile one comes from has already said what has happened to them: it is only
   left to say to which. */
const VARIAS = {
  usado: {
    monton: "gastado",
    ayuda: "Marca lo que has usado y dilo todo de una vez.",
    nada: "No has marcado nada",
    boton: (n) => (n === 1 ? "He usado esta" : `He usado estas ${n}`),
    /* First what is most likely: what was going to go off. */
    grupos: () => {
      const urgen = B.urgentes();
      return [
        ["Caduca esta semana", urgen],
        ...B.lugares.map((l) => [
          l.camino,
          B.productos().filter(
            (p) =>
              p.lugar === l.id &&
              p.stock > 0 &&
              !urgen.some((u) => u.id === p.id),
          ),
        ]),
      ];
    },
  },
  faltan: {
    monton: "compra",
    ayuda: "Marca lo que hace falta y va todo a la lista.",
    nada: "No has marcado nada",
    boton: (n) => (n === 1 ? "Apuntar esta" : `Apuntar estas ${n}`),
    grupos: () => {
      const fuera = B.productos().filter((p) => !C.enLista(p.id));
      const falta = new Set([...gastados(), ...B.faltan()].map((p) => p.id));
      return [
        ["Se ha acabado o queda poco", fuera.filter((p) => falta.has(p.id))],
        ["De lo demás queda", fuera.filter((p) => !falta.has(p.id))],
      ];
    },
  },
  llegada: {
    monton: "casa",
    nada: "No has marcado nada",
    boton: (n) => (n === 1 ? "Guardar esta" : `Guardar estas ${n}`),
    grupos: () => {
      const suyas = B.lista().map((i) => i.id);
      return [
        [
          "Estaba en la lista",
          suyas.filter((id) => !C.guardadas.has(id)).map(B.producto),
        ],
        ["Otras cosas", B.productos().filter((p) => !suyas.includes(p.id))],
      ];
    },
  },
};
const marcadas = Object.fromEntries(
  Object.keys(VARIAS).map((v) => [v, new Map()]),
);
const estas = () => marcadas[pagina()];
const cuanto = (id) => {
  const i = pagina() === "llegada" && B.lista().find((x) => x.id === id);
  return i ? C.cuantos(i) : base(B.producto(id));
};
/* At its end a button says so and stays: gone, the hand would be on the other
   one, and the next press would undo what this one did. */
const enTope = (mio, p) => {
  const n = estas().get(p.id);
  return mio === "menos" ? n <= base(p) : pagina() === "usado" && n >= p.stock;
};
const elige = (p) => {
  const n = estas().get(p.id);
  const suyo = `data-id="${p.id}"`;
  const nombre = P.seguro(p.nombre);
  const tecla = (mio, dicho) =>
    `<button type="button" data-mio="${mio}" ${suyo} aria-label="${dicho} cantidad de «${nombre}»" ${enTope(mio, p) ? 'aria-disabled="true"' : ""}>${P.icono(mio)}</button>`;
  const paso =
    n === undefined || pagina() === "faltan"
      ? ""
      : `<div class="paso" role="group" aria-label="Cuánto de «${nombre}»">${tecla("menos", "Menos")}<span class="cuanta">${B.num(n)} <small>${n === 1 ? p.unidad : p.unidades}</small></span>${tecla("mas", "Más")}</div>`;
  return `<li class="marcable"><label><input type="checkbox" data-marca ${suyo} ${n === undefined ? "" : "checked"}><span><b>${nombre}</b>${P.oido(". ")}<span>${hay(p)}</span></span></label>${paso}</li>`;
};
/* What is found while one is ticking can be ticked where it is found. */
const seMarca = (p) =>
  ({
    usado: p.stock > 0,
    faltan: !C.enLista(p.id),
    llegada: true,
  })[pagina()];
const varias = (que, n) => {
  const { ayuda = "", grupos } = VARIAS[que];
  const texto = `${ayuda}${lado ? " Lo que busques también se marca." : ""}`;
  return `${texto ? `<p class="ayuda">${texto}</p>` : ""}${lado ? "" : `<button type="button" class="boton" data-mio="ver">${P.icono("lupa")}Buscar para marcar</button>`}${grupos()
    .map(([titulo, ps]) => [
      titulo,
      C.fijos(`${que} ${titulo}`, ps.filter(Boolean)),
    ])
    .filter(([, ps]) => ps.length)
    .map(
      ([titulo, ps]) =>
        `<h${n} class="grupo">${P.seguro(titulo)}</h${n}>${C.ul(ps.map(elige))}`,
    )
    .join("")}`;
};

const juntas = (xs) =>
  xs.length > 1 ? `${xs.slice(0, -1).join(", ")} y ${xs.at(-1)}` : xs[0];
/* All of it at once, and it comes back at once. */
let acabadas = [];
const echar = (monton, suyas) => {
  const hacer = {
    compra: (p) => B.apuntar(p.id),
    casa: (p, n) => B.guardar(p.id, n),
    gastado: (p, n) => B.usar(p.id, n),
  }[monton];
  const dichos = [];
  const n = C.juntar(() => {
    for (const [id, cuantas] of suyas)
      dichos.push(hacer(B.producto(id), cuantas));
  });
  const ids = suyas.map(([id]) => id);
  const nombres = juntas(ids.map((id) => B.producto(id).nombre.toLowerCase()));
  const texto =
    dichos.length === 1
      ? dichos[0]
      : `${{ compra: "Están en la lista", casa: "Has guardado en casa", gastado: "Has usado" }[monton]}: ${nombres}.`;
  const guardo =
    monton === "casa"
      ? B.lista()
          .map((i) => i.id)
          .filter((id) => ids.includes(id))
      : [];
  for (const id of guardo) C.guardadas.add(id);
  acabadas =
    monton === "gastado"
      ? ids.filter((id) => B.producto(id).stock <= 0 && !C.enLista(id))
      : [];
  C.anotar({
    id: "mano",
    que: "lote",
    n,
    guardo,
    texto,
    queda: () =>
      `${nombres[0].toUpperCase()}${nombres.slice(1)}: como ${ids.length === 1 ? "estaba" : "estaban"}.`,
  });
  pintar();
  B.decir(texto);
};
const mano = () => {
  const que = VARIAS[pagina()];
  if (!que) return "";
  const n = estas().size;
  const falta = acabadas.filter((id) => !C.enLista(id));
  const dicho = n
    ? ""
    : C.nota("mano").replace(
        /<\/div>$/,
        `${falta.length && C.ultimo.n ? '<button type="button" class="boton llano" data-mio="falta">Apuntar lo que se ha acabado</button>' : ""}</div>`,
      );
  return `${dicho}<button type="button" class="boton lleno" data-mio="echar" ${n ? "" : "disabled"}>${n ? que.boton(n) : dicho && C.ultimo.n ? "Hecho" : que.nada}</button>`;
};

/* ---- The pages ------------------------------------------------------------------------ */

const PAGINAS = {
  hoy: [
    "Hoy",
    () =>
      `<h2>No puede esperar</h2>${
        C.fijos("ya", yaMismo()).length
          ? `<div data-fin="comer">${cosas(C.fijos("ya", yaMismo()))}</div>`
          : P.vacio("Nada caduca hoy ni mañana.")
      }${estaSemana().length ? `<h2>Esta semana</h2>${cosas(estaSemana())}` : ""}`,
  ],
  productos: ["Todos los productos", () => cosas(B.productos())],
  compra: ["La lista", () => C.compra()],
  llegada: [
    "Guardar la compra",
    () =>
      `${C.foto(2)}<h2>Sin ticket</h2><p class="ayuda">Marca lo que traes. Lo que ya cogiste en la tienda sale marcado.</p>${varias("llegada", 3)}`,
  ],
  faltan: ["Apuntar varias", () => varias("faltan", 2)],
  precios: ["Precios"],
  usado: ["He usado varias cosas", () => varias("usado", 2)],
  codigo: ["Código de barras"],
  nada: [
    "No queda nada",
    () =>
      cosas(C.fijos("nada", gastados()), { falta: true }) ||
      P.vacio("De todo queda algo."),
  ],
  poco: [
    "Queda poco",
    () =>
      cosas(C.fijos("poco", pocos()), { falta: true }) ||
      P.vacio("De lo demás hay de sobra."),
  ],
  "usado-hoy": [
    "Lo que has usado hoy",
    () =>
      C.ul(
        usadas().map((h) => `<li class="hecha">${P.seguro(h.texto)}</li>`),
      ) || P.vacio("Todavía nada."),
  ],
};
/* These bring their own heading. */
const ENTERAS = {
  producto: (id) => C.producto(id),
  lugar: (id) => C.lugar(id, { hacerFila: (p) => cosa(p, { lugar: false }) }),
  revisar: () => C.revisar(),
  precios: () => C.precios(),
  codigo: () => C.codigo(1, (p) => cosa(p)),
  ajustes: () => C.ajustes(),
};
const titulo = (ruta) =>
  PAGINAS[ruta]?.[0] ?? (C.titulo(ruta.split("/")) || "Hoy");
const cuerpo = () => {
  const [que, id] = pagina().split("/");
  if (ENTERAS[que]) return ENTERAS[que](id);
  const [nombre, hacer] = PAGINAS[que] ?? PAGINAS.hoy;
  return `${nombre === "Hoy" ? "" : `<h1>${nombre}</h1>`}${hacer()}`;
};
const cabeza = () => {
  const saltos = C.saltos([
    ...(VARIAS[pagina()] && estas().size
      ? [["#mano .lleno", "Ir a decirlo de una vez"]]
      : []),
    [
      bajo ? "#linea button" : lado ? "#apunte [name=q]" : "#pie .suelta",
      "Ir a buscar o apuntar",
    ],
    [bajo ? "#linea button" : "#pie .monton", "Ir a los montones"],
  ]);
  const logo = `<a class="logo" href="#/" ${pagina() === "hoy" ? 'aria-current="page"' : ""}>${P.marca().replace('role="img" aria-label="Stoky"', 'aria-hidden="true"')}${P.oido("Stoky, Hoy")}</a>`;
  if (pagina() === "hoy") {
    const { diaSemana, dia, mes } = B.hoy;
    return `${saltos}${logo}<div class="fecha"><h1 tabindex="-1">Hoy</h1><p>${diaSemana[0].toUpperCase()}${diaSemana.slice(1)}, ${dia} de ${mes}</p></div><a class="boton llano" href="#/ajustes">Ajustes</a>`;
  }
  const antes = camino.at(-2);
  return `${saltos}${logo}<a class="volver" href="#/${antes === "hoy" ? "" : antes}">${P.icono("izquierda")}<span>${P.oido("Volver a: ")}${P.seguro(titulo(antes))}</span></a>`;
};

/* ---- To find, or to write down ------------------------------------------------------------ */

let buscado = "";
/* What was written has just gone to the list: its button stays, and says so. */
let apuntado = false;
const buscando = () => C.capa === "buscar";
/* What is found takes the place of the page where there is no room for both. */
const sola = () => escrito() && tumbado && (bajo || borde);
const buscador = () => {
  C.seccion = "hallado";
  const escrito = buscado.trim();
  const filas = B.buscar(buscado);
  const n = sola() ? 1 : 2;
  const dicho = C.aqui && C.ultimo?.que === "apuntar" && apuntado;
  const hallado = !buscando()
    ? ""
    : dicho
      ? C.nota(C.ultimo.id)
      : escrito
        ? `<div class="hallado" data-m="hallado"><h${n} tabindex="-1">${filas.length ? `${filas.length} ${filas.length === 1 ? "resultado" : "resultados"}` : "No está en casa"}</h${n}>${C.ul(filas.map((p) => (seMarca(p) ? elige(p) : cosa(p)))) || `<p>No hay nada que se llame «${P.seguro(escrito)}». Si hace falta, apúntalo tal cual.</p>`}</div>`
        : "";
  const campo = `<form class="busco" data-mio="buscar" role="search" novalidate>${P.campo("Buscar o apuntar", { name: "q", value: buscado, dibujo: "lupa", atributos: 'type="search" autocomplete="off" enterkeyhint="search"' })}<button type="button" class="boton" data-mio="apuntar" ${escrito ? `aria-label="Apuntar en la lista «${P.seguro(escrito)}»"` : "disabled"}>${P.icono("lapiz")}${apuntado && !escrito ? "Apuntado" : "Apuntar"}</button></form>`;
  return lado ? campo + hallado : hallado + campo;
};

/* ---- The deal ------------------------------------------------------------------------------ */

const mesa = document.querySelector("#mesa");
const hoja = mesa.querySelector(".pila");
const tira = document.querySelector("#mano");
const apunte = document.querySelector("#apunte");
const pie = document.querySelector("#pie");
const linea = document.querySelector("#linea");

pie.innerHTML = `<span class="fondo dorso"></span><span class="techo dorso"></span>${ORDEN.map(
  (m) =>
    `<div class="grupo-m" data-pila="${m}"><button type="button" class="monton" data-mio="monton" data-id="${m}" aria-expanded="false"></button><div class="reparto" hidden><h1 tabindex="-1" hidden>${MONTONES[m].nombre}</h1><ul></ul></div></div>`,
).join(
  "",
)}<button type="button" class="monton suelta" data-mio="buscar" aria-expanded="false"></button>`;

/* Beside the page a pile stays open; over it, it is a layer that «Atrás» shuts. */
let fija = "casa";
const escrito = () => buscando() && !!buscado.trim();
const abierta = () =>
  lado ? (escrito() ? "" : fija) : C.capa in MONTONES ? C.capa : "";

/* Only when it says something else: what is in movement is not written again. */
const poner = (el, html) => {
  if (el.puesto === html) return;
  el.puesto = html;
  P.poner(el, html);
};

/* In columns, from top to bottom, and what is inside a place under it. */
const colocar = (r) => {
  const filas = [...r.querySelectorAll("li")];
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const caben = Math.floor(
    r.clientWidth / rem / (modo === "uno" ? 9 : borde ? 10 : 11),
  );
  const columnas = Math.max(1, Math.min(caben, Math.ceil(filas.length / 6)));
  const grupos = [];
  for (const li of filas)
    if (li.matches(".dentro")) grupos.at(-1).push(li);
    else grupos.push([li]);
  let alto = Math.ceil(filas.length / columnas);
  let sitios;
  do {
    sitios = [];
    let c = 1;
    let f = 0;
    for (const g of grupos) {
      if (f && f + g.length > alto) [c, f] = [c + 1, 0];
      for (const li of g) sitios.push([li, c, ++f]);
    }
    alto++;
  } while (sitios.at(-1)[1] > columnas);
  for (const [li, c, f] of sitios) li.style.gridArea = `${f} / ${c}`;
  r.style.setProperty("--columnas", columnas);
};
/* From its place back to the pile, as wide as the pile: that is where its
   drawing comes from, and where it goes. */
const medirViaje = (r) => {
  const de = r.previousElementSibling.getBoundingClientRect();
  const cartas = [...r.querySelectorAll("a")];
  cartas.forEach((a, i) => {
    const q = a.getBoundingClientRect();
    a.style.cssText = `--x:${de.left - q.left}px;--y:${de.top - q.top}px;--talla:${de.width / q.width};--turno:${i / cartas.length}`;
  });
};
/* The page gives up the room of the cards. When what it has left is not worth
   it, they take the table whole, with its name. */
const formar = (r) => {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const [nombre] = r.children;
  nombre.hidden = true;
  r.classList.remove("entero");
  const dado = parseFloat(pie.style.getPropertyValue("--dado")) || 0;
  const queda = borde
    ? (mesa.offsetWidth + dado - r.offsetWidth) / rem - 16
    : (mesa.offsetHeight + dado - r.offsetHeight) / rem - 11;
  const entero = bajo || (!lado && queda < 0);
  nombre.hidden = !entero;
  r.classList.toggle("entero", entero);
};
const repartir = (r, si) => {
  if (si) {
    r.hidden = false;
    r.inert = false;
    colocar(r);
    formar(r);
  }
  if ((r.dataset.abierto === "si") === si) return;
  medirViaje(r);
  r.getBoundingClientRect();
  r.dataset.abierto = si ? "si" : "no";
  if (si) return;
  /* Gathered: it is out of reach at once, and out of sight when it gets there. */
  r.inert = true;
  Promise.all(r.getAnimations({ subtree: true }).map((x) => x.finished)).then(
    () => {
      if (r.dataset.abierto !== "no") return;
      r.hidden = true;
      delete r.dataset.abierto;
    },
    () => {},
  );
};
const pintarMontones = () => {
  for (const g of pie.querySelectorAll("[data-pila]")) {
    const m = g.dataset.pila;
    const { nombre, dibujo, cuantas, cartas } = MONTONES[m];
    const [boton, r] = g.children;
    const si = abierta() === m;
    boton.setAttribute("aria-expanded", si);
    const aqui = suMonton(camino[1]) === m;
    boton.toggleAttribute("data-aqui", aqui);
    poner(
      boton,
      `${P.icono(dibujo)}<b>${nombre}</b>${P.oido(". ")}<small>${si ? "Recoger" : C.cosas(cuantas())}</small>${aqui ? P.oido(". Estás aquí") : ""}`,
    );
    poner(r.lastElementChild, cartas().map(carta).join(""));
    repartir(r, si);
  }
  const suelta = pie.querySelector(".suelta");
  suelta.hidden = lado;
  suelta.setAttribute("aria-expanded", buscando());
  poner(
    suelta,
    `${P.icono("lupa")}<b>Buscar</b> <small>${buscando() ? "Cerrar" : "o apuntar"}</small>`,
  );
  for (const [b, si] of [
    ["montones", C.capa in MONTONES],
    ["buscar", buscando()],
  ]) {
    const x = linea.querySelector(`[data-mio=${b}]`);
    x.setAttribute("aria-expanded", si);
    x.textContent = si ? "Cerrar" : b === "buscar" ? "Buscar" : "Montones";
  }
  const r = pie.querySelector('[data-abierto="si"]');
  const entero = !!r?.matches(".entero");
  mesa.inert = entero;
  pie.role = entero ? "main" : "navigation";
  tira.inert = entero;
  const dado =
    !r || lado || entero ? 0 : borde ? r.offsetWidth : r.offsetHeight;
  /* Not before the table has been laid: the page would be cut short. */
  const llegan = dado && !borde ? r.getAnimations({ subtree: true }) : [];
  if (!llegan.length) pie.style.setProperty("--dado", `${dado}px`);
  else
    Promise.all(llegan.map((x) => x.finished)).then(
      () => {
        if (r.dataset.abierto === "si") pintarMontones();
      },
      () => {},
    );
};
linea.innerHTML =
  '<button type="button" class="boton" data-mio="montones"></button><button type="button" class="boton" data-mio="buscar"></button>';

/* ---- Where one is ------------------------------------------------------------------------ */

let modo = "";
/* So little height that the foot is a line. */
let bajo = false;
let tumbado = false;
/* So little that what is ticked is said at the end of the page, and not under
   it: a window at 400%, or the largest letters on the smallest phone. */
let corto = false;
/* A phone lying down, or a tablet standing: they are at its edge. */
let borde = false;
/* The piles in a column beside the page, from a tablet lying down. */
let lado = false;
/* From «Hoy» to the page in sight; it travels in the history. */
let camino = ["hoy"];
const pagina = () => camino.at(-1);
const leer = (estado) => {
  const r = C.ruta().filter(Boolean).join("/") || "hoy";
  const ya = camino.indexOf(r);
  camino =
    estado?.camino ??
    (r === "hoy"
      ? [r]
      : ya >= 0
        ? camino.slice(0, ya + 1)
        : suMonton(r) || r === "ajustes"
          ? ["hoy", r]
          : [...camino, r]);
  buscado = estado?.buscado ?? "";
  apuntado = false;
  /* What was ticked in the shop is what one brings. */
  if (r === "llegada")
    for (const i of enElCarro())
      if (!marcadas.llegada.has(i.id)) marcadas.llegada.set(i.id, C.cuantos(i));
  return { camino, buscado };
};

function pintar() {
  C.seccion = "pagina";
  P.poner(mesa.querySelector(".cabeza"), cabeza());
  P.poner(mesa.querySelector(".cuerpo"), C.aviso() + cuerpo());
  P.poner(tira, mano());
  P.poner(apunte, lado || buscando() ? buscador() : "");
  C.seccion = null;
  tira.hidden = !tira.childElementCount;
  apunte.hidden = !apunte.childElementCount;
  const html = document.documentElement;
  html.dataset.pagina = pagina();
  html.dataset.capa = abierta() ? "monton" : buscando() ? "buscar" : "";
  html.dataset.escrito = escrito() ? "si" : "";
  html.dataset.sola = sola() ? "si" : "";
  apunte.role = sola() ? "main" : "region";
  pintarMontones();
  const encima = buscando()
    ? "Buscar o apuntar, "
    : !lado && abierta()
      ? `${MONTONES[abierta()].nombre}, `
      : "";
  document.title = `${encima}${titulo(pagina())}, Stoky`;
  C.sujetar();
  /* What is read by scrolling has to be reached by whoever has no pointer. */
  const largo = tira.querySelector(".nota p");
  if (largo?.scrollHeight > largo?.clientHeight) {
    largo.tabIndex = 0;
    largo.role = "group";
    largo.ariaLabel = "Lo que has hecho";
  }
  const foco = document.activeElement;
  if (corto && tira.contains(foco)) foco.scrollIntoView({ block: "nearest" });
}

/* ---- Hands --------------------------------------------------------------------------------- */

const enfocar = (...cuales) => {
  for (const c of cuales) {
    const el = [...document.querySelectorAll(c)].find((x) =>
      x.checkVisibility(),
    );
    if (el) return el.focus({ preventScroll: true });
  }
};
const cerrar = () => {
  const era = C.capa;
  C.cerrar();
  C.alCerrar(era);
};
const HACER = {
  monton: (id) => {
    if (lado && escrito()) {
      /* What was found is where its cards go: it gives them the place. */
      buscado = "";
      C.guardarEstado({ buscado });
      C.cerrar();
      fija = id;
    } else if (lado) fija = fija === id ? "" : id;
    else if (C.capa === id) return cerrar();
    else C.abrir(id);
    pintar();
  },
  /* In one line there is no room for the three: the one that one is in, open. */
  montones: () => {
    if (C.capa in MONTONES) return cerrar();
    C.abrir(suMonton(camino[1]) ?? "casa");
    pintar();
    enfocar(`#pie [data-id="${C.capa}"]`);
  },
  buscar: () => {
    if (buscando()) return cerrar();
    C.abrir("buscar");
    pintar();
    enfocar("#apunte [name=q]");
  },
  ver: () => {
    C.abrir("buscar");
    pintar();
    enfocar("#apunte [name=q]");
  },
  menos: (id) => estas().set(id, estas().get(id) - 1),
  mas: (id) => estas().set(id, Math.floor(estas().get(id)) + 1),
  echar: () => {
    const suyas = [...estas()];
    estas().clear();
    echar(VARIAS[pagina()].monton, suyas);
  },
  falta: () =>
    echar(
      "compra",
      acabadas.map((id) => [id, 1]),
    ),
  apuntar: () => {
    const que = buscado;
    buscado = "";
    apuntado = true;
    C.guardarEstado({ buscado });
    apunte.querySelector("[name=q]").value = "";
    C.abrir("buscar");
    const dijo = C.apuntar(que);
    /* It was there already: nothing has changed, and it is said all the same. */
    if (dijo.includes("ya estaba"))
      C.anotar({ id: "escrito", que: "apuntar", n: 0, texto: dijo });
    pintar();
    enfocar("#apunte [name=q]");
  },
};
/* What is pressed changes the whole page: a second tap in the same point, that
   soon, is the first one and not whatever has come under the finger. */
let toque = null;
const cual = (el) => {
  const de = el.closest("a, button, label, input, summary");
  const m = de?.control ?? de;
  return m && [m.dataset.mio, m.dataset.hacer, m.dataset.id, m.hash].join();
};
addEventListener(
  "click",
  (e) => {
    if (!e.detail) return;
    const { clientX: x, clientY: y, timeStamp: t } = e;
    const otro =
      toque &&
      t - toque.t < 400 &&
      Math.hypot(x - toque.x, y - toque.y) < 24 &&
      cual(e.target) !== toque.que;
    toque = { x, y, t, que: otro ? toque.que : cual(e.target) };
    if (!otro) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true,
);
document.addEventListener("click", (e) => {
  const el = e.target.closest("button[data-mio]");
  const { mio, id } = el?.dataset ?? {};
  if (mio === "menos" || mio === "mas") {
    const p = B.producto(id);
    if (enTope(mio, p)) return;
    HACER[mio](id);
    pintar();
    B.decir(`«${p.nombre}»: ${B.cantidad(p, estas().get(id))}.`);
    return;
  }
  if (HACER[mio]) return HACER[mio](id);
  /* A card takes the place of its pile in the history: «Atrás» goes to the page
     there was, and not to the cards. */
  const carta = e.target.closest(".reparto a");
  if (carta && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) {
    if (lado) return;
    e.preventDefault();
    if (carta.hash === (location.hash || "#/")) return cerrar();
    location.replace(carta.hash);
  }
  /* Shut with «Atrás» and touched again: it opens again. */
  if (e.target.name === "q" && buscado.trim() && !buscando()) {
    C.abrir("buscar");
    pintar();
    enfocar("#apunte [name=q]");
  }
});
document.addEventListener("change", ({ target }) => {
  if (!("marca" in target.dataset)) return;
  const { id } = target.dataset;
  if (target.checked) estas().set(id, cuanto(id));
  else estas().delete(id);
  pintar();
  const { size } = estas();
  B.decir(size ? `Llevas ${C.cosas(size)}.` : "No llevas nada.");
});
/* «Intro» looks, and does not choose for anybody. */
document.addEventListener("submit", (e) => {
  if (e.target.dataset.mio !== "buscar") return;
  e.preventDefault();
  if (!buscado.trim()) return;
  if (!B.buscar(buscado).length) return HACER.apuntar();
  C.abrir("buscar");
  pintar();
  enfocar("#apunte :is(h1, h2)");
});
document.addEventListener("input", (e) => {
  if (e.target.name !== "q") return;
  buscado = e.target.value;
  apuntado = false;
  if (buscado.trim()) C.abrir("buscar");
  else if (lado && buscando()) C.cerrar();
  C.guardarEstado({ buscado });
  const { selectionStart } = e.target;
  pintar();
  const q = apunte.querySelector("[name=q]");
  q.focus();
  q.setSelectionRange(selectionStart, selectionStart);
  C.contarHallados(buscado);
});
/* Beside the page a pile is no layer, and Escape gathers it all the same. */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || C.capa || !lado || !fija) return;
  const de = e.target.closest?.("[data-pila]");
  if (!de) return;
  fija = "";
  pintar();
  de.firstElementChild.focus();
});

C.alLlegar = () => {
  const h1 = mesa.querySelector("h1");
  h1.tabIndex = -1;
  return h1;
};
C.alCerrar = (era) => {
  apuntado = false;
  C.guardarEstado({ buscado });
  pintar();
  enfocar(
    ...(era in MONTONES
      ? [`#pie [data-id="${era}"]`, "#linea [data-mio=montones]"]
      : ["#pie .suelta", "#linea [data-mio=buscar]", "#apunte [name=q]"]),
  );
};
C.navegar({
  leer,
  pintar,
  hoja: () => (bajo ? hoja : mesa.querySelector(".cuerpo")),
});
C.atender(pintar);
const dedos = matchMedia("(hover: none) and (pointer: coarse)");
C.sitio((ancho, alto) => {
  const era = lado;
  modo = ancho < 45 ? "uno" : ancho < 75 ? "dos" : "tres";
  tumbado = alto < 30;
  bajo = modo === "uno" && tumbado;
  corto = bajo && alto < 21;
  lado = ancho > alto && (modo === "tres" || (modo === "dos" && !tumbado));
  borde = modo !== "uno" && !lado;
  if (lado && !era && C.capa in MONTONES) fija = C.capa;
  const html = document.documentElement;
  html.dataset.modo = modo;
  html.dataset.pie = bajo ? "linea" : lado ? "lado" : borde ? "borde" : "abajo";
  /* On the kitchen counter it is read from a metre away. A large tablet is as
     wide as a laptop: what tells them apart is the finger. */
  const lejos =
    alto >= 38 && (modo === "dos" || (modo === "tres" && dedos.matches));
  html.dataset.lejos = lejos ? "si" : "";
  for (const x of [mesa, tira, apunte]) x.classList.toggle("de-lejos", lejos);
  /* Turned round or made larger, where the hand was may be gone. */
  const foco = document.activeElement;
  const zona = foco.closest("#pie, #linea, #apunte, #mano")?.id;
  if (corto) hoja.append(tira);
  else mesa.after(tira);
  pintar();
  const queda = document.activeElement;
  if (
    !zona ||
    (queda !== document.body &&
      queda.id !== "apunte" &&
      queda.checkVisibility() &&
      !queda.closest("[inert]"))
  )
    return;
  const pila = foco.closest("[data-pila]")?.dataset.pila;
  if (zona === "mano") {
    enfocar("#mano .lleno:enabled", "#mano .nota button");
    document.activeElement.scrollIntoView({ block: "nearest" });
  } else if (pila) enfocar(`#pie [data-id="${pila}"]`, "#linea button");
  else if (foco.dataset.mio === "montones") enfocar("#pie .monton");
  else enfocar("#apunte [name=q]", "#pie .suelta", "#linea [data-mio=buscar]");
});
