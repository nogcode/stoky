/** Navigation, state and undo. Every change goes through `cambiar`, which can take it back. */
(() => {
  const { icono } = ICONOS;
  const { simbolos, suelo, reparto } = BALDOSA;
  const {
    cuanto,
    quedan,
    falta,
    suelo: cuantoHay,
    cantidadPaso,
    enLetra,
    palabras,
    seguro,
    boton,
  } = PIEZAS;
  const $ = (que, en = document) => en.querySelector(que);
  const copia = (x) => structuredClone(x);
  const raiz = document.documentElement;
  /** Room for the table: letters across, like the container queries in the CSS. */
  const cabeTabla = () =>
    raiz.clientWidth >= 64 * parseFloat(getComputedStyle(raiz).fontSize);

  const datos = copia(STOKY);
  const e = {
    ...datos,
    productos: datos.productos.map(enLetra),
    lista: {
      ...datos.lista,
      items: datos.lista.items.map((i) => ({
        ...i,
        cantidad: palabras(i.cantidad),
        mejor: i.mejor && { ...i.mejor, precio: palabras(i.mejor.precio) },
      })),
    },
    ticket: {
      ...datos.ticket,
      lineas: datos.ticket.lineas.map((l) => ({
        ...l,
        nombre: palabras(l.nombre),
      })),
    },
    busca: "",
    orden: "falta",
    carro: new Set(),
    apuntados: new Set(),
    grupo: {},
    cocina: new Set(),
    puesta: null,
    ancha: cabeTabla(),
  };

  const DESTINOS = [
    ["inicio", "Inicio", "inicio"],
    ["compra", "Compra", "compra"],
    ["inventario", "Inventario", "inventario"],
    ["ticket", "Tickets", "tickets"],
    ["cocina", "Cocina", "cocina"],
  ];

  let ruta = "";
  const main = $("main");
  const dialogo = $("dialog");

  const enfocable = (clave) => $(`[data-foco="${CSS.escape(clave)}"]`);

  function pintar() {
    const activo = document.activeElement;
    const foco = activo?.dataset?.foco;
    const habia = activo !== document.body && !dialogo.contains(activo);
    const claves = [...main.querySelectorAll("[data-foco]")].map(
      (el) => el.dataset.foco,
    );
    const { titulo, html, seccion, accion } = PANTALLAS[ruta](e);
    main.innerHTML = html;
    document.title = `${titulo} | Stoky`;
    const aqui = seccion ?? ruta;
    document.body.dataset.pantalla = aqui;
    $(".destinos").innerHTML = DESTINOS.map(
      ([id, texto, dibujo]) =>
        `<a href="#${id}" class="${id}"${id === aqui ? ' aria-current="page"' : ""}>${icono(dibujo)}<span>${texto}</span></a>`,
    ).join("");
    $(".banda").innerHTML = suelo(aqui);
    // Where a screen has no action of its own the floor goes on.
    $(".accion").innerHTML = accion ?? suelo(aqui);
    $(".accion").classList.toggle("sin", !accion);
    if (habia) {
      const mismo = foco && enfocable(foco);
      // Its control is gone: the next one that is left, or the one before.
      const i = claves.indexOf(foco);
      const otro =
        i >= 0 &&
        [...claves.slice(i + 1), ...claves.slice(0, i).reverse()]
          .map(enfocable)
          .find(Boolean);
      if (mismo) mismo.focus({ preventScroll: true });
      else (otro || $("h1")).focus();
    }
    e.puesta = null;
    if (ruta === "sistema") medirColores();
  }

  function ir() {
    const pedida = location.hash.slice(1);
    const nueva =
      Object.hasOwn(PANTALLAS, pedida) &&
      !["papel", "listado", "nueva"].includes(pedida)
        ? pedida
        : "inicio";
    if (nueva === ruta) return;
    const primera = ruta === "";
    // Between two views of one section the focus stays on the switch.
    const vista = !primera && nueva.split("-")[0] === ruta.split("-")[0];
    ruta = nueva;
    e.grupo = Object.fromEntries(e.productos.map((p) => [p.id, falta(p)]));
    e.carro = new Set(e.lista.items.filter((i) => i.comprado).map((i) => i.id));
    e.cocina = new Set(
      e.productos
        .filter((p) => p.stock > 0 && p.caducaEn !== null)
        .map((p) => p.id),
    );
    if (dialogo.open) dialogo.close();
    pintar();
    if (vista) return;
    scrollTo(0, 0);
    if (!primera) $("h1").focus({ preventScroll: true });
  }

  /* ------------------------------------------------------ change and undo */
  /** Heard, not seen, and without moving the focus. */
  const decir = (texto) => ($(".voz").innerHTML = `<p>${texto}</p>`);

  const quitarAviso = () => {
    const dentro = $(".avisos").contains(document.activeElement);
    $(".avisos").innerHTML = "";
    if (dentro) $("h1").focus();
  };
  const medirAviso = () =>
    raiz.style.setProperty("--aviso", `${$(".avisos").offsetHeight}px`);
  /** Stays until the next one or until it is closed: nobody reads against a clock. */
  function avisar(texto, deshacer) {
    $(".avisos").innerHTML =
      `<section class="aviso" aria-label="Último cambio"><p>${texto}</p>${deshacer ? boton("en-aviso", `${deshacer} <kbd>Control + Z</kbd>`, "deshacer", 'data-hacer="deshacer" aria-keyshortcuts="Control+Z Meta+Z"') : ""}<button type="button" class="boton icono-solo cerrar-aviso" data-hacer="quitar-aviso" aria-label="Cerrar el aviso">${icono("cerrar")}</button></section>`;
    decir(texto);
    // It has just come up over the page: not on top of what was pressed.
    medirAviso();
    const activo = document.activeElement;
    if (main.contains(activo)) activo.scrollIntoView({ block: "nearest" });
  }

  const hechos = [];
  function cambiar(texto, hacer) {
    const foco = document.activeElement?.dataset?.foco;
    hechos.push({
      texto,
      foco,
      antes: {
        productos: copia(e.productos),
        lista: copia(e.lista),
        ticket: copia(e.ticket),
        carro: new Set(e.carro),
        apuntados: new Set(e.apuntados),
      },
    });
    hacer();
    pintar();
    avisar(typeof texto === "function" ? texto() : texto, "Deshacer");
  }
  function deshacer() {
    const ultimo = hechos.pop();
    if (!ultimo) return;
    const { antes, foco, texto } = ultimo;
    Object.assign(e, antes);
    pintar();
    const que = typeof texto === "function" ? texto(true) : texto;
    avisar(`Deshecho: ${que}`, hechos.length ? "Deshacer el anterior" : "");
    // Back to where the change was made, which is what somebody checks next.
    ((foco && enfocable(foco)) || $("h1")).focus();
  }

  const producto = (id) => e.productos.find((p) => p.id === id);
  const redondo = (x) => Math.round(x * 100) / 100;

  function mover(id, cantidad) {
    const p = producto(id);
    const frase = `${cantidad > 0 ? "Añadiste" : "Usaste"} ${cuanto(Math.abs(cantidad), p)} de «${p.nombre}».`;
    cambiar(
      () => `${frase} <span>Ahora hay ${cuantoHay(producto(id))}.</span>`,
      () => {
        const q = producto(id);
        q.stock = redondo(Math.max(0, q.stock + cantidad));
        const hay = Math.ceil(reparto(q.stock, q.minimo).hay);
        e.puesta = cantidad > 0 ? { id, nueva: hay - 1 } : { id, sale: hay };
      },
    );
  }

  /* -------------------------------------------------------------- dialogs */
  function abrir(titulo, cuerpo) {
    dialogo.innerHTML = `<div class="caja"><header><h2 id="dialogo-titulo">${titulo}</h2><button type="button" class="boton icono-solo" data-hacer="cerrar" aria-label="Cerrar">${icono("cerrar")}</button></header>${cuerpo}</div>`;
    dialogo.showModal();
  }

  const mover1 = (signo) => () =>
    abrir(
      signo > 0 ? "Añadir existencias" : "Apuntar consumo",
      `<form novalidate data-mover="${signo}"><p>${signo > 0 ? "Elige el producto y di cuánto añades." : "Elige el producto y di cuánto has usado."}</p>
      <div class="campo"><label for="d-que">Producto</label><div class="elige"><select id="d-que" name="id" autofocus>${e.productos.map((p) => `<option value="${p.id}"${signo < 0 && p.stock <= 0 ? " disabled" : ""}>${p.nombre}, ${quedan(p).replace("Q", "q")}</option>`).join("")}</select>${icono("abrir")}</div></div>
      <div class="campo"><label for="d-cuanto">${signo > 0 ? "Cantidad" : "Cantidad usada"}</label><input id="d-cuanto" name="cantidad" value="1" required inputmode="decimal" autocomplete="off" aria-describedby="d-cuanto-e" /><p class="error" id="d-cuanto-e" role="alert"></p></div>
      <div class="pie">${boton("segunda", "Cancelar", null, 'data-hacer="cerrar"')}<button class="boton primaria"><span>${signo > 0 ? "Añadir existencias" : "Apuntar consumo"}</span></button></div></form>`,
    );

  const opcion = (que, id, dentro, elegida) =>
    `<label class="opcion"><input type="radio" name="${que}" value="${id}"${elegida ? " checked" : ""} /><span class="caja-opcion"><span class="sitio">${icono("hecho")}</span>${dentro}</span></label>`;

  /** The three choices the owner can combine: the same controls here and on the specimen sheet. */
  window.apariencia = (donde) => {
    const { estado, sistema } = Ajustes;
    const grupo = (que, titulo, opciones) =>
      `<fieldset class="ajuste ${que}"><legend>${titulo}</legend><div>${opciones}</div></fieldset>`;
    return `<form class="apariencia" data-donde="${donde}">
      ${grupo(
        "tema",
        "Tema",
        [
          ["sistema", "El del dispositivo"],
          ["light", "Claro"],
          ["dark", "Oscuro"],
        ]
          .map(([id, t]) =>
            opcion("tema", id, `<span>${t}</span>`, estado.tema === id),
          )
          .join(""),
      )}
      ${grupo("paleta", "Paleta", sistema.paletas.map((p) => opcion("paleta", p.id, `<span>${p.nombre}</span><span class="muestra" aria-hidden="true">${p.muestra.map((c) => `<i style="background:${c}"></i>`).join("")}</span>`, estado.paleta === p.id)).join(""))}
      ${grupo("tipografia", "Tipografía", sistema.tipografias.map((t) => opcion("tipografia", t.id, `<span class="en-${t.id}">${t.nombre}</span>`, estado.tipografia === t.id)).join(""))}
    </form>`;
  };

  const cuenta = () =>
    abrir(
      "Tu cuenta",
      `<p class="quien-es"><b>${e.persona.nombre}</b><span>${e.hogar}</span></p>
      <nav class="lista-enlaces" aria-label="Tu cuenta"><a href="#cocina"${ruta === "cocina" ? ' aria-current="page"' : ""}>${icono("cocina")}Cocina</a><button type="button" data-hacer="config">${icono("ajustes")}Configuración</button><a href="#sistema">${icono("inventario")}Hoja del sistema</a></nav>
      <h3>Apariencia</h3>${apariencia("cuenta")}`,
    );

  /* ---------------------------------------------------------------- hands */
  const HACER = {
    poner: ({ id }) => mover(id, 1),
    quitar: ({ id }) =>
      producto(id).stock > 0
        ? mover(id, -cantidadPaso(producto(id)))
        : decir(`No queda nada de «${producto(id).nombre}» que quitar.`),
    deshacer,
    "quitar-aviso": quitarAviso,
    anadir: mover1(1),
    consumo: mover1(-1),
    cerrar: () => dialogo.close(),
    config: () => {
      dialogo.close();
      avisar("Configuración no está dibujada en este prototipo.");
    },
    "sin-busqueda": () => {
      e.busca = "";
      pintar();
      $("#busca").focus();
      decir(`Búsqueda quitada. ${$(".total").textContent}.`);
    },
    escanear: () =>
      abrir(
        "Escanear",
        `<form novalidate data-codigo><p>No hay cámara disponible. Escribe el código de barras.</p><div class="campo"><label for="codigo">Código de barras</label><input id="codigo" name="codigo" inputmode="numeric" autocomplete="off" required autofocus aria-describedby="codigo-e codigo-a" /><p class="error" id="codigo-e" role="alert"></p><p class="ayuda" id="codigo-a">Son los números que hay debajo de las barras.</p></div><div class="pie">${boton("segunda", "Cancelar", null, 'data-hacer="cerrar"')}<button class="boton primaria"><span>Buscar</span></button></div></form>`,
      ),
    foto: () => abrir("Foto del ticket", PANTALLAS.papel(e.ticket)),
    apuntar: ({ id }) =>
      cambiar(`Añadiste «${producto(id).nombre}» a la lista.`, () =>
        e.apuntados.add(id),
      ),
    elegir: ({ i, nombre }) => resolver(i, nombre),
    aplicar: () => {
      const q = e.ticket.lineas.findIndex((l) => !l.producto);
      if (e.ticket.puesto)
        return avisar("Este ticket ya está en el inventario.");
      if (q < 0)
        return cambiar("Añadiste el ticket al inventario.", () => {
          e.ticket.puesto = true;
        });
      avisar(`Antes falta revisar «${seguro(e.ticket.lineas[q].nombre)}».`);
      irALinea(q);
    },
    corregir: ({ i }) => {
      const l = e.ticket.lineas[i];
      abrir(
        "Corregir la línea",
        `<form novalidate data-corregir="${i}"><div class="campo"><label for="c-nombre">Producto</label><input id="c-nombre" name="nombre" required autofocus autocomplete="off" value="${seguro(l.nombre)}" aria-describedby="c-nombre-e" /><p class="error" id="c-nombre-e" role="alert"></p></div><div class="campo"><label for="c-precio">Importe</label><input id="c-precio" name="precio" required inputmode="decimal" autocomplete="off" value="${l.precio}" aria-describedby="c-precio-e c-ayuda" /><p class="error" id="c-precio-e" role="alert"></p><p class="ayuda" id="c-ayuda">Lo que costó la línea entera, no cada unidad.</p></div><div class="pie">${boton("segunda", "Cancelar", null, 'data-hacer="cerrar"')}<button class="boton primaria"><span>Guardar corrección</span></button></div></form>`,
      );
    },
  };

  function irALinea(q) {
    const linea = $(`#l-${q}`);
    linea.scrollIntoView({ block: "center" });
    $(".resolver button, .resolver input", linea).focus({
      preventScroll: true,
    });
  }

  function resolver(i, nombre) {
    const que = `«${seguro(e.ticket.lineas[i].nombre)}» es «${seguro(nombre)}».`;
    // Counted when it is said: after an undo there is one more to go.
    const frase = () => {
      const queda = e.ticket.lineas.filter((l) => !l.producto).length;
      const sigue = queda
        ? `${queda === 1 ? "Queda" : "Quedan"} ${queda} por revisar.`
        : "Todo revisado: ya puedes añadirlo al inventario.";
      return `${que} <span>${sigue}</span>`;
    };
    cambiar(frase, () => {
      Object.assign(e.ticket.lineas[i], {
        estado: "confirmado",
        producto: nombre,
      });
    });
    // On to the next one, or to what is done when there is none.
    const q = e.ticket.lineas.findIndex((l) => !l.producto);
    if (q < 0) enfocable("accion").focus();
    else irALinea(q);
  }

  /* ---------------------------------------------------------------- forms */
  const numero = (texto) =>
    /^\d+([.,]\d+)?$/.test(texto) ? Number(texto.replace(",", ".")) : NaN;
  /** What is wrong and how to put it right, or nothing. */
  const REVISA = {
    cantidad: (v, { id }, f) => {
      const p = producto(id);
      if (!(numero(v) > 0))
        return "Falta la cantidad. Escríbela con números, por ejemplo 1 o 0,5.";
      return f.dataset.mover < 0 && numero(v) > p.stock
        ? `No hay tanto. ${quedan(p).replace("Q", "Solo q")}. Escribe esa cantidad o menos.`
        : "";
    },
    codigo: (v) =>
      !v
        ? "Falta el código. Escribe los números que hay debajo de las barras."
        : /^\d{8,14}$/.test(v.replaceAll(" ", ""))
          ? ""
          : "Al código le faltan o le sobran números. Escribe todos los que hay debajo de las barras, entre 8 y 14.",
    nombre: (v) =>
      v ? "" : "Falta el nombre del producto. Por ejemplo: Servilletas.",
    precio: (v) =>
      numero(v.replace(/\s*€$/, "")) >= 0
        ? ""
        : "Falta el importe. Escríbelo con números, por ejemplo 1,85.",
  };
  const marcarError = (campo, texto) => {
    const caja = $(`#${campo.id}-e`);
    caja.innerHTML = texto && `${icono("aviso")}<span>${texto}</span>`;
    if (texto) campo.setAttribute("aria-invalid", "true");
    else campo.removeAttribute("aria-invalid");
  };
  /** Every field that is wrong says so, and the focus goes to the first. */
  function revisar(f, datos) {
    const mal = Object.keys(datos).filter((que) => {
      const texto = REVISA[que]?.(datos[que], datos, f);
      if (texto !== undefined) marcarError(f.elements[que], texto);
      return texto;
    });
    if (mal.length) f.elements[mal[0]].focus();
    return mal.length === 0;
  }

  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-hacer]");
    if (el?.matches("button")) HACER[el.dataset.hacer]?.(el.dataset);
    // A stray tap outside does not throw away what somebody was writing.
    else if (ev.target === dialogo && !$(".pie", dialogo)) dialogo.close();
    else if (ev.target.closest(".cuenta")) cuenta();
    else if (ev.target.closest(".saltar")) {
      ev.preventDefault();
      $("h1").focus();
    }
  });

  // The undo without the way to it: with a modifier, so no key alone does it.
  document.addEventListener("keydown", (ev) => {
    if (!(ev.ctrlKey || ev.metaKey) || ev.shiftKey || ev.key !== "z") return;
    if (dialogo.open || ev.target.matches("input:not([type=checkbox])")) return;
    ev.preventDefault();
    deshacer();
  });

  document.addEventListener("change", (ev) => {
    const { target } = ev;
    if (target.dataset.hacer === "marcar") {
      const { id } = target.dataset;
      const it = e.lista.items.find((x) => x.id === id);
      const listo = target.checked;
      cambiar(
        () => {
          const { items } = e.lista;
          const van = items.filter((x) => x.comprado).length;
          return `${listo ? `Marcaste «${it.nombre}» como comprado` : `Devolviste «${it.nombre}» a la lista`}. <span>Van ${van} de ${items.length}.</span>`;
        },
        () => {
          e.lista.items.find((x) => x.id === id).comprado = listo;
          e.carro.delete(id);
          if (listo) e.puesta = { compra: id };
        },
      );
    } else if (target.id === "orden") {
      e.orden = target.value;
      relistar();
      decir(`Ordenado: ${target.selectedOptions[0].text}.`);
    } else if (target.closest(".apariencia"))
      Ajustes.aplicar({ [target.name]: target.value });
  });

  /** Only the list: the field being written in is left alone, or accents break. */
  function relistar() {
    const { total, html } = PANTALLAS.listado(e);
    $(".listado").innerHTML = html;
    $(".total").textContent = total;
    return total;
  }

  let espera;
  document.addEventListener("input", (ev) => {
    const { target } = ev;
    if (target.getAttribute("aria-invalid")) marcarError(target, "");
    if (target.id !== "busca") return;
    e.busca = target.value;
    const total = relistar();
    // Said once somebody stops writing, not at every letter.
    clearTimeout(espera);
    espera = setTimeout(() => decir(`${total}.`), 700);
  });

  document.addEventListener("submit", (ev) => {
    const f = ev.target;
    ev.preventDefault();
    const datos = Object.fromEntries(
      [...new FormData(f)].map(([que, v]) => [que, v.trim()]),
    );
    if (!revisar(f, datos)) return;
    if (f.dataset.crear) return resolver(f.dataset.crear, datos.nombre);
    dialogo.close();
    if (f.dataset.mover)
      mover(datos.id, numero(datos.cantidad) * f.dataset.mover);
    else if (f.dataset.corregir)
      cambiar(`Corregiste «${seguro(datos.nombre)}».`, () =>
        Object.assign(e.ticket.lineas[f.dataset.corregir], {
          nombre: datos.nombre,
          precio: `${numero(datos.precio.replace(/\s*€$/, "")).toFixed(2).replace(".", ",")}\u00a0€`,
        }),
      );
    else avisar(`Buscaste el código ${datos.codigo}.`);
  });

  document.addEventListener("ajustes", () => {
    for (const f of document.querySelectorAll(".apariencia"))
      for (const que of ["tema", "paleta", "tipografia"])
        f.elements[que].value = Ajustes.estado[que];
    medirColores();
  });

  document.body.insertAdjacentHTML("afterbegin", simbolos());
  $(".cuenta").innerHTML =
    `<b aria-hidden="true">${e.persona.inicial}</b>Cuenta<span class="oculto"> de ${e.persona.nombre}</span>`;

  // The table or the list, when the window or the reader's letters change size.
  const medir = new ResizeObserver(() => {
    medirAviso();
    if (cabeTabla() === e.ancha) return;
    e.ancha = !e.ancha;
    pintar();
  });
  addEventListener("hashchange", ir);
  ir();
  for (const el of [raiz, $(".regla"), $(".avisos")]) medir.observe(el);
})();
