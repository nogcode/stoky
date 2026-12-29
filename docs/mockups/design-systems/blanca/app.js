/* Navigation, the key, and what each button does. */
const $ = (s, en = document) => en.querySelector(s);
const contenido = $("#contenido");
const cajon = $("#cajon");
const aviso = $("#aviso");

const LUGARES = [
  ["inicio", "Inicio"],
  ["compra", "Compra"],
  ["inventario", "Inventario"],
  ["tickets", "Tickets"],
  ["cocina", "Cocina"],
];
const PANTALLAS = {
  inicio: {
    titulo: "Inicio",
    html: inicio,
    tecla: () => ["Añadir stock", "stock"],
  },
  inventario: {
    titulo: "Inventario",
    html: inventario,
    tecla: () =>
      estado.inventario.vista === "productos"
        ? ["Crear producto", "nuevo"]
        : ["Añadir existencias", "stock"],
  },
  // With everything in the trolley, what comes next is the receipt.
  compra: {
    titulo: "Compra",
    html: compra,
    tecla: () =>
      casa.lista.items.every((i) => i.comprado)
        ? ["Subir un ticket", "ticket"]
        : ["Escanear", "escanear"],
  },
  ticket: {
    titulo: "Revisar ticket",
    html: ticket,
    // The key lights up when there is nothing left to review.
    tecla: () => [
      "Añadir al inventario",
      "aplicar",
      pendientes().length > 0 || estado.ticket.aplicado,
    ],
  },
  cocina: {
    titulo: "Cocina",
    html: cocina,
    tecla: () => ["Apuntar consumo", "consumo"],
  },
  sistema: { titulo: "Sistema Blanca", html: sistema },
};
const cual = () =>
  PANTALLAS[location.hash.slice(1)] ? location.hash.slice(1) : "inicio";

/* ---------- The control panel ---------- */
function mandos() {
  const actual = cual();
  const tecla = PANTALLAS[actual].tecla?.();
  $("#mandos").innerHTML = `<div class="pie">
    <nav aria-label="Navegación principal"><ul>${LUGARES.map(([id, nombre]) => {
      const aqui = id === actual || (id === "tickets" && actual === "ticket");
      return `<li class="a-${id}"><a href="#${id === "tickets" ? "ticket" : id}" ${aqui ? 'aria-current="page"' : ""}>${icono(id)}<span>${nombre}</span></a></li>`;
    }).join("")}</ul></nav>
    ${tecla ? `<button type="button" class="tecla ${tecla[2] ? "apagada" : ""}" ${tecla[2] ? 'aria-disabled="true"' : ""} data-hacer="${tecla[1]}">${tecla[0]}</button>` : ""}</div>
    <button type="button" class="cuenta" data-hacer="cuenta" aria-label="Tu cuenta: ${casa.persona.nombre}"><span>${casa.persona.inicial}</span></button>`;
}

function pintar() {
  const actual = cual();
  contenido.className = `frente p-${actual}`;
  contenido.innerHTML = PANTALLAS[actual].html();
  mandos();
}
/** Redraws and lets what moved slide from where it was to where it is. */
function repintar(foco) {
  const antes = new Map(
    [...contenido.querySelectorAll("[data-fila]")].map((f) => [
      f.dataset.fila,
      f.getBoundingClientRect().top,
    ]),
  );
  const activo = foco ?? marcaDe(document.activeElement);
  pintar();
  if (activo) $(activo)?.focus({ preventScroll: true });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const css = getComputedStyle(document.documentElement);
  for (const f of contenido.querySelectorAll("[data-fila]")) {
    const desde = antes.get(f.dataset.fila);
    const salto =
      desde === undefined ? 0 : desde - f.getBoundingClientRect().top;
    if (salto && f.checkVisibility())
      f.animate(
        [{ transform: `translateY(${salto}px)` }, { transform: "none" }],
        {
          duration:
            Number.parseFloat(css.getPropertyValue("--t-cajon")) *
            (css.getPropertyValue("--t-cajon").includes("ms") ? 1 : 1000),
          easing: css.getPropertyValue("--curva"),
        },
      );
  }
}
/** A selector that finds the same control after a redraw. */
function marcaDe(el) {
  if (!el?.dataset || !contenido.contains(el)) return null;
  const { hacer, hacerCambio, id, valor } = el.dataset;
  if (!hacer && !hacerCambio) return null;
  return (
    `#contenido [data-hacer${hacer ? "" : "-cambio"}="${hacer ?? hacerCambio}"]` +
    (id ? `[data-id="${id}"]` : "") +
    (valor ? `[data-valor="${CSS.escape(valor)}"]` : "")
  );
}

function ir() {
  cajon.close();
  callar();
  pintar();
  document.title = `${PANTALLAS[cual()].titulo}, Stoky`;
  scrollTo(0, 0);
  $("h1").focus({ preventScroll: true });
}

/* ---------- Snackbar ---------- */
let reloj;
function avisar(texto, deshacer) {
  clearTimeout(reloj);
  aviso.hidden = false;
  aviso.innerHTML = `<p>${texto}</p>${deshacer ? '<button type="button">Deshacer</button>' : `<button type="button" aria-label="Descartar el aviso">${icono("cerrar")}</button>`}`;
  $("button", aviso).onclick = () => {
    callar();
    deshacer?.();
  };
  reloj = setTimeout(callar, 10000);
}
function callar() {
  clearTimeout(reloj);
  aviso.hidden = true;
}

/** The panel answers at the same time as the key. */
function responde(fila) {
  const f = $(`[data-fila="${fila}"]`, contenido);
  f?.classList.remove("responde");
  void f?.offsetWidth;
  f?.classList.add("responde");
}

/* ---------- Stock ---------- */
let traslado;
function cambiar(p, cuanto) {
  const antes = p.stock;
  p.stock = Math.max(0, redondo(p.stock + cuanto));
  const estaba = pideAlgo({ ...p, stock: antes });
  // The words change now; the row changes panel once the hand has stopped, so
  // that the next tap finds the same product under the finger.
  const fila = $(`[data-fila="${p.id}"]`, contenido);
  if (fila && cual() === "inventario") {
    const nueva = document.createElement("template");
    nueva.innerHTML = tablaProductos([p], "");
    const activo = marcaDe(document.activeElement);
    fila.replaceWith($("[data-fila]", nueva.content));
    const boton = activo && $(activo);
    if (boton)
      (boton.disabled
        ? $("[data-hacer=reponer]", boton.parentNode)
        : boton
      ).focus({ preventScroll: true });
    clearTimeout(traslado);
    if (estaba !== pideAlgo(p))
      traslado = setTimeout(() => cual() === "inventario" && repintar(), 1300);
  } else repintar();
  responde(p.id);
  avisar(
    `${esc(p.nombre)}: ${p.stock <= 0 ? "no queda nada" : `${p.stock === 1 ? "queda" : "quedan"} ${esc(cantidad(p))}`}`,
    () => {
      p.stock = antes;
      repintar();
      responde(p.id);
    },
  );
}

/* ---------- Drawers ---------- */
function abrir(titulo, cuerpo, accion, alEnviar) {
  callar();
  cajon.innerHTML = `<form method="dialog" novalidate>
    <header><h2 id="cajon-titulo" tabindex="-1">${titulo}</h2>
      <button type="button" class="cerrar" data-hacer="cerrar" aria-label="Cerrar">${icono("cerrar")}</button></header>
    <div class="cuerpo">${cuerpo}</div>
    ${accion ? `<footer><button type="button" class="gris" data-hacer="cerrar">Cancelar</button><button class="tecla">${accion}</button></footer>` : ""}
  </form>`;
  $("form", cajon).onsubmit = (e) => {
    e.preventDefault();
    if (alEnviar?.(new FormData(e.target)) !== false) cajon.close();
  };
  if (!cajon.open) cajon.showModal();
  // The first thing to fill in, or the title: never the button that closes.
  ($(".cuerpo :is(input, select)", cajon) ?? $("h2", cajon)).focus();
}
const campo = (id, nombre, control, pista = "") => `
  <div class="campo"><label for="${id}">${nombre}</label>${control}
    <p class="pista" id="${id}-pista">${pista}</p><p class="error" id="${id}-error" hidden></p></div>`;
const elegirProducto = () =>
  `<div class="elige"><select id="f-producto" name="producto" aria-describedby="f-producto-error">
    <option value="">Elige un producto</option>
    ${[...casa.productos]
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
      .map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`)
      .join("")}</select>${icono("abrir")}</div>`;
function fallo(id, texto) {
  const control = $(`#${id}`);
  const error = $(`#${id}-error`);
  control.setAttribute("aria-invalid", "true");
  error.hidden = false;
  error.innerHTML = `${icono("falta")}<span>${texto}</span>`;
  control.focus();
  return false;
}
function limpiarFallos() {
  for (const e of cajon.querySelectorAll(".error")) e.hidden = true;
  for (const c of cajon.querySelectorAll("[aria-invalid]"))
    c.removeAttribute("aria-invalid");
}
const cifra = (texto) => Number(String(texto).trim().replace(",", "."));

function formularioStock(signo) {
  const poner = signo > 0;
  abrir(
    poner ? "Añadir stock" : "Apuntar consumo",
    campo("f-producto", "Producto", elegirProducto()) +
      campo(
        "f-cantidad",
        poner ? "Cantidad" : "Cantidad usada",
        '<input id="f-cantidad" name="cantidad" inputmode="decimal" autocomplete="off" aria-describedby="f-cantidad-pista f-cantidad-error" />',
        poner
          ? "Cuánto añades. Por ejemplo: 2."
          : "Elige un producto para ver cuánto queda.",
      ),
    poner ? "Añadir stock" : "Apuntar consumo",
    (datos) => {
      limpiarFallos();
      const p = producto(datos.get("producto"));
      const n = cifra(datos.get("cantidad"));
      if (!p) return fallo("f-producto", "Elige un producto de la lista.");
      if (!(n > 0))
        return fallo("f-cantidad", "Escribe una cantidad mayor que cero.");
      if (!poner && n > p.stock)
        return fallo(
          "f-cantidad",
          `No hay tanto: solo quedan ${esc(cantidad(p))}. Escribe esa cantidad o menos.`,
        );
      cambiar(p, signo * n);
    },
  );
  $("#f-producto").onchange = (e) => {
    const p = producto(e.target.value);
    if (p)
      $("#f-cantidad-pista").textContent = poner
        ? `Cuánto añades, en ${p.unidades}. Ahora hay ${cantidad(p)}.`
        : `Disponible ahora mismo: ${cantidad(p)}.`;
  };
}

/* ---------- What each control does ---------- */
const HACER = {
  ticket: () => (location.hash = "ticket"),
  stock: () => formularioStock(1),
  consumo: () => formularioStock(-1),
  gastar: (el) => {
    const p = producto(el.dataset.id);
    cambiar(p, -Math.min(paso(p), p.stock));
  },
  reponer: (el) => {
    const p = producto(el.dataset.id);
    cambiar(p, paso(p));
  },
  usado: (el) => {
    const p = producto(el.dataset.id);
    cambiar(p, -Math.min(1, p.stock));
  },
  vista: (el) => {
    const nombre = cual();
    const antes = $("[aria-pressed=true]", el.parentNode);
    if (antes === el) return;
    // Only the pressed half changes, so the slide has somewhere to come from.
    antes.setAttribute("aria-pressed", "false");
    el.setAttribute("aria-pressed", "true");
    estado[nombre].vista = el.dataset.valor;
    if (nombre === "inventario") $("#lista").innerHTML = inventarioLista();
    else {
      const caja = document.createElement("template");
      caja.innerHTML = compra();
      for (const s of ["h1", ".apoyo", ".puertas"])
        $(s, contenido).innerHTML = $(s, caja.content).innerHTML;
    }
    mandos();
  },
  limpiar: () => {
    estado.inventario.busca = "";
    repintar();
    $("#buscar").focus();
  },
  escanear: () =>
    abrir(
      "Escanear",
      campo(
        "f-codigo",
        "Código de barras",
        '<input id="f-codigo" name="codigo" inputmode="numeric" autocomplete="off" aria-describedby="f-codigo-pista f-codigo-error" />',
        "No hay cámara disponible. Escribe los números que hay debajo de las barras.",
      ),
      "Buscar producto",
      (datos) => {
        limpiarFallos();
        return fallo(
          "f-codigo",
          datos.get("codigo").trim()
            ? "Ningún producto tiene ese código. Revísalo o marca el producto en la lista."
            : "Escribe el código de barras.",
        );
      },
    ),
  nuevo: () =>
    abrir(
      "Crear producto",
      campo(
        "f-nombre",
        "Nombre del producto",
        '<input id="f-nombre" name="nombre" autocomplete="off" aria-describedby="f-nombre-pista f-nombre-error" />',
        "Cómo lo llamáis en casa.",
      ),
      "Crear producto",
      (datos) => {
        limpiarFallos();
        const nombre = datos.get("nombre").trim();
        if (!nombre)
          return fallo("f-nombre", "Escribe el nombre del producto.");
        const nuevo = {
          id: `n${casa.productos.length}`,
          nombre,
          marca: null,
          categoria: "Sin categoría",
          ubicacion: "Sin ubicación",
          stock: 0,
          minimo: null,
          unidad: "unidad",
          unidades: "unidades",
          caducaEn: null,
        };
        casa.productos.push(nuevo);
        repintar();
        avisar(`Has creado «${esc(nombre)}»`, () => {
          casa.productos.splice(casa.productos.indexOf(nuevo), 1);
          repintar();
        });
      },
    ),
  elegir: (el) => resolver(el.dataset.id, el.dataset.valor),
  crear: (el) => resolver(el.dataset.id, "Servilletas"),
  corregir: (el) => {
    const l = casa.ticket.lineas[el.dataset.id];
    abrir(
      "Corregir la línea",
      campo(
        "f-nombre",
        "Producto",
        `<input id="f-nombre" name="nombre" value="${esc(l.producto ?? l.nombre)}" aria-describedby="f-nombre-pista f-nombre-error" />`,
        `En el ticket: ${esc(l.leido)}`,
      ) +
        campo(
          "f-precio",
          "Importe",
          `<input id="f-precio" name="precio" inputmode="decimal" value="${l.precio.replace(" €", "")}" aria-describedby="f-precio-pista f-precio-error" />`,
          "Lo que costó la línea entera, no cada unidad.",
        ),
      "Guardar corrección",
      (datos) => {
        limpiarFallos();
        const n = cifra(datos.get("precio"));
        if (!datos.get("nombre").trim())
          return fallo("f-nombre", "Escribe el nombre del producto.");
        if (!(n > 0))
          return fallo("f-precio", "Escribe el importe, por ejemplo 1,85.");
        resolver(
          el.dataset.id,
          datos.get("nombre").trim(),
          n.toLocaleString("es-ES", { style: "currency", currency: "EUR" }),
        );
      },
    );
  },
  foto: () => abrir("Foto del ticket", fotoTicket()),
  aplicar: () => {
    if (estado.ticket.aplicado) return $("#t-pide").focus();
    const n = pendientes().length;
    if (n) {
      $("#t-pide").focus();
      responde(`t${casa.ticket.lineas.indexOf(pendientes()[0])}`);
      return avisar(`Antes falta revisar ${cuantos(n)}.`);
    }
    estado.ticket.aplicado = true;
    repintar();
    avisar("Ticket añadido al inventario", () => {
      estado.ticket.aplicado = false;
      repintar();
    });
  },
  apuntar: (el) => {
    const { items } = casa.lista;
    const p = producto(el.dataset.id);
    const falta = redondo(p.minimo - p.stock);
    const antes = [...items];
    // What is already in the trolley goes back on the list; the rest is new.
    const habia = items.find((i) => i.id === p.id);
    const nuevo = {
      ...(habia ?? {
        id: p.id,
        nombre: p.nombre,
        casa: `En casa: ${numero(p.stock)} de ${cantidad(p, p.minimo)}`,
        mejor: null,
      }),
      cantidad: cantidad(p, falta),
      comprado: false,
    };
    casa.lista.items = habia
      ? items.map((i) => (i === habia ? nuevo : i))
      : [...items, nuevo];
    repintar();
    responde(`f${p.id}`);
    avisar(`${esc(p.nombre)}: añadido a la lista`, () => {
      casa.lista.items = antes;
      repintar();
    });
  },
  cuenta: () => {
    abrir(
      "Tu cuenta",
      `<p class="leve">${casa.persona.nombre}, ${casa.hogar}</p>
       <ul class="destinos">
         <li><a href="#cocina">Pantalla de cocina ${icono("seguir")}</a></li>
         <li><a href="#sistema">Sistema Blanca ${icono("seguir")}</a></li>
       </ul>
       <h3>Apariencia</h3>${apariencia("m")}`,
    );
  },
  cerrar: () => cajon.close(),
  probar: () => {
    const muestra = $("#muestra-mueve");
    const p = producto("leche");
    p.stock = p.stock >= 6 ? 2 : p.stock + 1;
    muestra.innerHTML = filaMuestra(p);
    responde("muestra");
  },
};
function resolver(n, nombre, precio) {
  const l = casa.ticket.lineas[n];
  const antes = { ...l };
  Object.assign(
    l,
    { producto: nombre, estado: "confirmado" },
    precio && { precio },
  );
  repintar();
  responde(`t${n}`);
  if (!contenido.contains(document.activeElement))
    $("#t-pide").focus({ preventScroll: true });
  avisar(`${esc(nombre)}: confirmado`, () => {
    if (!("producto" in antes)) delete l.producto;
    Object.assign(l, antes);
    repintar();
  });
}

const CAMBIAR = {
  orden: (el) => {
    estado.inventario.orden = el.value;
    repintar();
  },
  sitio: (el) => {
    estado.inventario.sitio = el.value;
    $("#lista").innerHTML = inventarioLista();
  },
  marcar: (el) => {
    const i = casa.lista.items.find((x) => x.id === el.dataset.id);
    const poner = (v) => {
      i.comprado = v;
      repintar();
    };
    poner(el.checked);
    if (!$(`[data-id="${i.id}"]`, contenido)?.checkVisibility())
      $("[data-cajon] summary")?.focus({ preventScroll: true });
    avisar(
      `${esc(i.nombre)}: ${i.comprado ? "en el carro" : "otra vez en la lista"}`,
      () => poner(!i.comprado),
    );
  },
  ajuste: (el) => Ajustes.aplicar({ [el.dataset.que]: el.value }),
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-hacer]");
  if (el) HACER[el.dataset.hacer]?.(el);
  else if (e.target === cajon) cajon.close();
  else if (e.target.closest("dialog a")) cajon.close();
});
document.addEventListener("change", (e) => {
  const el = e.target.closest("[data-hacer-cambio]");
  if (el) CAMBIAR[el.dataset.hacerCambio](el);
});
document.addEventListener("input", (e) => {
  if (e.target.id !== "buscar") return;
  estado.inventario.busca = e.target.value;
  $("#lista").innerHTML = inventarioLista();
});
document.addEventListener(
  "toggle",
  (e) => {
    const de = e.target.dataset?.cajon;
    // A search opens the drawer by itself: that is not somebody's choice.
    if (de && !(de === "inventario" && estado.inventario.busca))
      estado[de].abierto = e.target.open;
  },
  true,
);
// The hexes and ratios on the specimen sheet are read from the page.
document.addEventListener("ajustes", () => {
  for (const r of document.querySelectorAll("[data-hacer-cambio=ajuste]"))
    r.checked = Ajustes.estado[r.dataset.que] === r.value;
  if (cual() === "sistema") $("#medidas").innerHTML = medidas();
});
escritorio.addEventListener("change", () => repintar());
addEventListener("hashchange", ir);
pintar();
document.title = `${PANTALLAS[cual()].titulo}, Stoky`;
