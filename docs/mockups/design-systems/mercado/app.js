/** Routing, the six screens and what their controls do. */
const S = STOKY;
const {
  icono,
  decimal,
  cantidad,
  cifra,
  cartel,
  pegatina,
  precio,
  estadoDe,
  cifraStock,
  cartelStock,
  estadoFila,
  PALABRA,
  caducidad,
  cartelDias,
  minimo,
  paso,
  existencia,
  boton,
  campo,
  enlace,
  selector,
  selectorSolo,
  vistas,
  graficaLeche,
  cartelMarca,
  apariencia,
  $,
  porId,
  titulo,
} = Piezas;
const { muestras, mideMuestras } = Muestras;

const main = $("#contenido");
const dialogo = $("#dialogo");

const estado = {
  inventario: "existencias",
  compra: "listas",
  orden: "falta",
  busca: "",
  /** What the kitchen has put on the list, by product id. */
  apuntado: new Set(),
  ticket: S.ticket.lineas.map((l) => ({ ...l })),
  aplicado: false,
};

const DESTINOS = [
  ["inicio", "Inicio"],
  ["compra", "Compra"],
  ["inventario", "Inventario"],
  ["ticket", "Tickets", "tickets"],
  ["cocina", "Cocina"],
];

/** For whoever hears the page: what has changed, without moving the focus. */
const di = (texto) => {
  $("#voz").textContent = texto;
};

/* ---- Shell -------------------------------------------------------------- */

$("#cabecera").innerHTML = `
  <a class="marca" href="#inicio">${cartelMarca()}<span>Stoky</span></a>
  <div class="mostrador"><nav class="nav" aria-label="Navegación principal"><ul>${DESTINOS.map(
    ([id, texto, icon]) =>
      `<li class="nav-${id}"><a href="#${id}">${icono(icon ?? id)}<span>${texto}</span></a></li>`,
  ).join("")}</ul></nav><div class="accion"></div></div>
  <div class="cuenta">
    <button type="button" class="avatar" aria-label="Tu cuenta: ${S.persona.nombre}" aria-expanded="false" aria-controls="menu-cuenta">${S.persona.inicial}</button>
    <div class="menu" id="menu-cuenta" hidden>
      <p class="menu-quien"><strong>${S.persona.nombre}</strong><br />${S.hogar}</p>
      <a href="#cocina">${icono("cocina")}Pantalla de cocina</a>
      <button type="button" data-dialogo="apariencia">${icono("pincel")}Apariencia</button>
      <button type="button" data-fuera="Configuración">${icono("ajustes")}Configuración</button>
      <a href="#sistema">${icono("muestras")}Hoja de muestras</a>
    </div>
  </div>`;

/** One action per screen, always at the end of the strip that has the places. */
const ACCIONES = {
  inicio: ["Añadir", "Añadir existencias", "mas", 'data-dialogo="anadir"'],
  inventario: ["Añadir", "Añadir existencias", "mas", 'data-dialogo="anadir"'],
  compra: ["Escanear", "Escanear", "escanear", 'data-dialogo="escanear"'],
  ticket: [
    "Añadir ticket",
    "Añadir ticket al inventario",
    "mas",
    "data-aplicar",
  ],
};
const accion = ([corto, largo, icon, attrs]) =>
  `<button type="button" class="boton" aria-label="${largo}" ${attrs}>${icono(icon)}<span class="corto">${corto}</span><span class="largo">${largo}</span></button>`;

function menuCuenta(abierto) {
  $("#menu-cuenta").hidden = !abierto;
  $(".avatar").setAttribute("aria-expanded", String(abierto));
}

const productos = (n) => `${n} ${n === 1 ? "producto" : "productos"}`;
const euros = (n) => n.toFixed(2).replace(".", ",");

const porFalta = (a, b) => (a.stock <= 0 ? 0 : 1) - (b.stock <= 0 ? 0 : 1);
const queFalta = () =>
  S.productos.filter((p) => estadoDe(p) !== "ok").sort(porFalta);
const queCaduca = (dias) =>
  S.productos
    .filter((p) => p.caducaEn !== null && p.caducaEn <= dias && p.stock > 0)
    .sort((a, b) => a.caducaEn - b.caducaEn);

/* ---- Inicio ------------------------------------------------------------- */

/** One sign for the crate, and beside it what is inside. */
const cajon = (estado, tono) => {
  const dentro = queFalta().filter((p) => estadoDe(p) === estado);
  const mejor = (p) => S.lista.items.find((i) => i.id === p.id)?.mejor;
  return dentro.length === 0
    ? ""
    : `<div class="cajon"><h3>${cartel({ palabra: PALABRA[estado], valor: String(dentro.length), ud: dentro.length === 1 ? "producto" : "productos", tono })}</h3><ul>${dentro
        .map(
          (p) =>
            `<li><strong>${p.nombre}</strong><span>${estado === "poco" ? `${decimal(p.stock)} de ${cantidad(p, p.minimo)}` : mejor(p) ? `${mejor(p).precio} en ${mejor(p).tienda}` : "Sin precios todavía"}</span></li>`,
        )
        .join("")}</ul></div>`;
};

function inicio() {
  return `${titulo("Inicio", { bajo: `${S.hogar}, ${S.hoy.diaSemana} ${S.hoy.dia} de ${S.hoy.mes}` })}
  <div class="rapidas">
    ${boton("Apuntar consumo", { icon: "usar", clase: "linea", attrs: 'data-dialogo="consumir"' })}
    <a class="boton linea" href="#ticket">${icono("subir")}<span>Subir un ticket</span></a>
  </div>
  <div class="dos">
    <section aria-labelledby="t-falta">
      <h2 id="t-falta">Se está acabando</h2>
      ${cajon("nada", "rosa")}${cajon("poco", "amarillo")}
      <p class="salida">${enlace("Ver la lista de la compra", "#compra")}</p>
    </section>
    <section aria-labelledby="t-caduca">
      <h2 id="t-caduca">Caduca en los próximos 7 días</h2>
      <ul class="filas">${queCaduca(7)
        .map(
          (p) => `<li class="fila-inicio"><div><h3>${p.nombre}</h3>
          <p>${cantidad(p)}, ${p.ubicacion.toLowerCase()}</p></div>${cartelDias(p)}</li>`,
        )
        .join("")}</ul>
      <p class="salida">${enlace("Ver el inventario", "#inventario")}</p>
    </section>
  </div>`;
}

/* ---- Inventario --------------------------------------------------------- */

const ORDENES = [
  ["falta", "Lo que falta"],
  ["caduca", "Caducidad"],
  ["sitio", "Ubicación"],
  ["nombre", "Nombre"],
];

function grupos() {
  const llana = (t) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  const q = llana(estado.busca.trim());
  const lista = S.productos.filter((p) =>
    llana(`${p.nombre} ${p.marca ?? ""} ${p.categoria}`).includes(q),
  );
  const nombre = (a, b) => a.nombre.localeCompare(b.nombre, "es");
  if (estado.orden === "nombre")
    return [["Todos los productos", lista.sort(nombre)]];
  if (estado.orden === "caduca")
    return [
      [
        "Por caducidad",
        lista.sort((a, b) => (a.caducaEn ?? 1e4) - (b.caducaEn ?? 1e4)),
      ],
    ];
  if (estado.orden === "sitio")
    return S.ubicaciones.map((u) => [
      u,
      lista.filter((p) => p.ubicacion === u),
    ]);
  const falta = (p) => estadoDe(p) !== "ok";
  const pronto = (p) => !falta(p) && p.caducaEn !== null && p.caducaEn <= 7;
  return [
    [PALABRA.nada, lista.filter((p) => estadoDe(p) === "nada"), "rosa"],
    [PALABRA.poco, lista.filter((p) => estadoDe(p) === "poco"), "amarillo"],
    [
      "Caduca pronto",
      lista.filter(pronto).sort((a, b) => a.caducaEn - b.caducaEn),
      "amarillo",
    ],
    [PALABRA.ok, lista.filter((p) => !falta(p) && !pronto(p))],
  ];
}

/** What heads a group: its sign if it asks for something, plain words if not. */
const cabeza = (t, n, tono, clase = "") =>
  tono
    ? `<h2 class="con-cartel">${cartel({ palabra: t, valor: String(n), ud: "", tono, clase: `tira ${clase}` })}</h2>`
    : `<h2>${t} <span class="cuantos">${n}</span></h2>`;

/** The table needs room for its words, not a number of pixels: with the text at
    200% a desktop has the room of a tablet. The same 56em as pantallas.css. */
const cabeTabla = () => {
  const em = Number.parseFloat(
    getComputedStyle(document.documentElement).fontSize,
  );
  return main.clientWidth - 64 >= 56 * em;
};
let enTabla = false;

function existencias() {
  const llenos = grupos().filter(([, ps]) => ps.length > 0);
  if (llenos.length === 0)
    return `<div class="vacio"><p>Ningún producto coincide con la búsqueda. Prueba con otras palabras.</p>${boton("Ver todo el inventario", { clase: "linea", attrs: "data-limpiar" })}</div>`;
  if (enTabla)
    return `<table class="tabla"><thead><tr><th scope="col">En casa</th><th scope="col">Producto</th><th scope="col">Ubicación</th><th scope="col">Caducidad</th><th scope="col">Mínimo</th><th scope="col">Cambiar</th></tr></thead>${llenos
      .map(
        ([t, ps, tono]) =>
          `<tbody data-grupo="${t}"><tr class="grupo"><th scope="rowgroup" colspan="6">${cabeza(t, ps.length, tono)}</th></tr>${ps
            .map(
              (p) =>
                `<tr data-producto="${p.id}"><td>${existencia(p)}</td><th scope="row"><span class="nombre">${p.nombre}</span>${p.marca ? ` <span class="marca-p">${p.marca}</span>` : ""} <span class="estado">${estadoFila(p, t)}</span></th><td>${p.ubicacion}</td><td>${caducidad(p)}</td><td>${p.minimo === null ? "Sin mínimo" : cantidad(p, p.minimo)}</td><td>${paso(p)}</td></tr>`,
            )
            .join("")}</tbody>`,
      )
      .join("")}</table>`;
  return llenos
    .map(
      ([t, ps, tono]) =>
        `<section aria-label="${t}" data-grupo="${t}">${cabeza(t, ps.length, tono)}<ul class="filas">${ps
          .map(
            (p) =>
              `<li class="fila-stock" data-producto="${p.id}"><div class="que"><h3>${p.nombre}</h3><p class="donde">${p.ubicacion}, ${minimo(p)}</p>${p.caducaEn === null ? "" : `<p class="cuando">${caducidad(p)}</p>`}<span class="estado">${estadoFila(p, t)}</span></div>${existencia(p)}${paso(p)}</li>`,
          )
          .join("")}</ul></section>`,
    )
    .join("");
}

const catalogo = () =>
  `<ul class="filas dos-columnas">${[...S.productos]
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
    .map(
      (p) =>
        `<li class="fila-inicio"><div><h3>${p.nombre}</h3><p>${p.marca ? `${p.marca}, ` : ""}${p.categoria.toLowerCase()}</p></div><p>${p.minimo === null ? "Sin mínimo" : `Mínimo ${cantidad(p, p.minimo)}`}</p></li>`,
    )
    .join("")}</ul>`;

function inventario() {
  return `${titulo("Inventario")}
  <div class="barra">
    ${vistas(
      "inventario",
      [
        ["existencias", "Existencias"],
        ["productos", "Productos"],
      ],
      estado.inventario,
      "Inventario",
    )}
    <button type="button" class="enlace" data-dialogo="consumir">Apuntar consumo</button>
    ${
      estado.inventario === "existencias"
        ? `<div class="filtros"><div><label for="busca">Buscar</label><span class="buscador">${icono("buscar")}<input type="search" id="busca" autocomplete="off" value="${estado.busca.replaceAll('"', "&quot;")}" /></span></div>
      <div><label for="orden">Ordenar por</label>${selectorSolo("orden", ORDENES, estado.orden)}</div></div>`
        : ""
    }
  </div>
  <div id="resultado">${estado.inventario === "existencias" ? existencias() : catalogo()}</div>`;
}

/* ---- Compra ------------------------------------------------------------- */

function lineaCompra(i) {
  const c = i.mejor && precio(i.mejor.precio);
  return `<li><label class="fila-compra ${i.comprado ? "llevado" : ""}">
    <input type="checkbox" data-compra="${i.id}" ${i.comprado ? "checked" : ""} aria-labelledby="n-${i.id} q-${i.id}" aria-describedby="p-${i.id}${i.comprado ? "" : ` c-${i.id}`}" />
    <span class="a-como" id="p-${i.id}">${i.comprado ? (i.mejor?.precio ?? "") : c ? cifra(c.valor, c.ud) : ""}</span>
    <span class="que"><span class="nombre" id="n-${i.id}">${i.nombre}</span> <span class="cuanto" id="q-${i.id}">${i.cantidad}</span>${i.comprado ? "" : ` <span class="casa" id="c-${i.id}">${i.casa.replace(/ (?=\d)/g, "\u00a0")}</span>${i.tienda && i.tienda !== i.mejor?.tienda ? `<span class="casa">Apuntado para ${i.tienda}</span>` : ""}`}</span>
    <span class="ovalo" aria-hidden="true">${icono("visto")}</span></label></li>`;
}

/** What is left to buy, by the shop where each thing is cheapest. */
function puestos(faltan) {
  const por = new Map();
  for (const i of faltan) {
    const donde = i.mejor?.tienda ?? "";
    por.set(donde, [...(por.get(donde) ?? []), i]);
  }
  return [...por].sort(
    ([a, x], [b, y]) => (a ? 0 : 1) - (b ? 0 : 1) || y.length - x.length,
  );
}
const numero = (texto) => Number.parseFloat(texto.replace(",", "."));
const gasto = (items) =>
  items.reduce((n, i) => n + numero(i.cantidad) * numero(i.mejor.precio), 0);

const puesto = ([donde, items]) =>
  `<section class="puesto" data-puesto="${donde}" aria-label="${donde || "Sin precios todavía"}">${
    donde
      ? `<div class="toldo"><h2 class="con-cartel">${cartel({ palabra: donde, valor: euros(gasto(items)), ud: "€", tono: "amarillo", clase: "tira" })}</h2><p>${productos(items.length)}</p></div>`
      : `<h2>Sin precios todavía</h2>`
  }<ul class="filas">${items.map(lineaCompra).join("")}</ul></section>`;

function listas() {
  const items = S.lista.items;
  const faltan = items.filter((i) => !i.comprado);
  const carro = items.filter((i) => i.comprado);
  return `${items.length ? `<p class="nota">Lo que marques pasa a «En el carro».</p>` : ""}<div class="dos compra"><div>${
    faltan.length
      ? puestos(faltan).map(puesto).join("")
      : `<div class="vacio"><p>${carro.length ? "Ya está todo en el carro." : "No hay nada apuntado. Cuando algo baje del mínimo aparecerá aquí."}</p></div>`
  }</div>
    <section aria-labelledby="t-carro"><h2 id="t-carro">En el carro</h2>
    ${carro.length ? `<ul class="filas">${carro.map(lineaCompra).join("")}</ul>` : `<p class="nota">Todavía no has marcado nada.</p>`}</section></div>`;
}

const precios = () => `<div class="dos">
  <section aria-labelledby="t-mejor"><h2 id="t-mejor">Mejor precio</h2><ul class="filas">${S.lista.items
    .filter((i) => i.mejor)
    .map(
      (i) =>
        `<li class="fila-inicio"><h3>${i.nombre}</h3>${cartel({ palabra: `en ${i.mejor.tienda}`, ...precio(i.mejor.precio) })}</li>`,
    )
    .join("")}</ul></section>
  <section aria-labelledby="t-evo"><h2 id="t-evo">Evolución de precios</h2>${graficaLeche()}</section></div>`;

const comprados = () =>
  `${S.lista.items.filter((i) => i.comprado).length} de ${S.lista.items.length} comprados`;

const compra = () => `${titulo(S.lista.nombre)}
  <div class="barra">${vistas(
    "compra",
    [
      ["listas", "Listas"],
      ["precios", "Precios"],
    ],
    estado.compra,
    "Compra",
  )}<p class="total">${comprados()}</p></div>
  ${estado.compra === "listas" ? listas() : precios()}`;

/* ---- Ticket ------------------------------------------------------------- */

const pendiente = (l) => l.estado === "elegir" || l.estado === "nuevo";

function lineaTicket(l, n) {
  const corregir = boton("Corregir", {
    icon: "corregir",
    clase: "texto",
    attrs: `data-corregir="${n}" aria-label="Corregir la línea «${l.nombre}»"`,
  });
  if (l.estado === "elegir")
    return `<li class="linea-ticket pendiente"><div class="leida"><h3>${l.nombre}</h3><span class="importe">${l.precio}</span></div>
      <p id="cual-${n}">¿Cuál de estos productos es?</p><div class="juntos"><div class="candidatos" role="group" aria-labelledby="cual-${n}">${l.candidatos
        .map((c) =>
          boton(c, {
            clase: "linea",
            attrs: `data-elige="${n}" data-valor="${c}"`,
          }),
        )
        .join("")}</div>${corregir}</div></li>`;
  if (l.estado === "nuevo")
    return `<li class="linea-ticket pendiente"><div class="leida"><h3>${l.nombre}</h3><span class="importe">${l.precio}</span></div>
      <p>Este producto todavía no está en tu catálogo.</p><div class="juntos">${boton("Crear producto", { icon: "mas", clase: "linea", attrs: `data-crea="${n}" aria-label="Crear producto «${l.nombre}»"` })}${corregir}</div></li>`;
  return `<li class="linea-ticket"><div class="leida"><h3>${l.nombre}</h3><span class="importe">${l.precio}</span></div>
    <div class="juntos"><span class="resultado">${l.estado === "auto" ? pegatina("Reconocido automáticamente") : pegatina("Confirmado", "tinta", "visto")}</span>${corregir}</div></li>`;
}

function ticket() {
  const n = estado.ticket.filter(pendiente).length;
  const lineas = estado.ticket.map((l, i) => [l, i]);
  const [valor] = S.ticket.total.split(" ");
  const pinta = (filtro) =>
    lineas
      .filter(([l]) => filtro(l))
      .map(([l, i]) => lineaTicket(l, i))
      .join("");
  const listas = pinta((l) => !pendiente(l));
  return `${titulo("Revisar ticket")}  <div class="ticket">
    <section class="resumen" aria-label="Datos del ticket"><div><h2>${S.ticket.tienda}</h2><p>${S.ticket.fecha}</p>
      ${boton("Ver la foto del ticket", { icon: "foto", clase: "linea", attrs: 'data-dialogo="foto"' })}</div>
      ${cartel({ palabra: "Importe total", valor, ud: "€", tono: "amarillo", clase: "grande" })}</section>
    <div class="lineas">
    ${
      n
        ? `<section aria-labelledby="t-pend"><h2 id="t-pend" tabindex="-1">${n === 1 ? "1 producto pendiente" : `${n} productos pendientes`} de revisión</h2><ul class="filas">${pinta(pendiente)}</ul></section>`
        : `<p class="nota">${estado.aplicado ? "Este ticket ya está en el inventario." : "Todo revisado: ya puedes añadirlo al inventario."}</p>`
    }
    <section aria-labelledby="t-listo"><h2 id="t-listo">Ya reconocidos</h2><ul class="filas">${listas}</ul></section></div>
  </div>`;
}

/* ---- Cocina ------------------------------------------------------------- */

const usaUno = (p) => cantidad(p, Math.min(1, p.stock));

const filaCocina = (
  p,
) => `<li class="fila-cocina"><div class="que"><h3>${p.nombre}</h3>
  <p>${p.stock === 1 ? "Queda" : "Quedan"} ${cantidad(p)}, ${p.ubicacion.toLowerCase()}</p></div>${cartelDias(p, "grande")}
  ${boton(`He usado ${usaUno(p)}`, { clase: "linea", attrs: `data-usa="${p.id}" aria-label="He usado ${usaUno(p)} de «${p.nombre}»"` })}</li>`;

const filaFalta = (
  p,
) => `<li class="fila-falta"><div class="que"><h3>${p.nombre}</h3>
  <p>${estadoDe(p) === "nada" ? "No queda nada" : `Queda poco: ${decimal(p.stock)} de ${cantidad(p, p.minimo)}`}</p></div>
  ${
    estado.apuntado.has(p.id)
      ? `<p class="en-lista">${icono("visto")}Ya en la lista</p>`
      : boton("Añadir a la lista", {
          icon: "mas",
          clase: "linea",
          attrs: `data-apunta="${p.id}" aria-label="Añadir a la lista: «${p.nombre}»"`,
        })
  }</li>`;

function cocina() {
  const ya = queCaduca(3);
  const semana = queCaduca(7).filter((p) => p.caducaEn > 3);
  return `${titulo("Cocina", { bajo: `Actualizado a las ${S.hoy.hora}` })}
  <div class="cocina">
    <section class="ya" aria-labelledby="t-ya"><h2 id="t-ya">Usar ya</h2>${ya.length ? `<ul class="filas">${ya.map(filaCocina).join("")}</ul>` : "<p>No hay nada a punto de caducar</p>"}</section>
    <section class="semana" aria-labelledby="t-semana"><h2 id="t-semana">Esta semana</h2>${semana.length ? `<ul class="filas">${semana.map(filaCocina).join("")}</ul>` : "<p>Nada más caduca esta semana</p>"}</section>
    <section class="falta" aria-labelledby="t-acaba"><h2 id="t-acaba">Se está acabando</h2><ul class="filas">${queFalta().map(filaFalta).join("")}</ul></section>
  </div>`;
}

/* ---- Navigation --------------------------------------------------------- */

const PANTALLAS = {
  inicio,
  inventario,
  compra,
  ticket,
  cocina,
  sistema: muestras,
};

const pantalla = () =>
  PANTALLAS[location.hash.slice(1)] ? location.hash.slice(1) : "inicio";

function pinta() {
  const id = pantalla();
  // Only when the screen changes: the button that has the focus stays itself.
  if (document.body.dataset.pantalla !== id)
    $(".accion").innerHTML = ACCIONES[id] ? accion(ACCIONES[id]) : "";
  document.body.dataset.pantalla = id;
  enTabla = cabeTabla();
  main.innerHTML = PANTALLAS[id]();
  document.title = `${$("h1").textContent} | Stoky`;
  for (const a of document.querySelectorAll(".nav a, .menu a"))
    if (a.hash === `#${id}`) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  if (id === "sistema") mideMuestras();
}

addEventListener("hashchange", () => {
  menuCuenta(false);
  if (dialogo.open) dialogo.close();
  callaAviso();
  pinta();
  scrollTo(0, 0);
  $("h1").focus({ preventScroll: true });
});
new ResizeObserver(() => {
  if (pantalla() === "inventario" && cabeTabla() !== enTabla) pinta();
}).observe(main);

/* ---- Snackbar ----------------------------------------------------------- */

/* It stays until somebody undoes, closes it, does something else or goes to
   another screen: a clock would take the undo away from whoever reads slowly.
   Only the words are the live region; the buttons are found in "Avisos". */
const callaAviso = () => {
  $("#aviso p").textContent = "";
  $("#aviso .aviso-botones")?.remove();
};
/** `deshacer` puts things back and may return what should have the focus. */
function aviso(texto, deshacer, extra = "") {
  callaAviso();
  di("");
  $("#aviso p").innerHTML =
    `${texto}${extra && `<span class="oculto">. ${extra}</span>`}`;
  $("#aviso").insertAdjacentHTML(
    "beforeend",
    `<div class="aviso-botones">${deshacer ? `<button type="button" data-deshace aria-keyshortcuts="Control+Z">Deshacer<kbd aria-hidden="true">Ctrl Z</kbd></button>` : ""}<button type="button" class="solo-icono" data-calla aria-label="Cerrar el aviso">${icono("cerrar")}</button></div>`,
  );
  // It has just taken the foot of the window: what has the focus moves clear.
  document.activeElement.scrollIntoView({ block: "nearest" });
  const deshace = $("[data-deshace]");
  if (deshace)
    deshace.onclick = () => {
      const vuelve = deshacer();
      pinta();
      aviso("Deshecho: todo está como antes");
      ((typeof vuelve === "string" && $(vuelve)) || $("h1")).focus();
    };
}

/** Repaints and leaves the focus on what comes next instead of on <body>. */
function pintaYSigue(lista, indice) {
  pinta();
  const quedan = document.querySelectorAll(lista);
  (
    quedan[Math.min(indice, quedan.length - 1)] ??
    $("[data-aplicar]") ??
    $("h1")
  ).focus();
}
const indiceDe = (lista, el) =>
  [...document.querySelectorAll(lista)].indexOf(el);

/* ---- Dialogs ------------------------------------------------------------ */

const DIALOGOS = {
  apariencia: () =>
    `${apariencia("d")}<div class="pie">${boton("Listo", { attrs: "data-cierra" })}</div>`,
  anadir: () => movimiento("Cuánto añades", "Añadir existencias"),
  consumir: () => movimiento("Cuánto has usado", "Apuntar consumo"),
  escanear: () =>
    `<p>Este prototipo no abre la cámara. Escribe el código de barras.</p>
    ${campo("codigo", "Código de barras", { modo: "numeric", pista: "Los 8 o 13 números que hay debajo de las barras." })}
    <div class="pie">${boton("Cancelar", { clase: "linea", attrs: "data-cierra" })}<button class="boton"><span>Buscar</span></button></div>`,
  foto: () => `<div class="foto-ticket" role="img" aria-label="Foto del ticket"><p>${S.ticket.tienda.toUpperCase()}</p>${S.ticket.lineas
    .map(
      (l) =>
        `<p><span>${l.leido}</span><span>${l.precio.replace(" €", "")}</span></p>`,
    )
    .join(
      "",
    )}<p><span>TOTAL</span><span>${S.ticket.total.replace(" €", "")}</span></p></div>
    <div class="pie">${boton("Cerrar", { clase: "linea", attrs: "data-cierra" })}</div>`,
};
const TITULOS = {
  apariencia: "Apariencia",
  anadir: "Añadir existencias",
  consumir: "Apuntar consumo",
  escanear: "Escanear",
  foto: "Foto del ticket",
};

const movimiento = (etiqueta, enviar) =>
  `${selector(
    "d-producto",
    "Producto",
    S.productos.map((p) => [p.id, p.nombre]),
    "leche",
  )}
  ${campo("d-cantidad", etiqueta, { valor: "1", modo: "decimal", pista: enQueUnidad(porId("leche")) })}
  <div class="pie">${boton("Cancelar", { clase: "linea", attrs: "data-cierra" })}<button class="boton"><span>${enviar}</span></button></div>`;
const queda = (p) =>
  p.stock <= 0
    ? `No queda nada de «${p.nombre}»`
    : `${p.stock === 1 ? "Queda" : "Quedan"} ${cantidad(p)}`;
const enQueUnidad = (p) => `En ${p.unidades}. ${queda(p)}.`;

/** Where the focus goes back to if closing repaints the button that opened it. */
let abridor = "h1";
function abre(cual, contenido, tituloDialogo, quien) {
  abridor = quien;
  dialogo.dataset.cual = cual;
  dialogo.innerHTML = `<form method="dialog" novalidate><div class="dialogo-cabeza"><h2 id="dialogo-titulo">${tituloDialogo}</h2><button type="button" class="solo-icono" data-cierra aria-label="Cerrar">${icono("cerrar")}</button></div>${contenido}</form>`;
  dialogo.showModal();
}
dialogo.addEventListener("close", () => {
  const foco = document.activeElement;
  if (foco === document.body || dialogo.contains(foco))
    ($(abridor) ?? $("h1")).focus();
});

/** Says under the field what is wrong and how to put it right. */
function marca(id, mensaje) {
  const error = $(`#${id}-error`);
  error.hidden = !mensaje;
  error.innerHTML = mensaje ? `${icono("aviso")}<span>${mensaje}</span>` : "";
  $(`#${id}`).setAttribute("aria-invalid", String(Boolean(mensaje)));
}
const esNumero = (texto) => /^\d+([.,]\d+)?$/.test(texto);

/** What is wrong with each field of the open dialog: `[id, message]`. */
function errores(cual) {
  const v = (id) => $(`#${id}`).value.trim();
  if (cual === "escanear") {
    const codigo = v("codigo").replaceAll(" ", "");
    if (!codigo)
      return [
        [
          "codigo",
          "Falta el código. Copia los números que hay debajo de las barras.",
        ],
      ];
    if (!/^(\d{8}|\d{13})$/.test(codigo))
      return [
        [
          "codigo",
          `El código tiene 8 o 13 números y sin letras. Has escrito ${codigo.length === 1 ? "1 carácter" : `${codigo.length} caracteres`}.`,
        ],
      ];
  }
  if (cual === "corregir")
    return [
      !v("c-nombre") && [
        "c-nombre",
        "Falta el nombre del producto. Por ejemplo: Leche entera.",
      ],
      !esNumero(v("c-precio").replace(/ ?€$/, "")) && [
        "c-precio",
        "Escribe el importe solo con números. Por ejemplo: 1,85.",
      ],
    ].filter(Boolean);
  if (cual === "anadir" || cual === "consumir") {
    const p = porId(v("d-producto"));
    const n = v("d-cantidad");
    const mal = (texto) => [["d-cantidad", texto]];
    if (cual === "consumir" && p.stock <= 0)
      return mal(`${queda(p)}. Elige otro producto.`);
    if (!n) return mal(`Falta la cantidad, en ${p.unidades}. Por ejemplo: 1.`);
    if (!esNumero(n) || aNumero(n) <= 0)
      return mal(
        "Escribe la cantidad con números, y más de cero. Por ejemplo: 1,5.",
      );
    if (cual === "consumir" && aNumero(n) > p.stock)
      return mal(
        `Solo ${p.stock === 1 ? "queda" : "quedan"} ${cantidad(p)}. Escribe esa cantidad o menos.`,
      );
  }
  return [];
}
const aNumero = (texto) => Number(texto.replace(",", "."));

dialogo.addEventListener("submit", (e) => {
  const cual = dialogo.dataset.cual;
  for (const campo of dialogo.querySelectorAll("input[required]"))
    marca(campo.id, "");
  const mal = errores(cual);
  if (mal.length) {
    e.preventDefault();
    for (const [id, mensaje] of mal) marca(id, mensaje);
    $(`#${mal[0][0]}`).focus();
    return;
  }
  if (cual === "escanear")
    aviso(`Escaneaste el código ${$("#codigo").value.replace(/\D/g, "")}`);
  if (cual === "corregir") {
    const l = estado.ticket[dialogo.dataset.linea];
    const antes = { ...l };
    l.nombre = $("#c-nombre")
      .value.trim()
      .replace(/[<>&"]/g, "");
    l.precio = `${$("#c-precio")
      .value.replace(/[^\d,.]/g, "")
      .replace(".", ",")} €`;
    pinta();
    const suyo = abridor;
    aviso("Corrección guardada", () => {
      Object.assign(l, antes);
      return suyo;
    });
  }
  if (cual === "anadir" || cual === "consumir") {
    const p = porId($("#d-producto").value);
    const n = aNumero($("#d-cantidad").value.trim());
    const antes = p.stock;
    cambia(p, cual === "anadir" ? n : -n);
    pinta();
    aviso(
      `${cual === "anadir" ? "Añadiste" : "Usaste"} ${cantidad(p, n)} de «${p.nombre}»`,
      () => {
        p.stock = antes;
      },
      queda(p),
    );
  }
});

const cambia = (p, n) => {
  p.stock = Math.max(0, Math.round((p.stock + n) * 10) / 10);
};

const porRevisar = () => {
  const n = estado.ticket.filter(pendiente).length;
  if (n === 0) return "Todo revisado";
  return n === 1
    ? "Falta 1 producto por revisar"
    : `Faltan ${n} productos por revisar`;
};

/* ---- Events ------------------------------------------------------------- */

document.addEventListener("click", (e) => {
  const b = e.target.closest("button, a");
  if (!e.target.closest(".cuenta")) menuCuenta(false);
  // A list closes up when a row leaves: the second tap of a shaky double one
  // would land on the row below.
  const seVa = e.target.closest(
    ".fila-compra, [data-usa], [data-apunta], [data-elige], [data-crea]",
  );
  if (e.detail > 1 && seVa) return e.preventDefault();
  if (!b || b.getAttribute("aria-disabled") === "true") return;
  const d = b.dataset;
  if (b.classList.contains("avatar")) menuCuenta($("#menu-cuenta").hidden);
  else if (b.classList.contains("saltar")) {
    e.preventDefault();
    main.focus();
  } else if (d.fuera) {
    menuCuenta(false);
    $(".avatar").focus();
    aviso(`${d.fuera} no forma parte de este prototipo`);
  } else if ("cierra" in d) dialogo.close();
  else if ("calla" in d) {
    callaAviso();
    $("h1").focus({ preventScroll: true });
  } else if (d.dialogo) {
    if (b.closest(".menu")) {
      menuCuenta(false);
      $(".avatar").focus();
    }
    abre(
      d.dialogo,
      DIALOGOS[d.dialogo](),
      TITULOS[d.dialogo],
      `main [data-dialogo="${d.dialogo}"]`,
    );
  } else if (d.vista) {
    const [seccion, v] = d.vista.split(":");
    if (!(seccion in estado)) return;
    estado[seccion] = v;
    pinta();
    $(`[data-vista="${d.vista}"]`).focus();
    $(`[data-vista="${d.vista}"]`).classList.add("escrito");
  } else if ("limpiar" in d) {
    estado.busca = "";
    pinta();
    diCuantos();
    $("#busca").focus();
  } else if (d.paso) {
    const p = porId(d.id);
    cambia(p, Number(d.paso) * p.paso);
    const caja = b.closest(".paso");
    const fila = b.closest("[data-producto]");
    const grupo = b.closest("[data-grupo]");
    const nombre = grupo.dataset.grupo;
    $(".existencia", fila).innerHTML = cifraStock(p, "escrito");
    $(".estado", fila).innerHTML = estadoFila(p, nombre);
    di(`${p.nombre}: ${cantidad(p)}. ${PALABRA[estadoDe(p)]}`);
    // The sign of the crate counts what is still true of it.
    const cartelGrupo = $("h2 .cartel", grupo);
    if (cartelGrupo && nombre !== "Caduca pronto") {
      const n = [...grupo.querySelectorAll("[data-producto]")].filter(
        (f) => PALABRA[estadoDe(porId(f.dataset.producto))] === nombre,
      ).length;
      if ($(".entero", cartelGrupo).textContent !== String(n)) {
        $(".entero", cartelGrupo).textContent = n;
        cartelGrupo.classList.add("escrito");
      }
    }
    // Not `disabled`: that would throw the focus onto the + with the finger
    // still on the key.
    const menos = $('[data-paso="-1"]', caja);
    if (p.stock <= 0) menos.setAttribute("aria-disabled", "true");
    else menos.removeAttribute("aria-disabled");
  } else if ("escribe" in d) {
    const caja = $("#m-demo");
    const queda = (Number(caja.dataset.queda) + 3) % 4;
    caja.dataset.queda = queda;
    caja.innerHTML = cartelStock(
      { ...porId("leche"), stock: queda, minimo: 3 },
      "grande escrito",
    );
    if (queda !== 1) $(".cartel", caja).classList.add("clavado");
  } else if (d.usa) {
    const p = porId(d.usa);
    const n = Math.min(1, p.stock);
    const i = indiceDe("[data-usa]", b);
    cambia(p, -n);
    pintaYSigue("[data-usa]", i);
    aviso(
      `Usaste ${cantidad(p, n)} de «${p.nombre}»`,
      () => {
        cambia(p, n);
        return `[data-usa="${p.id}"]`;
      },
      queda(p),
    );
  } else if (d.apunta) {
    const i = indiceDe("[data-apunta]", b);
    estado.apuntado.add(d.apunta);
    pintaYSigue("[data-apunta]", i);
    aviso(`Añadiste «${porId(d.apunta).nombre}» a la lista`, () => {
      estado.apuntado.delete(d.apunta);
      return `[data-apunta="${d.apunta}"]`;
    });
  } else if (d.crea) {
    const l = estado.ticket[d.crea];
    l.estado = "confirmado";
    pintaYSigue("[data-elige], [data-crea]", 0);
    aviso(
      `Creaste «${l.nombre}»`,
      () => {
        l.estado = "nuevo";
        return `[data-crea="${d.crea}"]`;
      },
      porRevisar(),
    );
  } else if (d.elige) {
    const l = estado.ticket[d.elige];
    l.estado = "confirmado";
    l.producto = d.valor;
    pintaYSigue("[data-elige], [data-crea]", 0);
    aviso(
      `«${l.nombre}» es ${d.valor}`,
      () => {
        l.estado = "elegir";
        return `[data-elige="${d.elige}"]`;
      },
      porRevisar(),
    );
  } else if (d.corregir) {
    const l = estado.ticket[d.corregir];
    dialogo.dataset.linea = d.corregir;
    abre(
      "corregir",
      `${campo("c-nombre", "Producto", { valor: l.nombre, pista: "El nombre con el que lo buscarás en casa." })}
      ${campo("c-precio", "Importe, en euros", { valor: l.precio.replace(" €", ""), modo: "decimal", pista: "Lo que costó la línea entera, no cada unidad." })}
      <div class="pie">${boton("Cancelar", { clase: "linea", attrs: "data-cierra" })}<button class="boton"><span>Guardar corrección</span></button></div>`,
      "Corregir la línea",
      `[data-corregir="${d.corregir}"]`,
    );
  } else if ("aplicar" in d) {
    const n = estado.ticket.filter(pendiente).length;
    if (n) {
      aviso(porRevisar());
      $("#t-pend").focus();
    } else if (estado.aplicado) aviso("Este ticket ya está en el inventario");
    else {
      estado.aplicado = true;
      pinta();
      aviso("Ticket añadido al inventario", () => {
        estado.aplicado = false;
        return "[data-aplicar]";
      });
    }
  }
});

document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset.ajuste) Ajustes.aplicar({ [t.dataset.ajuste]: t.value });
  else if (t.dataset.compra) {
    const i = S.lista.items.find((x) => x.id === t.dataset.compra);
    const n = indiceDe("[data-compra]", t);
    i.comprado = t.checked;
    pintaYSigue("[data-compra]", n);
    $(`[data-compra="${i.id}"]`).closest("label").classList.add("escrito");
    $(`[data-puesto="${i.mejor?.tienda}"] .cartel`)?.classList.add("escrito");
    aviso(
      t.checked
        ? `Marcaste «${i.nombre}» como comprado`
        : `Devolviste «${i.nombre}» a la lista`,
      () => {
        i.comprado = !i.comprado;
        return `[data-compra="${i.id}"]`;
      },
      comprados(),
    );
  } else if (t.id === "d-producto") {
    $("#d-cantidad-pista").textContent = enQueUnidad(porId(t.value));
    marca("d-cantidad", "");
  } else if (t.id === "orden") {
    estado.orden = t.value;
    $("#resultado").innerHTML = existencias();
    di(`Ordenado por ${t.selectedOptions[0].text.toLowerCase()}`);
  }
});

document.addEventListener("ajustes", () => {
  for (const r of document.querySelectorAll("[data-ajuste]"))
    r.checked = Ajustes.estado[r.dataset.ajuste] === r.value;
  if (pantalla() === "sistema") mideMuestras();
});

function diCuantos() {
  const n = document.querySelectorAll("#resultado [data-producto]").length;
  di(n ? productos(n) : "Ningún producto coincide");
}
document.addEventListener("input", (e) => {
  if (e.target.id !== "busca") return;
  estado.busca = e.target.value;
  $("#resultado").innerHTML = existencias();
  diCuantos();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#menu-cuenta").hidden) {
    menuCuenta(false);
    $(".avatar").focus();
  }
  // Undo from wherever the focus is; inside a field, the field's own.
  const escribiendo = e.target.matches(
    "input:not([type=checkbox], [type=radio])",
  );
  if (
    (e.ctrlKey || e.metaKey) &&
    e.key === "z" &&
    !dialogo.open &&
    !escribiendo
  ) {
    e.preventDefault();
    $("[data-deshace]")?.click();
  }
});
// Tabbing out of the menu closes it: open, it lies over the screen.
$(".cuenta").addEventListener("focusout", (e) => {
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
    menuCuenta(false);
});

pinta();
