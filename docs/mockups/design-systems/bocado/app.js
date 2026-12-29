/** Repaints, moves between screens and answers to taps. */
const main = document.querySelector("main");
const barra = document.querySelector("nav");
const dialogo = document.querySelector("dialog");
const dentro = dialogo.querySelector(".dentro");
let pantalla = "";
let abierto = null;

/**
 * Says what changed. An open dialog silences the rest of the page, so it has a
 * voice of its own. Emptied first, or the same words twice are said once; and
 * late, so that of a run of presses only the last is heard.
 */
let turno;
function decir(texto, espera = 100) {
  clearTimeout(turno);
  for (const voz of document.querySelectorAll("[role=status]"))
    voz.textContent = "";
  turno = setTimeout(() => {
    const donde = dialogo.open ? dialogo : document.body;
    donde.querySelector(":scope > [role=status]").textContent = texto;
  }, espera);
}

/**
 * The bar stays in sight only where it leaves room to read: not on a phone on
 * its side, nor with letters so large that it takes several rows. Then it goes
 * to the top of the page. Measured, because no width says it.
 */
function medir() {
  const alLado = matchMedia("(min-width: 68.75em)").matches;
  const suelta = alLado
    ? barra.scrollHeight > innerHeight
    : barra.offsetHeight > innerHeight / 6;
  document.body.classList.toggle("suelta", suelta);
  document.documentElement.style.scrollPaddingBlockEnd = `${suelta || alLado ? 16 : barra.offsetHeight + 16}px`;
}
new ResizeObserver(medir).observe(barra);
addEventListener("resize", medir);

const enfocable = (el) => el?.querySelector("button, input, a");

/** Swap what changed and keep each piece's element, so that its bite animates. */
function repintar() {
  const foco = document.activeElement?.dataset?.f;
  const sitio = [...main.querySelectorAll(".pieza")].indexOf(
    document.activeElement?.closest(".pieza"),
  );
  const nuevo = document.createElement("template");
  nuevo.innerHTML = PINTAR[pantalla]();
  const ids = (raiz) =>
    [...raiz.querySelectorAll(".pieza")].map((p) => p.id).join();
  if (ids(main) === ids(nuevo.content)) {
    for (const el of nuevo.content.querySelectorAll(".pieza")) {
      const viejo = document.getElementById(el.id);
      viejo.className = el.className;
      if (viejo.innerHTML !== el.innerHTML) viejo.innerHTML = el.innerHTML;
    }
    for (const el of nuevo.content.querySelectorAll(
      "[data-parte]:not([data-parte=sitios])",
    ))
      main.querySelector(`[data-parte="${el.dataset.parte}"]`)?.replaceWith(el);
    for (const el of nuevo.content.querySelectorAll(".filtro"))
      main
        .querySelector(`[data-f="${el.dataset.f}"]`)
        ?.setAttribute("aria-pressed", el.getAttribute("aria-pressed"));
  } else {
    // Typing in the search box must not lose the caret.
    const sitios = nuevo.content.querySelector("[data-parte=sitios]");
    const antes = main.querySelector("[data-parte=sitios]");
    if (sitios && antes) {
      antes.replaceWith(sitios);
      for (const el of nuevo.content.querySelectorAll(".filtro"))
        main
          .querySelector(`[data-f="${el.dataset.f}"]`)
          .setAttribute("aria-pressed", el.getAttribute("aria-pressed"));
    } else main.replaceChildren(nuevo.content);
  }
  if (abierto) dentro.innerHTML = DIALOGOS[abierto.cual](abierto.id);
  if (!foco || document.activeElement?.dataset?.f === foco) return;
  // The same control, or its piece, or the one that took its place.
  const piezas = [...main.querySelectorAll(".pieza")];
  (
    (abierto ? dialogo : main).querySelector(
      `[data-f="${CSS.escape(foco)}"]`,
    ) ??
    enfocable(piezas[Math.min(sitio, piezas.length - 1)]) ??
    main.querySelector("h1")
  ).focus();
}

function navegar(primera) {
  const id = location.hash.slice(1);
  pantalla = id in PINTAR ? id : "inicio";
  casa.usado = {};
  mirarLaCasa();
  mirarElInventario();
  document.body.dataset.pantalla = pantalla;
  main.innerHTML = PINTAR[pantalla]();
  barra.innerHTML = `<p class="marca">Stoky</p><ul role="list">${Object.entries(
    PANTALLAS,
  )
    .map(
      ([p, t]) =>
        `<li><a href="#${p}" ${p === pantalla ? 'aria-current="page"' : ""}>${icono(p)}<span>${t}</span></a></li>`,
    )
    .join("")}</ul>`;
  document.title = `${main.querySelector("h1").textContent}, Bocado`;
  // On a phone the photograph is asked for; beside the lines it is just there.
  if (!matchMedia("(min-width: 43.75em)").matches)
    main.querySelector(".foto")?.removeAttribute("open");
  if (!primera) {
    scrollTo(0, 0);
    main.querySelector("h1").focus();
  }
}

function abrir(cual, id) {
  abierto = { cual, id, foco: document.activeElement?.dataset?.f };
  dentro.innerHTML = DIALOGOS[cual](id);
  dialogo.showModal();
  dialogo.scrollTop = 0;
}
dialogo.addEventListener("close", () => {
  const { foco } = abierto ?? {};
  abierto = null;
  // What opened it was drawn again while it was open.
  if (foco && !main.contains(document.activeElement))
    main.querySelector(`[data-f="${CSS.escape(foco)}"]`)?.focus();
});
dialogo.addEventListener("click", (e) => {
  // A tap that misses must not throw away what was being written.
  if (e.target === dialogo && !dentro.querySelector("form")) dialogo.close();
});

function cambiar(p, n) {
  p.stock = Math.max(0, Math.round((p.stock + n) * 100) / 100);
  return `${p.nombre}: ${queda(p)}`;
}
function apuntar(id) {
  const ya = casa.lista.findIndex((i) => i.id === id);
  const p = producto(id);
  if (ya >= 0) {
    casa.lista.splice(ya, 1);
    return `${p.nombre} ya no está en la lista`;
  }
  const antes = LISTA.find((i) => i.id === id);
  casa.lista.push(
    antes
      ? { ...antes, comprado: false }
      : {
          id,
          nombre: p.nombre,
          cantidad: cuanto(Math.max(1, (p.minimo ?? 0) - p.stock), p),
          tienda: null,
          casa: `En casa: ${seguido(queda(p))}`,
          mejor: null,
          comprado: false,
        },
  );
  return `${p.nombre}, apuntado en la lista`;
}
/** Keeps the line as it was read, for as long as the receipt is there. */
function confirmar(n, producto, cambios = {}) {
  const l = casa.lineas[n];
  l.antes ??= { ...l };
  Object.assign(l, cambios, { estado: "confirmado", producto });
  const quedan = pendientes();
  return `${producto}, confirmado. ${quedan ? `${quedan === 1 ? "Queda 1 línea" : `Quedan ${quedan} líneas`} por decidir` : "Todo decidido"}`;
}
function pasarAlInventario() {
  casa.pasado = [];
  for (const l of casa.lineas) {
    // The pack size is in what was read: "12U" is twelve eggs, "1KG" one kilo.
    const n = Number(/(\d+)(?:L|U|KG)$/.exec(l.leido)?.[1] ?? 1);
    const nombre = l.producto ?? l.nombre;
    const p = casa.productos.find((x) => x.nombre === nombre);
    const id = p?.id ?? `nuevo-${casa.productos.length}`;
    casa.pasado.push({ id, n, nuevo: !p });
    if (p) cambiar(p, n);
    else
      casa.productos.push({
        id,
        nombre,
        marca: null,
        categoria: "Sin categoría",
        ubicacion: l.ubicacion ?? "Despensa",
        stock: n,
        minimo: null,
        unidad: "unidad",
        unidades: "unidades",
        caducaEn: null,
      });
  }
  return "El ticket ya está en el inventario";
}
function sacarDelInventario() {
  for (const { id, n, nuevo } of casa.pasado)
    if (nuevo) casa.productos = casa.productos.filter((p) => p.id !== id);
    else cambiar(producto(id), -n);
  casa.pasado = null;
  return "Deshecho. El ticket no está en el inventario";
}
const encontrados = () => {
  mirarElInventario();
  return casa.visibles.length ? cuantosHay() : "No hay nada que coincida";
};
/** Takes some out, and remembers a piece of one, which + has to give back. */
function gastar(p) {
  const n = racion(p);
  if (n < 1) p.resto = n;
  return [n, cambiar(p, -n)];
}

/** Each returns what to say aloud, or nothing. */
const HACER = {
  quitar: (id) => gastar(producto(id))[1],
  poner: (id) => {
    const p = producto(id);
    const n = reponer(p);
    delete p.resto;
    return cambiar(p, n);
  },
  usar: (id) => {
    const [n, dicho] = gastar(producto(id));
    casa.usado[id] = n;
    return dicho;
  },
  deshacer: (id) => {
    const dicho = cambiar(producto(id), casa.usado[id]);
    delete casa.usado[id];
    delete producto(id).resto;
    return `Deshecho. ${dicho}`;
  },
  apuntar,
  borrar: (id) => {
    const [i] = casa.lista.splice(
      casa.lista.findIndex((x) => x.id === id),
      1,
    );
    return `${i.nombre} ya no está en la lista. ${faltan()}`;
  },
  aceptar: (n) => confirmar(n, casa.lineas[n].producto),
  elegir: (id) => confirmar(...id.split(":")),
  crear: (id) => {
    const [n, ubicacion] = id.split(":");
    return confirmar(n, casa.lineas[n].nombre, { ubicacion });
  },
  repensar: (n) => {
    casa.lineas[n] = casa.lineas[n].antes;
    return `Deshecho. ${casa.lineas[n].nombre}, como estaba`;
  },
  pasar: pasarAlInventario,
  sacar: sacarDelInventario,
  filtro: (id) => {
    casa.filtro = id;
    return encontrados();
  },
  limpiar: () => {
    casa.filtro = "todo";
    casa.busca = "";
    main.querySelector("[type=search]").value = "";
    main.querySelector("[type=search]").focus();
    return encontrados();
  },
};

/** Only these are pressed several times running, and mean it. */
const SEGUIDAS = ["quitar", "poner"];
document.addEventListener("click", (e) => {
  if (e.target.closest(".saltar")) {
    e.preventDefault();
    return main.querySelector("h1").focus();
  }
  const el = e.target.closest("button, a, label");
  if (!el) return;
  const { que, id } = el.dataset;
  // A hand that shakes taps twice, and the second tap would undo the first.
  if (e.detail > 1 && !SEGUIDAS.includes(que) && !el.matches(".campo label"))
    return e.preventDefault();
  if (!que) return;
  if (el.getAttribute("aria-disabled") === "true")
    return decir(`${producto(id).nombre}: ${queda(producto(id))}`);
  if (que === "cerrar") return dialogo.close();
  if (que in DIALOGOS) return abrir(que, id);
  if (que === "pendiente") {
    const linea = main.querySelector(".mordida:has(.boton:not(.suave))");
    linea.scrollIntoView({ block: "center" });
    return linea.querySelector(".boton").focus();
  }
  if (que === "bocado") {
    const p = document.querySelector("#pieza-prueba");
    const formas = ["entera", "mordida", "acabada"];
    const n = formas.findIndex((f) => p.classList.contains(f));
    p.classList.replace(formas[n], formas[(n + 1) % 3]);
    el.textContent = ["Acabarla", "Reponerla", "Dar un bocado"][n];
    return decir(["Mordida, queda poca", "Acabada", "Entera"][n]);
  }
  if (!(que in HACER)) return;
  const li = el.closest(".pieza");
  decir(HACER[que](id));
  repintar();
  // The control that was pressed can be gone: go on to the next thing to decide.
  if (li && !document.activeElement?.closest(".pieza, dialog"))
    (
      li.querySelector("button") ??
      main.querySelector(".mordida button, .final :is(a, button)")
    )?.focus();
  if (que === "pasar" || que === "sacar")
    enfocable(main.querySelector(".final")).focus();
});
// A key held down is one press.
document.addEventListener("keydown", (e) => {
  if (e.repeat && e.key === "Enter" && e.target.matches("button"))
    e.preventDefault();
});

document.addEventListener("change", (e) => {
  const { que, id, ajuste } = e.target.dataset;
  if (ajuste) Ajustes.aplicar({ [ajuste]: e.target.value });
  if (que === "comprar") {
    const item = casa.lista.find((i) => i.id === id);
    item.comprado = e.target.checked;
    decir(
      `${item.nombre}, ${item.comprado ? "comprado" : "por comprar"}. ${faltan()}`,
    );
    repintar();
  }
});
document.addEventListener("input", (e) => {
  // What was wrong stops being wrong as soon as it is put right.
  if (e.target.closest(".mal")) return revisar(e.target);
  if (e.target.type !== "search") return;
  casa.busca = e.target.value;
  decir(encontrados(), 800);
  repintar();
});

/** What is wrong with each field and how to put it right, or nothing. */
const FALLOS = {
  nombre: (v) => (v ? "" : "Falta el nombre. Escribe qué producto es."),
  precio: (v) => {
    if (!v) return "Falta el precio. Escríbelo en euros, por ejemplo 1,85.";
    return euros(v) === null
      ? `«${esc(v)}» no es un precio. Escríbelo solo con números, por ejemplo 1,85.`
      : "";
  },
};
function euros(v) {
  const n = /^(\d+)(?:[.,](\d{1,2}))?\s*€?$/.exec(v);
  return n && `${n[1]},${(n[2] ?? "").padEnd(2, "0")} €`;
}
function revisar(campo) {
  const fallo = FALLOS[campo.name](campo.value.trim());
  campo.setAttribute("aria-invalid", Boolean(fallo));
  campo.closest(".campo").classList.toggle("mal", Boolean(fallo));
  document.getElementById(`${campo.id}-fallo`).innerHTML = fallo;
  return fallo;
}

let sueltos = 0;
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const mal = [...e.target.querySelectorAll("input")].filter(revisar);
  // The field that receives the focus is heard with what is wrong with it.
  if (mal.length > 0) return mal[0].focus();
  const datos = Object.fromEntries(new FormData(e.target));
  const nombre = datos.nombre.trim();
  if (e.target.dataset.que === "anadir") {
    casa.lista.push({
      id: `suelto-${++sueltos}`,
      suelto: true,
      nombre,
      cantidad: "1 unidad",
      tienda: null,
      casa: "Sin mínimo fijado",
      mejor: null,
      comprado: false,
    });
    decir(`${nombre}, apuntado en la lista. ${faltan()}`);
  } else {
    const n = e.target.dataset.id;
    const precio = euros(datos.precio.trim());
    dialogo.close();
    decir(confirmar(n, nombre, { nombre, precio }));
  }
  repintar();
  main.querySelector(".anadir input")?.focus();
});

document.addEventListener("ajustes", () => {
  if (pantalla === "sistema" || abierto) repintar();
});
addEventListener("hashchange", () => navegar(false));
navegar(true);
