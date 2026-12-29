(() => {
  const { S, con, num, redondo, lectura, dichoStock, pinta, mueve } =
    window.Eje;
  const $ = (q, en = document) => en.querySelector(q);
  const $$ = (q, en = document) => [...en.querySelectorAll(q)];
  const producto = (id) => S.productos.find((p) => p.id === id);
  const PRIMERA = "Lo más urgente";

  /* Pieces ---------------------------------------------------------------- */

  const boton = (
    texto,
    { clase = "b", icono: i, accion, extra = "", tipo = "button" } = {},
  ) =>
    `<button type="${tipo}" class="${clase}" ${accion ? `data-accion="${accion}"` : ""} ${extra}>${i ? icono(i) : ""}<span>${texto}</span></button>`;

  const vistas = (de, nombre, opciones, elegida) =>
    `<div class="vistas" role="group" aria-label="${nombre}" data-vistas="${de}">${opciones
      .map(
        ([id, texto]) =>
          `<button type="button" data-valor="${id}" aria-pressed="${id === elegida}">${texto}</button>`,
      )
      .join("")}</div>`;

  /** The head of a stretch of axis: the flag names the line, the rest hangs.
      Heard after its heading, and as a sentence. */
  const cabeza = (linea, contenido, clase = "") =>
    `<div class="cabeza ${clase}"><div class="cuelga">${contenido}</div><p class="linea"><span class="oido">La línea es: </span><span data-linea>${linea}</span></p></div>`;

  const cuerpo = (nombre, nivel, ficha = false) => `
    <${nivel} class="nombre">${ficha ? `<button type="button" data-accion="ficha">${nombre}</button>` : nombre}</${nivel}>
    <p class="cifra"><span class="oido" data-que="antes"></span><b data-que="cifra"></b> <span data-que="unidad"></span></p>
    <span class="barra" aria-hidden="true"></span>
    <p class="dicho" data-que="dicho"></p>`;

  const META = `<p class="meta"><span data-que="lugar"></span> <span data-que="cuando"></span></p>`;

  const filaCorta = (p) =>
    `<li class="fila corta" data-id="${p.id}">${cuerpo(p.nombre, "h3", true)}
      ${META}</li>`;

  const filaStock = (p) => `
    <li class="fila stock" data-id="${p.id}">
      ${cuerpo(p.nombre, "h2", true)}
      <p class="bajo" data-que="bajo"></p>
      ${META}
      <button type="button" class="paso menos" data-paso="-1" aria-label="Quitar ${con(salto(p), p)} de «${p.nombre}»">${icono("menos")}</button>
      <button type="button" class="paso mas" data-paso="1" aria-label="Añadir ${con(salto(p), p)} de «${p.nombre}»">${icono("mas")}</button>
    </li>`;

  /** The tick is named by the thing and its amount, and described by the rest. */
  const filaCompra = (i) => {
    const [cuanto, ...unidad] = i.cantidad.split(" ");
    const de = (...partes) => partes.map((x) => `c-${i.id}-${x}`).join(" ");
    return `<li class="fila compra" data-id="${i.id}"><label>
      <input type="checkbox" aria-labelledby="${de("nombre", "cifra")}" aria-describedby="${de("dicho", "tienda", "precio")}" ${i.comprado ? "checked" : ""} />
      <span class="caja" aria-hidden="true">${icono("hecho")}</span>
      <span class="nombre" id="${de("nombre")}">${i.nombre}</span>
      <span class="cifra" id="${de("cifra")}"><b>${cuanto}</b> <span>${unidad.join(" ")}</span></span>
      <span class="barra" aria-hidden="true"></span>
      <span class="dicho" data-que="dicho" id="${de("dicho")}"></span>
      <span class="bajo" id="${de("tienda")}">${i.tienda ?? "Donde sea"}</span>
      <span class="meta" id="${de("precio")}">${i.mejor ? `Mejor precio: ${i.mejor.precio} en ${i.mejor.tienda}` : "Sin precios todavía"}</span>
    </label></li>`;
  };

  // Loose weight goes by the hundred grams, everything else by the unit.
  const salto = (p) => (Number.isInteger(p.stock) ? 1 : 0.1);

  /** Off, but still there: `disabled` would drop the focus of whoever pressed
      it, and then the next key would land on something else. */
  const apaga = (b, si) =>
    si
      ? b.setAttribute("aria-disabled", "true")
      : b.removeAttribute("aria-disabled");

  /* Screens --------------------------------------------------------------- */

  let medida = "stock";
  let orden = "urgente";

  const escaso = () =>
    S.productos
      .filter((p) => p.minimo && p.stock < p.minimo)
      .sort((a, b) => a.stock / a.minimo - b.stock / b.minimo);
  const caduca = (hasta) =>
    S.productos
      .filter((p) => p.caducaEn !== null && p.caducaEn <= hasta && p.stock > 0)
      .sort((a, b) => a.caducaEn - b.caducaEn);

  const titulo = (texto, junto = "") =>
    `<div class="titulo"><h1 tabindex="-1">${texto}</h1>${junto}</div>`;

  window.partes = {
    $,
    $$,
    boton,
    vistas,
    cabeza,
    cuerpo,
    campo,
    elige,
    avisa,
    dialogo,
  };
  const PANTALLAS = {
    inicio: {
      nombre: "Inicio",
      primaria: { texto: "Añadir existencias", icono: "mas", accion: "anadir" },
      html: () => `
        <div class="alto">${titulo("Inicio", `<p class="junto">${S.hoy.diaSemana} ${S.hoy.dia} de ${S.hoy.mes}</p>`)}
          <div class="mandos">
            ${boton("Apuntar consumo", { clase: "b b2", icono: "consumir", accion: "consumir" })}
            <a class="b b2" href="#ticket">${icono("subir")}<span>Subir un ticket</span></a>
          </div></div>
        <section class="tramo" aria-labelledby="i-acaba">
          ${cabeza("Mínimo", `<h2 id="i-acaba">Se está acabando</h2><a class="enlace" href="#compra">Ver la lista de la compra</a>`)}
          <ul class="filas" data-filas="escaso">${escaso().map(filaCorta).join("")}</ul>
        </section>
        <section class="tramo" aria-labelledby="i-caduca">
          ${cabeza("Hoy", `<h2 id="i-caduca">Caduca en los próximos 7 días</h2><a class="enlace" href="#inventario" data-medida="dias">Ver el inventario</a>`)}
          <ul class="filas" data-filas="caduca">${caduca(7).map(filaCorta).join("")}</ul>
        </section>`,
      pinta(en) {
        for (const f of $$("[data-filas=escaso] .fila", en))
          pinta(f, lectura(producto(f.dataset.id), "stock"));
        for (const f of $$("[data-filas=caduca] .fila", en))
          pinta(f, lectura(producto(f.dataset.id), "dias"));
      },
    },

    inventario: {
      nombre: "Inventario",
      primaria: { texto: "Añadir existencias", icono: "mas", accion: "anadir" },
      html: () => `
        <div class="alto">${titulo("Inventario", `<p class="junto" id="cuantos">${S.productos.length} productos</p>`)}
          <div class="filtros">
            <div class="busca">${icono("buscar")}<input class="campo" id="buscar" type="search" aria-label="Buscar en el inventario" placeholder="Buscar" autocomplete="off" /></div>
            <div class="elige"><select class="campo" id="orden" aria-label="Ordenar"><option value="urgente">${PRIMERA}</option><option value="nombre">Por nombre</option><option value="lugar">Por ubicación</option></select>${icono("abajo")}</div>
          </div></div>
        <div class="tramo">
          ${cabeza(
            "Mínimo",
            vistas(
              "medida",
              "Qué miden las barras",
              [
                ["stock", "Cantidad"],
                ["dias", "Caducidad"],
              ],
              medida,
            ),
            "fija",
          )}
          <ul class="filas" data-filas="stock">${S.productos.map(filaStock).join("")}</ul>
          <p class="vacio" id="nada" hidden></p>
        </div>`,
      pinta(en) {
        for (const f of $$(".fila.stock", en)) {
          const p = producto(f.dataset.id);
          pinta(f, lectura(p, medida));
          f.toggleAttribute(
            "data-pasado",
            medida === "stock" && p.caducaEn !== null && p.caducaEn <= 0,
          );
          apaga($(".menos", f), p.stock === 0);
        }
        $("[data-linea]", en).textContent =
          medida === "dias" ? "Hoy" : "Mínimo";
      },
      alEntrar: (en) => ordena(en),
    },

    compra: {
      nombre: "Compra",
      primaria: { texto: "Escanear", icono: "escanear", accion: "escanear" },
      html: () => `
        <div class="alto">${titulo("Compra")}</div>
          <section class="tramo" aria-labelledby="c-lista">
            ${cabeza("Mínimo", `<h2 id="c-lista">${S.lista.nombre}</h2><p class="junto" id="comprados"></p>`)}
            <ul class="filas" data-filas="pendiente"></ul>
            <p class="vacio" data-vacio="pendiente">No queda nada por comprar.</p>
            <div class="anade">${boton("Añadir un producto", { clase: "b b3", icono: "mas", accion: "apuntar" })}</div>
          </section>
          <section class="tramo" aria-labelledby="c-carro">
            ${cabeza("Mínimo", `<h2 id="c-carro">En el carro</h2>`)}
            <ul class="filas" data-filas="carro"></ul>
            <p class="vacio" data-vacio="carro">El carro está vacío.</p>
          </section>`,
      monta(en) {
        for (const i of S.lista.items)
          $(
            `[data-filas=${i.comprado ? "carro" : "pendiente"}]`,
            en,
          ).insertAdjacentHTML("beforeend", filaCompra(i));
      },
      pinta(en) {
        for (const f of $$(".fila.compra", en)) {
          const i = S.lista.items.find((x) => x.id === f.dataset.id);
          const p = producto(i.id);
          if (!p) {
            pinta(f, { d: 0, sin: true, tope: false, dicho: i.casa });
            continue;
          }
          const trae = Number(i.cantidad.split(" ")[0]);
          const stock = p.stock + (i.comprado ? trae : 0);
          pinta(f, {
            ...lectura({ ...p, stock }, "stock"),
            dicho: i.comprado
              ? `Tendrás ${num(stock)}, mínimo ${num(p.minimo)}`
              : i.casa,
          });
        }
        const n = S.lista.items.filter((i) => i.comprado).length;
        $("#comprados", en).textContent =
          `${n} de ${S.lista.items.length} comprados`;
        for (const v of $$("[data-vacio]", en))
          v.hidden =
            $(`[data-filas=${v.dataset.vacio}]`, en).children.length > 0;
      },
    },

    ticket: {
      nombre: "Revisar ticket",
      primaria: {
        texto: "Añadir al inventario",
        icono: "hecho",
        accion: "aplicar",
      },
      html: () => `
        <div class="alto">${titulo("Revisar ticket")}
          <p class="datos">${S.ticket.tienda}, ${S.ticket.fecha}. Importe total: <strong>${S.ticket.total}</strong></p>
          <div class="mandos">${boton("Ver la foto del ticket", { clase: "b b2", icono: "foto", accion: "foto" })}</div></div>
        <section class="tramo" aria-labelledby="t-lineas">
          ${cabeza("Mínimo", `<h2 id="t-lineas"></h2>`)}
          <ul class="filas" data-filas="ticket"></ul>
        </section>`,
      monta(en) {
        $("[data-filas=ticket]", en).innerHTML = S.ticket.lineas
          .map((_, n) => `<li class="fila linea-ticket" data-n="${n}"></li>`)
          .join("");
        lineas.forEach((_, n) => lineaTicket(n, en));
      },
      pinta(en) {
        const n = lineas.filter((l) => !l.hecho).length;
        $("#t-lineas", en).textContent = aplicado
          ? "Ya está en el inventario"
          : n === 0
            ? "Todo revisado"
            : `${n} ${n === 1 ? "producto pendiente" : "productos pendientes"} de revisión`;
      },
    },

    cocina: {
      nombre: "Cocina",
      html: () => `
        <div class="alto">${titulo("Cocina")}</div>
        ${[
          ["ya", "Hoy", "Usar ya", caduca(3)],
          [
            "semana",
            "Hoy",
            "Caduca esta semana",
            caduca(7).filter((p) => p.caducaEn > 3),
          ],
          ["falta", "Mínimo", "Se está acabando", escaso()],
        ]
          .map(
            ([id, linea, texto, ps]) => `
          <section class="tramo" aria-labelledby="k-${id}">
            ${cabeza(linea, `<h2 id="k-${id}">${texto}</h2>`)}
            <ul class="filas">${ps
              .map(
                (
                  p,
                ) => `<li class="fila cocina" data-id="${p.id}" data-mide="${id === "falta" ? "stock" : "dias"}">
                ${cuerpo(p.nombre, "h3")}
                ${
                  id === "falta"
                    ? boton("Añadir a la lista", {
                        clase: "b b2",
                        accion: "a-lista",
                        extra: `aria-label="Añadir a la lista: «${p.nombre}»"`,
                      })
                    : boton(`He usado ${con(salto(p), p)}`, {
                        clase: "b",
                        accion: "usar",
                        extra: `aria-label="He usado ${con(salto(p), p)} de «${p.nombre}»"`,
                      })
                }</li>`,
              )
              .join("")}</ul>
          </section>`,
          )
          .join("")}`,
      pinta(en) {
        for (const f of $$(".fila.cocina", en)) {
          const p = producto(f.dataset.id);
          const l = lectura(p, f.dataset.mide);
          if (f.dataset.mide === "dias")
            l.dicho = p.stock ? `Quedan ${con(p.stock, p)}` : "No queda nada";
          if (f.dataset.mide === "dias" && p.stock === 1)
            l.dicho = `Queda ${con(1, p)}`;
          if (p.caducaEn < 0 && f.dataset.mide === "dias")
            l.dicho = `Caducó. ${l.dicho}`;
          if (f.dataset.mide === "dias")
            l.antes =
              p.caducaEn < 0 ? "" : p.caducaEn ? "Caduca en " : "Caduca: ";
          pinta(f, l);
          const b = $("[data-accion=usar]", f);
          if (b) apaga(b, p.stock === 0);
        }
      },
    },

    sistema: {
      nombre: "Sistema de diseño",
      html: () => window.sistemaHtml(),
      monta: (en) => window.sistemaMonta(en),
      pinta() {},
    },
  };

  /* Ticket ---------------------------------------------------------------- */

  // What each line brings, read off its own printed name (1L, 12U, 1KG).
  let aplicado = false;
  const lineas = S.ticket.lineas.map((l) => ({
    ...l,
    trae: Number(l.leido.match(/(\d+)(?:L|U|KG)$/)[1]),
    hecho: l.estado === "confirmado" || l.estado === "auto",
  }));

  function lineaTicket(n, en = document) {
    const l = lineas[n];
    const fila = $(`.linea-ticket[data-n="${n}"]`, en);
    const p = l.hecho && S.productos.find((x) => x.nombre === l.producto);
    const estado = {
      confirmado: "Confirmado",
      auto: "Reconocido automáticamente",
      elegir: "¿Cuál de estos productos es?",
      nuevo: "No está entre tus productos",
    }[l.estado];
    fila.innerHTML = `
      <h3 class="nombre">${l.nombre}</h3>
      <p class="cifra"><b>${l.precio.replace(" €", "")}</b> <span>€</span></p>
      <p class="estado">${l.hecho ? icono("hecho") : icono("aviso")}${estado}</p>
      <span class="barra" aria-hidden="true"></span>
      <p class="dicho" data-que="dicho"></p>
      ${boton("Corregir", { clase: "b b3", icono: "editar", accion: "corregir", extra: `data-n="${n}" aria-label="Corregir la línea «${l.nombre}»"` })}
      <div class="hacer" ${l.hecho ? "" : `role="group" aria-label="${estado}"`}>${
        l.estado === "elegir"
          ? l.candidatos
              .map((c) =>
                boton(c, {
                  clase: "b b2",
                  accion: "elegir",
                  extra: `data-n="${n}" data-nombre="${c}"`,
                }),
              )
              .join("")
          : l.estado === "nuevo"
            ? boton("Crear producto", {
                clase: "b b2",
                icono: "mas",
                accion: "crear",
                extra: `data-n="${n}" aria-label="Crear producto: «${l.nombre}»"`,
              })
            : ""
      }</div>`;
    if (!p) {
      pinta(fila, {
        d: 0,
        sin: true,
        tope: false,
        dicho: l.hecho ? "Nuevo, sin mínimo fijado" : "",
      });
      return;
    }
    const luego = { ...p, stock: p.stock + (aplicado ? 0 : l.trae) };
    // It starts at what there is, so that the bar travels to what there will be.
    pinta(fila, lectura(p, "stock"));
    fila.getBoundingClientRect();
    const r = lectura(luego, "stock");
    pinta(fila, {
      ...r,
      dicho: `${aplicado ? "Ahora hay" : "Tendrás"} ${con(luego.stock, p)}`,
    });
  }

  /** Changes a line, says so and can put it back as it was. */
  function cambiaLinea(n, cambios, texto) {
    const antes = { ...lineas[n] };
    const pon = (l) => {
      Object.assign(lineas[n], l);
      lineaTicket(n);
      PANTALLAS.ticket.pinta($("#p-ticket"));
      // The row is drawn again, and with it the button this began in: the sheet
      // would give the focus back to one that is no longer there.
      const fila = $(`.linea-ticket[data-n="${n}"]`);
      origen = lineas[n].hecho ? $(".b3", fila) : $(".hacer button", fila);
      const d = $("#dialogo");
      if (d.open)
        d.addEventListener("close", () => origen.focus(), { once: true });
      else origen.focus();
    };
    pon(cambios);
    avisa(texto, () => pon(antes));
  }

  /* Inventory: order, search, measure -------------------------------------- */

  function ordena(en = $("#p-inventario")) {
    const lista = $("[data-filas=stock]", en);
    const clave = (p) =>
      medida === "dias"
        ? (p.caducaEn ?? Infinity)
        : p.minimo
          ? p.stock / p.minimo
          : Infinity;
    const compara = {
      urgente: (a, b) => (clave(a) === clave(b) ? 0 : clave(a) - clave(b)),
      nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
      lugar: (a, b) =>
        S.ubicaciones.indexOf(a.ubicacion) - S.ubicaciones.indexOf(b.ubicacion),
    }[orden];
    const filas = new Map($$(".fila", lista).map((f) => [f.dataset.id, f]));
    lista.append(...[...S.productos].sort(compara).map((p) => filas.get(p.id)));
  }

  const llano = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  let espera;
  function busca() {
    const en = $("#p-inventario");
    const texto = $("#buscar").value.trim();
    let n = 0;
    for (const p of S.productos) {
      const esta = llano(`${p.nombre} ${p.marca ?? ""}`).includes(llano(texto));
      n += esta;
      $(`.fila[data-id="${p.id}"]`, en).hidden = !esta;
    }
    $("#cuantos").textContent =
      n === 1 ? "1 producto" : n ? `${n} productos` : "Ningún producto";
    // Said once the typing stops, not at every letter.
    clearTimeout(espera);
    espera = setTimeout(
      () => di(n ? $("#cuantos").textContent : $("#nada").textContent),
      600,
    );
    // The undo does not go away with the row it was in.
    if (aviso.closest("[hidden]")) en.append(aviso);
    $("#nada").hidden = n > 0;
    $("#nada").textContent =
      `Ningún producto coincide con «${texto}». Prueba con una palabra más corta, o borra la búsqueda para verlos todos.`;
  }

  function mide(que) {
    medida = que;
    const en = $("#p-inventario");
    marcaVista($("[data-vistas=medida]", en), que);
    mueve($$(".fila.stock", en), () => {
      PANTALLAS.inventario.pinta(en);
      ordena(en);
    });
  }

  /* Stock ------------------------------------------------------------------ */

  function cambia(p, delta, texto) {
    const antes = p.stock;
    const pon = (stock) => {
      p.stock = stock;
      repinta(p.id);
    };
    pon(Math.max(0, redondo(antes + delta)));
    const cuanto = Math.abs(redondo(p.stock - antes));
    if (!cuanto) return di(`${dichoStock(p)} de «${p.nombre}».`);
    avisa(
      texto(cuanto),
      () => pon(antes),
      () => ahora(p),
    );
  }
  /** What the row shows after a change, for whoever does not see the row. */
  const ahora = (p) => `Ahora: ${con(p.stock, p)}. ${dichoStock(p)}.`;
  const consumido = (p) => (n) => `Has usado ${con(n, p)} de «${p.nombre}».`;
  const anadido = (p) => (n) => `Has añadido ${con(n, p)} de «${p.nombre}».`;

  function repinta(id) {
    for (const [slug, pantalla] of Object.entries(PANTALLAS))
      if ($(`#p-${slug}`)) pantalla.pinta($(`#p-${slug}`));
    // Without movement the change still has to be seen: the row lights up.
    for (const f of $$(`.fila[data-id="${id}"]`)) {
      f.dataset.cambia = "";
      clearTimeout(f.luz);
      f.luz = setTimeout(() => delete f.dataset.cambia, 900);
    }
  }

  /* What has just happened. It is heard from a region that never moves, and
     seen in a bar that stays until it is closed or something else happens: a
     clock on an undo is a clock on whoever reads slowly. The bar is put inside
     the row that changed, so that the next Tab, or the next swipe, is Undo. */
  const aviso = $("#aviso");
  const voz = $("#voz");
  let origen = null;

  function di(texto) {
    // The same words twice are only heard twice if something differs.
    voz.textContent = voz.textContent === texto ? `${texto}\u00a0` : texto;
  }
  function quitaAviso() {
    delete aviso.dataset.ver;
    aviso.innerHTML = "";
  }
  function avisa(texto, deshacer, resto) {
    const desde = $("#dialogo").open ? origen : document.activeElement;
    const vuelve = () => {
      if (desde?.isConnected && desde !== document.body) desde.focus();
      else $(".pantalla:not([hidden]) h1").focus({ preventScroll: true });
    };
    aviso.innerHTML = `<p>${texto}</p>${deshacer ? boton("Deshacer", { clase: "deshacer" }) : ""}
      <button type="button" class="paso quita" aria-label="Cerrar el aviso">${icono("cerrar")}</button>`;
    (
      desde?.closest(".fila, .ranura, .alto, .anade") ??
      $(".pantalla:not([hidden])")
    ).append(aviso);
    aviso.dataset.ver = "";
    mideAviso();
    // With the keyboard, what has the focus stays in sight; with a finger, the
    // list stays where it is.
    if (desde?.matches(":focus-visible"))
      (desde.closest(".fila") ?? desde).scrollIntoView({ block: "nearest" });
    di([aviso.firstChild.textContent, resto?.()].filter(Boolean).join(" "));
    $(".quita", aviso).addEventListener("click", () => {
      quitaAviso();
      vuelve();
    });
    $(".deshacer", aviso)?.addEventListener("click", () => {
      quitaAviso();
      vuelve();
      deshacer();
      di(["Deshecho.", resto?.()].filter(Boolean).join(" "));
    });
  }
  // What it takes from the window, so that nothing with the focus is under it.
  const mideAviso = () =>
    document.body.style.setProperty("--aviso", `${aviso.offsetHeight}px`);
  new ResizeObserver(mideAviso).observe(aviso);

  function marca(id, comprado) {
    const i = S.lista.items.find((x) => x.id === id);
    i.comprado = comprado;
    const en = $("#p-compra");
    const fila = $(`.fila[data-id="${id}"]`, en);
    $("input", fila).checked = comprado;
    const conFoco = fila.contains(document.activeElement);
    mueve($$(".fila.compra", en), () => {
      const lista = $(`[data-filas=${comprado ? "carro" : "pendiente"}]`, en);
      const filas = [...lista.children, fila].sort(
        (a, b) =>
          S.lista.items.findIndex((x) => x.id === a.dataset.id) -
          S.lista.items.findIndex((x) => x.id === b.dataset.id),
      );
      lista.append(...filas);
      PANTALLAS.compra.pinta(en);
    });
    if (conFoco) $("input", fila).focus({ preventScroll: true });
    return i;
  }

  /* Dialogs ---------------------------------------------------------------- */

  /** `alAceptar` returns what is wrong, `{ field: message }`, and the sheet
      stays open with the focus on the first; or nothing, and it closes. */
  function dialogo(texto, html, alAceptar) {
    const d = $("#dialogo");
    if (!d.open) origen = document.activeElement;
    d.innerHTML = `<form method="dialog" novalidate><div class="titulo"><h2 id="dialogo-titulo">${texto}</h2>
      <button type="button" class="paso cierra" aria-label="Cerrar">${icono("cerrar")}</button></div>${html}</form>`;
    $("form", d).addEventListener("submit", (e) => {
      const mal = alAceptar?.(Object.fromEntries(new FormData(e.target))) ?? {};
      for (const p of $$(".pregunta", d)) {
        const c = $(".campo", p);
        const f = $(".fallo", p);
        f.hidden = !mal[c.id];
        f.innerHTML = mal[c.id]
          ? `${icono("aviso")}<span>${mal[c.id]}</span>`
          : "";
        c.setAttribute("aria-invalid", String(c.id in mal));
      }
      const primero = $('[aria-invalid="true"]', d);
      if (!primero) return;
      e.preventDefault();
      primero.focus();
    });
    d.showModal();
  }

  function campo(id, texto, control, pista = "") {
    return `<div class="pregunta"><label for="${id}">${texto}</label>${pista ? `<p class="pista" id="${id}-pista">${pista}</p>` : ""}${control}<p class="fallo" id="${id}-error" hidden></p></div>`;
  }
  const texto = (id, extra = "", pista = false) =>
    `<input class="campo" id="${id}" name="${id}" autocomplete="off" aria-required="true" aria-describedby="${pista ? `${id}-pista ` : ""}${id}-error" ${extra} />`;
  function elige(id, opciones, extra = "") {
    return `<div class="elige"><select class="campo" id="${id}" name="${id}" ${extra}>${opciones}</select>${icono("abajo")}</div>`;
  }
  const deTodos = S.productos
    .map((p) => `<option value="${p.id}">${p.nombre}</option>`)
    .join("");
  const enviar = (que) => boton(que, { tipo: "submit" });

  function formulario(consumo) {
    dialogo(
      consumo ? "Apuntar consumo" : "Añadir existencias",
      campo(
        "producto",
        "Producto",
        // A closed list cuts a long name: the whole of it, and how much there
        // is, go underneath.
        `${elige("producto", deTodos, 'aria-describedby="producto-hay"')}<p class="pista" id="producto-hay" aria-live="polite"></p>`,
      ) +
        campo(
          "cantidad",
          consumo ? "Cantidad usada" : "Cantidad",
          texto("cantidad", 'inputmode="decimal" value="1"', true),
          consumo
            ? "No puede ser más de lo que queda."
            : "En la unidad del producto. Por ejemplo: 2.",
        ) +
        enviar(consumo ? "Apuntar consumo" : "Añadir existencias"),
      (datos) => {
        const p = producto(datos.producto);
        const n = cifras(datos.cantidad);
        if (!(n > 0))
          return {
            cantidad:
              "Escribe la cantidad con cifras y mayor que cero. Por ejemplo: 2.",
          };
        if (consumo && n > p.stock)
          return {
            cantidad: p.stock
              ? `No hay tanto. Escribe ${num(p.stock)} o menos: es lo que queda de «${p.nombre}».`
              : `No queda nada de «${p.nombre}». Elige otro producto.`,
          };
        cambia(p, consumo ? -n : n, consumo ? consumido(p) : anadido(p));
      },
    );
    const hay = () => {
      const p = producto($("#producto").value);
      $("#producto-hay").textContent = `${p.nombre}: ${
        p.stock ? `hay ${con(p.stock, p)}` : "no queda nada"
      }.`;
    };
    $("#producto").addEventListener("change", hay);
    hay();
  }
  /** What somebody types as a number: with a comma or a point, or not one. */
  const cifras = (t) =>
    /^\d+([.,]\d+)?$/.test(t.trim()) ? Number(t.trim().replace(",", ".")) : NaN;

  /** A new row in the list, and out of it again if it is taken back. */
  function apunta(p) {
    const i = {
      id: p.id,
      nombre: p.nombre,
      cantidad: con(1, p),
      tienda: null,
      casa: p.stock ? `En casa: ${con(p.stock, p)}` : "No queda nada en casa",
      mejor: null,
      comprado: false,
    };
    const en = $("#p-compra");
    S.lista.items.push(i);
    $("[data-filas=pendiente]", en).insertAdjacentHTML(
      "beforeend",
      filaCompra(i),
    );
    PANTALLAS.compra.pinta(en);
    avisa(`«${p.nombre}» está en la lista.`, () => {
      S.lista.items.splice(S.lista.items.indexOf(i), 1);
      $(`.fila[data-id="${p.id}"]`, en).remove();
      PANTALLAS.compra.pinta(en);
    });
  }

  const ACCIONES = {
    anadir: () => formulario(false),
    consumir: () => formulario(true),
    escanear: () =>
      dialogo(
        "Escanear",
        `<p class="datos">No hay cámara disponible. Escribe el código de barras: son las cifras que hay debajo de las rayas del envase.</p>` +
          campo(
            "codigo",
            "Código de barras",
            texto("codigo", 'inputmode="numeric" autofocus', true),
            "Son 8 o 13 cifras.",
          ) +
          enviar("Buscar"),
        ({ codigo }) => {
          if (!/^(\d{8}|\d{13})$/.test(codigo.replace(/\s/g, "")))
            return {
              codigo: `${codigo.trim() ? "Ese código no está completo o tiene letras" : "Falta el código"}. Escribe las 8 o 13 cifras seguidas. Por ejemplo: 8480000123459.`,
            };
          avisa("Código guardado. Se buscará cuando haya conexión.");
        },
      ),
    apuntar: () =>
      dialogo(
        "Añadir un producto",
        campo(
          "que",
          "Producto",
          elige("que", deTodos, 'aria-describedby="que-error"'),
        ) + enviar("Añadir a la lista"),
        ({ que }) => {
          const p = producto(que);
          if (S.lista.items.some((i) => i.id === que))
            return {
              que: `«${p.nombre}» ya está en la lista. Elige otro producto.`,
            };
          apunta(p);
        },
      ),
    aplicar() {
      if (aplicado) return avisa("Este ticket ya está en el inventario.");
      const faltan = lineas.filter((l) => !l.hecho);
      if (faltan.length) {
        $(
          `.linea-ticket[data-n="${lineas.indexOf(faltan[0])}"] .hacer button`,
        ).focus();
        return avisa(
          `Antes, revisa ${faltan.map((l) => `«${l.nombre}»`).join(" y ")}.`,
        );
      }
      const pon = (si) => {
        aplicado = si;
        for (const l of lineas) {
          const p = S.productos.find((x) => x.nombre === l.producto);
          if (!p) continue;
          p.stock = redondo(p.stock + (si ? l.trae : -l.trae));
          repinta(p.id);
        }
        lineas.forEach((_, n) => lineaTicket(n));
        PANTALLAS.ticket.pinta($("#p-ticket"));
      };
      pon(true);
      avisa("Ticket añadido al inventario.", () => pon(false));
    },
    foto: () =>
      dialogo(
        "Foto del ticket",
        `<div class="foto">${S.ticket.lineas
          .map((l) => `<p><span>${l.leido}</span> <span>${l.precio}</span></p>`)
          .join(
            "",
          )}<p><strong>TOTAL</strong> <strong>${S.ticket.total}</strong></p></div>`,
      ),
    elegir: (b) =>
      cambiaLinea(
        Number(b.dataset.n),
        { estado: "confirmado", producto: b.dataset.nombre, hecho: true },
        `Confirmado: es «${b.dataset.nombre}».`,
      ),
    crear(b) {
      const n = Number(b.dataset.n);
      const { nombre } = lineas[n];
      cambiaLinea(
        n,
        { estado: "confirmado", producto: nombre, hecho: true },
        `Producto nuevo: «${nombre}».`,
      );
    },
    corregir(b) {
      const n = Number(b.dataset.n);
      const l = lineas[n];
      dialogo(
        "Corregir la línea",
        `<p class="datos">En el ticket pone «${l.leido}».</p>` +
          campo("nombre", "Producto", texto("nombre", `value="${l.nombre}"`)) +
          campo(
            "importe",
            "Importe en euros",
            texto(
              "importe",
              `inputmode="decimal" value="${l.precio.replace(" €", "")}"`,
              true,
            ),
            "Lo que costó la línea entera, no cada unidad.",
          ) +
          enviar("Guardar corrección"),
        (d) => {
          const mal = {};
          if (!d.nombre.trim())
            mal.nombre =
              "Falta el nombre del producto. Por ejemplo: Leche entera.";
          const euros = cifras(d.importe.replace("€", ""));
          if (!(euros >= 0))
            mal.importe = "Escribe el importe con cifras. Por ejemplo: 1,09.";
          if (Object.keys(mal).length) return mal;
          const limpio = document.createElement("i");
          limpio.textContent = d.nombre.trim();
          cambiaLinea(
            n,
            {
              nombre: limpio.innerHTML.replaceAll('"', "&quot;"),
              precio: `${euros.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`,
            },
            "Corrección guardada.",
          );
        },
      );
    },
    usar(b) {
      const p = producto(b.closest(".fila").dataset.id);
      cambia(p, -salto(p), consumido(p));
    },
    "a-lista"(b) {
      const p = producto(b.closest(".fila").dataset.id);
      if (b.ariaDisabled === "true")
        return di(`«${p.nombre}» ya está en la lista.`);
      const pon = (si) => {
        const que = si ? "Ya en la lista" : "Añadir a la lista";
        $("span", b).textContent = que;
        b.setAttribute("aria-label", `${que}: «${p.nombre}»`);
        apaga(b, si);
      };
      pon(true);
      avisa(`«${p.nombre}» está en la lista.`, () => pon(false));
    },
    ayuda() {
      const casos = [
        ["leche", { stock: 2 }],
        ["yogur", { stock: 4 }],
        ["huevos", { stock: 24 }],
      ].map(([id, x]) => ({ ...producto(id), ...x }));
      dialogo(
        "Cómo se lee la línea",
        `<p>La línea es el mínimo: lo que quieres tener siempre en casa.</p>
         <p>Si la barra sale a la izquierda, falta. Si sale a la derecha, sobra.</p>
         <div class="suelta">${cabeza("Mínimo", "")}<ul class="filas">${casos.map((p) => `<li class="fila corta">${cuerpo(p.nombre, "h3")}</li>`).join("")}</ul></div>
         <p>Si la línea está rota a trozos, ese producto no tiene mínimo.</p>
         <p>Si miras la caducidad, la línea es hoy: a la izquierda ya ha caducado y a la derecha quedan días.</p>
         <p>El botón de la izquierda quita y el de la derecha añade. Si te equivocas, pulsa «Deshacer».</p>`,
      );
      $$("#dialogo .fila").forEach((f, n) =>
        pinta(f, lectura(casos[n], "stock")),
      );
    },
    ficha(b) {
      const p = producto(b.closest(".fila").dataset.id);
      const mejor = S.lista.items.find((i) => i.id === p.id)?.mejor;
      const fila = (que) =>
        `<li class="fila corta" data-id="${p.id}" data-mide="${que}">${cuerpo(que === "stock" ? "En casa" : "Caducidad", "h3")}</li>`;
      dialogo(
        p.nombre,
        `<p class="datos">${[p.marca, p.categoria, p.ubicacion].filter(Boolean).join(", ")}</p>
         <div class="suelta">${cabeza("Mínimo", `<p class="junto">${p.minimo ? con(p.minimo, p) : "Sin mínimo fijado"}</p>`)}<ul class="filas">${fila("stock")}</ul>
         ${cabeza("Hoy", "")}<ul class="filas">${fila("dias")}</ul>
         ${p.id === "leche" ? window.preciosHtml("h3") : ""}</div>
         ${p.id === "leche" ? "" : `<p class="datos">${mejor ? `Mejor precio: ${mejor.precio} en ${mejor.tienda}` : "No hay precios registrados"}</p>`}`,
      );
      for (const f of $$("#dialogo .fila[data-mide]"))
        pinta(f, lectura(p, f.dataset.mide));
    },
    cuenta: () => {
      dialogo(
        "Tu cuenta",
        `<p class="datos">${S.persona.nombre}, ${S.hogar}</p>
         <div class="mandos"><a class="b b2" href="#cocina">${icono("cocina")}<span>Pantalla de cocina</span></a>
         <a class="b b2" href="#sistema"><span>Sistema de diseño</span></a></div>
         <h3>Apariencia</h3>${window.aparienciaHtml("cuenta")}`,
      );
      window.aparienciaMonta($("#dialogo"));
    },
  };

  /* Shell ------------------------------------------------------------------ */

  const SITIOS = [
    ["inicio", "Inicio", "inicio"],
    ["compra", "Compra", "compra"],
    ["inventario", "Inventario", "inventario"],
    ["ticket", "Tickets", "ticket"],
    ["cocina", "Cocina", "cocina"],
  ];
  // One strip at every size, cut by the axis: what one does to its left, where
  // one goes to its right.
  $("#cab").innerHTML = `
    <div class="tira"><a class="casa" href="#inicio">${window.marca}Stoky</a><div class="ranura" id="ranura"></div>
      <nav aria-label="Navegación principal"><ul>${SITIOS.map(
        ([h, t, i]) =>
          `<li class="a-${h}"><a href="#${h}" data-sitio="${h}">${icono(i)}<span>${t}</span></a></li>`,
      ).join("")}</ul></nav></div>
    <button type="button" class="cuenta" data-accion="cuenta" aria-label="Tu cuenta: ${S.persona.nombre}">${S.persona.inicial}</button>`;

  // The strip grows with the reader's letters, and what it takes with it.
  new ResizeObserver(([{ target }]) =>
    document.body.style.setProperty(
      "--tira-medida",
      `${target.offsetHeight}px`,
    ),
  ).observe($(".tira"));

  const principal = $("#contenido");
  for (const [slug, p] of Object.entries(PANTALLAS)) {
    const s = document.createElement("div");
    s.id = `p-${slug}`;
    s.className = `pantalla p-${slug}`;
    s.hidden = true;
    s.innerHTML = p.html();
    principal.append(s);
    p.monta?.(s);
    p.pinta(s);
    p.alEntrar?.(s);
  }
  // Help, in the same place on every screen.
  $("#pie").innerHTML = boton("Cómo se lee la línea", {
    clase: "b b3",
    accion: "ayuda",
  });

  function ve(navegando) {
    const slug = PANTALLAS[location.hash.slice(1)]
      ? location.hash.slice(1)
      : "inicio";
    const p = PANTALLAS[slug];
    for (const s of $$(".pantalla")) s.hidden = s.id !== `p-${slug}`;
    document.title = `${p.nombre}, Stoky`;
    document.body.dataset.pantalla = slug;
    for (const a of $$("[data-sitio]"))
      if (a.dataset.sitio === slug) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    $("#ranura").innerHTML = p.primaria
      ? boton(p.primaria.texto, {
          clase: "b",
          icono: p.primaria.icono,
          accion: p.primaria.accion,
        })
      : `<p class="reposo r-${slug}">${slug === "cocina" ? `Datos de las ${S.hoy.hora}` : `${window.marca}Stoky`}</p>`;
    if (!navegando) return;
    quitaAviso();
    $("#dialogo").close();
    window.scrollTo(0, 0);
    $(`#p-${slug} h1`).focus({ preventScroll: true });
  }
  window.addEventListener("hashchange", () => ve(true));

  function marcaVista(grupo, valor) {
    for (const b of $$("button", grupo))
      b.setAttribute("aria-pressed", String(b.dataset.valor === valor));
  }

  document.addEventListener("click", (e) => {
    const accion = e.target.closest("[data-accion]");
    if (accion) ACCIONES[accion.dataset.accion](accion);
    if (e.target.closest(".saltar")) {
      // The address says which screen it is: it does not become #contenido.
      e.preventDefault();
      $(".pantalla:not([hidden]) h1").focus();
    }
    // To the screen one is already on, too.
    if (e.target.closest("#dialogo a[href]")) $("#dialogo").close();
    if (e.target.closest(".cierra") || e.target.id === "dialogo")
      $("#dialogo").close();
    const paso = e.target.closest("[data-paso]");
    if (paso) {
      const p = producto(paso.closest(".fila").dataset.id);
      const n = Number(paso.dataset.paso);
      cambia(p, n * salto(p), n < 0 ? consumido(p) : anadido(p));
    }
    const vista = e.target.closest("[data-vistas] button");
    if (vista) {
      const grupo = vista.closest("[data-vistas]");
      const valor = vista.dataset.valor;
      if (grupo.dataset.vistas === "medida") mide(valor);
      else marcaVista(grupo, valor);
    }
    const enlace = e.target.closest("[data-medida]");
    if (enlace) mide(enlace.dataset.medida);
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "buscar") busca();
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "orden") {
      orden = e.target.value;
      mueve($$("#p-inventario .fila.stock"), () => ordena());
    }
    const fila = e.target.closest(".fila.compra");
    if (fila) {
      const i = marca(fila.dataset.id, e.target.checked);
      avisa(
        i.comprado
          ? `«${i.nombre}» está en el carro.`
          : `«${i.nombre}» vuelve a la lista.`,
        () => marca(i.id, !i.comprado),
      );
    }
  });
  ve(false);
})();
