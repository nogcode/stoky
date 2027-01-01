/** The five screens. Each returns its markup from the state it is given. */
window.PANTALLAS = (() => {
  const { icono } = ICONOS;
  const { tira, suelta, reparto, CATEGORIAS } = BALDOSA;
  const {
    n,
    PAUSA,
    cuanto,
    quedan,
    seguro,
    falta,
    faltan,
    estado,
    insignia,
    insigniaEstado,
    caducidad,
    minimo,
    escala,
    cantidadPaso,
    solado,
    boton,
    enlace,
    vistas,
    seccion,
    vacio,
  } = PIEZAS;

  const peor = (a, b) =>
    falta(b) - falta(a) || a.nombre.localeCompare(b.nombre, "es");
  const antes = (a, b) => (a.caducaEn ?? 1e6) - (b.caducaEn ?? 1e6);
  const seAcaba = (e) =>
    e.productos.filter((p) => estado(p) !== "ok").sort(peor);
  const donde = (p) => [p.marca, p.ubicacion].filter(Boolean).join(", ");
  const nueva = (e, p) => (e.puesta?.id === p.id ? e.puesta : {});

  /* ---------------------------------------------------------------- Inicio */
  function inicio(e) {
    const bajos = seAcaba(e);
    const caducan = e.productos
      .filter((p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7)
      .sort(antes);
    return {
      titulo: "Inicio",
      accion: boton(
        "primaria",
        "Añadir existencias",
        "mas",
        'data-hacer="anadir" data-foco="accion"',
      ),
      html: `<div class="encabezado"><h1 tabindex="-1">Inicio</h1>
        <div class="atajos">${boton("segunda", "Apuntar consumo", "usar", 'data-hacer="consumo" data-foco="consumo"')}<a class="boton segunda" href="#ticket">${icono("tickets")}<span>Subir un ticket</span></a></div></div>
      <div class="dos">
      ${seccion(
        "acaba",
        "Se está acabando",
        bajos.length,
        bajos.length
          ? `<ul role="list" class="losas">${bajos
              .map(
                (p) =>
                  `<li class="losa corta ${p.minimo > 4 ? "larga" : ""}"><h3>${p.nombre}</h3>${tira(p, p.stock, p.minimo, { alto: 48 })}<p>${p.stock > 0 ? quedan(p) : "No queda nada"}. <b>${faltan(p)}</b></p></li>`,
              )
              .join("")}</ul>${enlace("Ver la lista de la compra", "#compra")}`
          : `<p class="losa">No falta nada: todo está por encima de su mínimo.</p>`,
      )}
      ${seccion(
        "caducan",
        "Caduca en los próximos 7 días",
        caducan.length,
        `<ul role="list" class="losas">${caducan
          .map(
            (p) =>
              `<li class="losa fecha"><h3>${p.nombre}</h3>${caducidad(p.caducaEn)}<p>${cuanto(p.stock, p)}, ${p.ubicacion.toLowerCase()}</p></li>`,
          )
          .join("")}</ul>${enlace("Ver el inventario", "#inventario")}`,
      )}</div>`,
    };
  }

  /* ------------------------------------------------------------ Inventario */
  const ORDENES = {
    falta: ["Lo que falta", null],
    az: [
      "Nombre, de la A a la Z",
      (a, b) => a.nombre.localeCompare(b.nombre, "es"),
    ],
    za: [
      "Nombre, de la Z a la A",
      (a, b) => b.nombre.localeCompare(a.nombre, "es"),
    ],
    menos: ["Menos cantidad primero", (a, b) => a.stock - b.stock],
    mas: ["Más cantidad primero", (a, b) => b.stock - a.stock],
  };

  const fila = (e) => (p) =>
    `<li class="losa producto" id="p-${p.id}">
      <div class="quien"><h3>${p.nombre}</h3><p>${donde(p)}</p></div>
      <p class="cuanto"><b>${cuanto(p.stock, p)}</b>${PAUSA}<span>${minimo(p)}</span></p>
      ${solado(p, nueva(e, p))}
      <p class="como">${insigniaEstado(p)}${PAUSA}${falta(p) ? `<b>${faltan(p)}</b>${PAUSA}` : ""}${caducidad(p.caducaEn)}${escala(p) ? `${PAUSA}<span class="escala">${escala(p)}</span>` : ""}</p>
    </li>`;

  const filaTabla = (e) => (p) =>
    `<tr id="p-${p.id}"><th scope="row"><span class="nombre">${p.nombre}</span>${p.marca ? `<span class="suave">${p.marca}</span>` : ""}</th>
      <td>${p.ubicacion}</td>
      <td class="celda-suelo">${solado(p, nueva(e, p))}${escala(p) ? `<span class="suave">${escala(p)}</span>` : ""}</td>
      <td class="cuanto"><b>${cuanto(p.stock, p)}</b></td>
      <td>${p.minimo === null ? "Sin mínimo" : cuanto(p.minimo, p)}${falta(p) ? `${PAUSA}<b>${faltan(p)}</b>` : ""}</td>
      <td>${insigniaEstado(p)}</td>
      <td>${caducidad(p.caducaEn)}</td></tr>`;

  function listado(e) {
    const busca = e.busca.trim().toLocaleLowerCase("es");
    const hay = e.productos.filter((p) =>
      `${p.nombre} ${p.marca ?? ""} ${p.ubicacion} ${p.categoria}`
        .toLocaleLowerCase("es")
        .includes(busca),
    );
    const total = `${hay.length === 0 ? "Ningún producto" : hay.length === 1 ? "1 producto" : `${hay.length} productos`}`;
    if (hay.length === 0)
      return {
        total,
        html: `<div class="vacio"><h2>Nada con ese nombre</h2><p>Ningún producto coincide con «${seguro(e.busca)}». Prueba con otras palabras, o con el lugar: nevera, despensa.</p>${boton("segunda", "Quitar la búsqueda", "cerrar", 'data-hacer="sin-busqueda" data-foco="sin-busqueda"')}</div>`,
      };
    // `e.grupo` is fixed on entering the screen: a row must not jump away from
    // the thumb that is pressing its stepper.
    const [, orden] = ORDENES[e.orden];
    const grupos = orden
      ? [["todo", "Todos los productos", hay.sort(orden)]]
      : [
          [
            "falta",
            "Se está acabando",
            hay
              .filter((p) => e.grupo[p.id] > 0)
              .sort(
                (a, b) =>
                  e.grupo[b.id] - e.grupo[a.id] ||
                  a.nombre.localeCompare(b.nombre, "es"),
              ),
          ],
          [
            "bien",
            "No falta nada",
            hay.filter((p) => e.grupo[p.id] <= 0).sort(antes),
          ],
        ].filter(([, , lista]) => lista.length);
    if (!e.ancha)
      return {
        total,
        html: grupos
          .map(([id, titulo, lista]) =>
            seccion(
              `g-${id}`,
              titulo,
              lista.length,
              `<ul role="list" class="losas">${lista.map(fila(e)).join("")}</ul>`,
            ),
          )
          .join(""),
      };
    return {
      total,
      html: grupos
        .map(([id, titulo, lista]) =>
          seccion(
            `g-${id}`,
            titulo,
            lista.length,
            `<table class="tabla existencias" aria-labelledby="g-${id}"><thead><tr>${["Producto", "Lugar", "Existencias", "Cantidad", "Mínimo", "Estado", "Caducidad"].map((t) => `<th scope="col">${t}</th>`).join("")}</tr></thead><tbody>${lista.map(filaTabla(e)).join("")}</tbody></table>`,
          ),
        )
        .join(""),
    };
  }

  const VISTAS_INV = [
    ["Existencias", "#inventario"],
    ["Productos", "#inventario-productos"],
  ];
  const cabezaInventario = (actual, total) =>
    `<div class="encabezado"><div class="titulo"><h1 tabindex="-1">Inventario</h1><p class="total">${total}</p></div>${boton("segunda consumo", "Apuntar consumo", null, 'data-hacer="consumo" data-foco="consumo"')}${vistas("Inventario", VISTAS_INV, actual)}</div>`;
  const ANADIR = boton(
    "primaria",
    "Añadir existencias",
    "mas",
    'data-hacer="anadir" data-foco="accion"',
  );

  function inventario(e) {
    const { total, html } = listado(e);
    return {
      titulo: "Inventario",
      accion: ANADIR,
      html: `${cabezaInventario("#inventario", total)}
      <div class="filtros" role="search">
        <div class="campo"><label for="busca">Buscar un producto</label><div class="con-icono">${icono("buscar")}<input id="busca" type="search" data-foco="busca" autocomplete="off" value="${seguro(e.busca)}" /></div></div>
        <div class="campo"><label for="orden">Ordenar</label><div class="elige"><select id="orden" data-foco="orden">${Object.entries(
          ORDENES,
        )
          .map(
            ([id, [texto]]) =>
              `<option value="${id}"${id === e.orden ? " selected" : ""}>${texto}</option>`,
          )
          .join("")}</select>${icono("abrir")}</div></div>
      </div>
      <div class="listado">${html}</div>`,
    };
  }

  function productos(e) {
    return {
      titulo: "Productos",
      accion: ANADIR,
      seccion: "inventario",
      html: `${cabezaInventario("#inventario-productos", `${e.productos.length} productos`)}<div class="categorias">${CATEGORIAS.map(
        (c, i) => {
          const suyos = e.productos.filter((p) => p.categoria === c);
          return seccion(
            `c-${i}`,
            c,
            suyos.length,
            `<ul role="list" class="losas">${suyos.map((p) => `<li class="losa con-suelta">${suelta(p)}<div><h3>${p.nombre}</h3><p>${p.marca ?? "Sin marca"}, ${minimo(p).replace("M", "m").replace("S", "s")}</p></div></li>`).join("")}</ul>`,
            "categoria",
          );
        },
      ).join("")}</div>`,
    };
  }

  /* ---------------------------------------------------------------- Compra */
  const VISTAS_COMPRA = [
    ["Listas", "#compra"],
    ["Precios", "#compra-precios"],
  ];
  const cabezaCompra = (titulo, actual, total) =>
    `<div class="encabezado"><div class="titulo"><h1 tabindex="-1">${titulo}</h1><p class="total">${total}</p></div>${vistas("Compra", VISTAS_COMPRA, actual)}</div>`;
  const ESCANEAR = boton(
    "primaria",
    "Escanear",
    "escanear",
    'data-hacer="escanear" data-foco="accion"',
  );

  /** Where to buy it and what it costs, naming a shop once when it is the same. */
  const comprarEn = ({ tienda, mejor }) => {
    const sitio = tienda ? `En ${tienda}` : "";
    if (!mejor) return sitio;
    return tienda === mejor.tienda
      ? `${sitio}, al mejor precio: <b>${mejor.precio}</b>`
      : `${sitio ? `${sitio}. ` : ""}Mejor precio en ${mejor.tienda}: <b>${mejor.precio}</b>`;
  };

  /** One line, small, so that ticking never makes its row taller. */
  const CESTA = { alto: 28, curso: 12 };

  /** The row at home: as it is now, and once ticked, as this purchase leaves it. */
  const enCasa = (e, it) => {
    const p = e.productos.find((x) => x.id === it.id);
    const compra = parseFloat(it.cantidad.replace(",", "."));
    // Not in the inventory: only the places that buying it fills.
    if (!p)
      return `<span class="casa">${tira(it, it.comprado ? compra : 0, compra, { ...CESTA, ...(e.puesta?.compra === it.id && { nueva: 0, cuantas: compra }) })}<span>${it.casa}</span></span>`;
    const habra = it.comprado ? p.stock + compra : p.stock;
    const { hay, paso } = reparto(habra, p.minimo);
    const nueva = Math.floor(p.stock / paso);
    const puesta =
      e.puesta?.compra === it.id
        ? { nueva, cuantas: Math.ceil(hay) - nueva }
        : {};
    const dice = it.comprado
      ? `Tendrás ${cuanto(habra, p)}`
      : p.stock > 0
        ? `En casa: ${n(p.stock)} de ${cuanto(p.minimo, p)}`
        : "No queda nada en casa";
    return `<span class="casa">${tira(p, habra, p.minimo, { ...CESTA, ...puesta })}<span>${dice}</span></span>`;
  };

  const articulo = (e) => (it) =>
    `<li><label class="losa articulo ${it.comprado ? "hecho" : ""}">
      <input type="checkbox" data-hacer="marcar" data-id="${it.id}" data-foco="m-${it.id}" ${it.comprado ? "checked" : ""} aria-labelledby="n-${it.id} s-${it.id}" aria-describedby="d-${it.id}" />
      <span class="marca">${icono("hecho")}</span>
      <span class="que"><span class="linea" id="n-${it.id}"><span class="nombre">${it.nombre}</span> <span class="cantidad">${it.cantidad}</span></span><span class="oculto" id="s-${it.id}">, comprado</span> <span id="d-${it.id}">${enCasa(e, it)}${PAUSA}<span class="precio">${comprarEn(it)}</span></span></span></label></li>`;

  function compra(e) {
    const { items, nombre } = e.lista;
    // What is ticked now stays under the thumb; it goes to the trolley on the next visit.
    const carro = items.filter((i) => e.carro.has(i.id));
    const lista = items.filter((i) => !e.carro.has(i.id));
    const hechos = items.filter((i) => i.comprado).length;
    return {
      titulo: nombre,
      accion: ESCANEAR,
      html: `${cabezaCompra(nombre, "#compra", `${hechos} de ${items.length} comprados`)}
      <div class="dos compra">
      ${seccion("comprar", "Para comprar", items.length - hechos, lista.length ? `<ul role="list" class="losas">${lista.map(articulo(e)).join("")}</ul>` : vacio("No hay nada apuntado", "Cuando algo baje del mínimo aparecerá aquí, o añádelo tú desde Cocina.", ""))}
      ${carro.length ? seccion("carro", "En el carro", carro.length, `<ul role="list" class="losas">${carro.map(articulo(e)).join("")}</ul>`) : ""}</div>`,
    };
  }

  function precios(e) {
    return {
      titulo: "Precios",
      accion: ESCANEAR,
      seccion: "compra",
      html: `${cabezaCompra("Precios", "#compra-precios", `${e.lista.items.filter((i) => i.mejor).length} productos`)}<ul role="list" class="losas precios">${e.lista.items
        .filter((i) => i.mejor)
        .map(
          (i) =>
            `<li class="losa con-suelta">${suelta(e.productos.find((p) => p.id === i.id) ?? i)}<div><h3>${i.nombre}</h3><p class="cifra">${i.mejor.precio}</p><p>Mejor precio, en ${i.mejor.tienda}</p></div></li>`,
        )
        .join("")}</ul>`,
    };
  }

  /* ---------------------------------------------------------------- Ticket */
  const lineaTicket = (e, linea, i) => {
    const l = {
      ...linea,
      nombre: seguro(linea.nombre),
      producto: linea.producto && seguro(linea.producto),
    };
    const corregir = boton(
      "suelto",
      "Corregir",
      "corregir",
      `data-hacer="corregir" data-i="${i}" data-foco="c-${i}" aria-label="Corregir la línea «${l.nombre}»"`,
    );
    const cabeza = `<div class="linea"><h3>${l.nombre}</h3><span class="importe">${l.precio}</span></div><p class="leido">En el ticket: ${l.leido}</p>`;
    if (l.estado === "elegir")
      return `<li class="losa apunte pendiente" id="l-${i}">${cabeza}<div class="resolver" role="group" aria-labelledby="q-${i}"><p id="q-${i}">¿Cuál de estos productos es?</p><div class="opciones">${l.candidatos.map((c) => boton("segunda", c, null, `data-hacer="elegir" data-i="${i}" data-nombre="${c}" data-foco="e-${i}-${c}"`)).join("")}</div></div>${corregir}</li>`;
    if (l.estado === "nuevo")
      return `<li class="losa apunte pendiente" id="l-${i}">${cabeza}<form class="resolver" novalidate data-crear="${i}"><div class="campo"><label for="nuevo-${i}">Nombre del producto</label><input id="nuevo-${i}" name="nombre" required data-foco="n-${i}" value="${l.nombre.replace(/ \d+ unidades$/, "")}" autocomplete="off" aria-describedby="nuevo-${i}-e nh-${i}" /><p class="error" id="nuevo-${i}-e" role="alert"></p><p class="ayuda" id="nh-${i}">Cómo lo llamáis en casa. Se creará en tu catálogo con este nombre.</p></div><button type="submit" class="boton segunda">${icono("mas")}<span>Crear producto</span></button></form>${corregir}</li>`;
    return `<li class="losa apunte con-suelta" id="l-${i}">${suelta(e.productos.find((p) => p.nombre === linea.producto) ?? {})}<div>${cabeza}<p class="como">${l.estado === "auto" ? insignia("bien", "Reconocido automáticamente", "hecho") : insignia("bien", "Confirmado", "hecho")}${PAUSA}<span>${l.producto}</span></p>${corregir}</div></li>`;
  };

  const papel = (t) =>
    `<div class="papel"><p><b>${t.tienda}</b></p><p>${t.fecha}</p><dl>${t.lineas.map((l) => `<div><dt>${l.leido}</dt><dd>${l.precio}</dd></div>`).join("")}<div class="suma"><dt>Total</dt><dd>${t.total}</dd></div></dl></div>`;

  function ticket(e) {
    const t = e.ticket;
    const con = t.lineas.map((l, i) => [l, i]);
    const espera = con.filter(([l]) => !l.producto);
    const listas = con.filter(([l]) => l.producto);
    const q = espera.length;
    return {
      titulo: "Revisar ticket",
      accion: boton(
        "primaria",
        "Añadir al inventario",
        "mas",
        'data-hacer="aplicar" data-foco="accion"',
      ),
      html: `<div class="encabezado"><h1 tabindex="-1">Revisar ticket</h1></div>
      <div class="ficha"><p><b>${t.tienda}</b>${PAUSA}<span>${t.fecha}</span></p><p class="importe-total"><span>Importe total</span><b>${t.total}</b></p>${boton("segunda ver-foto", "Ver la foto del ticket", "foto", 'data-hacer="foto" data-foco="foto"')}</div>
      ${q ? "" : `<p class="listo"><b>${t.puesto ? "Este ticket ya está en el inventario." : "Todo revisado: ya puedes añadirlo al inventario."}</b></p>`}
      <div class="dos revisar"><div>
      ${q ? seccion("espera", "Pendientes de revisión", q, `<ul role="list" class="losas">${espera.map(([l, i]) => lineaTicket(e, l, i)).join("")}</ul>`) : ""}
      ${seccion("listas", "Revisados", listas.length, `<ul role="list" class="losas">${listas.map(([l, i]) => lineaTicket(e, l, i)).join("")}</ul>`)}
      </div><section class="grupo foto" aria-labelledby="foto-t"><h2 id="foto-t">Foto del ticket</h2>${papel(t)}</section></div>`,
    };
  }

  /* ---------------------------------------------------------------- Cocina */
  function cocina(e) {
    const con = e.productos.filter((p) => e.cocina.has(p.id));
    const ya = con.filter((p) => p.caducaEn <= 3).sort(antes);
    const semana = con
      .filter((p) => p.caducaEn > 3 && p.caducaEn <= 7)
      .sort(antes);
    const usar = (p) =>
      `<li class="losa gasta"><div><h3>${p.nombre}</h3><p>${caducidad(p.caducaEn)}${PAUSA}<span>${p.stock > 0 ? quedan(p) : "No queda nada"}</span></p></div>${tira(p, p.stock, p.minimo, { alto: 48, ...nueva(e, p) })}${p.stock <= 0 ? `<p class="ya-esta">${icono("hecho")}Todo usado</p>` : boton("primaria", `He usado ${cuanto(cantidadPaso(p), p)}`, null, `data-hacer="quitar" data-id="${p.id}" data-foco="u-${p.id}" aria-label="He usado ${cuanto(cantidadPaso(p), p)} de «${p.nombre}»"`)}</li>`;
    return {
      titulo: "Cocina",
      accion: boton(
        "primaria",
        "Apuntar consumo",
        "usar",
        'data-hacer="consumo" data-foco="accion"',
      ),
      html: `<div class="encabezado"><h1 tabindex="-1">Cocina</h1><p class="hora">Actualizado a las ${STOKY.hoy.hora}</p></div>
      <div class="dos"><div>
      ${seccion("ya", "Usar ya", null, ya.length ? `<ul role="list" class="losas">${ya.map(usar).join("")}</ul>` : `<p class="losa">No hay nada a punto de caducar</p>`)}
      ${seccion("semana", "Esta semana", null, semana.length ? `<ul role="list" class="losas">${semana.map(usar).join("")}</ul>` : `<p class="losa">Nada más caduca esta semana</p>`)}
      </div>${seccion(
        "fin",
        "Se está acabando",
        null,
        `<ul role="list" class="losas repone">${seAcaba(e)
          .map(
            (p) =>
              `<li class="losa"><h3>${p.nombre}</h3>${tira(p, p.stock, p.minimo, { alto: 48 })}<p>${p.stock > 0 ? `${p.stock === 1 ? "Queda" : "Quedan"} ${n(p.stock)} de ${cuanto(p.minimo, p)}` : "No queda nada"}</p>${
                e.apuntados.has(p.id)
                  ? `<p class="ya-esta">${icono("hecho")}Ya en la lista: ${cuanto(falta(p), p)}</p>`
                  : boton(
                      "segunda",
                      "Añadir a la lista",
                      "lista",
                      `data-hacer="apuntar" data-id="${p.id}" data-foco="a-${p.id}" aria-label="Añadir a la lista: «${p.nombre}»"`,
                    )
              }</li>`,
          )
          .join("")}</ul>`,
      )}</div>`,
    };
  }

  return {
    nueva,
    inicio,
    inventario,
    "inventario-productos": productos,
    compra,
    "compra-precios": precios,
    ticket,
    cocina,
    papel,
    listado,
  };
})();
