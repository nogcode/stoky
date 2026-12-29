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
    tecla: () => ["Añadir existencias", "stock"],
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
    // The key lights up when there is nothing left to review. Until then it
    // says what is missing: an outline alone is a state told by a drawing.
    tecla: () => {
      const n = pendientes().length;
      return [
        "Añadir al inventario",
        "aplicar",
        estado.ticket.aplicado
          ? "Ya está"
          : n &&
            `${n === 1 ? "Falta" : "Faltan"} ${n}<span class="oculto"> por revisar</span>`,
      ];
    },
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
    ${tecla ? `<div class="principal" role="group" aria-label="Lo principal de esta pantalla"><button type="button" class="tecla ${tecla[2] ? "apagada" : ""}" data-hacer="${tecla[1]}"><span>${tecla[0]}</span>${tecla[2] ? ` <small>${tecla[2]}</small>` : ""}</button></div>` : ""}</div>
    <button type="button" class="cuenta" data-hacer="cuenta" aria-label="Tu cuenta: ${casa.persona.nombre}"><span>${casa.persona.inicial}</span></button>`;
  ojo.disconnect();
  for (const el of [$("#mandos"), $(".pie"), aviso]) ojo.observe(el);
}
/** What stays put covers what scrolls: its real height, whatever the text
    size, is the room the page leaves at each end and the focus stops short of. */
const ojo = new ResizeObserver(() => {
  const alto = (el, como) =>
    getComputedStyle(el).position === como ? el.offsetHeight : 0;
  const { style } = document.documentElement;
  style.setProperty("--pie", `${alto($(".pie"), "fixed")}px`);
  style.setProperty("--techo", `${alto($("#mandos"), "sticky")}px`);
  style.setProperty(
    "--aviso",
    aviso.matches(".oculto") ? "0px" : `${aviso.offsetHeight + 8}px`,
  );
});

function pintar() {
  const actual = cual();
  contenido.className = `frente p-${actual}`;
  contenido.innerHTML = voz(PANTALLAS[actual].html());
  mandos();
}
/** Puts the focus on a control or a heading, if it is there and in sight. */
function enfocar(donde) {
  const el = typeof donde === "string" ? $(donde) : donde;
  if (!el?.checkVisibility()) return false;
  if (/^H\d$/.test(el.tagName)) el.tabIndex = -1;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "nearest" });
  return true;
}
const panelDe = (el) =>
  el?.closest("[data-cajon]")?.dataset.cajon ??
  el?.closest("section[aria-labelledby]")?.getAttribute("aria-labelledby");
/** Redraws and lets what moved slide from where it was to where it is. The
    focus stays on its control; if that has gone, or has moved to another panel,
    on the next line of the one it was in, and with none left on its heading. */
function repintar(foco) {
  const antes = new Map(
    [...contenido.querySelectorAll("[data-fila]")].map((f) => [
      f.dataset.fila,
      f.getBoundingClientRect().top,
    ]),
  );
  const activo = document.activeElement;
  const marca = foco ?? marcaDe(activo);
  const panel = panelDe(activo);
  const fila = activo.closest("[data-fila]");
  const filas = fila ? [...fila.parentNode.children] : [];
  const desde = filas.indexOf(fila);
  const otras = [
    ...filas.slice(desde + 1),
    ...filas.slice(0, Math.max(desde, 0)).toReversed(),
  ].map((f) => f.dataset.fila);
  pintar();
  if (marca) {
    const mismo = $(marca);
    if (!mismo || (!foco && panelDe(mismo) !== panel) || !enfocar(mismo)) {
      const otra = otras
        .map((id) => $(`[data-fila="${id}"] :is(button, input)`, contenido))
        .find((el) => el && panelDe(el) === panel && el.checkVisibility());
      if (!enfocar(otra) && !enfocar(`#${panel}`)) enfocar("h1");
    }
  }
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
  const donde = el?.closest?.("#contenido, #mandos")?.id;
  if (!donde) return null;
  const { hacer, hacerCambio, id, valor } = el.dataset;
  if (!hacer && !hacerCambio) return null;
  return (
    `#${donde} [data-hacer${hacer ? "" : "-cambio"}="${hacer ?? hacerCambio}"]` +
    (id ? `[data-id="${id}"]` : "") +
    (valor ? `[data-valor="${CSS.escape(valor)}"]` : "")
  );
}

function ir() {
  cajon.close();
  callar();
  decir("");
  pintar();
  document.title = `${PANTALLAS[cual()].titulo}, Stoky`;
  scrollTo(0, 0);
  $("h1").focus({ preventScroll: true });
}
/** The last control pressed on the page: where its undo or its drawer returns. */
let pulsado = null;
const volver = () => enfocar(pulsado) || enfocar("h1");

/* ---------- Snackbar ---------- */
/** It has no timer: it stays until it is answered, replaced by the next change
    or left behind with the screen. Reading slowly must not cost the undo. */
function avisar(texto, deshacer) {
  // What is outside an open drawer is not read out: wait until it has closed.
  if (cajon.open)
    return cajon.addEventListener("close", () => avisar(texto, deshacer), {
      once: true,
    });
  aviso.className = "aviso";
  aviso.innerHTML = `${voz(`<p>${texto}</p>`)}${deshacer ? '<button type="button" id="deshacer" aria-keyshortcuts="Control+Z">Deshacer</button>' : ""}<button type="button" class="cerrar" aria-label="Quitar este aviso">${icono("cerrar")}</button>`;
  $(".cerrar", aviso).onclick = () => {
    callar();
    volver();
  };
  if (deshacer)
    $("#deshacer").onclick = () => {
      callar();
      deshacer();
      volver();
      decir("Se ha deshecho el último cambio.");
    };
}
function callar() {
  aviso.className = "aviso oculto";
  aviso.innerHTML = "";
}
const decir = (texto) => ($("#dice").textContent = texto);

/** The panel answers at the same time as the key. */
function responde(fila) {
  const f = $(`[data-fila="${fila}"]`, contenido);
  f?.classList.remove("responde");
  void f?.offsetWidth;
  f?.classList.add("responde");
}

/* ---------- Stock ---------- */
function cambiar(p, cuanto) {
  const antes = p.stock;
  p.stock = Math.max(0, redondo(p.stock + cuanto));
  // The words change now. The row changes panel the next time the list is drawn
  // and not on a timer: whoever taps slowly finds the same product under the
  // finger however long it takes.
  const fila = $(`[data-fila="${p.id}"]`, contenido);
  if (fila && cual() === "inventario") {
    const nueva = document.createElement("template");
    nueva.innerHTML = voz(tablaProductos([p], ""));
    const activo = marcaDe(document.activeElement);
    fila.replaceWith($("[data-fila]", nueva.content));
    if (activo) enfocar(activo);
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
    <p class="pista" id="${id}-pista">${pista}</p><p class="error" id="${id}-error" role="alert"></p></div>`;
const elegirProducto = () =>
  `<div class="elige"><select id="f-producto" name="producto" required aria-describedby="f-producto-error">
    <option value="">Elige un producto</option>
    ${[...casa.productos]
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
      .map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`)
      .join("")}</select>${icono("abrir")}</div>`;
/** Says everything that is wrong at once, `{ field: what and how to fix it }`,
    and goes to the first. True when there is nothing to say. */
function comprobar(fallos) {
  const malos = Object.keys(fallos).filter((id) => fallos[id]);
  for (const id of Object.keys(fallos)) {
    const mal = fallos[id];
    $(`#${id}`).setAttribute("aria-invalid", String(Boolean(mal)));
    $(`#${id}-error`).innerHTML = mal
      ? `${icono("falta")}<span>${mal}</span>`
      : "";
  }
  if (malos.length) $(`#${malos[0]}`).focus();
  return malos.length === 0;
}
const cifra = (texto) =>
  Number(String(texto).replace(/[\s€]/g, "").replace(",", ".")) || 0;
/** What is wrong with a number that has to be more than zero. */
const falloCifra = (texto, que, ejemplo) =>
  !texto.trim()
    ? `Falta ${que}. Escribe un número, por ejemplo ${ejemplo}.`
    : cifra(texto) > 0
      ? ""
      : `«${esc(texto.trim())}» no sirve. Escribe un número mayor que cero, por ejemplo ${ejemplo}.`;

function formularioStock(signo) {
  const poner = signo > 0;
  abrir(
    poner ? "Añadir existencias" : "Apuntar consumo",
    `<p class="pista">Hay que rellenar los dos datos.</p>` +
      campo("f-producto", "Producto", elegirProducto()) +
      campo(
        "f-cantidad",
        poner ? "Cantidad" : "Cantidad usada",
        '<input id="f-cantidad" name="cantidad" required inputmode="decimal" autocomplete="off" aria-describedby="f-cantidad-pista f-cantidad-error" />',
        poner
          ? "Cuánto añades. Por ejemplo: 2."
          : "Elige un producto para ver cuánto queda.",
      ),
    poner ? "Añadir existencias" : "Apuntar consumo",
    (datos) => {
      const p = producto(datos.get("producto"));
      const n = cifra(datos.get("cantidad"));
      const bien = comprobar({
        "f-producto": !p && "Falta el producto. Elige uno de la lista.",
        "f-cantidad":
          falloCifra(datos.get("cantidad"), "la cantidad", "2") ||
          (!poner &&
            p &&
            n > p.stock &&
            (p.stock > 0
              ? `No hay tanto: ${p.stock === 1 ? "queda" : "quedan"} ${esc(enPalabras(cantidad(p)))}. Escribe esa cantidad o menos.`
              : `No queda nada de ${esc(p.nombre)}. Elige otro producto.`)),
      });
      if (!bien) return false;
      cambiar(p, signo * n);
    },
  );
  $("#f-producto").onchange = (e) => {
    const p = producto(e.target.value);
    if (p)
      $("#f-cantidad-pista").textContent = poner
        ? `Cuánto añades, en ${LARGO[p.unidad]?.[1] ?? p.unidades}. Ahora hay ${enPalabras(cantidad(p))}.`
        : `Ahora hay ${enPalabras(cantidad(p))}.`;
  };
}

/* ---------- What each control does ---------- */
const HACER = {
  ticket: () => (location.hash = "ticket"),
  stock: () => formularioStock(1),
  consumo: () => formularioStock(-1),
  gastar: (el) => {
    const p = producto(el.dataset.id);
    if (p.stock <= 0) return decir(`Ya no queda nada de ${p.nombre}.`);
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
    if (nombre === "inventario") listar();
    else {
      const caja = document.createElement("template");
      caja.innerHTML = voz(compra());
      for (const s of ["h1", ".apoyo", ".puertas"])
        $(s, contenido).innerHTML = $(s, caja.content).innerHTML;
    }
    mandos();
  },
  limpiar: () => {
    estado.inventario.busca = "";
    repintar();
    listar();
    $("#buscar").focus();
  },
  escanear: () =>
    abrir(
      "Escanear",
      campo(
        "f-codigo",
        "Código de barras",
        '<input id="f-codigo" name="codigo" required inputmode="numeric" autocomplete="off" aria-describedby="f-codigo-pista f-codigo-error" />',
        "No hay cámara disponible. Escribe los números que hay debajo de las barras.",
      ),
      "Buscar producto",
      (datos) => {
        return comprobar({
          "f-codigo": datos.get("codigo").trim()
            ? "Ningún producto tiene ese código. Revisa los números, o cierra y marca el producto en la lista."
            : "Falta el código. Escribe los números que hay debajo de las barras.",
        });
      },
    ),
  nuevo: () =>
    abrir(
      "Crear producto",
      campo(
        "f-nombre",
        "Nombre del producto",
        '<input id="f-nombre" name="nombre" required autocomplete="off" aria-describedby="f-nombre-pista f-nombre-error" />',
        "Cómo lo llamáis en casa.",
      ),
      "Crear producto",
      (datos) => {
        const nombre = datos.get("nombre").trim();
        const ya = casa.productos.find(
          (p) => p.nombre.toLowerCase() === nombre.toLowerCase(),
        );
        if (
          !comprobar({
            "f-nombre": !nombre
              ? "Falta el nombre. Escribe cómo llamáis al producto, por ejemplo Pan."
              : ya &&
                `Ya tienes «${esc(ya.nombre)}». Escribe otro nombre, o cierra y búscalo en la lista.`,
          })
        )
          return false;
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
        `<input id="f-nombre" name="nombre" required value="${esc(l.producto ?? l.nombre)}" aria-describedby="f-nombre-pista f-nombre-error" />`,
        `En el ticket: ${esc(l.leido)}`,
      ) +
        campo(
          "f-precio",
          "Importe en euros",
          `<input id="f-precio" name="precio" required inputmode="decimal" value="${l.precio.replace(" €", "")}" aria-describedby="f-precio-pista f-precio-error" />`,
          "Lo que costó la línea entera, no cada unidad.",
        ),
      "Guardar corrección",
      (datos) => {
        const n = cifra(datos.get("precio"));
        const bien = comprobar({
          "f-nombre":
            !datos.get("nombre").trim() &&
            "Falta el producto. Escribe su nombre.",
          "f-precio": falloCifra(datos.get("precio"), "el importe", "1,85"),
        });
        if (!bien) return false;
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
    if (estado.ticket.aplicado) return enfocar("#t-pide");
    const n = pendientes().length;
    if (n) {
      enfocar("#t-pide");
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
       <ul role="list" class="destinos">
         <li><a href="#cocina" ${cual() === "cocina" ? 'aria-current="page"' : ""}>Pantalla de cocina ${icono("seguir")}</a></li>
         <li><a href="#sistema" ${cual() === "sistema" ? 'aria-current="page"' : ""}>Sistema Blanca ${icono("seguir")}</a></li>
       </ul>
       <h3>Apariencia</h3>${apariencia("m")}`,
    );
  },
  cerrar: () => cajon.close(),
  probar: () => {
    const muestra = $("#muestra-mueve");
    const p = producto("leche");
    p.stock = p.stock >= 6 ? 2 : p.stock + 1;
    muestra.innerHTML = voz(filaMuestra(p));
    decir(`${p.nombre}: ${enPalabras(cantidad(p))}`);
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
  // What was waiting goes to the panel below, and the heading says what is left.
  repintar(
    ["elegir", "nuevo"].includes(antes.estado) && !cajon.open
      ? "#t-pide"
      : null,
  );
  responde(`t${n}`);
  const quedan = pendientes().length;
  const sigue = quedan
    ? `${quedan === 1 ? "Queda" : "Quedan"} ${quedan} por revisar`
    : "Ya puedes añadirlo al inventario";
  avisar(`${esc(nombre)}: confirmado. ${sigue}.`, () => {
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
    listar();
  },
  marcar: (el) => {
    const i = casa.lista.items.find((x) => x.id === el.dataset.id);
    const poner = (v) => {
      i.comprado = v;
      repintar();
    };
    poner(el.checked);
    avisar(
      `${esc(i.nombre)}: ${i.comprado ? "en el carro" : "otra vez en la lista"}`,
      () => poner(!i.comprado),
    );
  },
  ajuste: (el) => Ajustes.aplicar({ [el.dataset.que]: el.value }),
};

/** Draws the list again, and says how much of it there is. */
let cuentaAtras;
function listar() {
  $("#lista").innerHTML = voz(inventarioLista());
  // Once the typing stops: a count after every letter is noise.
  clearTimeout(cuentaAtras);
  cuentaAtras = setTimeout(() => {
    const n = document.querySelectorAll("#lista .lineas > li, #lista tbody tr");
    const nada = $("#lista .vacio .nombre");
    decir(n.length ? cuantos(n.length) : nada?.textContent);
  }, 600);
}
// The skip link moves the focus: its address would be read as another screen.
$(".saltar").onclick = (e) => {
  e.preventDefault();
  enfocar("h1");
};
// The usual undo of a computer, so the notice need not be tabbed to.
document.addEventListener("keydown", (e) => {
  const deshacer = $("#deshacer");
  if (e.key !== "z" || !(e.ctrlKey || e.metaKey) || e.shiftKey) return;
  if (!deshacer || cajon.open || e.target.matches("input[type=search]")) return;
  e.preventDefault();
  deshacer.click();
});
// Closing gives the focus back to what opened it, unless that was drawn again.
cajon.addEventListener("close", () => {
  if (!document.activeElement.closest("#contenido, #mandos, #aviso")) volver();
});
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-hacer]");
  if (el) {
    pulsado = marcaDe(el) ?? pulsado;
    HACER[el.dataset.hacer]?.(el);
  }
  // A tap that misses closes a drawer to read, never one half filled in.
  else if (e.target === cajon && !$("footer", cajon)) cajon.close();
  else if (e.target.closest("dialog a")) cajon.close();
});
document.addEventListener("change", (e) => {
  const el = e.target.closest("[data-hacer-cambio]");
  if (!el) return;
  pulsado = marcaDe(el) ?? pulsado;
  CAMBIAR[el.dataset.hacerCambio](el);
});
document.addEventListener("input", (e) => {
  if (e.target.id !== "buscar") return;
  estado.inventario.busca = e.target.value;
  listar();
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
  if (cual() === "sistema") {
    $("#medidas").innerHTML = medidas();
    $("#letras").innerHTML = letras();
  }
});
escritorio.addEventListener("change", () => repintar());
addEventListener("hashchange", ir);
pintar();
document.title = `${PANTALLAS[cual()].titulo}, Stoky`;
