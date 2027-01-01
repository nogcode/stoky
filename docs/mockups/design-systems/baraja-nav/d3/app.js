/**
 * El abecedario: everything has a name, and names go in alphabetical order.
 * Products, places, screens and things to do are all in the same index, under
 * every name people give them. A letter opens it; on a desktop it is all open.
 */
const B = window.BARAJA;
const P = window.PIEZAS;
const C = window.COMUN;

/* Always the same keys in the same place, whatever there is at home. */
const TECLAS = [
  "A",
  "B",
  "C",
  "D",
  "EF",
  "G",
  "HI",
  "JKL",
  "M",
  "NÑ",
  "O",
  "P",
  "QR",
  "S",
  "T",
  "UVWXYZ",
];
const rotulo = (t) => (t.length > 3 ? `${t[0]}–${t.at(-1)}` : t);
const dicho = (t) =>
  t.length > 3
    ? `De la ${t[0]} a la ${t.at(-1)}`
    : t.length > 1
      ? [...t].join(", ")
      : t;
const inicial = (s) => {
  const l = s[0].toUpperCase();
  return l === "Ñ" ? l : l.normalize("NFD")[0];
};
const teclaCon = (l) => TECLAS.find((t) => t.includes(l)) ?? "A";
const teclaDe = (nombre) => TECLAS.find((t) => t.includes(inicial(nombre)));

/* ---- The index ------------------------------------------------------------------ */

/* The other names of a product: the word that comes to mind first. In the
   application the household adds its own. */
const TAMBIEN = {
  aceite: "Oliva",
  bombillas: "Luces",
  merluza: "Merluza",
  papel: "Higiénico",
  pollo: "Pollo",
  queso: "Manchego",
};
/* One screen, as many names as people look for it by. */
const PAGINAS_DE = [
  [
    "ajustes",
    "mandos",
    ["Ajustes", "Cuenta", "Apariencia", "Letra y colores", "Tema"],
  ],
  [
    "compra",
    "cesta",
    ["Compra", "Lista de la compra", "Apuntar en la lista", "Supermercado"],
  ],
  ["foto", "foto", ["Foto del ticket", "Ticket", "Recibo"]],
  ["codigo", "codigo", ["Código de barras", "Escanear un código"]],
  ["precios", "lista", ["Precios"]],
  ["productos", "lista", ["Todos los productos"]],
  ["acaba", "aviso", ["Se acaba", "Falta poco"]],
  ["buscar", "lupa", ["Buscar escribiendo"]],
  ["", "reloj", ["Hoy en casa", "Caduca pronto", "Inicio"]],
];
/* To see it with the house full: `?llena`. */
const LLENA = new URLSearchParams(location.search).has("llena")
  ? "Aceitunas,Ajos,Albahaca,Alcachofas,Almendras,Anchoas,Atún,Avellanas,Azúcar,Bacalao,Bacón,Berenjenas,Bicarbonato,Brócoli,Calabacín,Caldo de pollo,Canela,Cebollas,Cerezas,Cerveza,Champiñones,Champú,Chocolate,Chorizo,Ciruelas,Colacao,Coliflor,Comino,Cuajada,Desodorante,Dátiles,Endivias,Escarola,Espaguetis,Espárragos,Estropajos,Fideos,Flan,Fresas,Fuet,Gambas,Garrafas,Guantes,Harina,Helado,Higos,Infusiones,Jabón,Jamón,Judías verdes,Kétchup,Kiwis,Lejía,Lentejas,Limones,Macarrones,Magdalenas,Maíz,Mandarinas,Mantequilla,Manzanas,Mayonesa,Mejillones,Melocotones,Mermelada,Mostaza,Naranjas,Nata,Nueces,Orégano,Pan rallado,Pasta de dientes,Patatas,Pepinos,Pera,Pimentón,Pimientos,Piña,Plátanos,Puerros,Quinoa,Romero,Sal,Salchichas,Salmón,Sardinas,Servilletas,Tallarines,Té verde,Tónica,Uvas,Vainilla,Vinagre,Vino tinto,Yogur griego".split(
      ",",
    )
  : [];

const entradas = () =>
  [
    ...B.productos().flatMap((p) =>
      [p.nombre, TAMBIEN[p.id]]
        .filter(Boolean)
        .filter((n, i) => !i || teclaDe(n) !== teclaDe(p.nombre))
        .map((nombre, i) => ({ nombre, p, otro: i > 0 })),
    ),
    ...B.lugares.map((l) => ({ nombre: l.nombre, l })),
    ...PAGINAS_DE.flatMap(([ruta, dibujo, ns]) =>
      ns.map((nombre, i) => ({ nombre, ruta, dibujo, otro: i > 1 })),
    ),
    {
      nombre: oscuro() ? "Claro" : "Oscuro",
      tema: oscuro() ? "light" : "dark",
    },
    ...LLENA.map((nombre) => ({ nombre, suelta: true })),
  ].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
const oscuro = () => document.documentElement.dataset.theme === "dark";

const enLista = (id) => B.lista().find((i) => i.id === id);
/* All that can be done with a thing, in its own line. */
const fila = (p, o = {}) => {
  const i = enLista(p.id);
  const de = `«${P.seguro(p.nombre)}»`;
  const lista = !i
    ? P.boton("Añadir a la lista", {
        hacer: "apuntar",
        id: p.id,
        dicho: `Añadir a la lista ${de}`,
      })
    : i.marcado
      ? '<p class="estado bien">En el carro</p>'
      : `<p class="estado bien">En la lista</p><button type="button" class="boton" data-mio="coger" data-id="${p.id}" aria-label="Ya lo he cogido: ${de}">Ya lo he cogido</button>`;
  return C.fila(p, { verbo: "contar", ...o }).replace(
    /<\/li>$/,
    `<div class="otra">${lista}</div></li>`,
  );
};
const linea = (e, n) => {
  if (e.p) {
    const es = e.nombre !== e.p.nombre;
    return es
      ? fila(e.p, { nivel: n }).replace(
          /<h\d>/,
          `$&<span class="por">${e.nombre}:</span> `,
        )
      : fila(e.p, { nivel: n });
  }
  const cual = (href, dentro) =>
    `<li class="renglon"><a href="${href}">${dentro}</a></li>`;
  if (e.l) {
    const hay = B.deLugar(e.l.id).length;
    return `<li class="renglon"><a href="#/lugar/${e.l.id || "sin"}">${P.lugar(e.l.id)}<small>${hay} ${hay === 1 ? "producto" : "productos"}</small></a></li>`;
  }
  if (e.tema)
    return `<li class="renglon"><button type="button" data-mio="tema" data-id="${e.tema}">${P.icono("mandos")}<b>${e.nombre}</b><small>Cambiar los colores</small></button></li>`;
  if (e.suelta)
    return `<li class="renglon suelta"><b>${e.nombre}</b>${P.boton("Añadir a la lista", { hacer: "apuntar", id: e.nombre, dicho: `Añadir a la lista «${e.nombre}»` })}</li>`;
  return cual(`#/${e.ruta}`, `${P.icono(e.dibujo)}<b>${e.nombre}</b>`);
};

/* When a letter has more than fits, its second letters come first. */
const MUCHAS = 12;
const silaba = (e) =>
  e.nombre.slice(0, 2).normalize("NFD").replace(/\p{M}/gu, "");
const letra = (n, cual, dos = "") => {
  const t = teclaCon(cual);
  const todas = entradas().filter((e) => teclaDe(e.nombre) === t);
  const muchas = todas.length > MUCHAS;
  const silabas = [...new Set(todas.map(silaba))];
  const vistas = dos ? todas.filter((e) => silaba(e) === dos) : todas;
  const letras = [...new Set(vistas.map((e) => inicial(e.nombre)))];
  return `<h${n} class="capital">${P.oido("Con la ")}${dos || dichaLetra(t)}</h${n}>${
    muchas
      ? `<nav class="silabas" aria-label="Segunda letra">${silabas.map((s) => `<a href="#/letra/${t}/${s}" ${s === dos ? 'aria-current="page"' : ""}>${s}</a>`).join("")}</nav>`
      : ""
  }${letras
    .map((l) => {
      const suyas = vistas.filter((e) => inicial(e.nombre) === l);
      return `${letras.length > 1 ? `<h${n + 1}>${l}</h${n + 1}>` : ""}${C.ul(suyas.map((e) => linea(e, letras.length > 1 ? n + 2 : n + 1)))}`;
    })
    .join("")}<h${n + 1}>¿No está aquí?</h${n + 1}>${libreta()}`;
};
const dichaLetra = (t) => (t.length > 3 ? rotulo(t) : [...t].join(" "));
const libreta = () =>
  `<form class="libreta" data-mio="apuntar" novalidate>${P.campo("Escríbelo y va a la lista de la compra", { name: "que", atributos: 'autocomplete="off" enterkeyhint="done"' })}${P.boton("Añadir", { clase: "lleno" })}</form>`;

/* ---- The pages ---------------------------------------------------------------------- */

let buscado = "";
const hallado = (n) => {
  const filas = B.buscar(buscado);
  return filas.length
    ? C.ul(filas.map((p) => fila(p, { nivel: n + 1 })))
    : buscado.trim()
      ? P.vacio(`No hay nada en casa que se llame «${buscado.trim()}».`)
      : "";
};
const porCoger = () => B.lista().filter((i) => !i.marcado).length;
const portada = (n) =>
  `<h${n}>Hoy en casa</h${n}><h${n + 1}>Para gastar primero</h${n + 1}>${
    C.ul(
      B.urgentes().map((p) => C.fila(p, { verbo: "usar", nivel: n + 2 })),
      'data-fin="comer"',
    ) || P.vacio("No hay nada a punto de caducar.")
  }<p class="tras botones">${C.ir("compra", `La compra: ${porCoger() ? `${C.cosas(porCoger())} por coger` : "está todo"}`, { dibujo: "cesta" })}${C.ir("foto", "Foto del ticket", { dibujo: "foto" })}</p><h${n + 1}>La casa, sitio por sitio</h${n + 1}>${C.lugares()}`;
const PAGINAS = {
  letra,
  producto: (n, id) => C.producto(id, n),
  lugar: (n, id) => C.lugar(id, { nivel: n }),
  compra: (n) =>
    `<h${n}>La compra</h${n}>${C.compra()}<h${n + 1}>Falta algo más</h${n + 1}>${libreta()}<p class="tras botones">${C.ir("foto", "Ya he pagado: foto del ticket", { dibujo: "foto" })}${C.ir("precios", "Mirar precios")}</p>`,
  acaba: (n) =>
    `<h${n}>Se acaba</h${n}>${C.ul(B.faltan().map((p) => C.fila(p, { verbo: "apuntar", nivel: n + 1 })))}`,
  buscar: (n) =>
    `<h${n}>Buscar escribiendo</h${n}>${P.campo("Un producto, una marca o un sitio", { name: "q", value: buscado, dibujo: "lupa", atributos: 'type="search" autocomplete="off"' })}<div class="hallado">${hallado(n)}</div>`,
  foto: (n) => C.foto(n),
  revisar: (n) => C.revisar(n),
  codigo: (n) => C.codigo(n, fila),
  precios: (n) => C.precios(n),
  productos: (n) => C.productos(n, fila),
  ajustes: (n) => C.ajustes(n),
};
const titulo = (r) => {
  const [que, id, dos] = r.split("/");
  return (
    {
      "": "Hoy en casa",
      compra: "La compra",
      acaba: "Se acaba",
      letra: `Con la ${dos ?? rotulo(id ?? "")}`,
    }[que] ?? C.titulo([que, id])
  );
};
/* The letter where one is: of the title, as in a dictionary. */
const suLetra = (r) => {
  const [que, id] = r.split("/");
  if (que === "") return "";
  return que === "letra"
    ? teclaCon(id)
    : teclaDe(que === "compra" ? "Compra" : titulo(r));
};

/* ---- Where one is ------------------------------------------------------------------------ */

let modo = "";
let camino = [""];
const alturas = {};
const pagina = () => camino.at(-1);
const esLetra = (r) => r.startsWith("letra/");
const leer = () => {
  const r = C.ruta().filter(Boolean).join("/");
  /* One looks through letters, and comes back to what one was looking at. */
  if (esLetra(r)) C.veces("letras", 1);
  if (esLetra(r) && esLetra(pagina())) camino.pop();
  const ya = camino.indexOf(r);
  if (ya >= 0) camino.length = ya + 1;
  else camino.push(r);
};

const hoja = document.querySelector("#hoja");
const letras = document.querySelector("#letras");
hoja.innerHTML =
  '<header class="cabeza"></header><div class="cuerpo"></div><div class="hecho"></div>';
const [cabeza, cuerpo, hecho] = hoja.children;

const teclado = () => {
  const aqui = suLetra(pagina());
  return `<div class="teclas">${TECLAS.map((t) => `<a href="#/letra/${t}" ${t === aqui ? `aria-current="${esLetra(pagina()) ? "page" : "true"}"` : ""}><span ${t.length > 2 ? 'class="larga"' : ""} aria-hidden="true">${rotulo(t)}</span>${P.oido(dicho(t))}</a>`).join("")}</div>`;
};
/* On a desktop: the index of a book, all of it, with how much there is. */
const indice = () => {
  const todas = entradas().filter((e) => !e.otro);
  const de = (e) =>
    e.p
      ? [`producto/${e.p.id}`, B.cantidad(e.p)]
      : e.l
        ? [`lugar/${e.l.id || "sin"}`, ""]
        : e.suelta
          ? [`letra/${teclaDe(e.nombre)}/${silaba(e)}`, ""]
          : [e.ruta, ""];
  const uno = (e) => {
    if (e.tema)
      return `<li><button type="button" data-mio="tema" data-id="${e.tema}"><span>${e.nombre}</span></button></li>`;
    const [ruta, hay] = de(e);
    return `<li><a href="#/${ruta}" ${e.l ? `data-palo="${e.l.palo}"` : ""} ${ruta === pagina() ? 'aria-current="page"' : ""}>${e.l ? P.simbolo(e.l.id) : ""}<span>${P.seguro(e.nombre)}</span>${hay ? `${P.oido(", ")}<small>${hay}</small>` : ""}</a></li>`;
  };
  const de1 = Object.groupBy(todas, (e) => inicial(e.nombre));
  return `<div class="indice">${Object.keys(de1)
    .sort((a, b) => a.localeCompare(b, "es"))
    .map(
      (l) =>
        `<section><h2 id="indice-${l}">${l}</h2><ul aria-labelledby="indice-${l}">${de1[l].map(uno).join("")}</ul></section>`,
    )
    .join("")}</div>`;
};

const pintar = () => {
  const [que, ...mas] = pagina().split("/");
  const antes = camino.at(-2);
  P.poner(
    cabeza,
    antes === undefined
      ? ""
      : `<a class="volver" href="#/${antes}">${P.icono("izquierda")}<span>${P.oido("Volver a: ")}${P.seguro(titulo(antes))}</span></a>${antes === "" ? "" : '<a class="boton llano" href="#/">Inicio</a>'}`,
  );
  P.poner(cuerpo, que in PAGINAS ? PAGINAS[que](1, ...mas) : `${portada(1)}`);
  P.poner(hecho, C.aviso());
  const todo = modo === "tres";
  letras.setAttribute("aria-label", todo ? "Índice" : "Abecedario");
  P.poner(
    letras,
    todo
      ? `${LLENA.length ? teclado() : ""}${indice()}`
      : `${pagina() === "" && C.veces("letras") < 5 ? '<p class="pista">Toca la letra de lo que buscas: una cosa, un sitio o algo que hacer.</p>' : ""}${teclado()}`,
  );
  document.title = `${titulo(pagina())}, Stoky`;
};

let estaba = "";
const llegar = () => {
  alturas[estaba] = cuerpo.scrollTop;
  C.callar();
  leer();
  pintar();
  estaba = pagina();
  cuerpo.scrollTop = alturas[estaba] ?? 0;
  if (esLetra(estaba)) cuerpo.scrollTop = 0;
  hoja.scrollTop = 0;
  const t = cuerpo.querySelector("[name=q], h1");
  if (t) {
    if (t.tagName === "H1") t.tabIndex = -1;
    t.focus({ preventScroll: true });
  }
  cuerpo.classList.remove("recien");
  void cuerpo.offsetWidth;
  cuerpo.classList.add("recien");
  scrollTo(0, 0);
};

/* ---- Hands --------------------------------------------------------------------------------- */

document.addEventListener("click", (e) => {
  const el = e.target.closest("button[data-mio]");
  if (!el) return;
  if (el.dataset.mio === "coger") B.marcar(el.dataset.id, true);
  if (el.dataset.mio === "tema") {
    window.Ajustes.aplicar({ tema: el.dataset.id });
    B.decir(el.dataset.id === "dark" ? "Tema oscuro." : "Tema claro.");
  }
});
document.addEventListener("ajustes", () => pintar());
document.addEventListener("submit", (e) => {
  if (e.target.dataset.mio !== "apuntar") return;
  e.preventDefault();
  const { que } = e.target.elements;
  const falta = !que.value.trim();
  P.fallo(que, falta ? "Escribe qué hace falta, por ejemplo: velas." : "");
  if (falta) return que.focus();
  const texto = que.value;
  que.value = "";
  B.apuntar(texto);
});
document.addEventListener("input", (e) => {
  if (e.target.name !== "q") return;
  buscado = e.target.value;
  P.poner(cuerpo.querySelector(".hallado"), hallado(1));
  const n = B.buscar(buscado).length;
  if (buscado.trim()) B.decir(n === 1 ? "1 resultado" : `${n} resultados`);
});
/* With a keyboard, in the alphabet a letter goes to its key or its line. Only
   there, so that it never gets in the way of who dictates or writes. */
letras.addEventListener("keydown", (e) => {
  if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.key.toUpperCase();
  if (!/\p{L}/u.test(t)) return;
  const a =
    letras.querySelector(`#indice-${inicial(t)} + ul :is(a, button)`) ??
    letras.querySelector(`[href="#/letra/${teclaDe(t)}"]`);
  a?.focus();
});

leer();
C.atender(pintar);
C.sitio((ancho, alto) => {
  modo = ancho < 45 ? "uno" : ancho < 75 ? "dos" : "tres";
  const html = document.documentElement;
  html.dataset.modo = modo;
  html.dataset.alto = alto < 30 ? "bajo" : "alto";
  html.dataset.forma = ancho > alto ? "tumbada" : "de-pie";
  cuerpo.classList.toggle("de-lejos", modo === "dos" && alto >= 45);
  pintar();
});
estaba = pagina();
addEventListener("hashchange", llegar);
