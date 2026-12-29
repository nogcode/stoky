/* What the fixture means, in the app's own words. */
const casa = structuredClone(window.STOKY);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const numero = (n) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
const redondo = (n) => Math.round(n * 100) / 100;
const unidad = (p, n = p.stock) => (n === 1 ? p.unidad : p.unidades);
const cantidad = (p, n = p.stock) => `${numero(n)}\u00a0${unidad(p, n)}`;
/** "L" is read as a letter and "€/L" as a slash: what is heard is the word. */
const LARGO = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
const enPalabras = (texto) =>
  texto
    .replace(
      /([\d.,]+)\s(L|kg)(?!\p{L})/gu,
      (_, n, u) => `${n} ${LARGO[u][n === "1" ? 0 : 1]}`,
    )
    .replace(/€\/(\S+)/g, (_, u) => `euros por ${LARGO[u]?.[0] ?? u}`);
const dos = (visto, dicho) =>
  `<span aria-hidden="true">${visto}</span><span class="oculto">${dicho}</span>`;
/** The same for a piece of HTML, in its text and never in its attributes. */
const voz = (html) =>
  html.replace(/>[^<>]+/g, (texto) =>
    texto.replace(/[\d.,]+\s(?:L|kg)(?!\p{L})|€\/\S+/gu, (m) =>
      dos(m, enPalabras(m)),
    ),
  );
const enSitio = (p) =>
  `en ${["Nevera", "Despensa"].includes(p.ubicacion) ? "la" : "el"} ${p.ubicacion.toLowerCase()}`;
const producto = (id) => casa.productos.find((p) => p.id === id);
/** What one press takes: a unit, or a tenth of what is sold by weight. */
const paso = (p) => (Number.isInteger(p.stock) ? 1 : 0.1);

const estadoDe = (p) =>
  p.stock <= 0
    ? "nada"
    : p.minimo !== null && p.stock < p.minimo
      ? "poco"
      : "ok";
const ESTADO = { nada: "No queda nada", poco: "Queda poco", ok: "Correcto" };

function caduca(p) {
  const d = p.caducaEn;
  if (d === null || p.stock <= 0) return null;
  if (d === -1) return "Caducó ayer";
  if (d < 0) return `Caducó hace ${-d} días`;
  if (d === 0) return "Caduca hoy";
  if (d === 1) return "Caduca mañana";
  if (d <= 60) return `Caduca en ${d} días`;
  return `Caduca en ${Math.round(d / 30.4)} meses`;
}
const vencePronto = (p, dias = 7) =>
  p.stock > 0 && p.caducaEn !== null && p.caducaEn <= dias;
const pideAlgo = (p) => estadoDe(p) !== "ok" || vencePronto(p);
/** Below its minimum, the emptiest first. What has no minimum is not missed. */
const seAcaban = () =>
  casa.productos
    .filter((p) => p.minimo !== null && estadoDe(p) !== "ok")
    .sort((a, b) => a.stock / a.minimo - b.stock / b.minimo);
/** The most urgent first: what has expired or is about to, then what is gone. */
const urgencia = (p) =>
  vencePronto(p, 3)
    ? p.caducaEn
    : estadoDe(p) === "nada"
      ? 10
      : 20 + (p.caducaEn ?? 0) / 1000;

const ORDENES = {
  urge: ["Urgente primero", (a, b) => urgencia(a) - urgencia(b)],
  az: ["Nombre (A–Z)", (a, b) => a.nombre.localeCompare(b.nombre, "es")],
  za: ["Nombre (Z–A)", (a, b) => b.nombre.localeCompare(a.nombre, "es")],
  menos: ["Lo que menos queda", (a, b) => a.stock - b.stock],
  mas: ["Lo que más queda", (a, b) => b.stock - a.stock],
};
const cuantos = (n, uno = "producto", varios = "productos") =>
  `${n} ${n === 1 ? uno : varios}`;
const enumerar = (nombres) =>
  new Intl.ListFormat("es", { type: "conjunction" }).format(nombres);

/* Classic scripts share one scope; this says what the others use. */
Object.assign(window, {
  esc,
  redondo,
  cantidad,
  LARGO,
  enPalabras,
  dos,
  voz,
  enSitio,
  producto,
  paso,
  ESTADO,
  caduca,
  pideAlgo,
  seAcaban,
  ORDENES,
  cuantos,
  enumerar,
});
