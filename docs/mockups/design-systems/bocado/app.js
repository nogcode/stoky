/** Repaints, moves between screens and answers to taps. */
const main = document.querySelector("main");
const dialogo = document.querySelector("dialog");
const voz = document.querySelector("[role=status]");
let pantalla = "";
let abierto = null;

/** Swap what changed and keep each piece's element, so that its bite animates. */
function repintar() {
  const foco = document.activeElement?.dataset?.f;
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
  if (abierto) dialogo.innerHTML = DIALOGOS[abierto.cual](abierto.id);
  if (foco && document.activeElement?.dataset?.f !== foco)
    (abierto ? dialogo : main)
      .querySelector(`[data-f="${CSS.escape(foco)}"]`)
      ?.focus();
}

function navegar(primera) {
  const id = location.hash.slice(1);
  if (id === "contenido") return main.focus();
  pantalla = id in PINTAR ? id : "inicio";
  casa.usado = {};
  mirarLaCasa();
  document.body.dataset.pantalla = pantalla;
  main.innerHTML = PINTAR[pantalla]();
  document.querySelector("nav").innerHTML =
    `<p class="marca">Stoky</p><ul role="list">${Object.entries(PANTALLAS)
      .map(
        ([p, t]) =>
          `<li><a href="#${p}" ${p === pantalla ? 'aria-current="page"' : ""}>${icono(p)}<span>${t}</span></a></li>`,
      )
      .join("")}</ul>`;
  document.title = `${main.querySelector("h1").textContent}, Bocado`;
  // On a phone the photograph is asked for; beside the lines it is just there.
  if (!matchMedia("(min-width: 700px)").matches)
    main.querySelector(".foto")?.removeAttribute("open");
  if (!primera) {
    scrollTo(0, 0);
    main.querySelector("h1").focus();
  }
}

function abrir(cual, id) {
  abierto = { cual, id };
  dialogo.innerHTML = DIALOGOS[cual](id);
  dialogo.showModal();
}
dialogo.addEventListener("close", () => {
  abierto = null;
});
dialogo.addEventListener("click", (e) => {
  if (e.target === dialogo) dialogo.close();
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
  const antes = D.lista.items.find((i) => i.id === id);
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
function confirmar(n, nombre) {
  Object.assign(casa.lineas[n], { estado: "confirmado", producto: nombre });
  return `${nombre}, confirmado`;
}
function pasarAlInventario() {
  for (const l of casa.lineas) {
    // The pack size is in what was read: "12U" is twelve eggs, "1KG" one kilo.
    const n = Number(/(\d+)(?:L|U|KG)$/.exec(l.leido)?.[1] ?? 1);
    const p = casa.productos.find((x) => x.nombre === l.producto);
    if (p) cambiar(p, n);
    else
      casa.productos.push({
        id: `nuevo-${casa.productos.length}`,
        nombre: l.producto,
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
  casa.pasado = true;
  return "El ticket ya está en el inventario";
}

/** Each returns what to say aloud, or nothing. */
const HACER = {
  quitar: (id) => cambiar(producto(id), -racion(producto(id))),
  poner: (id) => cambiar(producto(id), 1),
  usar: (id) => {
    const p = producto(id);
    casa.usado[id] = racion(p);
    return cambiar(p, -casa.usado[id]);
  },
  deshacer: (id) => {
    const dicho = cambiar(producto(id), casa.usado[id]);
    delete casa.usado[id];
    return `Deshecho. ${dicho}`;
  },
  apuntar,
  aceptar: (n) => confirmar(n, casa.lineas[n].producto),
  elegir: (id) => confirmar(...id.split(":")),
  crear: (id) => {
    const [n, ubicacion] = id.split(":");
    casa.lineas[n].ubicacion = ubicacion;
    return confirmar(n, casa.lineas[n].nombre);
  },
  pasar: pasarAlInventario,
  filtro: (id) => {
    casa.filtro = id;
  },
  limpiar: () => {
    casa.filtro = "todo";
    casa.busca = "";
    main.querySelector("[type=search]").value = "";
    main.querySelector("[type=search]").focus();
  },
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("button[data-que], a[data-que]");
  if (!el || el.getAttribute("aria-disabled") === "true") return;
  const { que, id } = el.dataset;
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
    return;
  }
  if (!(que in HACER)) return;
  const li = el.closest(".pieza");
  voz.textContent = HACER[que](id) ?? "";
  repintar();
  // The control that was pressed can be gone: go on to the next thing to decide.
  if (li && !document.activeElement?.closest(".pieza, dialog"))
    (
      li.querySelector("button") ??
      main.querySelector(".mordida button, .final :is(a, button)")
    )?.focus();
  if (que === "pasar") main.querySelector(".final a").focus();
});

document.addEventListener("change", (e) => {
  const { que, id, ajuste } = e.target.dataset;
  if (ajuste) Ajustes.aplicar({ [ajuste]: e.target.value });
  if (que === "comprar") {
    const item = casa.lista.find((i) => i.id === id);
    item.comprado = e.target.checked;
    voz.textContent = `${item.nombre}, ${item.comprado ? "comprado" : "por comprar"}. Faltan ${porComprar()}`;
    repintar();
  }
});
document.addEventListener("input", (e) => {
  if (e.target.type !== "search") return;
  casa.busca = e.target.value;
  repintar();
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const datos = Object.fromEntries(new FormData(e.target));
  const nombre = datos.nombre.trim();
  if (!nombre) return;
  if (e.target.dataset.que === "anadir") {
    casa.lista.push({
      id: `suelto-${casa.lista.length}`,
      nombre,
      cantidad: "1 unidad",
      tienda: null,
      casa: "Sin mínimo fijado",
      mejor: null,
      comprado: false,
    });
    voz.textContent = `${nombre}, apuntado en la lista`;
  } else {
    const n = e.target.dataset.id;
    casa.lineas[n].precio = datos.precio.trim();
    casa.lineas[n].nombre = nombre;
    voz.textContent = confirmar(n, nombre);
    dialogo.close();
  }
  repintar();
  main.querySelector(".anadir input")?.focus();
});

document.addEventListener("ajustes", () => {
  if (pantalla === "sistema" || abierto) repintar();
});
addEventListener("hashchange", () => navegar(false));
navegar(true);
