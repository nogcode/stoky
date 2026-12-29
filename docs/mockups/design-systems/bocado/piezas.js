/**
 * State, words and the one component: the piece.
 *
 * Its shape says how much is left (whole, bitten, gone) and its colour how long
 * it will last (verde, maduro, pasado). The gap is what is missing, and the
 * control that fills it is inside.
 */
const D = window.STOKY;

/** Said in full: a voice reads "L" as a letter and "€/L" as nothing at all. */
const MEDIDAS = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
const enPalabras = (s) =>
  s
    .replace(
      /([\d,]+) (L|kg)\b/g,
      (_, n, u) => `${n} ${MEDIDAS[u][n === "1" ? 0 : 1]}`,
    )
    .replace(/€\/(\w+)/, (_, u) => {
      const unidad = MEDIDAS[u]?.[0] ?? u;
      return `€ ${unidad.endsWith("a") ? "la" : "el"} ${unidad}`;
    });
const productos = D.productos.map((p) => {
  const [unidad, unidades] = MEDIDAS[p.unidad] ?? [p.unidad, p.unidades];
  return { ...p, unidad, unidades, medida: p.unidad in MEDIDAS };
});
const LISTA = D.lista.items.map((i) => ({
  ...i,
  cantidad: enPalabras(i.cantidad),
  casa: enPalabras(i.casa),
  mejor: i.mejor && { ...i.mejor, precio: enPalabras(i.mejor.precio) },
}));

const casa = {
  productos,
  lista: structuredClone(LISTA),
  lineas: structuredClone(D.ticket.lineas),
  /** What was just used, per product: it can be put back from its own piece. */
  usado: {},
  /** What the receipt put in, line by line, so that it can be taken out again. */
  pasado: null,
  filtro: "todo",
  busca: "",
  /** Fixed when a filter or a word is chosen: see `mirarElInventario`. */
  visibles: [],
};

const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
const num = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
const cuanto = (n, p) => `${num(n)} ${n === 1 ? p.unidad : p.unidades}`;
const producto = (id) => casa.productos.find((p) => p.id === id);
const enLista = (id) => casa.lista.find((i) => i.id === id);

function estado(p) {
  if (p.stock <= 0) return "nada";
  return p.minimo !== null && p.stock < p.minimo ? "poco" : "ok";
}
const FORMA = { ok: "entera", poco: "mordida", nada: "acabada" };

/** The app's own window for "caduca pronto" is seven days. */
function tono(p) {
  if (p.caducaEn === null) return "claro";
  if (p.caducaEn <= 0) return "pasado";
  return p.caducaEn <= 7 ? "maduro" : "verde";
}
function caduca(p) {
  const d = p.caducaEn;
  if (d === null) return "No caduca";
  if (d < 0) return `Caducó hace ${-d} ${d === -1 ? "día" : "días"}`;
  if (d === 0) return "Caduca hoy";
  if (d === 1) return "Caduca mañana";
  if (d < 32) return `Caduca en ${d} días`;
  if (d < 365) return `Caduca en ${Math.round(d / 30)} meses`;
  return "Caduca en más de un año";
}
function queda(p) {
  if (p.stock <= 0) return "No queda";
  if (estado(p) === "poco")
    return `${p.stock === 1 ? "Queda" : "Quedan"} ${num(p.stock)} de ${cuanto(p.minimo, p)}`;
  return cuanto(p.stock, p);
}
/** Mid-sentence. */
const seguido = (s) => s[0].toLowerCase() + s.slice(1);
/** One at a time, or what is left when it is less than one. */
const racion = (p) => Math.min(1, p.stock);
/** One, or the piece of one that was taken last: 0,6 out has to be 0,6 back. */
const reponer = (p) => p.resto ?? 1;

const TRAZOS = {
  menos: "M5 12h14",
  mas: "M5 12h14M12 5v14",
  hecho: "M5 12.5l4.5 4.5L19 7.5",
  duda: "M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .6-1.5 1.1-1.5 2.3M12 18.4v.1",
  volver: "M8 5L4 9l4 4M4 9h9.5a5 5 0 0 1 0 10H8",
  apuntar: "M2 12h13l-1.5 8H3.5zM5.5 12l2-4.5M18.5 2v8M14.5 6h8",
  apuntado:
    "M3 9h18l-2 11.5H5zM8 9l2.5-5.5M16 9l-2.5-5.5M8.5 14.5l2.5 2.5 4.5-4.5",
  cerrar: "M6 6l12 12M18 6L6 18",
  inicio: "M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z",
  inventario: "M4 4v16M20 4v16M4 11h16M4 19h16M8 11V6h4v5M14 19v-4h3v4",
  compra: "M3 10h18l-2 10H5zM8 10l3-6M16 10l-3-6",
  ticket: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  cocina: "M4 10h16v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM2 10h20M9 6.5V4M15 6.5V4",
  buscar: "M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L20 20",
};
const icono = (n) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;

/** A round control. `que` is what a tap does, `f` finds it again after a repaint. */
const redondo = (icon, nombre, que, id, extra = "") =>
  `<button type="button" class="redondo" aria-label="${esc(nombre)}" data-que="${que}" data-id="${esc(id)}" data-f="${que}-${esc(id)}" ${extra}>${icono(icon)}</button>`;
const boton = (texto, que, id = "", clase = "", extra = "") =>
  `<button type="button" class="boton ${clase}" data-que="${que}" data-id="${esc(id)}" data-f="${que}-${esc(id)}" ${extra}>${texto}</button>`;

const pieza = ({ id, forma, color, clase = "", dentro }) =>
  `<li class="pieza ${forma} ${color} ${clase}" id="pieza-${id}">${dentro}</li>`;

/** A product with its two controls: take one, and put one where it is missing. */
function piezaExistencias(p) {
  const nota = [caduca(p)];
  if (p.minimo !== null && estado(p) !== "poco")
    nota.push(`<span class="junto">mínimo ${num(p.minimo)}</span>`);
  return pieza({
    id: p.id,
    forma: FORMA[estado(p)],
    color: tono(p),
    dentro: `<div class="texto">
        <h3><button type="button" class="nombre" data-que="ficha" data-id="${p.id}" data-f="ficha-${p.id}" aria-haspopup="dialog">
          <span class="titulo">${esc(p.nombre)}</span>
          <span class="cantidad">${queda(p)}</span>
          <span>${nota.join(", ")}</span>
        </button></h3>
      </div>
      ${redondo("menos", `Quitar ${p.stock > 0 ? cuanto(racion(p), p) : "uno"} de ${p.nombre}`, "quitar", p.id, p.stock > 0 ? "" : 'aria-disabled="true"')}
      <span class="hueco">${redondo("mas", `Poner ${cuanto(reponer(p), p)} de ${p.nombre}`, "poner", p.id)}</span>`,
  });
}

/** Something to eat: one tap takes a bite, and the same piece gives it back. */
function piezaComer(p) {
  const usado = casa.usado[p.id];
  return pieza({
    id: p.id,
    forma: FORMA[estado(p)],
    color: tono(p),
    clase: usado ? "comer usada" : "comer",
    dentro: `<div class="texto">
        <h3>${esc(p.nombre)}</h3>
        <p>${usado ? `<strong>${queda(p)}</strong>` : `<strong>${caduca(p)}</strong>, <span class="junto">${seguido(queda(p))}</span>`}</p>
      </div>
      <div class="botones">${
        usado
          ? `${p.stock <= 0 && !enLista(p.id) ? boton("Apuntar", "apuntar", p.id, "", `aria-label="Apuntar ${esc(p.nombre)} en la lista"`) : ""}${boton(`${icono("volver")}Deshacer`, "deshacer", p.id, "suave", `aria-label="Deshacer, ${esc(p.nombre)}"`)}`
          : boton(
              `Usar ${p.medida ? cuanto(racion(p), p) : num(racion(p))}`,
              "usar",
              p.id,
              "",
              `aria-label="Usar ${cuanto(racion(p), p)} de ${esc(p.nombre)}"`,
            )
      }</div>`,
  });
}

/** Something running out: the gap holds the way onto the list. */
function piezaFalta(p) {
  const item = enLista(p.id);
  const donde = !item
    ? "sin apuntar"
    : item.comprado
      ? "ya comprado"
      : "en la lista";
  return pieza({
    id: p.id,
    forma: FORMA[estado(p)],
    color: tono(p),
    clase: "falta",
    dentro: `<div class="texto">
        <h3>${esc(p.nombre)}</h3>
        <p><strong>${queda(p)}</strong>, <span class="junto">${donde}</span></p>
      </div>
      <span class="hueco">${redondo(item ? "apuntado" : "apuntar", `Apuntar ${p.nombre} en la lista`, "apuntar", p.id, `aria-pressed="${Boolean(item)}"`)}</span>`,
  });
}

/** To buy: the gap is the tick, and buying it makes the piece whole. */
function piezaCompra(i) {
  let precio = "Sin precios anteriores";
  if (i.mejor)
    precio =
      i.tienda && i.tienda !== i.mejor.tienda
        ? `Más barato en ${i.mejor.tienda}, ${i.mejor.precio}`
        : `${i.mejor.precio} en ${i.mejor.tienda}`;
  return pieza({
    id: i.id,
    forma: i.comprado ? "entera" : "mordida",
    color: i.comprado ? "verde" : "claro",
    clase: "compra",
    dentro: `<label>
        <span class="texto">
          <span class="titulo" id="n-${i.id}">${esc(i.nombre)}</span>
          <span class="cantidad" id="c-${i.id}">${esc(i.cantidad)}</span>
          <span class="linea" id="l-${i.id}">${i.comprado ? "Comprado" : precio}</span>
          <span class="linea casa">${esc(i.casa)}</span>
        </span>
        <span class="hueco"><input type="checkbox" data-que="comprar" data-id="${esc(i.id)}" data-f="comprar-${esc(i.id)}" aria-labelledby="n-${i.id} c-${i.id}" aria-describedby="l-${i.id}" ${i.comprado ? "checked" : ""} />${icono("hecho")}</span>
      </label>${i.suelto ? boton("Quitar de la lista", "borrar", i.id, "suave", `aria-label="Quitar de la lista ${esc(i.nombre)}"`) : ""}`,
  });
}

/** A receipt line: the gap is the question still open about it. */
function piezaLinea(l, n) {
  const hecho = l.estado === "confirmado" || Boolean(casa.pasado);
  let nota = "";
  let hueco = "";
  let botones = "";
  const corregir = boton(
    "Corregir",
    "corregir",
    n,
    "suave",
    `aria-label="Corregir ${esc(l.nombre)}" aria-haspopup="dialog"`,
  );
  if (casa.pasado) nota = "En el inventario";
  else if (hecho) {
    nota = `Confirmado como ${esc(l.producto)}`;
    botones =
      corregir +
      (l.antes
        ? boton(
            `${icono("volver")}Deshacer`,
            "repensar",
            n,
            "suave",
            `aria-label="Deshacer, ${esc(l.nombre)}"`,
          )
        : "");
  } else if (l.estado === "auto") {
    nota = `¿Es ${esc(l.producto)}?`;
    hueco = redondo("hecho", `Sí, ${l.nombre} es ${l.producto}`, "aceptar", n);
    botones = corregir;
  } else if (l.estado === "elegir") {
    nota = "¿Cuál de los dos es?";
    hueco = icono("duda");
    botones =
      l.candidatos
        .map((c) =>
          boton(
            esc(c),
            "elegir",
            `${n}:${c}`,
            "",
            `aria-label="${esc(l.nombre)} es ${esc(c)}"`,
          ),
        )
        .join("") + corregir;
  } else {
    nota = "Es nuevo. ¿Dónde lo guardas?";
    hueco = icono("duda");
    botones =
      D.ubicaciones
        .map((u) =>
          boton(
            u,
            "crear",
            `${n}:${u}`,
            "",
            `aria-label="Crear ${esc(l.nombre)} en ${u}"`,
          ),
        )
        .join("") + corregir;
  }
  return pieza({
    id: `linea-${n}`,
    forma: hecho ? "entera" : "mordida",
    color: hecho ? "verde" : "claro",
    clase: "linea-ticket",
    dentro: `<div class="texto">
        <h3>${esc(l.nombre)}</h3>
        <p class="cantidad">${l.precio}</p>
        <p>${nota}</p>
      </div>
      ${hueco ? `<span class="hueco">${hueco}</span>` : ""}
      ${botones ? `<div class="botones">${botones}</div>` : ""}`,
  });
}

// Classic scripts: what the next two read.
Object.assign(window, {
  producto,
  piezaExistencias,
  piezaComer,
  piezaFalta,
  piezaCompra,
  piezaLinea,
});
