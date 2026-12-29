/** The parts every screen is made of, and the state behind them. */
const G = window.Gramatica;
const $ = (s, en = document) => en.querySelector(s);
const $$ = (s, en = document) => [...en.querySelectorAll(s)];
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

/** One family, drawn for this: two units of line, round ends. */
const TRAZOS = {
  mas: "M12 5v14M5 12h14",
  menos: "M5 12h14",
  buscar:
    "M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 1 0 0-13M15.500 15.500L20 20",
  abajo: "M6 9.500l6 6 6-6",
  hecho: "M5 12.500l4.500 4.500L19 7.500",
  cerrar: "M6 6l12 12M18 6L6 18",
};
const icono = (n) =>
  `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;

const boton = (texto, { clase = "", icono: i, ...attr } = {}) =>
  `<button type="button" class="boton ${clase}" ${atributos(attr)}>${i ? icono(i) : ""}<span>${esc(texto)}</span></button>`;
const atributos = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== false && v != null)
    .map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`))
    .join(" ");

/** Runs of a clause as HTML, with the words that were not there before marked. */
function dicho(runs, antes) {
  const palabras = (rs) =>
    (rs ?? []).flatMap((r) =>
      (typeof r === "string" ? r : r.t)
        .split(/(?<=\s)/)
        .map((t) => ({ t, m: r.m ?? "" })),
    );
  const ahora = palabras(runs);
  let [de, hasta] = [ahora.length, ahora.length];
  if (antes !== undefined) {
    const era = palabras(antes);
    const igual = (a, b) => a && b && a.t.trim() === b.t.trim() && a.m === b.m;
    de = 0;
    while (de < ahora.length && igual(ahora[de], era[de])) de++;
    let cola = 0;
    while (
      cola < Math.min(ahora.length, era.length) - de &&
      igual(ahora.at(-1 - cola), era.at(-1 - cola))
    )
      cola++;
    hasta = ahora.length - cola;
  }
  let html = "";
  let marca = "";
  ahora.forEach(({ t, m }, i) => {
    if (m !== marca) {
      if (marca)
        html = `${html.trimEnd()}</mark>${/\s$/.test(html) ? " " : ""}`;
      // A short claim is never broken in two.
      if (m)
        html += `<mark class="${m}${runs.find((r) => r.m === m).t.length < 24 ? " junta" : ""}">`;
      marca = m;
    }
    html +=
      i >= de && i < hasta ? `<span class="nueva">${esc(t)}</span>` : esc(t);
  });
  return marca ? `${html}</mark>` : html;
}

/* ---- State. One household, in memory, as long as the page. ---- */
const E = {
  productos: window.STOKY.productos.map((p) => ({ ...p })),
  lista: window.STOKY.lista.items.map((i) => ({ ...i })),
  lineas: window.STOKY.ticket.lineas.map((l) => ({ ...l })),
  apuntados: new Set(),
  vista: { inventario: "existencias", compra: "listas" },
  orden: "estado",
  busca: "",
};
const producto = (id) => E.productos.find((p) => p.id === id);
const paso = (p) => (/^(kg|L)$/.test(p.unidad) && p.stock % 1 !== 0 ? 0.1 : 1);
/** Not by floating point: 0.6 less 0.1 is 0.5. */
const sumar = (p, n) => {
  p.stock = Math.max(0, Math.round((p.stock + n) * 1000) / 1000);
};

/* ---- The sentence with its control ---- */

/**
 * The paragraph comes first and whole, so it is read aloud in one go; the two
 * keys follow it and are laid either side of the figure by the grid.
 */
function fila(p, antes) {
  const f = G.frase(p);
  const a = antes && G.frase(antes);
  const n = G.di(paso(p), p);
  const una = paso(p) === 1 && p.unidad === "unidad" ? "1 unidad" : n;
  return `<li class="frase" data-id="${p.id}">
    <p>
      <span class="quien"><a class="nombre" href="#producto-${p.id}">${esc(p.nombre)}</a>, <span class="donde">${dicho([`${f.lugar} ${f.verbo}`.trim()], a && [`${a.lugar} ${a.verbo}`.trim()])}</span></span>
      <button type="button" class="cifra" aria-label="${esc(f.cifra)}, cambiar la cantidad de ${esc(p.nombre)}">${dicho([f.cifra], a && [a.cifra])}</button>
      <span class="resto"><span class="primera">${f.primera[0] === "." ? "" : dicho(f.primera, a && a.primera)}</span> <i class="segunda">${f.segunda ? dicho(f.segunda, a && (a.segunda ?? [])) : ""}</i></span>
    </p>
    <button type="button" class="tecla menos" data-paso="-1" ${p.stock <= 0 ? "disabled" : ""} aria-label="Quitar ${una} de ${esc(p.nombre)}">${icono("menos")}</button>
    <button type="button" class="tecla mas" data-paso="1" aria-label="Añadir ${una} de ${esc(p.nombre)}">${icono("mas")}</button>
  </li>`;
}

/** The figure, pressed: it becomes the field it already looked like. */
function escribirCifra(li) {
  const p = producto(li.dataset.id);
  const cifra = $(".cifra", li);
  const campo = document.createElement("input");
  campo.className = "cifra";
  campo.inputMode = "decimal";
  campo.value = G.cifra(p.stock);
  campo.setAttribute("aria-label", `Cantidad de ${p.nombre}, en ${p.unidades}`);
  cifra.replaceWith(campo);
  campo.select();
  let listo = false;
  const cerrar = (vale) => {
    if (listo) return;
    listo = true;
    const n = Number(campo.value.trim().replace(",", "."));
    const conFoco = document.activeElement === campo;
    const bien = vale && campo.value.trim() && Number.isFinite(n) && n >= 0;
    const antes = { ...p };
    if (bien) p.stock = Math.round(n * 1000) / 1000;
    const nueva = cambiarFila(li, p, antes);
    if (conFoco) $(".cifra", nueva).focus();
  };
  campo.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      // Or the same press would open the figure it has just closed.
      e.preventDefault();
      cerrar(true);
    }
    if (e.key === "Escape") cerrar(false);
  });
  campo.addEventListener("blur", () => cerrar(true));
}

/** Rewrites one row in place and says it. It does not change group under a finger. */
function cambiarFila(li, p, antes) {
  li.insertAdjacentHTML("afterend", fila(p, antes));
  const nueva = li.nextElementSibling;
  li.remove();
  $("#voz").textContent = G.entera(p);
  document.dispatchEvent(new Event("existencias"));
  return nueva;
}

/* ---- Snackbar ---- */
let relojAviso;
function avisar(texto, deshacer) {
  const aviso = $("#aviso");
  aviso.innerHTML = `<p>${esc(texto)}</p>${deshacer ? boton("Deshacer", { clase: "claro" }) : ""}`;
  aviso.dataset.abierto = "";
  clearTimeout(relojAviso);
  relojAviso = setTimeout(cerrarAviso, 10000);
  $("button", aviso)?.addEventListener("click", () => {
    cerrarAviso();
    deshacer();
  });
}
function cerrarAviso() {
  delete $("#aviso").dataset.abierto;
  $("#aviso").replaceChildren();
}

/* ---- Fields ---- */
const campo = (id, etiqueta, { pista = "", tipo = "text", ...attr } = {}) =>
  `<div class="campo"><label for="${id}">${esc(etiqueta)}</label>${pista ? `<p class="pista" id="${id}-pista">${esc(pista)}</p>` : ""}<input id="${id}" name="${id}" type="${tipo}" ${pista ? `aria-describedby="${id}-pista"` : ""} ${atributos(attr)}></div>`;
const seleccion = (id, etiqueta, opciones, elegida) =>
  `<div class="campo"><label for="${id}">${esc(etiqueta)}</label><span class="select"><select id="${id}" name="${id}">${opciones.map(([v, t]) => `<option value="${esc(v)}" ${v === elegida ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>${icono("abajo")}</span></div>`;

/** Says what is wrong under the field, and takes you there. */
function fallo(input, texto) {
  const id = `${input.id}-error`;
  $(`#${id}`)?.remove();
  input.toggleAttribute("aria-invalid", Boolean(texto));
  if (!texto) return;
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", id);
  input.insertAdjacentHTML(
    "afterend",
    `<p class="error" id="${id}"><mark class="prisa">${esc(texto)}</mark></p>`,
  );
  input.focus();
}

/* ---- Dialog ---- */
function abrir(titulo, cuerpo, alEnviar) {
  const d = $("#dialogo");
  d.innerHTML = `<form method="dialog" novalidate>
    <div class="dialogo-cabeza"><h2 id="dialogo-titulo" tabindex="-1">${esc(titulo)}</h2>
    <button type="button" class="tecla" data-cerrar aria-label="Cerrar">${icono("cerrar")}</button></div>${cuerpo}</form>`;
  $("form", d).addEventListener("submit", (e) => {
    e.preventDefault();
    if (!alEnviar || alEnviar(d, e) !== false) d.close();
  });
  for (const b of $$("[data-cerrar]", d))
    b.addEventListener("click", () => d.close());
  if (!d.open) d.showModal();
  $("#dialogo-titulo").focus();
  return d;
}

/** Tema, paleta y tipografía, in the system's own controls. */
function apariencia(donde) {
  const { estado, sistema } = window.Ajustes;
  const grupo = (que, titulo, opciones) =>
    `<fieldset class="opciones"><legend>${titulo}</legend>${opciones
      .map(
        ({ id, nombre, muestra }) =>
          `<label ${que === "tipografia" ? `data-tipografia="${id}"` : ""}><input type="radio" name="${donde}-${que}" value="${id}" data-ajuste="${que}" ${estado[que] === id ? "checked" : ""}><span>${esc(nombre)}</span>${muestra ? `<span class="muestra" aria-hidden="true">${muestra.map((c) => `<span style="background:${c}"></span>`).join("")}</span>` : ""}</label>`,
      )
      .join("")}</fieldset>`;
  return `<div class="apariencia">${grupo("tema", "Tema", [
    { id: "sistema", nombre: "El del dispositivo" },
    { id: "light", nombre: "Claro" },
    { id: "dark", nombre: "Oscuro" },
  ])}${grupo("paleta", "Paleta", sistema.paletas)}${grupo("tipografia", "Tipografía", sistema.tipografias)}</div>`;
}

/* What the other scripts of the page use: classic scripts share by name, and
   this is where the linter sees it. */
Object.assign(window, {
  sumar,
  escribirCifra,
  avisar,
  campo,
  seleccion,
  fallo,
  abrir,
  apariencia,
});
