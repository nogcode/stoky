"use strict";
/* The parts: icons, the needle, amounts and words. Strings of HTML, because
   every value drawn comes from fixture.js and nothing is typed into them. */
const {
  productos,
  ubicaciones,
  lista,
  ticket,
  precioLeche,
  hoy,
  hogar,
  persona,
} = window.STOKY;
/* Units and prices in words: "2 litros", "0,85 € el litro". A symbol is quicker
   to print than to understand, and a screen reader spells it out. */
const EN_PALABRAS = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
for (const p of productos)
  [p.unidad, p.unidades] = EN_PALABRAS[p.unidad] ?? [p.unidad, p.unidades];
const claro = (t) =>
  t
    .replace(/€\/(\S+)/, (_, u) => {
      const [uno] = EN_PALABRAS[u] ?? [u];
      return `€ ${uno.endsWith("a") ? "la" : "el"} ${uno}`;
    })
    .replace(/(\d+) L\b/g, (_, n) => `${n} litro${n === "1" ? "" : "s"}`);
/** Heard as a pause between two things that only the layout keeps apart. */
const PAUSA = '<span class="oculto">, </span>';
const buscar = (id) => productos.find((p) => p.id === id);
const num = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
const cant = (n, p) => `${num(n)}\u00a0${n === 1 ? p.unidad : p.unidades}`;
const cajones = [...new Set(productos.map((p) => p.categoria))];

/* One family: 24px grid, 1.75 line, square ends and mitred corners. */
const TRAZOS = {
  inicio: "M3 9.5 5 4h14l2 5.5M4.5 9.5V20h15V9.5M3 9.5h18M9.5 20v-6.5h5V20",
  compra: "M3 10h18l-2 10H5zM8 10l3-6M16 10l-3-6M9 13.5v3M15 13.5v3",
  inventario:
    "M4 4h16v16H4zM4 9.33h16M4 14.66h16M10.5 6.66h3M10.5 12h3M10.5 17.33h3",
  ticket: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  cocina: "M5 10h14v10H5zM2.5 13H5M19 13h2.5M4 7h16M10.5 7V4.5h3V7",
  mas: "M12 5v14M5 12h14",
  menos: "M5 12h14",
  buscar: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.3 15.3 20.5 20.5",
  abrir: "m6 9.5 6 6 6-6",
  atras: "M20 12H5M11 5.5 4.5 12l6.5 6.5",
  hecho: "m4.5 12.5 5 5L19.5 7",
  cerrar: "m5.5 5.5 13 13M18.5 5.5l-13 13",
  escanear: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8.5v7M12 8.5v7M16 8.5v7",
  foto: "M3 7h5l1.5-3h5L16 7h5v13H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
  corregir: "M4 20v-4L15.5 4.5l4 4L8 20zM13 7l4 4",
  subir: "M12 16V4.5M6.5 10 12 4.5 17.5 10M4 15.5V20h16v-4.5",
  aviso: "M12 3.5 21.5 20h-19zM12 10v4.5M12 16.5v1.5",
};
const icono = (n) =>
  `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;

/* El fiel. Upright at the minimum; every fraction short or spare leans it by
   the same fraction of 60 degrees, and it rests on its stop at zero and from
   twice the minimum up. With no minimum there is nothing to weigh against. */
const TOPE = 60;
const inclinacion = (p) =>
  Math.round(Math.max(-1, Math.min(1, p.stock / p.minimo - 1)) * TOPE);
const punto = (grados, r) => {
  const a = (grados * Math.PI) / 180;
  return `${(32 + r * Math.sin(a)).toFixed(2)} ${(38 - r * Math.cos(a)).toFixed(2)}`;
};
const ESCALA =
  `M${punto(-TOPE, 31)}A31 31 0 0 1 ${punto(TOPE, 31)}` +
  [-60, -30, 30, 60].map((g) => `M${punto(g, 31)}L${punto(g, 26.5)}`).join("");
const estadoDe = (p) =>
  p.stock <= 0
    ? "nada"
    : p.minimo !== null && p.stock < p.minimo
      ? "poco"
      : "ok";
const fiel = (p) =>
  p.minimo === null
    ? ""
    : `<svg class="fiel" viewBox="2 4 60 39" aria-hidden="true" data-fiel="${p.id}" data-e="${estadoDe(p)}" style="--a:${inclinacion(p)}deg"><path class="escala" d="${ESCALA}"/><path class="indice" d="M29.2 4h5.6L32 10.5z"/><g class="aguja"><path d="M29.7 38 31.4 12.5h1.2L34.3 38z"/><circle cx="32" cy="38" r="4"/></g></svg>`;

/* One word for each product, the most pressing: an amount that is right is no
   comfort if the thing went off two days ago. */
const palabra = (p) => {
  const e = estadoDe(p);
  if (e !== "ok") return [e, e === "poco" ? "Queda poco" : "No queda nada"];
  if (p.caducaEn !== null && p.caducaEn < 0) return ["nada", "Caducado"];
  if (p.caducaEn !== null && p.caducaEn <= 3) return ["poco", "Usar ya"];
  return ["ok", "Correcto"];
};
const estado = (p) => {
  const [tono, texto] = palabra(p);
  return `<span class="estado" data-e="${tono}" data-estado="${p.id}">${texto}</span>`;
};
const minimo = (p) =>
  p.minimo === null ? "sin mínimo" : `mínimo ${num(p.minimo)}`;
const queda = (p) =>
  p.stock <= 0
    ? "No queda nada"
    : `${p.stock === 1 ? "Queda" : "Quedan"} ${num(p.stock)} de ${cant(p.minimo, p)}`;

/** Never more than there is: of 0,6 kilos, what can be taken is 0,6. */
const usarUno = (p) => Math.min(1, p.stock);
const quitar = (p) => `Quitar ${cant(usarUno(p) || 1, p)} de ${p.nombre}`;
const minuscula = (t) => t[0].toLowerCase() + t.slice(1);

/** Past two months, days stop meaning anything. */
const caduca = (d) => {
  if (d === null) return "No caduca";
  if (d < -1) return `Caducó hace ${-d} días`;
  if (d === -1) return "Caducó ayer";
  if (d === 0) return "Caduca hoy";
  if (d === 1) return "Caduca mañana";
  return d > 60
    ? `Caduca en ${Math.round(d / 30)} meses`
    : `Caduca en ${d} días`;
};
const urgencia = (d) =>
  d === null || d > 7 ? "" : d < 0 ? "nada" : d <= 3 ? "poco" : "";
const caducidad = (p) =>
  `<span class="caduca" data-u="${urgencia(p.caducaEn)}">${caduca(p.caducaEn)}</span>`;

/* The stepper with the needle between its two keys: less leans it one way,
   more leans it the other. */
const balanza = (
  p,
) => `<div class="balanza" role="group" aria-label="Cantidad de ${p.nombre}">
  <button type="button" class="tecla" data-paso="-1" data-id="${p.id}" aria-label="${quitar(p)}"${p.stock <= 0 ? ' aria-disabled="true"' : ""}>${icono("menos")}</button>
  <div class="esfera${p.minimo === null ? " sin" : ""}">${fiel(p)}<strong data-cant="${p.id}">${cant(p.stock, p)}</strong><span data-minimo="${p.id}">${minimo(p)}</span></div>
  <button type="button" class="tecla" data-paso="1" data-id="${p.id}" aria-label="Añadir 1 ${p.unidad} de ${p.nombre}">${icono("mas")}</button>
</div>`;

const boton = (texto, clase = "", atributos = "", ico = "") =>
  `<button type="button" class="boton ${clase}" ${atributos}>${ico ? icono(ico) : ""}<span>${texto}</span></button>`;
const enlace = (texto, a) => `<a class="ir" href="#${a}">${texto}</a>`;
const fachada = (titulo, antes = "") =>
  `<div class="fachada">${antes}<h1 tabindex="-1">${titulo}</h1></div>`;

/** To be bought again: only what somebody set a minimum for. */
const falta = (p) => p.minimo !== null && p.stock < p.minimo;
const faltan = () =>
  productos.filter(falta).sort((a, b) => inclinacion(a) - inclinacion(b));
/** What the grocer would mention: short, gone, or to be eaten in three days. */
const pideAtencion = (p) => palabra(p)[0] !== "ok";
const caducan = (hasta, desde = -Infinity) =>
  productos
    .filter(
      (p) =>
        p.caducaEn !== null &&
        p.stock > 0 &&
        p.caducaEn <= hasta &&
        p.caducaEn > desde,
    )
    .sort((a, b) => a.caducaEn - b.caducaEn);

/* The specimen sheet, the price chart and the "Apariencia" controls. */
const TEMAS = [
  ["sistema", "El del dispositivo"],
  ["light", "Claro"],
  ["dark", "Oscuro"],
];
const apariencia = (donde) => {
  const grupo = (que, titulo, opciones) =>
    `<fieldset class="elige ${que}"><legend>${titulo}</legend>${opciones
      .map(
        ([id, dentro]) =>
          `<label><input type="radio" name="${que}-${donde}" value="${id}"><span>${dentro}</span></label>`,
      )
      .join("")}</fieldset>`;
  const { paletas, tipografias } = window.Ajustes.sistema;
  return `<div class="apariencia">${grupo("tema", "Tema", TEMAS)}${grupo(
    "paleta",
    "Paleta",
    paletas.map((p) => [
      p.id,
      `${p.nombre}<i class="muestras" aria-hidden="true">${p.muestra.map((c) => `<i style="background:${c}"></i>`).join("")}</i>`,
    ]),
  )}${grupo(
    "tipografia",
    "Tipografía",
    tipografias.map((t) => [
      t.id,
      `<span style="font-family:var(--cara-${t.id})">${t.nombre}</span>`,
    ]),
  )}</div>`;
};
function marcarApariencia() {
  for (const r of document.querySelectorAll(".apariencia input"))
    r.checked = window.Ajustes.estado[r.name.split("-")[0]] === r.value;
}

/* Milk by the litre: the shop with a history gets the line, the rest a mark. */
function grafica() {
  const X = { oct: 74, nov: 180, dic: 286 };
  const MES = { oct: "octubre", nov: "noviembre", dic: "diciembre" };
  const y = (p) => 200 - ((p - 0.8) / 0.3) * 170;
  const eur = (p) => p.toFixed(2).replace(".", ",");
  const casa = precioLeche.filter((d) => d.tienda === "Mercadona");
  const reglas = [0.8, 0.9, 1, 1.1]
    .map(
      (v) =>
        `<path class="regla" d="M42 ${y(v)}H380"/><text x="0" y="${y(v) + 5}">${eur(v)}</text>`,
    )
    .join("");
  const meses = Object.entries(X)
    .map(
      ([m, x]) =>
        `<text x="${x}" y="226" text-anchor="middle">${MES[m]}</text>`,
    )
    .join("");
  const marcas = precioLeche
    .map((d) => {
      const [cx, cy] = [X[d.mes], y(d.precio)];
      const suya = d.tienda === "Mercadona";
      const ultimo = d.mes === "dic" || !suya;
      return `${suya ? `<circle class="p-casa" cx="${cx}" cy="${cy}" r="5"/>` : `<path class="p-otra" d="M${cx - 5} ${cy - 5}h10v10h-10z"/>`}${ultimo ? `<text class="p-nombre" x="${cx + (suya ? 8 : 11)}" y="${cy + (suya ? 20 : 5)}">${d.tienda}</text>` : ""}`;
    })
    .join("");
  return `<figure class="grafica"><svg viewBox="0 0 390 232" role="img" aria-label="Precio del litro de leche. Mercadona: ${casa.map((d) => `${eur(d.precio)} € en ${MES[d.mes]}`).join(", ")}. Carrefour: 1,05 € en noviembre. Lidl: 0,85 € en diciembre.">${reglas}${meses}<path class="p-linea" d="M${casa.map((d) => `${X[d.mes]} ${y(d.precio)}`).join("L")}"/>${marcas}</svg><figcaption>El más barato en diciembre es Lidl, a 0,85 € el litro.</figcaption></figure><table class="tintas"><caption>Los mismos precios, en una tabla</caption><thead><tr><th scope="col">Mes</th><th scope="col">Tienda</th><th scope="col">El litro</th></tr></thead><tbody>${precioLeche.map((d) => `<tr><td>${MES[d.mes]}</td><td>${d.tienda}</td><td>${eur(d.precio)} €</td></tr>`).join("")}</tbody></table>`;
}

const marca = `<svg class="insignia" viewBox="0 0 96 96" role="img" aria-label="Marca de Stoky: el fiel en su sitio"><path class="m-fondo" d="M0 0h96v96H0z"/><path class="m-arco" d="M17.7 51A35 35 0 0 1 78.3 51M17.7 51l6.1 3.5M78.3 51l-6.1 3.5M30.5 38.2l3.5 6M65.5 38.2l-3.5 6"/><path class="m-aguja" d="M43.5 70 46.8 25h2.4L52.5 70z"/><circle class="m-aguja" cx="48" cy="70" r="7.5"/></svg>`;

/* Pairs the screens really set, measured in the page rather than written down. */
const COLORES = [
  ["marmol", "Mármol", "El fondo de todo", "tinta", 7],
  ["mostrador", "Mostrador", "Campos y diálogos", "tinta", 7],
  ["laca", "Laca", "La fachada", "letra", 7],
  ["laca-honda", "Laca honda", "El mostrador del móvil", "letra", 7],
  ["accion", "Pan de oro", "La acción principal", "accion-tinta", 7],
  ["poco-fondo", "Queda poco", "Estado", "poco", 7],
  ["nada-fondo", "No queda nada", "Estado", "nada", 7],
  ["aviso", "Aviso", "Deshacer", "aviso-accion", 7],
];
const TINTAS = [
  ["tinta", "Tinta", 7],
  ["tinta-2", "Tinta segunda", 7],
  ["titulo", "Rótulo", 7],
  ["bien", "Correcto", 7],
  ["poco", "Queda poco", 7],
  ["nada", "No queda nada", 7],
  ["canto-color", "Canto de control", 3],
];
const luz = (hex) =>
  [1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const contraste = (a, b) => {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
function medirSistema() {
  const css = getComputedStyle(document.documentElement);
  const v = (n) => css.getPropertyValue(`--${n}`).trim();
  const r = (a, b) => contraste(v(a), v(b)).toFixed(1).replace(".", ",");
  for (const el of document.querySelectorAll("[data-hex]"))
    el.textContent = v(el.dataset.hex);
  for (const el of document.querySelectorAll("[data-razon]")) {
    const [a, ...fondos] = el.dataset.razon.split(" ");
    el.textContent = fondos.map((f) => `${r(a, f)}:1`).join(" y ");
  }
}

const muestraFiel = (p, texto) =>
  `<li>${fiel(p)}<h3>${texto[0]}</h3><p>${texto[1]}</p></li>`;
const deMuestra = (id, stock, min) => ({
  id,
  stock,
  minimo: min,
  unidad: "litro",
  unidades: "litros",
  caducaEn: null,
  nombre: "Leche entera",
  categoria: "",
});
const prueba = deMuestra("prueba", 3, 6);
const probarFiel = (n) => {
  cambiar(prueba, n);
  $("#prueba-queda").textContent =
    `${cant(n, prueba)}, mínimo 6. ${palabra(prueba)[1]}.`;
};
const TAMANOS = [
  ["t-fachada", "rotulo", "Inventario", "Título, tableta y escritorio"],
  ["t-titulo", "rotulo", "Compra semanal", "Título, móvil"],
  ["t-cajon", "rotulo", "Lácteos", "Cajón y sección"],
  ["t-nombre", "texto", "Aceite de oliva virgen extra", "Nombre del producto"],
  ["t-base", "texto", "Quedan 2 de 6 litros", "Texto y controles"],
  ["t-chica", "texto", "Caduca en 5 días", "Lugar, marca y caducidad"],
];

const paginaSistema = () => `${fachada("Sistema de diseño")}
<div class="cuerpo hoja">
<section class="s-idea"><div>${marca}</div><div><h2>Cada cosa en su fiel</h2><p>El tendero sabe lo que necesita cada casa. Cada producto tiene una cantidad justa, y la tienda dice sin alboroto cuáles se han ido de ella. Una aguja por producto: derecha está bien, caída a la izquierda hay que comprarlo, caída a la derecha hay de sobra. Lo mismo se lee siempre al lado: cuánto hay, cuál es el mínimo y una palabra.</p></div></section>
<section><h2>Apariencia</h2>${apariencia("s")}</section>
<section><h2>El fiel</h2><ul class="escaparate casos">
${muestraFiel(deMuestra("c0", 0, 6), ["Cero", "En el tope izquierdo, en rojo. «No queda nada»."])}
${muestraFiel(deMuestra("c1", 3, 6), ["La mitad", "A medio camino: cada parte que falta inclina otro tanto. «Queda poco»."])}
${muestraFiel(deMuestra("c2", 6, 6), ["El mínimo", "Derecha, bajo el índice. «Correcto»."])}
${muestraFiel(deMuestra("c3", 9, 6), ["La mitad de más", "A la derecha, en tinta tranquila. «Correcto»."])}
${muestraFiel(deMuestra("c4", 12, 6), ["El doble o más", "En el tope derecho. A partir de ahí habla la cantidad."])}
<li><p class="hueco">0,6 kilos</p><h3>Sin mínimo</h3><p>No hay aguja: sin nada en el otro lado no hay qué pesar.</p></li></ul>
<div class="ensayo"><div class="grande">${fiel(prueba)}</div><div><p id="prueba-queda" role="status">3 litros, mínimo 6. Queda poco.</p><div class="opciones">${[0, 3, 6, 9, 12].map((n) => boton(`${n} litros`, "", `data-probar="${n}"`)).join("")}</div><p class="pista">La aguja tarda 380 ms, frena al llegar y no rebota. Lo demás cambia en 160 ms. Con movimiento reducido, el cambio es inmediato.</p></div></div></section>
<section><h2>Color</h2><ul class="colores">${COLORES.map(([t, n, uso, sobre]) => `<li><div style="background:var(--${t});color:var(--${sobre})">Leche, 2 litros</div><h3>${n}</h3><p>${uso}</p><p><span data-hex="${t}"></span>, texto <span data-hex="${sobre}"></span>, <span data-razon="${sobre} ${t}"></span></p></li>`).join("")}</ul>
<table class="tintas"><caption>Tintas, sobre mármol y sobre mostrador</caption><thead><tr><th scope="col">Tinta</th><th scope="col">Valor</th><th scope="col">Contraste</th><th scope="col">Pide</th></tr></thead><tbody>${TINTAS.map(([t, n, pide]) => `<tr><th scope="row"><i class="gota" style="background:var(--${t})"></i>${n}</th><td data-hex="${t}"></td><td data-razon="${t} marmol mostrador"></td><td>${pide}:1</td></tr>`).join("")}</tbody></table></section>
<section><h2>Letra</h2><dl class="letras">${TAMANOS.map(([t, f, m, uso]) => `<dt>${uso}</dt><dd class="de-${f}" style="font-size:var(--${t})">${m}</dd>`).join("")}</dl></section>
<section><h2>Forma, línea y espacio</h2><p>Cantos de 2 px, líneas de 1 px y juntas a tope: lo que va junto comparte su línea. No hay sombras ni degradados. El espacio va de 4 en 4: 4, 8, 12, 16, 24, 32 y 48.</p><div class="espacios" aria-hidden="true">${[4, 8, 12, 16, 24, 32, 48].map((n) => `<i style="width:${n}px"></i>`).join("")}</div></section>
<section><h2>Botones</h2><div class="opciones" inert>${boton("Añadir existencias", "primario", "data-nada")}${boton("Encima", "primario encima", "data-nada")}${boton("Pulsado", "primario pulsado", "data-nada")}${boton("Con el foco", "primario enfocado", "data-nada")}${boton("Guardando…", "primario", 'aria-busy="true"')}${boton("No disponible", "primario", "disabled")}</div><div class="opciones" inert>${boton("Apuntar consumo", "", "data-nada")}${boton("Encima", "encima", "data-nada")}${boton("Con el foco", "enfocado", "data-nada")}${boton("No disponible", "", "disabled")}${boton("Eliminar", "peligro", "data-nada")}${boton("Corregir", "llano", "data-nada", "corregir")}</div></section>
<section><h2>Campos</h2><div class="campos" inert><div class="campo"><label for="e1">Cantidad</label><input id="e1" value="2" aria-describedby="e1p"><p class="pista" id="e1p">Cuánto añades, en litros.</p></div><div class="campo"><label for="e2">Cantidad usada</label><input id="e2" value="8" aria-invalid="true" aria-describedby="e2p"><p class="pista" id="e2p"><span class="error">${icono("aviso")}No hay tanto. Solo quedan 2 litros.</span></p></div><div class="campo"><label for="e3">Ubicación</label><span class="con-flecha"><select id="e3">${ubicaciones.map((u) => `<option>${u}</option>`).join("")}</select>${icono("abrir")}</span></div><label class="marcar"><input type="checkbox" checked><span class="casilla">${icono("hecho")}</span>Solo lo que se está acabando</label></div></section>
<section><h2>Estados y fila</h2><p class="opciones"><span class="estado" data-e="ok">Correcto</span><span class="estado" data-e="poco">Queda poco</span><span class="estado" data-e="nada">No queda nada</span><span class="estado" data-e="poco">Usar ya</span><span class="estado" data-e="nada">Caducado</span></p><ul class="suelta" inert>${fila(buscar("leche"))}</ul></section>
<section><h2>Aviso, diálogo, vacío y carga</h2><div class="aviso quieto" inert><p>«Leche entera», en el carro</p><button type="button">Deshacer</button><button type="button" aria-label="Cerrar el aviso">${icono("cerrar")}</button></div><div class="opciones">${boton("Abrir el diálogo", "", 'data-abre="consumir"')}</div><div class="vacio" inert><p>Todavía no tienes listas. Crea una para apuntar lo que hace falta.</p>${boton("Crear lista", "", "data-nada")}</div><div class="carga" role="img" aria-label="Cargando productos">${"<i></i><i></i><i></i>".repeat(2)}</div></section>
<section><h2>Iconos</h2><ul class="iconos">${Object.keys(TRAZOS)
  .map(
    (n) =>
      `<li>${icono(n)}<span>${{ mas: "Más", atras: "Atrás" }[n] ?? n[0].toUpperCase() + n.slice(1)}</span></li>`,
  )
  .join("")}</ul></section>
<section><h2>Precio de la leche</h2>${grafica()}</section>
</div>`;

/* The screens and what they answer to. */
const $ = (s, en = document) => en.querySelector(s);
const main = $("#contenido");
const dialogo = $("#dialogo");
/* Which shop is drawn depends on how many letters fit, not on how many pixels:
   somebody with text at 200% on a desktop has the room of a phone. A media
   query cannot tell, so a box of 1rem is watched as well as the window. */
const regla = document.body.appendChild(document.createElement("i"));
regla.className = "regla-rem";
let talla;
function medirTalla() {
  const veces =
    Number.parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
  const [w, h] = [innerWidth / veces, innerHeight / veces];
  const antes = talla;
  talla = w < 720 ? "movil" : w < 1024 ? "tableta" : "escritorio";
  const { dataset } = document.documentElement;
  dataset.talla = talla;
  dataset.estrecho = w < 300;
  dataset.bajo = h < 480;
  return antes !== undefined && antes !== talla;
}

/** What somebody types is text, never markup. */
const limpio = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const ui = {
  busca: "",
  orden: "cajon",
  cajon: null,
  abiertos: new Set(),
  comprado: new Set(lista.items.filter((i) => i.comprado).map((i) => i.id)),
  enLista: new Set(),
  resueltas: new Map(),
};

/* ---------- Inicio ---------- */
const escaparate = () => {
  const cosas = faltan();
  return cosas.length === 0
    ? `<p class="vacio-linea">No falta nada: todo está por encima de su mínimo.</p>`
    : `<ul class="escaparate">${cosas
        .map(
          (p) =>
            `<li><button type="button" data-abre="producto" data-dato="${p.id}">${fiel(p)}<b>${p.nombre}</b>${PAUSA}<span class="queda" data-e="${estadoDe(p)}">${queda(p)}</span></button></li>`,
        )
        .join("")}</ul>`;
};
const inicio = () => `${fachada("Inicio")}
<div class="cuerpo dos">
  <section aria-labelledby="s-acaba"><div class="cabeza"><h2 id="s-acaba">Se está acabando</h2>${enlace("Ver la lista de la compra", "compra")}</div>${escaparate()}</section>
  <section aria-labelledby="s-caduca"><div class="cabeza"><h2 id="s-caduca">Caduca esta semana</h2>${enlace("Ver el inventario", "inventario")}</div>
  <ul class="lineas">${caducan(7)
    .map(
      (p) =>
        `<li class="linea"><h3>${titular(p, `${cant(p.stock, p)}, ${minuscula(p.ubicacion)}`)}</h3>${caducidad(p)}</li>`,
    )
    .join("")}</ul>
  ${pendientes().length ? `<div class="recado"><p>${icono("ticket")}<span>El ticket de ${ticket.tienda} tiene ${textoPendientes()}.</span></p>${boton("Revisar ticket", "", 'data-ir="ticket"')}</div>` : ""}</section>
</div>`;

/* ---------- Inventario ---------- */
const ORDENES = {
  cajon: "Por cajones",
  az: "Nombre (A–Z)",
  za: "Nombre (Z–A)",
  menos: "Primero lo que falta",
  mas: "Primero lo que sobra",
};
const peso = (p) => p.stock / (p.minimo ?? p.stock / 1.5);
const COMPARAR = {
  // Inside a drawer, what falls short comes first; the drawers never move.
  cajon: (a, b) =>
    (estadoDe(a) === "ok") - (estadoDe(b) === "ok") ||
    pideAtencion(b) - pideAtencion(a),
  az: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
  za: (a, b) => b.nombre.localeCompare(a.nombre, "es"),
  menos: (a, b) => peso(a) - peso(b),
  mas: (a, b) => peso(b) - peso(a),
};
const llano = (t) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
const visibles = () =>
  productos
    .filter((p) => !ui.cajon || p.categoria === ui.cajon)
    .filter((p) =>
      llano(`${p.nombre} ${p.marca ?? ""}`).includes(llano(ui.busca.trim())),
    )
    .sort(COMPARAR[ui.orden]);

const porReponer = (ps) => {
  const faltas = ps.filter(falta).length;
  const prisas = ps.filter(
    (p) => estadoDe(p) === "ok" && pideAtencion(p),
  ).length;
  return [faltas && `${faltas} por reponer`, prisas && `${prisas} por usar`]
    .filter(Boolean)
    .join(", ");
};
const contar = (n) =>
  n === 0 ? "Ningún producto" : `${n} producto${n === 1 ? "" : "s"}`;

const titular = (p, meta) =>
  `<button type="button" class="ficha" data-abre="producto" data-dato="${p.id}"><b>${p.nombre}</b>${PAUSA}<span>${meta}</span></button>`;
const fila = (p) =>
  `<li class="fila"><div class="que"><h3>${titular(p, `<span class="solo-ancho">${p.marca ?? "Sin marca"}</span><span class="solo-movil">${p.ubicacion}, ${caducidad(p)}</span>`)}</h3><p class="donde solo-ancho">${p.ubicacion}, ${caducidad(p)}</p>${estado(p)}</div>${balanza(p)}</li>`;
const filaTabla = (p) =>
  `<tr><th scope="row">${titular(p, p.marca ?? "Sin marca")}</th><td>${p.ubicacion}</td><td>${caducidad(p)}</td><td>${estado(p)}</td><td class="t-balanza">${balanza(p)}</td></tr>`;

const cabezaCajon = (c, ps) =>
  `${c}${PAUSA}<small data-reponer="${c}">${porReponer(ps)}</small>`;
const enPalabras = new Intl.ListFormat("es", { type: "conjunction" });

/* On the phone a drawer shows what is off its balance and closes over the
   rest, whose names and needles stay on its front. */
function cajonMovil([c, ps]) {
  const cierra = c && !ui.busca;
  const fuera = cierra ? ps.filter(pideAtencion) : ps;
  const dentro = cierra ? ps.filter((p) => !pideAtencion(p)) : [];
  const abierto = ui.abiertos.has(c);
  const nombres = enPalabras.format(
    dentro.map((p, i) => (i ? minuscula(p.nombre) : p.nombre)),
  );
  return `<section class="cajon">${c ? `<h2>${cabezaCajon(c, ps)}</h2>` : '<h2 class="oculto">Productos</h2>'}${fuera.length ? `<ul>${fuera.map(fila).join("")}</ul>` : ""}${
    dentro.length
      ? `<button type="button" class="guardado" data-cajon="${c}" aria-expanded="${abierto}"><span class="agujas">${dentro.map(fiel).join("")}</span><span>${nombres}: <b>${dentro.length === 1 ? "correcto" : "correctos"}</b></span>${icono("abrir")}</button><ul${abierto ? "" : " hidden"}>${dentro.map(fila).join("")}</ul>`
      : ""
  }</section>`;
}
function existencias() {
  const ps = visibles();
  if (ps.length === 0)
    return `<div class="vacio"><p>Ningún producto coincide con «<span id="buscado"></span>». Prueba con otras palabras.</p>${boton("Quitar la búsqueda", "", "data-limpiar")}</div>`;
  const grupos =
    ui.orden === "cajon"
      ? cajones
          .map((c) => [c, ps.filter((p) => p.categoria === c)])
          .filter(([, g]) => g.length)
      : [[null, ps]];
  if (talla === "movil") return grupos.map(cajonMovil).join("");
  if (talla === "tableta")
    return grupos
      .map(
        ([c, g]) =>
          `<section class="cajon">${c ? `<h2>${cabezaCajon(c, g)}</h2>` : '<h2 class="oculto">Productos</h2>'}<ul>${g.map(fila).join("")}</ul></section>`,
      )
      .join("");
  return `<table class="libro"><caption class="oculto">Existencias</caption><thead><tr><th scope="col">Producto</th><th scope="col">Lugar</th><th scope="col">Caducidad</th><th scope="col">Estado</th><th scope="col" class="t-balanza">En casa</th></tr></thead>${grupos
    .map(
      ([c, g]) =>
        `<tbody>${c ? `<tr class="t-cajon"><th colspan="5" scope="rowgroup">${cabezaCajon(c, g)}</th></tr>` : ""}${g.map(filaTabla).join("")}</tbody>`,
    )
    .join("")}</table>`;
}

/* The wall of drawers: every needle of the house at once, and a filter. */
const pared = () =>
  `<div class="pared" role="group" aria-label="Cajones">${cajones
    .map((c) => {
      const ps = productos.filter((p) => p.categoria === c);
      return `<button type="button" data-filtro="${c}" aria-pressed="${ui.cajon === c}"><span class="etiqueta">${c}</span><span class="agujas">${ps.map(fiel).join("")}</span><small><span>${contar(ps.length)}</span> <b data-reponer="${c}">${porReponer(ps)}</b></small></button>`;
    })
    .join("")}</div>`;

const cuenta = () => {
  const ps = visibles();
  const r = porReponer(ps);
  return `<strong>${contar(ps.length)}</strong>${r ? `, ${r}` : ""}`;
};
const inventario = () => `${fachada("Inventario")}
<div class="cuerpo almacen">
  ${pared()}
  <div class="estante">
    <div class="buscador" role="search"><label class="busca"><span class="oculto">Buscar en el inventario</span>${icono("buscar")}<input type="search" id="busca" placeholder="Buscar producto" autocomplete="off"></label><label class="orden"><span class="oculto">Ordenar</span><select id="orden">${Object.entries(
      ORDENES,
    )
      .map(
        ([v, t]) =>
          `<option value="${v}"${v === ui.orden ? " selected" : ""}>${t}</option>`,
      )
      .join("")}</select>${icono("abrir")}</label></div>
    <p class="cuenta-linea" id="cuantos">${cuenta()}</p>
    <div id="resultado">${existencias()}</div>
  </div>
</div>`;
function repintarInventario() {
  conservando(() => {
    $("#resultado").innerHTML = existencias();
    $("#cuantos").innerHTML = cuenta();
  });
  const buscado = $("#buscado");
  if (buscado) buscado.textContent = ui.busca;
}

/** What was found, once the typing stops: said, without moving the focus. */
let pausa;
function decirCuantos(espera = 0) {
  clearTimeout(pausa);
  pausa = setTimeout(() => {
    if (donde() === "inventario") decir($("#cuantos").textContent);
  }, espera);
}

/* ---------- Compra ---------- */
const articulo = (i) => {
  const p = buscar(i.id);
  const hecho = ui.comprado.has(i.id);
  const mejor = i.mejor
    ? `Mejor en ${i.mejor.tienda}: <b>${claro(i.mejor.precio)}</b>`
    : "Sin precios todavía";
  return `<li><button type="button" class="articulo" role="checkbox" aria-checked="${hecho}" data-compra="${i.id}"><span class="casilla">${icono("hecho")}</span><b class="a-nombre">${i.nombre}</b>${PAUSA}<b class="a-cuanto">${claro(i.cantidad)}</b>${hecho ? "" : `${PAUSA}<span class="a-precio">${mejor}</span>${PAUSA}<span class="a-casa">${p ? fiel(p) : ""}${claro(i.casa)}</span>`}</button></li>`;
};
const compra = () => {
  const total = lista.items.length;
  const [si, no] = [true, false].map((b) =>
    lista.items.filter((i) => ui.comprado.has(i.id) === b),
  );
  return `${fachada(lista.nombre)}
<div class="cuerpo dos compra"><section><div class="cabeza"><h2 tabindex="-1" id="s-comprar">Para comprar</h2><p><strong>${si.length} de ${total}</strong> comprados</p></div>${no.length ? `<ul class="lineas">${no.map(articulo).join("")}</ul>` : `<p class="vacio-linea">Está todo en el carro.</p>`}${boton("Añadir un producto", "", 'data-abre="apuntar"', "mas")}</section>
  <section class="carro"><div class="cabeza"><h2>En el carro</h2></div>${si.length ? `<ul class="lineas">${si.map(articulo).join("")}</ul>` : `<p class="vacio-linea">Nada todavía. Toca un producto cuando lo cojas.</p>`}</section></div>`;
};

/* ---------- Revisar ticket ---------- */
const pendientes = () =>
  ticket.lineas.filter(
    (l) => ["elegir", "nuevo"].includes(l.estado) && !ui.resueltas.has(l.leido),
  );
const textoPendientes = () => {
  if (ui.aplicado) return "Ya está en el inventario.";
  const n = pendientes().length;
  return n === 0
    ? "Todo revisado: ya puedes añadirlo al inventario."
    : `${n} producto${n === 1 ? " pendiente" : "s pendientes"} de revisión`;
};
const lineaTicket = (l, i) => {
  const hecha = ui.resueltas.get(l.leido);
  const pide = ["elegir", "nuevo"].includes(l.estado) && !hecha;
  const palabra = pide
    ? l.estado === "elegir"
      ? "¿Cuál de estos productos es?"
      : "Producto nuevo"
    : l.estado === "auto"
      ? "Reconocido automáticamente"
      : "Confirmado";
  const cuerpo = !pide
    ? ""
    : l.estado === "elegir"
      ? `<div class="opciones" role="group" aria-label="¿Cuál de estos productos es?">${l.candidatos.map((c) => boton(c, "", `data-resuelve="${i}" data-valor="${c}"`)).join("")}</div>`
      : `<div class="campo"><label for="nuevo">Nombre del producto</label><input id="nuevo" value="Servilletas" required aria-describedby="nuevo-p"><p class="pista" id="nuevo-p">Cómo lo llamáis en casa.</p></div>${boton("Crear producto", "", `data-resuelve="${i}"`)}`;
  return `<li class="t-linea${pide ? " pide" : ""}" id="linea-${i}"><div class="t-cabeza"><h3 tabindex="-1">${hecha ?? l.producto ?? l.nombre}</h3><strong>${l.precio}</strong></div><p class="t-estado" data-e="${pide ? "poco" : "ok"}">${icono(pide ? "aviso" : "hecho")}${palabra}</p><p class="t-leido">En el ticket: ${l.leido}</p>${boton("Corregir", "llano", `data-corrige="${i}" aria-label="Corregir la línea «${l.nombre}»"`, "corregir")}${cuerpo ? `<div class="t-pide">${cuerpo}</div>` : ""}</li>`;
};
/* On the phone it stays at the foot, so it is reached after the lines too. */
const aplicar = () =>
  `<div class="t-aplicar">${boton("Añadir al inventario", "primario", "data-aplicar")}</div>`;
const revisar =
  () => `${fachada("Revisar ticket", `<button type="button" class="volver" data-ir="inicio" aria-label="Volver al inicio">${icono("atras")}</button>`)}
<div class="cuerpo dos ticket"><section aria-labelledby="s-ticket" class="t-datos"><h2 id="s-ticket">${ticket.tienda}</h2><p>${ticket.fecha}</p>
  <dl><dt>Importe total</dt><dd>${ticket.total}</dd></dl><p class="t-pendientes" id="pendientes">${textoPendientes()}</p>
  ${boton("Ver la foto del ticket", "", 'data-abre="foto"', "foto")}${talla === "movil" ? "" : aplicar()}</section>
  <section aria-labelledby="s-lineas"><h2 id="s-lineas">Artículos</h2><ul class="lineas">${ticket.lineas.map(lineaTicket).join("")}</ul></section>${talla === "movil" ? aplicar() : ""}</div>`;

/* ---------- Cocina ---------- */
const lineaCocina = (p) =>
  `<li class="c-linea"><div><h3>${p.nombre}</h3><p>${caducidad(p)} <span>${p.stock === 1 ? "Queda" : "Quedan"} ${cant(p.stock, p)}, ${p.ubicacion.toLowerCase()}</span></p></div>${boton(`He usado ${cant(usarUno(p), p)}`, "", `data-usa="${p.id}" aria-label="He usado ${cant(usarUno(p), p)} de «${p.nombre}»"`)}</li>`;
const cocina = () => {
  const ya = caducan(3);
  const semana = caducan(7, 3);
  return `${fachada("Cocina")}<p class="actualizado">Actualizado a las ${hoy.hora}</p>
<div class="cuerpo dos cocina"><div>
<section><h2 tabindex="-1" id="s-ya">Usar ya</h2>${ya.length ? `<ul>${ya.map(lineaCocina).join("")}</ul>` : "<p>No hay nada a punto de caducar.</p>"}</section>
<section><h2>Esta semana</h2>${semana.length ? `<ul>${semana.map(lineaCocina).join("")}</ul>` : "<p>Nada más caduca esta semana.</p>"}</section></div>
<section><h2>Se está acabando</h2><ul class="c-faltan">${faltan()
    .map(
      (p) =>
        `<li>${fiel(p)}<div><h3>${p.nombre}</h3><p class="queda" data-e="${estadoDe(p)}">${queda(p)}</p></div>${ui.enLista.has(p.id) ? `<p class="ya-en" tabindex="-1" data-ya="${p.id}">${icono("hecho")}Ya en la lista</p>` : boton("Añadir a la lista", "", `data-lista="${p.id}" aria-label="Añadir a la lista: «${p.nombre}»"`)}</li>`,
    )
    .join("")}</ul></section></div>`;
};

/* ---------- Where you are ---------- */
const PANTALLAS = {
  inicio: ["Inicio", inicio, "inicio"],
  inventario: ["Inventario", inventario, "inventario"],
  compra: ["Compra", compra, "compra"],
  ticket: ["Revisar ticket", revisar, ""],
  cocina: ["Cocina", cocina, "cocina"],
  sistema: ["Sistema de diseño", () => paginaSistema(), ""],
};
const donde = () =>
  Object.hasOwn(PANTALLAS, location.hash.slice(1))
    ? location.hash.slice(1)
    : "inicio";
/* Drawing again destroys what had the focus, and somebody on a keyboard or a
   screen reader is left at the top of the page. It goes back to the control
   that says the same, or to the title when there is none. */
const senas = (el) => {
  const s = el.id
    ? `#${el.id}`
    : [...el.attributes]
        .filter((a) => a.name.startsWith("data-"))
        .map((a) => `[${a.name}="${CSS.escape(a.value)}"]`)
        .join("");
  return s && [s, [...document.querySelectorAll(s)].indexOf(el)];
};
function enfocar(quien) {
  const iguales = quien ? document.querySelectorAll(quien[0]) : [];
  const el = iguales[quien?.[1]] ?? iguales[0];
  if (el) el.focus();
  else $("h1").focus({ preventScroll: true });
}
function conservando(dibujar) {
  const el = document.activeElement;
  const quien = main.contains(el) && el !== main ? senas(el) : null;
  dibujar();
  if (quien && document.activeElement === document.body) enfocar(quien);
}
function pintar() {
  const cual = donde();
  document.body.dataset.pantalla = cual;
  conservando(() => {
    main.innerHTML = PANTALLAS[cual][1]();
    if (cual === "inventario") $("#busca").value = ui.busca;
  });
  if (cual === "sistema") {
    medirSistema();
    marcarApariencia();
  }
}
function navegar(foco) {
  const cual = donde();
  document.title = `${PANTALLAS[cual][0]}, Stoky`;
  $("#nav").innerHTML = [
    ["inicio", "Inicio"],
    ["compra", "Compra"],
    ["inventario", "Inventario"],
    ["cocina", "Cocina"],
  ]
    .map(
      ([a, t]) =>
        `<a href="#${a}"${a === PANTALLAS[cual][2] ? ' aria-current="page"' : ""}>${icono(a)}<span>${t}</span></a>`,
    )
    .join("");
  // One key, one spot, and the word for what this place is mostly for.
  const llave = $("#llave");
  llave.dataset.abre = cual === "compra" ? "escanear" : "que-anadir";
  llave.innerHTML =
    cual === "compra"
      ? `${icono("escanear")}<span>Escanear</span>`
      : `${icono("mas")}<span>Añadir</span>`;
  if (dialogo.open) dialogo.close();
  quitarAviso();
  pintar();
  if (foco) {
    window.scrollTo(0, 0);
    $("h1").focus({ preventScroll: true });
  }
}

/* ---------- Undo, not "are you sure?" ---------- */
/** Said and not shown. What is outside an open dialog is not heard. */
function decir(texto) {
  $(dialogo.open ? "#dialogo .voz" : "#voz").textContent = texto;
}
/* No timer: a notice leaves when somebody closes it, does something else that
   can be undone, or goes to another place. Slow readers keep their undo. */
let deshacer;
let ultimo = null;
let vuelve = null;
function avisar(texto, atras) {
  deshacer = atras && (() => (atras(), decir(`Deshecho: ${texto}`)));
  vuelve = ultimo;
  const caja = $("#aviso");
  caja.innerHTML = `<div class="aviso"><p></p>${atras ? '<button type="button" data-deshacer>Deshacer</button>' : ""}<button type="button" data-cerrar-aviso aria-label="Cerrar el aviso">${icono("cerrar")}</button></div>`;
  $("p", caja).textContent = texto;
}
function quitarAviso() {
  $("#aviso").innerHTML = "";
}

/** The one authored moment: same nodes, new angle, so the needle travels. */
function cambiar(p, stock) {
  p.stock = Math.max(0, Math.round(stock * 100) / 100);
  const e = estadoDe(p);
  for (const el of document.querySelectorAll(`[data-fiel="${p.id}"]`)) {
    el.style.setProperty("--a", `${inclinacion(p)}deg`);
    el.dataset.e = e;
  }
  for (const el of document.querySelectorAll(`[data-cant="${p.id}"]`))
    el.textContent = cant(p.stock, p);
  for (const el of document.querySelectorAll(`[data-minimo="${p.id}"]`))
    el.textContent = minimo(p);
  for (const el of document.querySelectorAll(`[data-estado="${p.id}"]`)) {
    [el.dataset.e, el.textContent] = palabra(p);
  }
  for (const el of document.querySelectorAll(`[data-reponer="${p.categoria}"]`))
    el.textContent = porReponer(
      productos.filter((x) => x.categoria === p.categoria),
    );
  for (const el of document.querySelectorAll(
    `[data-paso="-1"][data-id="${p.id}"]`,
  )) {
    el.setAttribute("aria-disabled", String(p.stock <= 0));
    el.setAttribute("aria-label", quitar(p));
  }
  if ($("#cuantos")) $("#cuantos").innerHTML = cuenta();
  decir(`${p.nombre}: ${cant(p.stock, p)}, ${minimo(p)}. ${palabra(p)[1]}.`);
}
/** Where the list itself depends on the amount, the screen is drawn again. */
const refrescar = () => ["inicio", "cocina"].includes(donde()) && pintar();
const repintar = () =>
  donde() === "inventario" ? repintarInventario() : refrescar();

/* ---------- Dialogs ---------- */
const marco = (titulo, dentro) =>
  `<form method="dialog" novalidate><div class="d-cabeza"><h2 id="dialogo-titulo" tabindex="-1">${titulo}</h2><button type="button" class="cerrar" data-cierra aria-label="Cerrar">${icono("cerrar")}</button></div>${dentro}</form><p class="oculto voz" aria-live="polite"></p>`;
const elegirProducto = `<div class="campo"><label for="d-producto">Producto</label><span class="con-flecha"><select id="d-producto">${productos.map((p) => `<option value="${p.id}">${p.nombre}</option>`).join("")}</select>${icono("abrir")}</span></div>`;
const cantidad = (texto) =>
  `<div class="campo"><label for="d-cantidad">${texto}</label><input id="d-cantidad" inputmode="decimal" value="1" required aria-describedby="d-pista"><p class="pista" id="d-pista"></p></div>`;
const pie = (texto) =>
  `<div class="d-pie">${boton("Cancelar", "", "data-cierra")}<button class="boton primario" value="si"><span>${texto}</span></button></div>`;
const dato = (que, valor) => `<dt>${que}</dt><dd>${valor}</dd>`;
const paso = (p, n, texto, ico) =>
  `<button type="button" class="tecla" data-minimo-paso="${n}" data-id="${p.id}" aria-label="${texto}">${icono(ico)}</button>`;
const DIALOGOS = {
  /* The product by itself: its balance, where it is and what it costs. */
  producto(id) {
    const p = buscar(id);
    const mejor = lista.items.find((i) => i.id === id)?.mejor;
    return marco(
      p.nombre,
      `<div class="p-pesa">${balanza(p)}<p>${estado(p)}</p></div>
      <div class="p-minimo"><p><b>Mínimo en casa</b><span id="p-minimo">${p.minimo === null ? "Sin mínimo fijado" : cant(p.minimo, p)}</span></p>${paso(p, -1, "Bajar el mínimo", "menos")}${paso(p, 1, "Subir el mínimo", "mas")}</div>
      <dl>${dato("Lugar", p.ubicacion)}${dato("Caducidad", caducidad(p))}${dato("Marca", p.marca ?? "Sin marca")}${dato("Cajón", p.categoria)}${dato("Mejor precio", mejor ? `${claro(mejor.precio)} en ${mejor.tienda}` : "Sin precios todavía")}</dl>
      ${id === "leche" ? `<h3>Precio por litro</h3>${grafica()}` : ""}`,
    );
  },
  "que-anadir": () =>
    marco(
      "Añadir",
      `<ul class="recados">${[
        [
          "anadir",
          "mas",
          "Añadir existencias",
          "Lo que acabas de traer a casa",
        ],
        ["consumir", "menos", "Apuntar consumo", "Lo que se ha usado"],
        [
          "ticket",
          "ticket",
          "Subir un ticket",
          `Hay uno de ${ticket.tienda} por revisar`,
        ],
        ["escanear", "escanear", "Escanear", "Con el código de barras"],
      ]
        .map(
          ([a, ico, t, d]) =>
            `<li><button type="button" ${a === "ticket" ? 'data-ir="ticket"' : `data-abre="${a}"`}>${icono(ico)}<span><b>${t}</b><span>${d}</span></span></button></li>`,
        )
        .join("")}</ul>`,
    ),
  anadir: () =>
    marco(
      "Añadir existencias",
      elegirProducto + cantidad("Cantidad") + pie("Añadir existencias"),
    ),
  consumir: () =>
    marco(
      "Apuntar consumo",
      elegirProducto + cantidad("Cantidad usada") + pie("Apuntar consumo"),
    ),
  apuntar: () =>
    marco("Añadir un producto", elegirProducto + pie("Añadir a la lista")),
  escanear: () =>
    marco(
      "Escanear",
      `<p>No hay cámara disponible. Escribe el código de barras.</p><div class="campo"><label for="d-codigo">Código de barras</label><input id="d-codigo" inputmode="numeric" autocomplete="off" required aria-describedby="d-codigo-p"><p class="pista" id="d-codigo-p">Los 8 o 13 números que hay debajo de las rayas.</p></div>${pie("Buscar")}`,
    ),
  foto: () =>
    marco(
      "Foto del ticket",
      `<div class="foto">${icono("foto")}<p>El prototipo no lleva la foto. Esto es lo que se ha leído en ella.</p><ul>${ticket.lineas.map((l) => `<li><span>${l.leido}</span><span>${l.precio}</span></li>`).join("")}</ul></div>`,
    ),
  corregir: (i) =>
    marco(
      "Corregir la línea",
      `<div class="campo"><label for="d-nombre">Producto</label><input id="d-nombre" value="${ticket.lineas[i].nombre}" required aria-describedby="d-nombre-p"><p class="pista" id="d-nombre-p">Cómo lo llamáis en casa.</p></div><div class="campo"><label for="d-importe">Importe</label><input id="d-importe" inputmode="decimal" value="${ticket.lineas[i].precio}" required aria-describedby="d-importe-p"><p class="pista" id="d-importe-p">En euros, por ejemplo 1,09.</p></div>${pie("Guardar corrección")}`,
    ),
  cuenta: () =>
    marco(
      "Tu cuenta",
      `<p class="quien">${persona.nombre}, ${hogar}</p><nav aria-label="Tu cuenta" class="c-sitios"><a href="#cocina">${icono("cocina")}Pantalla de cocina</a><a href="#sistema">${icono("inventario")}Configuración y sistema de diseño</a></nav><h3>Apariencia</h3>${apariencia("m")}`,
    ),
};
let abierto = "";
let deDonde = null;
function abrir(cual, que) {
  abierto = cual;
  deDonde = que;
  dialogo.className = `d-${cual}`;
  dialogo.innerHTML = DIALOGOS[cual](que);
  dialogo.returnValue = "";
  if (!dialogo.open) dialogo.showModal();
  dialogo.scrollTop = 0;
  $("#dialogo-titulo").focus();
  marcarApariencia();
  pistaCantidad();
}
function pistaCantidad() {
  const pista = $("#d-pista");
  if (!pista) return;
  const p = buscar($("#d-producto").value);
  pista.textContent = `En ${p.unidades}. Ahora hay ${cant(p.stock, p)}.`;
}
/* An error stands where the hint was, which the field is described by: what is
   wrong and how to put it right. The hint comes back with the next letter. */
function fallo(campo, error) {
  const pista = $(`#${campo.getAttribute("aria-describedby")}`);
  campo.dataset.pista ??= pista.textContent;
  campo.setAttribute("aria-invalid", "true");
  pista.innerHTML = `<span class="error">${icono("aviso")}<span>${error}</span></span>`;
  campo.focus();
  decir(error);
}
function sinFallo(campo) {
  if (!campo.hasAttribute("aria-invalid")) return;
  campo.removeAttribute("aria-invalid");
  $(`#${campo.getAttribute("aria-describedby")}`).textContent =
    campo.dataset.pista;
}
const numero = (t) =>
  /^\d+([.,]\d+)?$/.test(t) ? Number(t.replace(",", ".")) : 0;
const euros = (t) => t.replace("€", "").trim();
const NOMBRE = "Falta el nombre. Escribe cómo lo llamáis en casa.";
const REVISAR = {
  "d-cantidad"(t) {
    const p = buscar($("#d-producto").value);
    if (!numero(t))
      return "Escribe la cantidad con números, mayor que cero: por ejemplo, 2 o 0,5.";
    if (abierto !== "consumir" || numero(t) <= p.stock) return "";
    return p.stock === 0
      ? `No queda nada de «${p.nombre}». Elige otro producto.`
      : `No hay tanto: ${p.stock === 1 ? "queda" : "quedan"} ${cant(p.stock, p)}. Escribe esa cantidad o menos.`;
  },
  "d-codigo": (t) =>
    /^(\d{8}|\d{13})$/.test(t.replace(/\s/g, ""))
      ? ""
      : "Escribe los 8 o 13 números que hay debajo de las rayas, sin letras.",
  "d-nombre": (t) => (t ? "" : NOMBRE),
  "d-importe": (t) =>
    numero(euros(t)) ? "" : "Escribe el importe en euros: por ejemplo, 1,09.",
};
dialogo.addEventListener("submit", (ev) => {
  // Enter in a sheet with nothing to send is not a way of closing it.
  if (ev.submitter?.value !== "si") return ev.preventDefault();
  const mal = Object.entries(REVISAR)
    .map(([id, mira]) => [$(`#${id}`), mira])
    .filter(([campo]) => campo)
    .map(([campo, mira]) => [campo, mira(campo.value.trim())])
    .filter(([campo, error]) => (sinFallo(campo), error));
  if (mal.length === 0) return;
  ev.preventDefault();
  // Every one is marked; the focus, and the voice, end on the first.
  for (const [campo, error] of mal.reverse()) fallo(campo, error);
});
dialogo.addEventListener("close", () => {
  if (dialogo.returnValue !== "si") {
    // What was changed in the product's own sheet shows behind it.
    if (abierto === "producto") repintar();
    return;
  }
  const p = $("#d-producto") && buscar($("#d-producto").value);
  if (abierto === "anadir" || abierto === "consumir") {
    const n =
      numero($("#d-cantidad").value.trim()) * (abierto === "anadir" ? 1 : -1);
    const antes = p.stock;
    cambiar(p, antes + n);
    refrescar();
    avisar(
      `${n > 0 ? "Has añadido" : "Has apuntado"} ${cant(Math.abs(n), p)} de «${p.nombre}»`,
      () => {
        cambiar(p, antes);
        refrescar();
      },
    );
  } else if (abierto === "apuntar") {
    if (lista.items.some((i) => i.id === p.id))
      return avisar(`«${p.nombre}» ya estaba en la lista`);
    const nuevo = {
      id: p.id,
      nombre: p.nombre,
      cantidad: cant(falta(p) ? p.minimo - p.stock : 1, p),
      casa: `En casa: ${cant(p.stock, p)}`,
      mejor: null,
    };
    lista.items.push(nuevo);
    pintar();
    avisar(`«${p.nombre}» está en la lista`, () => {
      lista.items.splice(lista.items.indexOf(nuevo), 1);
      ui.comprado.delete(p.id);
      pintar();
    });
  } else if (abierto === "escanear")
    avisar("El prototipo no busca códigos de barras");
  else if (abierto === "corregir") {
    const l = ticket.lineas[deDonde];
    const antes = { ...l };
    const elegido = ui.resueltas.get(l.leido);
    l.nombre = limpio($("#d-nombre").value.trim());
    l.precio = `${euros($("#d-importe").value).replace(".", ",")} €`;
    if (l.producto) l.producto = l.nombre;
    if (elegido) ui.resueltas.set(l.leido, l.nombre);
    pintar();
    avisar(`Has corregido «${antes.nombre}»`, () => {
      Object.assign(l, antes);
      if (elegido) ui.resueltas.set(l.leido, elegido);
      pintar();
    });
  }
});

/* ---------- Everything tapped ---------- */
const TOQUES = {
  paso(b) {
    const p = buscar(b.dataset.id);
    const antes = p.stock;
    if (b.dataset.paso === "1") return cambiar(p, antes + 1);
    if (antes === 0) return decir(`${p.nombre}: no queda nada que quitar.`);
    const quitado = usarUno(p);
    cambiar(p, antes - quitado);
    // The other key gives back a whole one, so a part needs its own way back.
    if (quitado < 1 && !dialogo.open)
      avisar(`Has quitado ${cant(quitado, p)} de «${p.nombre}»`, () =>
        cambiar(p, antes),
      );
  },
  cajon(b) {
    const c = b.dataset.cajon;
    if (!ui.abiertos.delete(c)) ui.abiertos.add(c);
    b.setAttribute("aria-expanded", String(ui.abiertos.has(c)));
    b.nextElementSibling.hidden = !ui.abiertos.has(c);
  },
  minimoPaso(b) {
    const p = buscar(b.dataset.id);
    p.minimo =
      Math.max(0, (p.minimo ?? 0) + Number(b.dataset.minimoPaso)) || null;
    $("#p-minimo").textContent =
      p.minimo === null ? "Sin mínimo fijado" : cant(p.minimo, p);
    const esfera = $(".esfera", dialogo);
    // A needle appears with the first minimum and goes with the last.
    if ((p.minimo === null) !== esfera.classList.contains("sin"))
      $(".balanza", dialogo).outerHTML = balanza(p);
    cambiar(p, p.stock);
    decir(
      `Mínimo de ${p.nombre}: ${$("#p-minimo").textContent}. ${palabra(p)[1]}.`,
    );
  },
  filtro(b) {
    ui.cajon = ui.cajon === b.dataset.filtro ? null : b.dataset.filtro;
    for (const x of document.querySelectorAll("[data-filtro]"))
      x.setAttribute("aria-pressed", String(x.dataset.filtro === ui.cajon));
    repintarInventario();
    decirCuantos();
  },
  compra(b) {
    const id = b.dataset.compra;
    const nombre = lista.items.find((i) => i.id === id).nombre;
    const alternar = () => {
      if (!ui.comprado.delete(id)) ui.comprado.add(id);
      if (donde() === "compra") pintar();
    };
    const estaba = ui.comprado.has(id);
    // The line goes to the other list; the focus stays here, on its neighbour.
    const li = b.closest("li");
    const vecino = (li.nextElementSibling ?? li.previousElementSibling)
      ?.firstElementChild.dataset.compra;
    alternar();
    if (vecino) $(`[data-compra="${vecino}"]`).focus();
    else $("#s-comprar").focus({ preventScroll: true });
    avisar(
      estaba ? `«${nombre}» vuelve a la lista` : `«${nombre}», en el carro`,
      alternar,
    );
  },
  resuelve(b) {
    const i = Number(b.dataset.resuelve);
    const l = ticket.lineas[i];
    const valor = b.dataset.valor ?? $("#nuevo").value.trim();
    if (!valor) return fallo($("#nuevo"), NOMBRE);
    ui.resueltas.set(l.leido, limpio(valor));
    pintar();
    $(`#linea-${i} h3`).focus({ preventScroll: true });
    avisar(
      `${b.dataset.valor ? `Es «${valor}»` : `Has creado «${valor}»`}. ${textoPendientes()}`,
      () => {
        ui.resueltas.delete(l.leido);
        if (donde() === "ticket") pintar();
      },
    );
  },
  corrige: (b) => abrir("corregir", b.dataset.corrige),
  aplicar() {
    const [falta] = pendientes();
    if (ui.aplicado) return avisar("Este ticket ya está en el inventario");
    if (!falta) {
      ui.aplicado = true;
      pintar();
      return avisar("Ticket añadido al inventario", () => {
        ui.aplicado = false;
        if (donde() === "ticket") pintar();
      });
    }
    const el = $(`#linea-${ticket.lineas.indexOf(falta)}`);
    el.scrollIntoView({ block: "center" });
    $("h3", el).focus({ preventScroll: true });
    avisar(`${textoPendientes()}. Empieza por «${falta.nombre}»`);
  },
  usa(b) {
    const p = buscar(b.dataset.usa);
    const antes = p.stock;
    const n = usarUno(p);
    const botones = () => [...document.querySelectorAll("[data-usa]")];
    const i = botones().indexOf(b);
    cambiar(p, antes - n);
    pintar();
    // Used up, its line goes: the focus stays here, on the one that comes up.
    if (!$(`[data-usa="${p.id}"]`))
      (botones()[i] ?? botones().at(-1) ?? $("#s-ya")).focus();
    avisar(`Has usado ${cant(n, p)} de «${p.nombre}»`, () => {
      cambiar(p, antes);
      refrescar();
    });
  },
  lista(b) {
    const id = b.dataset.lista;
    ui.enLista.add(id);
    pintar();
    $(`[data-ya="${id}"]`).focus();
    avisar(`«${buscar(id).nombre}» está en la lista`, () => {
      ui.enLista.delete(id);
      refrescar();
    });
  },
  limpiar() {
    ui.busca = "";
    ui.cajon = null;
    pintar();
    $("#busca").focus();
  },
  deshacer() {
    quitarAviso();
    deshacer();
    enfocar(vuelve);
  },
  cerrarAviso() {
    quitarAviso();
    enfocar(vuelve);
  },
  abre: (b) => abrir(b.dataset.abre, b.dataset.dato),
  ir(b) {
    if (dialogo.open) dialogo.close();
    location.hash = b.dataset.ir;
  },
  cierra: () => dialogo.close(),
  probar(b) {
    probarFiel(Number(b.dataset.probar));
  },
};
/* A press that starts in a field and ends outside is a hand that slipped or a
   selection, not somebody closing: both ends have to be out. */
let empieza = null;
document.addEventListener("pointerdown", (ev) => (empieza = ev.target));
document.addEventListener("click", (ev) => {
  if (ev.target === dialogo) return empieza === dialogo && dialogo.close();
  const b = ev.target.closest("button");
  const que = b && Object.keys(TOQUES).find((k) => k in b.dataset);
  if (!que) return;
  // Another line slides under the finger: a tremor must not take that one too.
  if (ev.detail > 1 && ["compra", "usa"].includes(que)) return;
  if (!b.closest("dialog, #aviso")) ultimo = senas(b);
  TOQUES[que](b);
});
// For the same reason a key held down does it once.
document.addEventListener("keydown", (ev) => {
  if (ev.repeat && ev.target.closest("[data-compra], [data-usa]"))
    ev.preventDefault();
});
document.addEventListener("input", (ev) => {
  const { id, name, value } = ev.target;
  sinFallo(ev.target);
  if (id === "busca") {
    ui.busca = value;
    repintarInventario();
    decirCuantos(700);
  } else if (id === "orden") {
    ui.orden = value;
    repintarInventario();
  } else if (id === "d-producto") {
    if ($("#d-cantidad")) sinFallo($("#d-cantidad"));
    pistaCantidad();
  } else if (/^(tema|paleta|tipografia)-/.test(name))
    window.Ajustes.aplicar({ [name.split("-")[0]]: value });
});
$(".saltar").addEventListener("click", (ev) => {
  ev.preventDefault();
  main.focus();
});
document.addEventListener("ajustes", () => {
  marcarApariencia();
  if (donde() === "sistema") medirSistema();
});
const alMedir = () => medirTalla() && pintar();
window.addEventListener("resize", alMedir);
new ResizeObserver(alMedir).observe(regla);
medirTalla();
window.addEventListener("hashchange", () => navegar(true));
navegar(false);
