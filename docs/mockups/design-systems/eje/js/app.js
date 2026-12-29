(() => {
  const { S, con, num, redondo, lectura, pinta, mueve } = window.Eje;
  const $ = (q, en = document) => en.querySelector(q);
  const $$ = (q, en = document) => [...en.querySelectorAll(q)];
  const producto = (id) => S.productos.find((p) => p.id === id);
  const PRIMERA = "Lo más urgente";

  /* Pieces ---------------------------------------------------------------- */

  const boton = (texto, { clase = "b", icono: i, accion, extra = "" } = {}) =>
    `<button type="button" class="${clase}" ${accion ? `data-accion="${accion}"` : ""} ${extra}>${i ? icono(i) : ""}<span>${texto}</span></button>`;

  const vistas = (de, nombre, opciones, elegida) =>
    `<div class="vistas" role="group" aria-label="${nombre}" data-vistas="${de}">${opciones
      .map(
        ([id, texto]) =>
          `<button type="button" data-valor="${id}" aria-pressed="${id === elegida}">${texto}</button>`,
      )
      .join("")}</div>`;

  /** The head of a stretch of axis: the flag names the line, the rest hangs. */
  const cabeza = (linea, contenido, clase = "") =>
    `<div class="cabeza ${clase}"><p class="linea" data-linea>${linea}</p><div class="cuelga">${contenido}</div></div>`;

  const cuerpo = (nombre, nivel, ficha = false) => `
    <${nivel} class="nombre">${ficha ? `<button type="button" data-accion="ficha">${nombre}</button>` : nombre}</${nivel}>
    <p class="cifra"><b data-que="cifra"></b> <span data-que="unidad"></span></p>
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
  // Loose weight goes by the hundred grams, everything else by the unit.
  const salto = (p) => (Number.isInteger(p.stock) ? 1 : 0.1);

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
    producto,
    avisa,
    dialogo,
  };
  const PANTALLAS = {
    inicio: {
      nombre: "Inicio",
      primaria: { texto: "Añadir stock", icono: "mas", accion: "anadir" },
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
        <div class="alto">${titulo("Inventario", `<p class="junto" id="cuantos">16 productos</p>`)}
          <div class="filtros">
            <div class="busca">${icono("buscar")}<input class="campo" id="buscar" type="search" aria-label="Buscar en el inventario" placeholder="Buscar" autocomplete="off" /></div>
            <div class="elige"><select class="campo" id="orden" aria-label="Ordenar"><option value="urgente">${PRIMERA}</option><option value="nombre">Nombre (A–Z)</option><option value="lugar">Por ubicación</option></select>${icono("abajo")}</div>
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
          $(".menos", f).disabled = p.stock === 0;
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
            <div class="anade">${boton("Añadir un producto", { clase: "b b3", icono: "mas", accion: "apuntar" })}</div>
          </section>
          <section class="tramo" aria-labelledby="c-carro">
            ${cabeza("Mínimo", `<h2 id="c-carro">En el carro</h2>`)}
            <ul class="filas" data-filas="carro"></ul>
          </section>`,
      monta(en) {
        for (const i of S.lista.items)
          $(
            `[data-filas=${i.comprado ? "carro" : "pendiente"}]`,
            en,
          ).insertAdjacentHTML(
            "beforeend",
            `<li class="fila compra" data-id="${i.id}"><label>
              <input type="checkbox" aria-label="Marcar «${i.nombre}» como comprado" ${i.comprado ? "checked" : ""} />
              <span class="caja" aria-hidden="true">${icono("hecho")}</span>
              <span class="nombre">${i.nombre}</span>
              <span class="cifra"><b>${i.cantidad.split(" ")[0]}</b> <span>${i.cantidad.split(" ")[1]}</span></span>
              <span class="barra" aria-hidden="true"></span>
              <span class="dicho" data-que="dicho"></span>
              <span class="bajo">${i.tienda ?? "Donde sea"}</span>
              <span class="meta">${i.mejor ? `Mejor precio: ${i.mejor.precio} en ${i.mejor.tienda}` : "Sin precios todavía"}</span>
            </label></li>`,
          );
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
              ? `Tendrás ${num(stock)} de ${con(p.minimo, p)}`
              : i.casa,
          });
        }
        const n = S.lista.items.filter((i) => i.comprado).length;
        $("#comprados", en).textContent =
          `${n} de ${S.lista.items.length} comprados`;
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
        $("#t-lineas", en).textContent =
          n === 0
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
            "Esta semana",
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
          pinta(f, l);
          const b = $("[data-accion=usar]", f);
          if (b) b.disabled = p.stock === 0;
        }
      },
    },

    sistema: {
      nombre: "Sistema",
      html: () => window.sistemaHtml(),
      monta: (en) => window.sistemaMonta(en),
      pinta() {},
    },
  };

  /* Ticket ---------------------------------------------------------------- */

  // What each line brings, read off its own printed name (1L, 12U, 1KG).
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
      <div class="hacer">${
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
                extra: `data-n="${n}"`,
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
    const luego = { ...p, stock: p.stock + l.trae };
    // It starts at what there is, so that the bar travels to what there will be.
    pinta(fila, lectura(p, "stock"));
    fila.getBoundingClientRect();
    const r = lectura(luego, "stock");
    pinta(fila, { ...r, dicho: `Tendrás ${con(luego.stock, p)}` });
  }

  function resuelve(n, cambios) {
    Object.assign(lineas[n], cambios, { hecho: true });
    lineaTicket(n);
    PANTALLAS.ticket.pinta($("#p-ticket"));
    $(`.linea-ticket[data-n="${n}"] .b3`).focus();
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
    $("#nada").hidden = n > 0;
    $("#nada").textContent =
      `Ningún producto coincide con «${texto}». Prueba con otras palabras.`;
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
    p.stock = Math.max(0, redondo(p.stock + delta));
    repinta(p.id);
    avisa(texto(Math.abs(redondo(p.stock - antes))), () => {
      p.stock = antes;
      repinta(p.id);
    });
  }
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

  let reloj;
  function quitaAviso() {
    clearTimeout(reloj);
    delete $("#aviso").dataset.ver;
    $("#aviso").textContent = "";
  }
  function avisa(texto, deshacer) {
    const a = $("#aviso");
    clearTimeout(reloj);
    a.innerHTML = `<p>${texto}</p>${deshacer ? boton("Deshacer", { clase: "b deshacer" }) : ""}`;
    a.dataset.ver = "";
    reloj = setTimeout(quitaAviso, 10_000);
    $(".deshacer", a)?.addEventListener("click", () => {
      deshacer();
      quitaAviso();
    });
  }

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

  function dialogo(texto, html, alAceptar) {
    const d = $("#dialogo");
    d.innerHTML = `<form method="dialog"><div class="titulo"><h2 id="dialogo-titulo">${texto}</h2>
      <button type="button" class="paso cierra" aria-label="Cerrar">${icono("cerrar")}</button></div>${html}</form>`;
    $("form", d).addEventListener("submit", (e) => {
      const datos = Object.fromEntries(new FormData(e.target));
      if (alAceptar?.(datos, d) === false) e.preventDefault();
    });
    d.showModal();
  }

  function campo(id, texto, control, pista = "") {
    return `<div class="pregunta"><label for="${id}">${texto}</label>${pista ? `<p class="pista" id="${id}-pista">${pista}</p>` : ""}${control}</div>`;
  }
  function elige(id, opciones) {
    return `<div class="elige"><select class="campo" id="${id}" name="${id}">${opciones}</select>${icono("abajo")}</div>`;
  }

  function formulario(consumo) {
    dialogo(
      consumo ? "Apuntar consumo" : "Añadir stock",
      campo(
        "producto",
        "Producto",
        elige(
          "producto",
          S.productos
            .map(
              (p) =>
                `<option value="${p.id}">${p.nombre} (${con(p.stock, p)})</option>`,
            )
            .join(""),
        ),
      ) +
        campo(
          "cantidad",
          consumo ? "Cantidad usada" : "Cantidad",
          `<input class="campo" id="cantidad" name="cantidad" inputmode="decimal" value="1" aria-describedby="cantidad-pista cantidad-error" /><p class="fallo" id="cantidad-error" hidden></p>`,
          consumo
            ? "No puede ser más de lo que queda."
            : "En la unidad del producto. Por ejemplo: 2.",
        ) +
        boton(consumo ? "Apuntar consumo" : "Añadir stock", {
          extra: 'onclick="this.form.requestSubmit()"',
        }),
      (datos, d) => {
        const p = producto(datos.producto);
        const n = Number(datos.cantidad.replace(",", "."));
        const falla = !(n > 0)
          ? "Escribe una cantidad mayor que cero."
          : consumo && n > p.stock
            ? `No hay tanto. De este producto solo quedan ${con(p.stock, p)}.`
            : "";
        if (falla) {
          const e = $("#cantidad-error", d);
          e.innerHTML = `${icono("aviso")}${falla}`;
          e.hidden = false;
          $("#cantidad", d).setAttribute("aria-invalid", "true");
          $("#cantidad", d).focus();
          return false;
        }
        cambia(p, consumo ? -n : n, consumo ? consumido(p) : anadido(p));
      },
    );
  }

  const ACCIONES = {
    anadir: () => formulario(false),
    consumir: () => formulario(true),
    escanear: () =>
      dialogo(
        "Escanear",
        `<p class="datos">No hay cámara disponible. Escribe el código de barras.</p>` +
          campo(
            "codigo",
            "Código de barras",
            `<input class="campo" id="codigo" name="codigo" inputmode="numeric" autofocus />`,
          ) +
          boton("Buscar", { extra: 'onclick="this.form.requestSubmit()"' }),
        () => avisa("Código guardado. Se buscará cuando haya conexión."),
      ),
    apuntar: () =>
      dialogo(
        "Añadir un producto",
        campo(
          "que",
          "Producto",
          elige(
            "que",
            S.productos.map((p) => `<option>${p.nombre}</option>`).join(""),
          ),
        ) +
          boton("Añadir a la lista", {
            extra: 'onclick="this.form.requestSubmit()"',
          }),
        (d) => avisa(`«${d.que}» está en la lista.`),
      ),
    aplicar() {
      const falta = lineas.findIndex((l) => !l.hecho);
      if (falta < 0) return avisa("Ticket añadido al inventario.");
      avisa("Antes, revisa los productos pendientes.");
      $(`.linea-ticket[data-n="${falta}"] button`).focus();
    },
    foto: () =>
      dialogo(
        "Foto del ticket",
        `<div class="foto" role="img" aria-label="Foto del ticket: ${S.ticket.tienda}, ${S.ticket.total}">${S.ticket.lineas
          .map((l) => `<p><span>${l.leido}</span><span>${l.precio}</span></p>`)
          .join(
            "",
          )}<p><strong>TOTAL</strong><strong>${S.ticket.total}</strong></p></div>`,
      ),
    elegir: (b) =>
      resuelve(Number(b.dataset.n), {
        estado: "confirmado",
        producto: b.dataset.nombre,
      }),
    crear: (b) =>
      resuelve(Number(b.dataset.n), {
        estado: "confirmado",
        producto: lineas[b.dataset.n].nombre,
      }),
    corregir(b) {
      const n = Number(b.dataset.n);
      const l = lineas[n];
      dialogo(
        "Corregir la línea",
        `<p class="datos">En el ticket pone «${l.leido}».</p>` +
          campo(
            "nombre",
            "Producto",
            `<input class="campo" id="nombre" name="nombre" value="${l.nombre}" />`,
          ) +
          campo(
            "importe",
            "Importe",
            `<input class="campo" id="importe" name="importe" inputmode="decimal" value="${l.precio}" aria-describedby="importe-pista" />`,
            "Lo que costó la línea entera, no cada unidad.",
          ) +
          boton("Guardar corrección", {
            extra: 'onclick="this.form.requestSubmit()"',
          }),
        (d) => {
          const limpio = document.createElement("i");
          limpio.textContent = d.nombre;
          l.nombre = limpio.innerHTML;
          limpio.textContent = d.importe;
          l.precio = limpio.innerHTML;
          lineaTicket(n);
          avisa("Corrección guardada.");
        },
      );
    },
    usar(b) {
      const p = producto(b.closest(".fila").dataset.id);
      cambia(p, -salto(p), consumido(p));
    },
    "a-lista"(b) {
      const p = producto(b.closest(".fila").dataset.id);
      const span = $("span", b);
      span.textContent = "Ya en la lista";
      b.disabled = true;
      avisa(`«${p.nombre}» está en la lista.`, () => {
        span.textContent = "Añadir a la lista";
        b.disabled = false;
      });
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
         <a class="b b2" href="#sistema"><span>Configuración</span></a></div>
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
      : `<p class="reposo r-${slug}">${slug === "cocina" ? `Actualizado a las ${S.hoy.hora}` : `${window.marca}Stoky`}</p>`;
    if (!navegando) return;
    quitaAviso();
    $("#dialogo").close();
    window.scrollTo(0, 0);
    $(`#p-${slug} h1`).focus({ preventScroll: true });
  }
  window.addEventListener(
    "hashchange",
    () => location.hash !== "#contenido" && ve(true),
  );

  function marcaVista(grupo, valor) {
    for (const b of $$("button", grupo))
      b.setAttribute("aria-pressed", String(b.dataset.valor === valor));
  }

  document.addEventListener("click", (e) => {
    const accion = e.target.closest("[data-accion]");
    if (accion) ACCIONES[accion.dataset.accion](accion);
    if (e.target.closest(".cierra") || e.target.id === "dialogo")
      $("#dialogo").close();
    const paso = e.target.closest("[data-paso]");
    if (paso) {
      const p = producto(paso.closest(".fila").dataset.id);
      const n = Number(paso.dataset.paso);
      const ultimo = n < 0 && p.stock - salto(p) <= 0;
      cambia(p, n * salto(p), n < 0 ? consumido(p) : anadido(p));
      // A button that switches itself off must not take the focus with it.
      if (ultimo) $(".mas", paso.closest(".fila")).focus();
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
