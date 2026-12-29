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
  lineas: window.STOKY.ticket.lineas.map((l) => ({
    ...l,
    nombre: G.cantidad(l.nombre),
  })),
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
function oracion(p, antes) {
  const f = G.frase(p);
  const a = antes && G.frase(antes);
  return `<span class="quien"><a class="nombre" href="#producto-${p.id}" aria-haspopup="dialog">${esc(p.nombre)}</a>, <span class="donde">${dicho([`${f.lugar} ${f.verbo}`.trim()], a && [`${a.lugar} ${a.verbo}`.trim()])}</span></span>
      <button type="button" class="cifra" aria-label="${esc(f.cifra)}, cambiar la cantidad de ${esc(p.nombre)}">${dicho([f.cifra], a && [a.cifra])}</button>
      <span class="resto"><span class="primera">${f.primera[0] === "." ? "" : dicho(f.primera, a && a.primera)}</span> <i class="segunda">${f.segunda ? dicho(f.segunda, a && (a.segunda ?? [])) : ""}</i></span>`;
}
/** One step, said: a key is never "disabled", which would drop the focus. */
function teclaPaso(p, signo) {
  const una = p.unidad === "unidad" ? "1 unidad" : G.di(paso(p), p);
  return {
    "aria-label": `${signo < 0 ? "Quitar" : "Añadir"} ${una} de ${p.nombre}`,
    "aria-disabled": String(signo < 0 && p.stock <= 0),
  };
}
const fila = (p) => `<li class="frase" data-id="${p.id}">
    <p>${oracion(p)}</p>
    <button type="button" class="tecla menos" data-paso="-1" ${atributos(teclaPaso(p, -1))}>${icono("menos")}</button>
    <button type="button" class="tecla mas" data-paso="1" ${atributos(teclaPaso(p, 1))}>${icono("mas")}</button>
  </li>`;

/** The figure, pressed: it becomes the field it already looked like. */
function escribirCifra(li) {
  const p = producto(li.dataset.id);
  const cifra = $(".cifra", li);
  const campo = document.createElement("input");
  campo.className = "cifra";
  campo.inputMode = "decimal";
  campo.value = G.cifra(p.stock);
  campo.id = `cifra-${p.id}`;
  campo.setAttribute("aria-label", `Cantidad de ${p.nombre}`);
  campo.setAttribute("aria-describedby", `${campo.id}-pista`);
  cifra.replaceWith(campo);
  li.insertAdjacentHTML(
    "beforeend",
    `<p class="pista" id="${campo.id}-pista">Escríbela en ${esc(G.unidades(p))}. Se guarda al salir.</p>`,
  );
  campo.select();
  let listo = false;
  const cerrar = (vale) => {
    if (listo) return;
    const n = Number(campo.value.trim().replace(",", "."));
    const conFoco = document.activeElement === campo;
    if (vale && !(campo.value.trim() && Number.isFinite(n) && n >= 0)) {
      fallo(
        campo,
        "Eso no es una cantidad. Escribe un número, por ejemplo 2, o 0 si no queda.",
        $(".pista", li),
        conFoco,
      );
      return;
    }
    listo = true;
    const antes = { ...p };
    if (vale) p.stock = Math.round(n * 1000) / 1000;
    for (const sobra of $$(".pista, .error", li)) sobra.remove();
    cambiarFila(li, p, antes);
    if (conFoco) $(".cifra", li).focus();
    if (p.stock !== antes.stock)
      avisar(
        `${p.nombre}: antes, ${G.frase(antes).cifra}; ahora, ${G.frase(p).cifra}.`,
        () => {
          const era = { ...p };
          p.stock = antes.stock;
          cambiarFila(li, p, era);
        },
      );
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

/**
 * Rewrites one sentence in place. The row does not change group under a finger,
 * and its keys stay the same two, so the focus is never taken from them.
 */
function cambiarFila(li, p, antes) {
  $("p", li).innerHTML = oracion(p, antes);
  for (const tecla of $$("[data-paso]", li))
    for (const [k, v] of Object.entries(
      teclaPaso(p, Number(tecla.dataset.paso)),
    ))
      tecla.setAttribute(k, v);
  document.dispatchEvent(new Event("existencias"));
}

/* ---- What is said without moving the focus ---- */
const decir = (texto) => {
  $("#voz").textContent = texto;
};

/**
 * Where the focus was, in words that still hold once the screen has been drawn
 * again: the button that opened a dialog is often not the one there afterwards.
 */
function huella(el) {
  if (!el || el === document.body) return null;
  if (el.id) return `#${el.id}`;
  const suyo = [...el.attributes]
    .filter((a) => a.name === "href" || a.name.startsWith("data-"))
    .map((a) => `[${a.name}="${CSS.escape(a.value)}"]`)
    .join("");
  const li = el.closest("li[data-id], li[data-i]");
  const cual = li?.dataset.id ? "id" : "i";
  return `${li ? `li[data-${cual}="${li.dataset[cual]}"] ` : ""}${el.localName}${suyo}`;
}
const volver = (a) =>
  ((a && $(a)) || $("#h1")).focus({ preventScroll: Boolean(a && $(a)) });

/* ---- What has just been done, with its way back ----
   It has no clock: it stays until it is closed, undone, or something else is
   done. #aviso itself is always there, because a live region that appears
   together with its words is often not read. */
function avisar(texto, deshacer) {
  const d = $("#dialogo");
  // What is behind an open dialog is not read either.
  if (d.open) {
    d.addEventListener("close", () => avisar(texto, deshacer), { once: true });
    return;
  }
  const de = huella(document.activeElement);
  const aviso = $("#aviso");
  aviso.innerHTML = `<div class="nota"><p>${esc(texto)}</p>${deshacer ? boton("Deshacer", { clase: "claro" }) : ""}<button type="button" class="tecla" aria-label="Cerrar el aviso">${icono("cerrar")}</button></div>`;
  $(".tecla", aviso).addEventListener("click", () => {
    cerrarAviso();
    volver(de);
  });
  $(".claro", aviso)?.addEventListener("click", () => {
    cerrarAviso();
    deshacer();
    volver(de);
    decir("Deshecho. Está como antes.");
  });
}
const cerrarAviso = () => $("#aviso").replaceChildren();

/* ---- Fields ---- */
const campo = (id, etiqueta, { pista = "", tipo = "text", ...attr } = {}) =>
  `<div class="campo"><label for="${id}">${esc(etiqueta)}</label>${pista ? `<p class="pista" id="${id}-pista">${esc(pista)}</p>` : ""}<input id="${id}" name="${id}" type="${tipo}" ${pista ? `aria-describedby="${id}-pista"` : ""} ${atributos(attr)}></div>`;
const seleccion = (id, etiqueta, opciones, elegida) =>
  `<div class="campo"><label for="${id}">${esc(etiqueta)}</label><span class="select"><select id="${id}" name="${id}">${opciones.map(([v, t]) => `<option value="${esc(v)}" ${v === elegida ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>${icono("abajo")}</span></div>`;

/** Says what is wrong under the field, keeps its hint, and takes you there. */
function fallo(input, texto, tras = input, ir = true) {
  const id = `${input.id}-error`;
  $(`#${id}`)?.remove();
  input.setAttribute("aria-invalid", "true");
  const pista = $(`#${input.id}-pista`) ? `${input.id}-pista ` : "";
  input.setAttribute("aria-describedby", pista + id);
  tras.insertAdjacentHTML(
    "afterend",
    `<p class="error" id="${id}" role="alert"><mark class="prisa">${esc(texto)}</mark></p>`,
  );
  if (ir) input.focus();
}
const bienEscrito = (input) => {
  $(`#${input.id}-error`)?.remove();
  input.removeAttribute("aria-invalid");
};

/* ---- Dialog ---- */
function abrir(titulo, cuerpo, alEnviar) {
  const d = $("#dialogo");
  const de = huella(document.activeElement);
  // The browser gives the focus back to what opened it, if it is still there.
  d.addEventListener(
    "close",
    () => {
      const en = document.activeElement;
      if (en === document.body || d.contains(en)) volver(de);
    },
    { once: true },
  );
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
  fila,
  escribirCifra,
  avisar,
  decir,
  cambiarFila,
  huella,
  volver,
  bienEscrito,
  campo,
  seleccion,
  fallo,
  abrir,
  apariencia,
});
