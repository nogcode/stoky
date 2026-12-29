/** Navigation, state and undo. Every change goes through `cambiar`, which can take it back. */
(() => {
  const { icono } = ICONOS;
  const { simbolos, suelo, reparto } = BALDOSA;
  const { cuanto, quedan, falta, cantidadPaso, boton } = PIEZAS;
  const $ = (que, en = document) => en.querySelector(que);
  const copia = (x) => structuredClone(x);
  const ancha = matchMedia("(min-width: 1024px)");

  const e = {
    ...copia(STOKY),
    busca: "",
    orden: "falta",
    carro: STOKY.lista.items.filter((i) => i.comprado).map((i) => i.id),
    apuntados: new Set(),
    grupo: {},
    puesta: null,
    get ancha() {
      return ancha.matches;
    },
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

  function pintar() {
    const foco = document.activeElement?.dataset?.foco;
    const seleccion = foco && document.activeElement.selectionStart;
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
    if (foco) {
      const mismo = document.querySelector(
        `[data-foco="${CSS.escape(foco)}"]:not(:disabled)`,
      );
      (mismo ?? $("h1")).focus({ preventScroll: true });
      if (mismo?.type === "search")
        mismo.setSelectionRange(seleccion, seleccion);
    }
    e.puesta = null;
    if (ruta === "sistema") medirColores();
  }

  function ir() {
    const pedida = location.hash.slice(1);
    if (pedida === "contenido") return main.focus();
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
    if (dialogo.open) dialogo.close();
    pintar();
    if (vista) return;
    scrollTo(0, 0);
    if (!primera) $("h1").focus({ preventScroll: true });
  }

  /* ------------------------------------------------------ change and undo */
  let espera;
  function avisar(texto, deshacer) {
    clearTimeout(espera);
    const caja = $(".avisos");
    caja.innerHTML = `<div class="aviso"><p>${texto}</p>${deshacer ? boton("en-aviso", "Deshacer", "deshacer") : ""}</div>`;
    const quitar = () => (caja.innerHTML = "");
    if (deshacer)
      $("button", caja).onclick = () => {
        quitar();
        deshacer();
      };
    espera = setTimeout(quitar, 10000);
  }

  function cambiar(texto, hacer) {
    const antes = {
      productos: copia(e.productos),
      lista: copia(e.lista),
      ticket: copia(e.ticket),
      carro: [...e.carro],
      apuntados: new Set(e.apuntados),
    };
    hacer();
    pintar();
    avisar(texto, () => {
      Object.assign(e, antes);
      pintar();
    });
  }

  const producto = (id) => e.productos.find((p) => p.id === id);
  const redondo = (x) => Math.round(x * 100) / 100;

  function mover(id, cantidad) {
    const p = producto(id);
    const cuanta = Math.abs(cantidad);
    cambiar(
      `${cantidad > 0 ? "Añadiste" : "Usaste"} ${cuanto(cuanta, p)} de «${p.nombre}»`,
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
      signo > 0 ? "Añadir stock" : "Apuntar consumo",
      `<form data-mover="${signo}"><p>${signo > 0 ? "Elige el producto y di cuánto añades." : "Elige el producto y di cuánto has usado."}</p>
      <div class="campo"><label for="d-que">Producto</label><div class="elige"><select id="d-que" name="id">${e.productos.map((p) => `<option value="${p.id}"${signo < 0 && p.stock <= 0 ? " disabled" : ""}>${p.nombre}, ${quedan(p).replace("Q", "q")}</option>`).join("")}</select>${icono("abrir")}</div></div>
      <div class="campo"><label for="d-cuanto">${signo > 0 ? "Cantidad" : "Cantidad usada"}</label><input id="d-cuanto" name="cantidad" type="number" min="0.1" step="0.1" value="1" required inputmode="decimal" aria-describedby="d-error" /><p class="error" id="d-error" role="alert"></p></div>
      <div class="pie">${boton("segunda", "Cancelar", null, 'data-hacer="cerrar"')}<button class="boton primaria"><span>${signo > 0 ? "Añadir stock" : "Apuntar consumo"}</span></button></div></form>`,
    );

  const opcion = (que, id, dentro, elegida) =>
    `<label class="opcion"><input type="radio" name="${que}" value="${id}"${elegida ? " checked" : ""} /><span class="caja-opcion">${dentro}</span></label>`;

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
          .map(([id, t]) => opcion("tema", id, t, estado.tema === id))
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
      <nav class="lista-enlaces" aria-label="Tu cuenta"><a href="#cocina">${icono("cocina")}Pantalla de cocina</a><button type="button" data-hacer="config">${icono("ajustes")}Configuración</button><a href="#sistema">${icono("inventario")}Hoja del sistema</a></nav>
      <h3>Apariencia</h3>${apariencia("cuenta")}`,
    );

  /* ---------------------------------------------------------------- hands */
  const HACER = {
    poner: ({ id }) => mover(id, 1),
    quitar: ({ id }) => mover(id, -cantidadPaso(producto(id))),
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
    },
    escanear: () =>
      abrir(
        "Escanear",
        `<form data-codigo><p>No hay cámara disponible. Escribe el código de barras.</p><div class="campo"><label for="codigo">Código de barras</label><input id="codigo" name="codigo" inputmode="numeric" required autofocus /></div><div class="pie">${boton("segunda", "Cancelar", null, 'data-hacer="cerrar"')}<button class="boton primaria"><span>Buscar</span></button></div></form>`,
      ),
    foto: () => abrir("Foto del ticket", PANTALLAS.papel(e.ticket)),
    apuntar: ({ id }) =>
      cambiar(`Añadiste «${producto(id).nombre}» a la lista`, () =>
        e.apuntados.add(id),
      ),
    elegir: ({ i, nombre }) => resolver(i, nombre),
    aplicar: () => {
      const q = e.ticket.lineas.findIndex((l) => !l.producto);
      if (q < 0) return avisar("Ticket añadido al inventario");
      const linea = $(`#l-${q}`);
      avisar(`Antes falta revisar «${e.ticket.lineas[q].nombre}».`);
      linea.scrollIntoView({ block: "center" });
      $(".resolver button, .resolver input", linea).focus({
        preventScroll: true,
      });
    },
    corregir: ({ i }) => {
      const l = e.ticket.lineas[i];
      abrir(
        "Corregir la línea",
        `<form data-corregir="${i}"><div class="campo"><label for="c-nombre">Producto</label><input id="c-nombre" name="nombre" required value="${l.nombre}" /></div><div class="campo"><label for="c-precio">Importe</label><input id="c-precio" name="precio" value="${l.precio}" aria-describedby="c-ayuda" /><p class="ayuda" id="c-ayuda">Lo que costó la línea entera, no cada unidad.</p></div><div class="pie">${boton("segunda", "Cancelar", null, 'data-hacer="cerrar"')}<button class="boton primaria"><span>Guardar corrección</span></button></div></form>`,
      );
    },
  };

  function resolver(i, nombre) {
    cambiar(`«${e.ticket.lineas[i].nombre}» es «${nombre}»`, () => {
      Object.assign(e.ticket.lineas[i], {
        estado: "confirmado",
        producto: nombre,
      });
      e.puesta = {
        ticket: e.ticket.lineas.filter((l) => l.producto).length - 1,
      };
    });
  }

  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-hacer]");
    if (el?.matches("button")) HACER[el.dataset.hacer]?.(el.dataset);
    else if (ev.target === dialogo) dialogo.close();
    else if (ev.target.closest(".cuenta")) cuenta();
  });

  document.addEventListener("change", (ev) => {
    const { target } = ev;
    if (target.dataset.hacer === "marcar") {
      const { id } = target.dataset;
      const it = e.lista.items.find((x) => x.id === id);
      const listo = target.checked;
      cambiar(
        listo
          ? `Marcaste «${it.nombre}» como comprado`
          : `Devolviste «${it.nombre}» a la lista`,
        () => {
          e.lista.items.find((x) => x.id === id).comprado = listo;
          e.carro = listo ? [...e.carro, id] : e.carro.filter((x) => x !== id);
          if (listo) e.puesta = { compra: e.carro.length - 1 };
        },
      );
    } else if (target.id === "orden") {
      e.orden = target.value;
      pintar();
    } else if (target.closest(".apariencia"))
      Ajustes.aplicar({ [target.name]: target.value });
  });

  document.addEventListener("input", (ev) => {
    if (ev.target.id !== "busca") return;
    e.busca = ev.target.value;
    pintar();
  });

  document.addEventListener("submit", (ev) => {
    const f = ev.target;
    ev.preventDefault();
    const datos = Object.fromEntries(new FormData(f));
    if (f.dataset.mover) {
      const p = producto(datos.id);
      const q = Number(datos.cantidad);
      if (f.dataset.mover < 0 && q > p.stock) {
        $(".error", f).textContent =
          `No hay tanto. Solo quedan ${cuanto(p.stock, p)}. Escribe esa cantidad o menos.`;
        $("#d-cuanto").setAttribute("aria-invalid", "true");
        return $("#d-cuanto").focus();
      }
      dialogo.close();
      mover(datos.id, q * f.dataset.mover);
    } else if (f.dataset.crear) resolver(f.dataset.crear, datos.nombre);
    else if (f.dataset.corregir) {
      dialogo.close();
      cambiar(`Corregiste «${datos.nombre}»`, () =>
        Object.assign(e.ticket.lineas[f.dataset.corregir], datos),
      );
    } else if (f.matches("[data-codigo]")) {
      dialogo.close();
      avisar(`Escaneaste el código ${PIEZAS.seguro(datos.codigo)}`);
    }
  });

  document.addEventListener("ajustes", () => {
    for (const f of document.querySelectorAll(".apariencia"))
      for (const que of ["tema", "paleta", "tipografia"])
        f.elements[que].value = Ajustes.estado[que];
    medirColores();
  });

  document.body.insertAdjacentHTML("afterbegin", simbolos());
  $(".cuenta").innerHTML =
    `<span aria-hidden="true">${e.persona.inicial}</span>`;
  $(".cuenta").setAttribute("aria-label", `Tu cuenta: ${e.persona.nombre}`);
  ancha.addEventListener("change", () => ruta && pintar());
  addEventListener("hashchange", ir);
  ir();
})();
