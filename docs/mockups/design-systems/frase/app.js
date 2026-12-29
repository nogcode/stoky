/** Moving about, and what every press does. */
const main = $("#main");
let actual = null;

$("#cuenta").innerHTML =
  `<span aria-hidden="true">${esc(window.STOKY.persona.inicial)}</span>`;
$("#cuenta").setAttribute(
  "aria-label",
  `Tu cuenta: ${window.STOKY.persona.nombre}`,
);

/* ---- How much fits ----
   Widths are counted in the reader's own letters and not in pixels: a desktop
   with the text at 200% gets the order of a phone. A media query cannot do it,
   it never sees the size of the root. */
function medir() {
  const root = document.documentElement;
  const letras =
    innerWidth / Number.parseFloat(getComputedStyle(root).fontSize);
  root.dataset.ancho =
    letras < 17
      ? "movil estrecho letra-grande"
      : letras < 22
        ? "movil estrecho"
        : letras < 43.75
          ? "movil"
          : letras < 68.75
            ? "tablet"
            : "tablet escritorio";
  // The bar and the notice are as tall as their words, and what goes under them
  // is told how tall that is. A bar that takes a quarter of the window goes with
  // the page.
  const alto = $("#tira").offsetHeight;
  root.style.setProperty("--tira", `${alto}px`);
  root.style.setProperty("--aviso", `${$("#aviso").offsetHeight}px`);
  root.dataset.tira = alto > innerHeight / 4 ? "suelta" : "fija";
}
const observador = new ResizeObserver(medir);
observador.observe($("#tira"));
observador.observe($("#aviso"));
addEventListener("resize", medir);
medir();

const accion = ([texto, que], clase = "") =>
  boton(texto, { clase, "data-hacer": que });

function pintarTitulo(antes) {
  const s = PANTALLAS[actual];
  const t = s.titulo();
  $("#h1").innerHTML = dicho(t, antes);
  s.dicho = t;
}

function pintar(foco) {
  const s = PANTALLAS[actual];
  main.className = `p-${actual}`;
  main.innerHTML = `<div class="cabeza"><h1 id="h1" tabindex="-1"></h1>${s.otra ? `<div class="otra">${accion(s.otra, "segundo")}</div>` : ""}</div>${s.cuerpo()}`;
  pintarTitulo();
  $("#accion").innerHTML = s.accion
    ? `${accion(s.accion)}${accion(s.otra, "segundo")}`
    : "";
  document.body.dataset.accion = s.accion ? "si" : "no";
  document.title = `${s.documento ?? s.nombre} · Stoky`;
  for (const a of $$("#tira nav a"))
    if (a.hash === `#${actual}`) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  s.alMontar?.(main);
  if (foco) $("#h1").focus();
}

function ir() {
  const id = location.hash.slice(1);
  if (!PANTALLAS[id]) {
    if (!actual) location.replace("#inventario");
    return;
  }
  const primera = actual === null;
  actual = id;
  cerrarAviso();
  if ($("#dialogo").open) $("#dialogo").close();
  pintar(!primera);
  window.scrollTo(0, 0);
}
addEventListener("hashchange", ir);

/* ---- What the buttons open ---- */
const opcionesProducto = () =>
  [...E.productos].sort(porNombre).map((p) => [p.id, p.nombre]);

function formularioStock(signo) {
  const anadir = signo > 0;
  abrir(
    anadir ? "Añadir existencias" : "Apuntar consumo",
    `${seleccion("f-producto", "Producto", opcionesProducto(), "leche")}
     ${campo("f-cantidad", anadir ? "Cantidad" : "Cantidad usada", { pista: "Un número, en la unidad del producto. Por ejemplo: 2.", inputmode: "decimal", autocomplete: "off" })}
     <div class="teclas"><button class="boton" type="submit"><span>${anadir ? "Añadir existencias" : "Apuntar consumo"}</span></button>${boton("Cancelar", { clase: "llano", "data-cerrar": true })}</div>`,
    (d) => {
      const p = producto($("#f-producto", d).value);
      const cantidad = $("#f-cantidad", d);
      const n = Number(cantidad.value.trim().replace(",", "."));
      if (!(n > 0)) {
        fallo(cantidad, "Escribe un número mayor que cero, por ejemplo 2.");
        return false;
      }
      if (!anadir && n > p.stock) {
        fallo(
          cantidad,
          `No hay tanto. De este producto solo ${G.uno(p.stock, p) ? "queda" : "quedan"} ${G.di(p.stock, p)}.`,
        );
        return false;
      }
      const antes = p.stock;
      sumar(p, signo * n);
      pintar();
      avisar(
        `Has ${anadir ? "añadido" : "apuntado"} ${G.di(n, p)} de «${p.nombre}».`,
        () => {
          p.stock = antes;
          pintar();
        },
      );
      return true;
    },
  );
}

const HACER = {
  anadir: () => formularioStock(1),
  consumir: () => formularioStock(-1),
  subir: () =>
    abrir(
      "Subir un ticket",
      `<div class="campo"><label for="f-foto">Foto del ticket</label><p class="pista" id="f-foto-pista">Vale cualquier foto hecha con el móvil.</p><input id="f-foto" type="file" accept="image/*" aria-describedby="f-foto-pista"></div>
       <div class="teclas"><button class="boton" type="submit"><span>Enviar ticket</span></button>${boton("Cancelar", { clase: "llano", "data-cerrar": true })}</div>`,
      (d) => {
        if ($("#f-foto", d).files.length) {
          location.hash = "#ticket";
          return true;
        }
        fallo($("#f-foto", d), "Falta la foto. Elige una del ticket.");
        return false;
      },
    ),
  escanear: () =>
    abrir(
      "Escanear",
      `<p>No hay cámara disponible. Escribe el código de barras.</p>
       ${campo("f-codigo", "Código de barras", { inputmode: "numeric", autocomplete: "off", pista: "Los números que hay debajo de las barras." })}
       <div class="teclas"><button class="boton" type="submit"><span>Buscar</span></button>${boton("Cancelar", { clase: "llano", "data-cerrar": true })}</div>`,
      (d) => {
        if (/^\d{8,14}$/.test($("#f-codigo", d).value.trim())) {
          avisar("Código guardado. Se buscará cuando haya conexión.");
          return true;
        }
        fallo(
          $("#f-codigo", d),
          "Escribe el código entero: tiene entre 8 y 14 números, sin letras.",
        );
        return false;
      },
    ),
  apuntar: () =>
    abrir(
      "Añadir un producto",
      `${seleccion("f-producto", "Producto", opcionesProducto(), "arroz")}
       <div class="teclas"><button class="boton" type="submit"><span>Añadir a la lista</span></button>${boton("Cancelar", { clase: "llano", "data-cerrar": true })}</div>`,
      (d) => {
        apuntar(producto($("#f-producto", d).value));
        pintar();
      },
    ),
  foto: () =>
    abrir(
      "Foto del ticket",
      `<p>En este prototipo no hay foto. Esto es lo que se ha leído en ella:</p><ul role="list" class="leido">${E.lineas.map((l) => `<li>${esc(l.leido)}, ${esc(l.precio)}</li>`).join("")}</ul>`,
    ),
  aplicar() {
    if (E.lineas.some(pendiente)) {
      avisar(
        `Antes de añadirlo, ${E.lineas.filter(pendiente).length === 1 ? "queda 1 producto" : "quedan 2 productos"} por revisar.`,
      );
      $(".linea-ticket .boton")?.focus();
      return;
    }
    if (E.aplicado) {
      avisar("Este ticket ya estaba en el inventario.");
      return;
    }
    const poner = (aplicado) => {
      E.aplicado = aplicado;
      pintarTitulo(PANTALLAS.ticket.dicho);
    };
    poner(true);
    avisar("Ticket añadido al inventario.", () => poner(false));
  },
};

function apuntar(p) {
  if (E.lista.some((i) => i.id === p.id)) {
    avisar(`${p.nombre} ya está en la lista.`);
    return;
  }
  const n = Math.max(1, (p.minimo ?? 1) - p.stock);
  E.lista.unshift({
    id: p.id,
    nombre: p.nombre,
    cantidad:
      G.di(n, p) +
      (p.unidad === "unidad" ? (n === 1 ? " unidad" : " unidades") : ""),
    tienda: null,
    mejor: null,
    comprado: false,
  });
  avisar(`${p.nombre}, en la lista.`, () => {
    E.lista = E.lista.filter((i) => i.id !== p.id);
    pintar();
  });
}

function abrirProducto(p) {
  const f = G.frase(p);
  abrir(
    p.nombre,
    `<p class="ficha">${p.marca ? `Es de ${esc(p.marca)} y` : "No tiene marca y"} está en ${esc(p.categoria)}. ${esc(G.May(`${f.lugar} ${f.verbo}`.trim()))} ${f.cifra} ${dicho(f.primera[0] === "." ? [] : f.primera)} ${f.segunda ? dicho(f.segunda) : ""}</p>
     <div class="teclas">${boton("Añadir a la lista", { "data-a-lista": true })}${boton("Cerrar", { clase: "llano", "data-cerrar": true })}</div>`,
  );
  $("[data-a-lista]").addEventListener("click", () => {
    $("#dialogo").close();
    apuntar(p);
  });
}

$("#cuenta").addEventListener("click", () => {
  abrir(
    `Cuenta de ${window.STOKY.persona.nombre}`,
    `<p>${esc(window.STOKY.hogar)}</p>
     <nav class="cuenta-ir" aria-label="Tu cuenta"><a href="#cocina">Cocina</a><a href="#sistema">Hoja del sistema</a><button type="button" id="configuracion">Configuración</button></nav>
     <h3>Apariencia</h3>${apariencia("menu")}`,
  );
  $("#configuracion").addEventListener("click", () => {
    $("#dialogo").close();
    avisar("Configuración no se ha dibujado en este prototipo.");
  });
});

/* ---- Presses, all of them ---- */
document.addEventListener("click", (e) => {
  const en = (s) => e.target.closest(s);
  const nombre = en('a[href^="#producto-"]');
  if (nombre) {
    e.preventDefault();
    abrirProducto(producto(nombre.hash.slice("#producto-".length)));
    return;
  }
  if (en(".salto")) {
    e.preventDefault();
    $("#h1").focus();
    return;
  }
  const orden = en("[data-orden]");
  if (orden) E.orden = orden.dataset.orden;
  const lugar = en('a[href^="#"]');
  if (lugar && lugar.hash === `#${actual}` && $("#dialogo").open)
    $("#dialogo").close();

  const hacer = en("[data-hacer]");
  if (hacer) HACER[hacer.dataset.hacer]();

  const vista = en("[data-vista]");
  if (vista && PANTALLAS[actual].nombre.toLowerCase() in E.vista) {
    E.vista[actual] = vista.dataset.vista;
    pintar();
    $(`[data-vista="${vista.dataset.vista}"]`).focus();
  }
  if (en("[data-limpiar]")) {
    E.busca = "";
    pintar();
    $("#busca").focus();
  }

  const tecla = en("[data-paso]");
  if (tecla) {
    const li = tecla.closest(".frase");
    const p = producto(li.dataset.id);
    if (tecla.getAttribute("aria-disabled") === "true") {
      decir(`${p.nombre}: ya no queda nada que quitar.`);
      return;
    }
    const antes = { ...p };
    sumar(p, tecla.dataset.paso * paso(p));
    cambiarFila(li, p, antes);
    decir(G.entera(p));
  }
  const cifra = en("button.cifra");
  if (cifra) escribirCifra(cifra.closest(".frase"));

  const linea = en(".linea-ticket");
  if (linea) {
    const i = Number(linea.dataset.i);
    const l = E.lineas[i];
    const resolver = (nombreProducto) => {
      const era = { ...l };
      const repintar = (nueva) => {
        $("#lista").innerHTML = cuerpoTicket(nueva);
        pintarTitulo(PANTALLAS.ticket.dicho);
      };
      Object.assign(l, { estado: "confirmado", producto: nombreProducto });
      repintar(i);
      $("#h1").focus();
      avisar(`${l.nombre}, confirmado.`, () => {
        E.lineas[i] = era;
        repintar();
      });
    };
    if (en("[data-elegir]")) resolver(en("[data-elegir]").dataset.elegir);
    if (en("[data-crear]"))
      abrir(
        "Crear producto",
        `${campo("f-nombre", "Nombre del producto", { pista: "Cómo lo llamáis en casa.", value: l.nombre })}<div class="teclas"><button class="boton" type="submit"><span>Crear producto</span></button>${boton("Cancelar", { clase: "llano", "data-cerrar": true })}</div>`,
        (d) => {
          const v = $("#f-nombre", d).value.trim();
          if (!v) {
            fallo($("#f-nombre", d), "Escribe un nombre para el producto.");
            return false;
          }
          resolver(v);
          return true;
        },
      );
    if (en("[data-corregir]"))
      abrir(
        "Corregir la línea",
        `${campo("f-nombre", "Producto", { value: l.nombre })}${campo("f-importe", "Importe", { value: l.precio, pista: "Lo que costó la línea entera, en euros." })}<div class="teclas"><button class="boton" type="submit"><span>Guardar corrección</span></button>${boton("Cancelar", { clase: "llano", "data-cerrar": true })}</div>`,
        (d) => {
          const nombre = $("#f-nombre", d);
          const importe = $("#f-importe", d);
          bienEscrito(nombre);
          bienEscrito(importe);
          const euros = importe.value.trim().replace(/\s*€$/, "");
          const vale = /^\d+([.,]\d{1,2})?$/.test(euros);
          // Both are said; the focus ends on the first one that is wrong.
          if (!vale)
            fallo(importe, "Escribe el importe en euros, por ejemplo 1,85.");
          if (!nombre.value.trim())
            fallo(nombre, "Escribe el nombre del producto.");
          if (!vale || !nombre.value.trim()) return false;
          const era = { ...l };
          const precio = `${Number(euros.replace(",", ".")).toFixed(2).replace(".", ",")} €`;
          Object.assign(l, { nombre: nombre.value.trim(), precio });
          $("#lista").innerHTML = cuerpoTicket();
          avisar(`Línea corregida: ${l.nombre}, ${l.precio}.`, () => {
            Object.assign(l, era);
            $("#lista").innerHTML = cuerpoTicket();
          });
          return true;
        },
      );
  }

  const cocina = en(".linea-cocina .boton");
  if (cocina) {
    const p = producto(cocina.closest("li").dataset.id);
    const era = p.stock;
    const de = huella(cocina);
    const repintar = (nueva) => {
      const y = window.scrollY;
      $("#lista").innerHTML = cuerpoCocina(nueva);
      pintarTitulo(PANTALLAS.cocina.dicho);
      window.scrollTo(0, y);
      // Its own button, what took its place, or the title: never the button of
      // another thing, which a second press would use up.
      (
        $(de) ??
        (E.apuntados.has(p.id) && !cocina.matches("[data-usar]")
          ? $(`[data-id="${p.id}"] .apuntado`)
          : $("#h1"))
      ).focus({ preventScroll: true });
    };
    if (cocina.matches("[data-usar]")) {
      const n = Math.min(paso(p), p.stock);
      sumar(p, -n);
      avisar(
        `${p.nombre}, ${p.stock > 0 ? `${G.uno(p.stock, p) ? "queda" : "quedan"} ${G.di(p.stock, p)}` : "ya no queda nada"}.`,
        () => {
          p.stock = era;
          repintar();
        },
      );
    } else {
      E.apuntados.add(p.id);
      avisar(`${p.nombre}, en la lista.`, () => {
        E.apuntados.delete(p.id);
        repintar();
      });
    }
    repintar(p.id);
  }
});

document.addEventListener("change", (e) => {
  const { ajuste } = e.target.dataset;
  if (ajuste) window.Ajustes.aplicar({ [ajuste]: e.target.value });

  const li = e.target.closest(".articulo");
  if (!li || actual !== "compra") return;
  const i = E.lista.find((x) => x.id === li.dataset.id);
  // It stays where it is, as in the inventory: a list that moves up under the
  // finger gets the next thing ticked by a hand that shakes. It goes to "En el
  // carro" when the list is opened again.
  const poner = (comprado) => {
    i.comprado = comprado;
    e.target.checked = comprado;
    $(".va", li).innerHTML = donde(i, true);
    pintarTitulo(PANTALLAS.compra.dicho);
  };
  poner(e.target.checked);
  avisar(
    i.comprado
      ? `${i.nombre}, en el carro.`
      : `${i.nombre}, otra vez en la lista.`,
    () => poner(!i.comprado),
  );
});

document.addEventListener("ajustes", () => {
  for (const r of $$("[data-ajuste]"))
    r.checked = window.Ajustes.estado[r.dataset.ajuste] === r.value;
});
document.addEventListener("existencias", () => {
  if (actual === "inventario") pintarTitulo(PANTALLAS.inventario.dicho);
});

ir();
