(() => {
  const { categoria: simbolo, icono } = window.Simbolos;
  const S = window.STOKY;
  const $ = (q, en = document) => en.querySelector(q);
  const $$ = (q, en = document) => [...en.querySelectorAll(q)];
  const porId = (id) => S.productos.find((p) => p.id === id);
  const seguro = (t) =>
    String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

  /* ---- Words ------------------------------------------------------------ */
  const num = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
  /** Whole words: "L" and "kg" are read out letter by letter. */
  const PALABRA = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
  const unidad = (p, n) =>
    PALABRA[p.unidad]?.[n === 1 ? 0 : 1] ?? (n === 1 ? p.unidad : p.unidades);
  /** The same for what comes already written: "0,85 €/L", "2 de 6 L", "100u". */
  const ENTERA = { l: PALABRA.L, kg: PALABRA.kg, u: ["unidad", "unidades"] };
  const enPalabras = (t) =>
    t
      .replace(/€\/(\S+)/g, (_, u) => {
        const una = PALABRA[u]?.[0] ?? u;
        return `€ ${una.endsWith("a") ? "la" : "el"} ${una}`;
      })
      .replace(
        /( ?)(\d+)( ?)(kg|L|u)\b/g,
        (_, antes, n, junto, u) =>
          `${junto ? antes : ", "}${n} ${ENTERA[u.toLowerCase()][n === "1" ? 0 : 1]}`,
      );
  const cuanto = (p, n = p.stock) => `${num(n)} ${unidad(p, n)}`;
  const minimo = (p) =>
    p.minimo === null ? "sin mínimo" : `mínimo ${cuanto(p, p.minimo)}`;
  const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const ESTADO = { ok: "Correcto", poco: "Queda poco", nada: "Sin stock" };
  const estadoDe = (p) =>
    p.stock <= 0
      ? "nada"
      : p.minimo !== null && p.stock < p.minimo
        ? "poco"
        : "ok";
  function caducidad({ caducaEn: d }) {
    if (d === null) return "No caduca";
    if (d < -1) return `Caducó hace ${-d} días`;
    if (d === -1) return "Caducó ayer";
    if (d === 0) return "Caduca hoy";
    if (d === 1) return "Caduca mañana";
    if (d < 60) return `Caduca en ${d} días`;
    return `Caduca en ${Math.round(d / 30)} meses`;
  }
  /**
   * How much hurry there is, which is all that colour says: none left or to be
   * used within three days, running short or off this week, or nothing to do.
   */
  const TONO = { nada: "ya", poco: "pronto", ok: "" };
  const tonoFecha = ({ caducaEn: d }) =>
    d === null || d > 7 ? "" : d > 3 ? "pronto" : "ya";
  const tono = (p) => {
    const los = [TONO[estadoDe(p)], tonoFecha(p)];
    return los.includes("ya") ? "ya" : los.includes("pronto") ? "pronto" : "";
  };
  /** A plate in the colour of the stripe beside it, or plain words. */
  const placa = (texto, cual) =>
    cual ? `<span class="placa ${cual}">${texto}</span>` : texto;
  const caducidadHtml = (p) =>
    p.caducaEn < 0
      ? `${placa("Caducado", "ya")} <span class="junto">hace ${p.caducaEn === -1 ? "1 día" : `${-p.caducaEn} días`}</span>`
      : placa(caducidad(p), tonoFecha(p));
  const estadoHtml = (p) => {
    const e = estadoDe(p);
    return `<span data-que="estado" class="${e === "ok" ? "" : `placa ${TONO[e]}`}">${ESTADO[e]}</span>`;
  };

  const quedan = (p) =>
    p.stock <= 0
      ? "No queda nada"
      : `${p.stock === 1 ? "Queda" : "Quedan"} ${cuanto(p)}`;
  const usaUno = (p) => Math.min(1, p.stock || 1);
  const usar = (p) => `Usar ${cuanto(p, usaUno(p))}`;

  /* ---- What there is on the page right now ------------------------------ */
  const estado = {
    categoria: "",
    busca: "",
    orden: "falta",
    /** Outcome of each receipt line, by position. */
    ticket: S.ticket.lineas.map((l) => ({
      hecho: l.estado === "confirmado" || l.estado === "auto",
      como: l.estado,
      producto: l.producto ?? null,
    })),
    aplicado: false,
    enLista: new Set(),
  };

  /** What fits, counted in the reader's own rem (see Sizes in pictos.css). */
  const raiz = document.documentElement;
  const esMesa = () => raiz.dataset.ancho.includes("mesa");
  function mide() {
    const rem = Number.parseFloat(getComputedStyle(raiz).fontSize);
    const [w, h] = [innerWidth / rem, innerHeight / rem];
    const mesa = w >= 64;
    // The post at the side needs the height for all its pieces.
    const tablet = !mesa && w >= 43.75 && h >= 50;
    raiz.dataset.ancho = Object.entries({
      mesa,
      tablet,
      amplio: mesa || tablet,
      movil: !mesa && !tablet,
      estrecho: w <= 22.4,
      minimo: w <= 17,
      justo: h < 46,
      // Text this big makes a strip of two or three rows, whatever the height.
      bajo: h < 30 || w <= 17,
    })
      .filter(([, si]) => si)
      .map(([nombre]) => nombre)
      .join(" ");
  }
  mide();

  /* ---- Parts ------------------------------------------------------------ */
  const boton = (texto, { ic = "", clase = "", mas = "" } = {}) =>
    `<button type="button" class="boton ${clase}" ${mas}>${ic ? icono(ic) : ""}<span>${texto}</span></button>`;

  /** Short of its minimum it says how far; with enough, only what there is. */
  const deCuanto = (p) =>
    estadoDe(p) === "ok"
      ? unidad(p, p.stock)
      : `de ${cuanto(p, p.minimo ?? 1)}`;
  const contador = (p, junto = deCuanto(p)) => `
    <div class="contador" role="group" aria-label="Cantidad de ${p.nombre}">
      <button type="button" data-hacer="usar" data-id="${p.id}" aria-label="${usar(p)} de ${p.nombre}" ${p.stock <= 0 ? 'aria-disabled="true"' : ""}>${icono("menos")}</button>
      <span class="contador-valor"><b data-que="numero">${num(p.stock)}</b> <span data-que="unidad">${junto}</span></span>
      <button type="button" data-hacer="sumar" data-id="${p.id}" aria-label="Añadir ${cuanto(p, 1)} de ${p.nombre}">${icono("mas")}</button>
    </div>`;

  const interruptor = (nombre, opciones, elegida) => `
    <div class="interruptor" role="group" aria-label="${nombre}">
      ${opciones
        .map(
          ([id, texto]) =>
            `<button type="button" data-hacer="alternar" data-id="${id}" aria-pressed="${id === elegida}">${texto}</button>`,
        )
        .join("")}
    </div>`;

  const campoTexto = (id, etiqueta, valor, mas = "") =>
    `<div class="campo-control"><label class="oculto" for="${id}">${etiqueta}</label><div class="con-icono">${icono("buscar")}<input id="${id}" value="${seguro(valor)}" ${mas} /></div></div>`;

  const seleccion = (id, etiqueta, opciones, valor, clase = "") => `
    <div class="campo-control"><label class="${clase}" for="${id}">${etiqueta}</label>
      <div class="seleccion"><select id="${id}">${opciones
        .map(
          ([v, t]) =>
            `<option value="${v}"${v === valor ? " selected" : ""}>${t}</option>`,
        )
        .join("")}</select>${icono("abajo")}</div></div>`;

  /** The symbol a row begins with, standing on the stripe. */
  const sello = (p) =>
    `<span class="sello">${simbolo(p.categoria, estadoDe(p), p.nombre)}</span>`;
  /** One line under a name. The comma is the pause somebody listening needs. */
  const dato = (html, clase = "", que = "") =>
    `<span class="fila-dato ${clase}"><span class="oculto">, </span><span${que ? ` data-que="${que}"` : ""}>${html}</span></span>`;
  /** A row's product, all of it one target that opens its sheet. */
  const ficha = (p, texto) =>
    `<button type="button" class="ficha-abre" aria-haspopup="dialog" data-hacer="ficha" data-id="${p.id}">${sello(p)}<span class="fila-texto"><span class="fila-nombre">${p.nombre}</span>${texto}</span></button>`;

  /* ---- Inventario ------------------------------------------------------- */
  const CATEGORIAS = [...new Set(S.productos.map((p) => p.categoria))];
  const ORDENES = [
    ["falta", "Lo que falta"],
    ["caduca", "Caduca antes"],
    ["nombre", "Por nombre"],
    ["lugar", "Por ubicación"],
  ];

  const directorio = () => `
    <div class="directorio" role="group" aria-label="Categorías">
      ${[["", "Todo"], ...CATEGORIAS.map((c) => [c, c])]
        .map(([id, texto]) => {
          const n = id
            ? S.productos.filter((p) => p.categoria === id).length
            : S.productos.length;
          return `<button type="button" data-hacer="categoria" data-id="${id}" aria-pressed="${estado.categoria === id}">${id ? simbolo(id) : icono("todo", "simbolo")}<span>${texto}</span><span class="directorio-n">${n}<span class="oculto"> ${n === 1 ? "producto" : "productos"}</span></span></button>`;
        })
        .join("")}
    </div>`;

  function elegidos() {
    const q = estado.busca
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "");
    const lista = S.productos.filter(
      (p) =>
        (!estado.categoria || p.categoria === estado.categoria) &&
        `${p.nombre} ${p.marca ?? ""} ${p.categoria} ${p.ubicacion}`
          .toLowerCase()
          .normalize("NFD")
          .replace(/\p{M}/gu, "")
          .includes(q),
    );
    const cual = { nada: 0, poco: 1, ok: 2 };
    const dias = (p) => p.caducaEn ?? Number.POSITIVE_INFINITY;
    const nombre = (a, b) => a.nombre.localeCompare(b.nombre, "es");
    const antes = (a, b) => (dias(a) === dias(b) ? 0 : dias(a) - dias(b));
    return lista.sort(
      {
        falta: (a, b) =>
          cual[estadoDe(a)] - cual[estadoDe(b)] || antes(a, b) || nombre(a, b),
        caduca: (a, b) => antes(a, b) || nombre(a, b),
        nombre,
        lugar: (a, b) =>
          S.ubicaciones.indexOf(a.ubicacion) -
            S.ubicaciones.indexOf(b.ubicacion) || nombre(a, b),
      }[estado.orden],
    );
  }

  const filaExistencias = (p) => `
    <li class="fila fila-stock" data-producto="${p.id}" data-tono="${tono(p)}">
      ${ficha(p, dato(estadoHtml(p)) + (p.caducaEn === null ? "" : dato(caducidadHtml(p))) + dato(p.ubicacion))}
      ${contador(p)}
    </li>`;

  const tablaExistencias = (lista) => `
    <table class="tabla" aria-labelledby="t-hay">
      <thead><tr><th class="sello" scope="col"><span class="oculto">Categoría</span></th><th scope="col">Producto</th><th scope="col">Ubicación</th><th scope="col">Quedan</th><th scope="col">Mínimo</th><th scope="col">Estado</th><th scope="col">Caducidad</th></tr></thead>
      <tbody>${lista
        .map(
          (p) => `<tr data-producto="${p.id}" data-tono="${tono(p)}">
            <td class="sello">${simbolo(p.categoria, estadoDe(p), p.nombre)}<span class="oculto">${p.categoria}</span></td>
            <th scope="row"><button type="button" class="ficha-abre" aria-haspopup="dialog" data-hacer="ficha" data-id="${p.id}"><span class="fila-nombre">${p.nombre}</span>${p.marca ? ` <span class="tabla-marca">${p.marca}</span>` : ""}</button></th>
            <td>${p.ubicacion}</td><td>${contador(p, unidad(p, p.stock))}</td>
            <td>${p.minimo === null ? "Sin mínimo" : cuanto(p, p.minimo)}</td>
            <td>${estadoHtml(p)}</td><td>${caducidadHtml(p)}</td></tr>`,
        )
        .join("")}</tbody>
    </table>`;

  function listaInventario() {
    const lista = elegidos();
    if (lista.length === 0)
      return `<div class="vacio">${icono("buscar")}<h2>No hay ningún producto así</h2><p>Prueba con otras palabras o mira el inventario entero.</p>${boton("Ver todo el inventario", { clase: "suave", mas: 'data-hacer="limpiar"' })}</div>`;
    return esMesa()
      ? tablaExistencias(lista)
      : `<ul class="lista">${lista.map(filaExistencias).join("")}</ul>`;
  }
  const cuenta = (n) => `${n} ${n === 1 ? "producto" : "productos"}`;

  function pintaLista() {
    $("#resultado").innerHTML = listaInventario();
    $("#cuenta").textContent = cuenta(elegidos().length);
  }

  const inventario = () => ({
    titulo: "Inventario",
    cabecera: directorio(),
    hoja: `
      <div class="herramientas">
        ${campoTexto("busca", "Buscar un producto", estado.busca, 'type="search" autocomplete="off" placeholder="Buscar"')}
        ${seleccion("orden", "Ordenar", ORDENES, estado.orden, "oculto")}
      </div>
      <p class="oculto" id="cuenta" role="status">${cuenta(elegidos().length)}</p>
      <h2 class="oculto" id="t-hay">Lo que hay en casa</h2>
      <div id="resultado">${listaInventario()}</div>`,
  });

  /* ---- Inicio ----------------------------------------------------------- */
  const porCaducar = (hasta, desde = Number.NEGATIVE_INFINITY) =>
    S.productos
      .filter((p) => p.caducaEn !== null && p.stock > 0)
      .filter((p) => p.caducaEn <= hasta && p.caducaEn > desde)
      .sort((a, b) => a.caducaEn - b.caducaEn);
  const acabandose = () =>
    S.productos
      .filter((p) => estadoDe(p) !== "ok")
      .sort((a, b) => a.stock / a.minimo - b.stock / b.minimo);

  const inicio = () => ({
    titulo: "Inicio",
    cabecera: `
      <div class="acciones">
        ${boton("Apuntar consumo", { ic: "consumo", clase: "blanco", mas: 'data-hacer="abrir-consumo"' })}
        <a class="boton blanco" href="#ticket">${icono("subir")}<span>Subir un ticket</span></a>
      </div>`,
    hoja: `
      <div class="dos">
        <section aria-labelledby="t-caduca">
          <h2 id="t-caduca">Caduca en los próximos 7 días</h2>
          <ul class="lista">${porCaducar(7)
            .map((p) => filaInicio(p, "usar"))
            .join("")}</ul>
          <p class="mas"><a class="boton suave" href="#inventario" data-orden="caduca">Ver el inventario</a></p>
        </section>
        <section aria-labelledby="t-acaba">
          <h2 id="t-acaba">Se está acabando</h2>
          <ul class="lista">${acabandose()
            .map((p) => filaInicio(p, "lista"))
            .join("")}</ul>
          <p class="mas"><a class="boton suave" href="#compra">Ver la lista de la compra</a></p>
        </section>
      </div>`,
  });
  /** Once pressed it says so and takes it back: this undo never runs out. */
  const aLaLista = (p, enCocina = false) => {
    const dentro = estado.enLista.has(p.id);
    const nombre = dentro
      ? `En la lista: ${p.nombre}. Pulsa para quitarlo`
      : `Añadir a la lista: ${p.nombre}`;
    return boton(
      dentro ? "En la lista" : enCocina ? "Añadir a la lista" : "A la lista",
      {
        ic: dentro ? "tick" : "",
        clase: dentro ? "en-lista" : "suave",
        mas: `data-hacer="a-la-lista" data-id="${p.id}" aria-label="${nombre}"`,
      },
    );
  };
  const botonUsar = (p, clase) =>
    boton(usar(p), {
      clase,
      mas: `data-hacer="usar" data-id="${p.id}" aria-label="${usar(p)} de ${p.nombre}"${p.stock <= 0 ? ' aria-disabled="true"' : ""}`,
    });
  const filaInicio = (p, accion) => `
    <li class="fila fila-accion" data-producto="${p.id}" data-tono="${tono(p)}">
      ${ficha(
        p,
        accion === "usar"
          ? dato(caducidadHtml(p)) + dato(queda(p, "usar"), "", "queda")
          : dato(estadoHtml(p)) + dato(queda(p, "lista"), "", "queda"),
      )}
      ${accion === "usar" ? botonUsar(p, "suave") : aLaLista(p)}
    </li>`;

  /* ---- Compra ----------------------------------------------------------- */
  const categoriaDe = (item) => porId(item.id)?.categoria ?? item.nombre;
  /** What there is at home, and "enough" once it is in the trolley. */
  const enCasa = (item) => {
    if (item.comprado) return "ok";
    const p = porId(item.id);
    return p ? estadoDe(p) : "nada";
  };
  /** In the trolley there is no hurry left, and its stripe says so. */
  const tonoCompra = (item) => (porId(item.id) ? TONO[enCasa(item)] : "");
  const filaCompra = (item) => `
    <li class="fila fila-compra" data-item="${item.id}" data-tono="${tonoCompra(item)}">
      <button type="button" role="checkbox" data-hacer="comprar" data-id="${item.id}" aria-checked="${item.comprado}">
        <span class="sello">${simbolo(categoriaDe(item), enCasa(item), item.nombre)}</span>
        <span class="fila-texto">
          <span class="fila-nombre">${item.nombre}</span>
          ${dato(`<b>${enPalabras(item.cantidad)}</b> ${item.tienda ? `en ${item.tienda}` : "en cualquier sitio"}`, "fila-cantidad")}
          ${item.comprado ? "" : dato(item.mejor ? `Mejor precio: <b>${enPalabras(item.mejor.precio)}</b> <span class="junto">en ${item.mejor.tienda}</span>` : "Sin precios todavía") + dato(placa(enPalabras(item.casa), tonoCompra(item)))}
        </span>
        <span class="casilla">${icono("tick")}</span>
      </button>
    </li>`;
  const comprados = () => S.lista.items.filter((i) => i.comprado);

  function listasCompra() {
    const falta = S.lista.items.filter((i) => !i.comprado);
    return `
      <section aria-labelledby="t-lista">
        <h2 id="t-lista">${S.lista.nombre}</h2>
        ${falta.length ? `<ul class="lista">${falta.map(filaCompra).join("")}</ul>` : `<div class="vacio"><p>Ya lo tienes todo en el carro.</p></div>`}
      </section>
      ${comprados().length ? `<section aria-labelledby="t-carro"><h2 id="t-carro">En el carro</h2><ul class="lista lista-carro">${comprados().map(filaCompra).join("")}</ul></section>` : ""}`;
  }
  const compra = () => ({
    titulo: "Compra",
    cabecera: `<p class="cabecera-dato" id="progreso">${progreso()}</p>`,
    hoja: `<div id="resultado" class="dos">${listasCompra()}</div>`,
  });
  const progreso = () =>
    `${comprados().length} de ${S.lista.items.length} comprados`;

  /* ---- Revisar ticket ---------------------------------------------------- */
  const pendientes = () => estado.ticket.filter((l) => !l.hecho).length;
  const textoPendientes = () => {
    const n = pendientes();
    if (n === 0) return "Todo revisado: ya puedes añadirlo al inventario.";
    return n === 1
      ? "1 producto pendiente de revisión"
      : `${n} productos pendientes de revisión`;
  };
  function lineaTicket(l, i) {
    const r = estado.ticket[i];
    const producto = S.productos.find((p) => p.nombre === r.producto);
    if (r.hecho)
      return `<li class="fila fila-linea" data-linea="${i}"><div class="sello">${simbolo(producto?.categoria ?? r.producto, "ok", r.producto)}</div>
        <div class="fila-texto"><h3 tabindex="-1">${seguro(r.producto)}</h3>
          <p>${r.como === "auto" ? "Reconocido automáticamente" : "Confirmado"}</p>
          <p class="leido">En el ticket: ${enPalabras(l.nombre)}</p></div>
        <p class="importe">${l.precio}</p>
        <div class="fila-acciones">${boton("Corregir", { ic: "corregir", clase: "suave", mas: `data-hacer="corregir" aria-haspopup="dialog" data-id="${i}" aria-label="Corregir la línea «${enPalabras(l.nombre)}»"` })}</div></li>`;
    const tarea =
      l.estado === "elegir"
        ? `<p id="p${i}">¿Cuál de estos productos es?</p><div class="opciones" role="group" aria-labelledby="p${i}">${l.candidatos
            .map((c) =>
              boton(c, {
                clase: "suave",
                mas: `data-hacer="elegir" data-id="${i}" data-producto-elegido="${c}"`,
              }),
            )
            .join("")}</div>`
        : `<div class="crear"><div class="campo-control"><label for="nuevo${i}">Nombre del producto</label><input id="nuevo${i}" value="${l.nombre.replace(/ \d+\w+$/, "")}" aria-describedby="ayuda${i}" autocomplete="off" /><p class="ayuda" id="ayuda${i}" aria-live="polite">Cómo lo llamáis en casa.</p></div>${boton("Crear producto", { ic: "mas", clase: "suave", mas: `data-hacer="crear" data-id="${i}"` })}</div>`;
    return `<li class="fila fila-linea pendiente" data-linea="${i}" data-tono="pronto">
      <div class="sello">${l.estado === "elegir" ? icono("duda", "simbolo") : simbolo(l.nombre, "nada", l.nombre)}</div>
      <div class="fila-texto"><h3 tabindex="-1">${enPalabras(l.nombre)}</h3></div><p class="importe">${l.precio}</p>
      <div class="tarea">${tarea}</div></li>`;
  }
  function lineasTicket() {
    const de = (hecho) =>
      S.ticket.lineas
        .map((l, i) => [l, i])
        .filter(([, i]) => estado.ticket[i].hecho === hecho)
        .map(([l, i]) => lineaTicket(l, i))
        .join("");
    return `
      <section aria-labelledby="t-pend"><h2 id="t-pend" tabindex="-1">${textoPendientes()}</h2>${pendientes() ? `<ul class="lista">${de(false)}</ul>` : ""}</section>
      <section aria-labelledby="t-listo"><h2 id="t-listo">Ya reconocidos</h2><ul class="lista">${de(true)}</ul></section>`;
  }
  const ticket = () => ({
    titulo: "Revisar ticket",
    cabecera: `
      <dl class="datos"><div><dt class="oculto">Tienda</dt><dd><b>${S.ticket.tienda}</b></dd></div><div><dt class="oculto">Fecha de compra</dt><dd>${S.ticket.fecha}</dd></div><div class="total"><dt>Importe total</dt><dd>${S.ticket.total}</dd></div></dl>
      ${boton("Ver la foto del ticket", { ic: "foto", clase: "blanco", mas: 'data-hacer="foto" aria-haspopup="dialog"' })}`,
    hoja: `<div id="resultado" class="dos">${lineasTicket()}</div>`,
  });

  /* ---- Cocina ------------------------------------------------------------ */
  const filaCocina = (p, accion) => `
    <li class="fila fila-cocina" data-producto="${p.id}" data-tono="${tono(p)}">
      ${sello(p)}
      <div class="fila-texto"><h3 class="fila-nombre">${p.nombre}</h3>
        <p>${accion === "usar" ? caducidadHtml(p) : estadoHtml(p)}</p>
        <p data-que="queda">${queda(p, accion)}</p></div>
      ${accion === "usar" ? botonUsar(p, "suave") : aLaLista(p, true)}
    </li>`;
  const queda = (p, accion) => {
    if (accion === "usar") return quedan(p);
    if (p.stock <= 0) return mayuscula(minimo(p));
    return `${p.stock === 1 ? "Queda" : "Quedan"} ${num(p.stock)} de ${cuanto(p, p.minimo)}`;
  };
  const parteCocina = (id, titulo, lista, accion) => `
    <section aria-labelledby="c-${id}"><h2 id="c-${id}">${titulo}</h2>
      <ul class="lista">${lista.map((p) => filaCocina(p, accion)).join("")}</ul></section>`;
  const cocina = () => ({
    titulo: "Cocina",
    cabecera: `<p class="cabecera-texto">Actualizado a las ${S.hoy.hora}</p>`,
    hoja: `<div class="dos">
      ${parteCocina("ya", "Usar ya", porCaducar(3), "usar")}
      <div>${parteCocina("semana", "Esta semana", porCaducar(7, 3), "usar")}
      ${parteCocina("acaba", "Se está acabando", acabandose(), "lista")}</div></div>`,
  });

  /* ---- Shell ------------------------------------------------------------- */
  const LUGARES = [
    ["inicio", "Inicio"],
    ["compra", "Compra"],
    ["inventario", "Inventario"],
    ["ticket", "Tickets"],
    ["cocina", "Cocina"],
  ];
  /** The one thing to press, always the piece that closes the bar. */
  const TECLA = {
    inicio: ["Añadir stock", "mas", "abrir-alta"],
    inventario: ["Añadir stock", "mas", "abrir-alta"],
    compra: ["Escanear", "escanear", "escanear"],
    ticket: ["Añadir al inventario", "mas", "aplicar"],
  };
  const MARCA = `<svg class="marca" viewBox="0 0 64 64" aria-hidden="true"><path d="M2 2H30V30H2ZM62 2V30H34A28 28 0 0 1 62 2ZM2 34H30V62A28 28 0 0 1 2 34Z"/><path class="marca-hueco" d="M37 37H59V59H37Z"/></svg>`;

  function pintaBarra(donde) {
    const [texto, ic, hacer] = TECLA[donde] ?? [];
    $("#barra").innerHTML = `
      <a class="casa" href="#inicio">${MARCA}<span>Stoky</span></a>
      <div class="pie"><nav class="lugares" aria-label="Navegación principal">${LUGARES.map(
        ([id, nombre]) =>
          `<a href="#${id}" class="lugar-${id}" ${id === donde ? 'aria-current="page"' : ""}>${icono(id === "ticket" ? "tickets" : id)}<span>${nombre}</span></a>`,
      ).join("")}</nav>
      ${texto ? `<button type="button" class="tecla" data-hacer="${hacer}"${hacer === "aplicar" ? "" : ' aria-haspopup="dialog"'}>${icono(ic)}<span>${texto}</span></button>` : ""}</div>
      <button type="button" class="cuenta" aria-haspopup="dialog" data-hacer="cuenta" aria-label="Tu cuenta: ${S.persona.nombre}">${icono("cuenta")}</button>`;
    vigia.disconnect();
    vigia.observe($(".pie"));
  }

  const PANTALLAS = { inicio, inventario, compra, ticket, cocina };
  function pinta() {
    const donde = PANTALLAS[location.hash.slice(1)]
      ? location.hash.slice(1)
      : "inicio";
    const p = PANTALLAS[donde]();
    document.documentElement.dataset.seccion = donde;
    document.title = `${p.titulo.replace("\u00ad", "")}, Stoky`;
    pintaBarra(donde);
    $("#contenido").innerHTML = `
      <header class="cabecera">
        <h1 tabindex="-1">${p.titulo}</h1>${p.cabecera}
      </header>
      <div class="hoja">${p.hoja}</div>`;
    p.despues?.();
  }

  /* ---- Notice: stays until it is closed, replaced or left behind ---------- */
  const caja = $("#aviso");
  /**
   * `deshacer` puts it back and may answer with what to say; `vuelve` finds
   * where the hands were, for when the notice and its buttons go.
   */
  function avisa(texto, deshacer, vuelve) {
    for (const b of $$("button", caja)) b.remove();
    $("p", caja).textContent = texto;
    caja.insertAdjacentHTML(
      "beforeend",
      `${deshacer ? boton("Deshacer", { ic: "deshacer", mas: 'data-hacer="deshacer" aria-keyshortcuts="Control+Z"' }) : ""}<button type="button" class="redondo" data-hacer="cerrar-aviso" aria-label="Cerrar el aviso">${icono("cerrar")}</button>`,
    );
    caja.deshacer = deshacer;
    caja.vuelve = vuelve;
    caja.classList.add("visible");
  }
  function cierraAviso() {
    caja.classList.remove("visible");
    for (const b of $$("button", caja)) b.remove();
    $("p", caja).textContent = "";
    caja.deshacer = null;
  }
  const alSitio = () => {
    const sitio = caja.vuelve?.();
    (sitio ?? $("dialog[open] h2") ?? $("h1"))?.focus({
      preventScroll: !sitio,
    });
  };
  /** The strip grows a row when its words do not fit in one. */
  const vigia = new ResizeObserver(([{ target }]) => {
    if (getComputedStyle(target).position === "fixed")
      raiz.style.setProperty("--pie-alto", `${target.offsetHeight}px`);
  });
  new ResizeObserver(() =>
    raiz.style.setProperty(
      "--aviso-alto",
      caja.classList.contains("visible") && !caja.closest("dialog")
        ? `${caja.offsetHeight}px`
        : "0px",
    ),
  ).observe(caja);

  /* ---- What changes a product ------------------------------------------- */
  /** In place: the row stays put and its symbol turns. */
  function refresca(p) {
    const e = estadoDe(p);
    for (const fila of $$(`[data-producto="${p.id}"]`)) {
      fila.dataset.tono = tono(p);
      const s = $(".simbolo[data-estado]", fila);
      if (s) s.dataset.estado = e;
      const pon = (que, valor) => {
        const el = $(`[data-que="${que}"]`, fila);
        if (el) el[que === "estado" ? "outerHTML" : "textContent"] = valor;
      };
      pon("numero", num(p.stock));
      pon("unidad", fila.tagName === "TR" ? unidad(p, p.stock) : deCuanto(p));
      pon("estado", estadoHtml(p));
      pon("queda", queda(p, $('[data-hacer="usar"]', fila) ? "usar" : "lista"));
      const b = $('[data-hacer="usar"]', fila);
      if (!b) continue;
      b.setAttribute("aria-disabled", String(p.stock <= 0));
      b.setAttribute("aria-label", `${usar(p)} de ${p.nombre}`);
      if (b.matches(".boton")) $("span", b).textContent = usar(p);
    }
  }
  function cambia(p, cuantoMas, verbo, desde) {
    const antes = p.stock;
    p.stock = Math.max(0, Math.round((p.stock + cuantoMas) * 100) / 100);
    refresca(p);
    avisa(
      `Has ${verbo} ${cuanto(p, Math.abs(cuantoMas))} de «${p.nombre}». ${quedan(p)}${estadoDe(p) === "poco" ? ", menos del mínimo" : ""}.`,
      () => {
        p.stock = antes;
        refresca(p);
        return `Deshecho. ${quedan(p)} de «${p.nombre}».`;
      },
      () => (desde?.isConnected ? desde : null),
    );
  }

  /* ---- Dialogs ------------------------------------------------------------ */
  const d = $("#dialogo");
  /** What a form does, once its dialog is out of the way and the focus is back. */
  let alCerrar = null;
  d.addEventListener("close", () => {
    document.body.append(caja);
    alCerrar?.();
    alCerrar = null;
  });
  function abre(titulo, cuerpo, clase = "") {
    cierraAviso();
    d.className = `dialogo ${clase}`;
    d.innerHTML = `<div class="dialogo-cabeza"><h2 id="dialogo-titulo" tabindex="-1">${titulo}</h2><button type="button" class="redondo" data-hacer="cerrar" aria-label="Cerrar">${icono("cerrar")}</button></div>${cuerpo}`;
    d.append(caja);
    d.showModal();
  }
  const ayudaCantidad = (tipo, p) =>
    `En ${unidad(p, 2)}. ${tipo === "alta" ? "Ahora" : "Como mucho lo que hay:"} ${quedan(p).toLowerCase()}.`;
  /** Says which field, why and how to put it right, and goes there. */
  function falla(campo, texto) {
    const ayuda = $(`#${campo.getAttribute("aria-describedby")}`);
    ayuda.dataset.ayuda ??= ayuda.textContent;
    ayuda.classList.add("error");
    ayuda.innerHTML = `${icono("aviso")}<span>${seguro(texto)}</span>`;
    campo.setAttribute("aria-invalid", "true");
    campo.focus();
  }
  function corrige(campo) {
    const ayuda = $(`#${campo.getAttribute("aria-describedby")}`);
    campo.removeAttribute("aria-invalid");
    ayuda.classList.remove("error");
    ayuda.textContent = ayuda.dataset.ayuda;
  }
  const formulario = (tipo) => {
    const alta = tipo === "alta";
    const lista = S.productos.filter((p) => alta || p.stock > 0);
    abre(
      alta ? "Añadir stock" : "Apuntar consumo",
      `<form method="dialog" novalidate data-form="${tipo}">
        ${seleccion(
          "d-producto",
          "Producto",
          lista.map((p) => [p.id, p.nombre]),
          lista[0].id,
        )}
        <div class="campo-control"><label for="d-cuanto">${alta ? "Cantidad" : "Cantidad usada"}</label><input id="d-cuanto" inputmode="decimal" value="1" autocomplete="off" aria-describedby="d-ayuda" /><p class="ayuda" id="d-ayuda" aria-live="polite">${ayudaCantidad(tipo, lista[0])}</p></div>
        <button class="boton lleno">${alta ? "Añadir stock" : "Apuntar consumo"}</button></form>`,
    );
  };

  const { sistema: OPCIONES } = window.Ajustes;
  const radio = (que, id, contenido, elegido, mas = "") =>
    `<label class="radio"${mas}><input type="radio" name="${que}" value="${id}"${elegido ? " checked" : ""} data-ajuste="${que}" /><span>${contenido}</span></label>`;
  /** The three choices, in the system's own controls. */
  function apariencia(nivel = "h3") {
    const e = window.Ajustes.estado;
    return `<div class="apariencia">
      <fieldset><legend><${nivel}>Tema</${nivel}></legend>${[
        ["sistema", "El del dispositivo"],
        ["light", "Claro"],
        ["dark", "Oscuro"],
      ]
        .map(([id, t]) => radio("tema", id, t, e.tema === id))
        .join("")}</fieldset>
      <fieldset><legend><${nivel}>Paleta</${nivel}></legend>${OPCIONES.paletas
        .map((p) =>
          radio(
            "paleta",
            p.id,
            `${p.nombre}<span class="muestra" aria-hidden="true">${p.muestra.map((c) => `<i style="background:${c}"></i>`).join("")}</span>`,
            e.paleta === p.id,
          ),
        )
        .join("")}</fieldset>
      <fieldset><legend><${nivel}>Tipografía</${nivel}></legend>${OPCIONES.tipografias
        .map((t) =>
          radio(
            "tipografia",
            t.id,
            `<span data-tipografia="${t.id}" class="en-su-letra">${t.nombre}</span>`,
            e.tipografia === t.id,
          ),
        )
        .join("")}</fieldset></div>`;
  }

  /* ---- Hands --------------------------------------------------------------- */
  const HACER = {
    saltar(_, ev) {
      ev.preventDefault();
      $("h1").focus();
    },
    usar(b) {
      const p = porId(b.dataset.id);
      if (p.stock <= 0) return;
      const n = usaUno(p);
      cambia(p, -n, "usado", b);
    },
    sumar(b) {
      const p = porId(b.dataset.id);
      cambia(p, 1, "añadido", b);
    },
    alternar(b) {
      for (const otro of $$("button", b.parentElement))
        otro.setAttribute("aria-pressed", String(otro === b));
    },
    categoria(b) {
      estado.categoria = b.dataset.id;
      for (const otro of $$(".directorio button"))
        otro.setAttribute("aria-pressed", String(otro === b));
      pintaLista();
    },
    limpiar() {
      estado.categoria = "";
      estado.busca = "";
      pinta();
      $("h1").focus();
    },
    comprar(b) {
      const item = S.lista.items.find((i) => i.id === b.dataset.id);
      const fila = b.closest("li");
      const vecina = fila.nextElementSibling ?? fila.previousElementSibling;
      const pon = (comprado, foco = vecina?.dataset.item) => {
        item.comprado = comprado;
        // The symbol turns first; the row then goes to its new place.
        const s = $(`[data-item="${item.id}"] .simbolo`);
        if (s) s.dataset.estado = enCasa(item);
        const li = s?.closest("li");
        if (li) li.dataset.tono = tonoCompra(item);
        $(`[data-item="${item.id}"] button`)?.setAttribute(
          "aria-checked",
          String(comprado),
        );
        const espera = matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : 400;
        clearTimeout(pintaCompra.reloj);
        pintaCompra.reloj = setTimeout(
          () => pintaCompra(item.id, foco),
          espera,
        );
        $("#progreso").textContent = progreso();
      };
      const antes = item.comprado;
      pon(!antes);
      const como = () =>
        `«${item.nombre}» ${item.comprado ? "está en el carro" : "vuelve a la lista"}. ${progreso()}.`;
      avisa(
        como(),
        () => {
          pon(antes, item.id);
          return `Deshecho. ${como()}`;
        },
        () => $(`[data-item="${item.id}"] button`),
      );
    },
    deshacer() {
      const dice = caja.deshacer?.();
      caja.deshacer = null;
      alSitio();
      if (dice) avisa(dice, null, caja.vuelve);
      else cierraAviso();
    },
    "cerrar-aviso"() {
      alSitio();
      cierraAviso();
    },
    "a-la-lista"(b) {
      const p = porId(b.dataset.id);
      const enCocina = b.closest(".fila-cocina") !== null;
      const el = () => $(`[data-hacer="a-la-lista"][data-id="${p.id}"]`);
      const pon = (dentro) => {
        estado.enLista[dentro ? "add" : "delete"](p.id);
        el().outerHTML = aLaLista(p, enCocina);
        return `«${p.nombre}» ${dentro ? "está en" : "ya no está en"} la lista de la compra.`;
      };
      const antes = estado.enLista.has(p.id);
      avisa(pon(!antes), () => pon(antes), el);
      el().focus({ preventScroll: true });
    },
    elegir: (b) => resuelve(b.dataset.id, b.dataset.productoElegido),
    crear(b) {
      const campo = $(`#nuevo${b.dataset.id}`);
      if (campo.value.trim()) resuelve(b.dataset.id, campo.value.trim());
      else falla(campo, "Falta el nombre. Escribe cómo lo llamáis en casa.");
    },
    corregir(b) {
      const l = S.ticket.lineas[b.dataset.id];
      const r = estado.ticket[b.dataset.id];
      abre(
        "Corregir la línea",
        `<form method="dialog" data-form="corregir" data-id="${b.dataset.id}">
          ${seleccion(
            "d-producto",
            "Producto",
            S.productos.map((p) => [p.nombre, p.nombre]),
            r.producto,
          )}
          <p>En el ticket: ${enPalabras(l.nombre)}, ${l.precio}</p>
          <button class="boton lleno">Guardar corrección</button></form>`,
      );
    },
    ficha(b) {
      const p = porId(b.dataset.id);
      const enLista = S.lista.items.find((i) => i.id === p.id);
      const linea = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
      abre(
        p.nombre,
        `<div class="ficha" data-producto="${p.id}" data-tono="${tono(p)}">
          <div class="ficha-simbolo">${simbolo(p.categoria, estadoDe(p), p.nombre)}</div>
          <div class="ficha-ahora"><p class="ficha-estado">${estadoHtml(p)}</p>${contador(p)}</div>
          <dl>${linea("Mínimo", p.minimo === null ? "Sin mínimo" : cuanto(p, p.minimo))}${linea("Caducidad", caducidadHtml(p))}${linea("Ubicación", p.ubicacion)}${linea("Categoría", p.categoria)}${p.marca ? linea("Marca", p.marca) : ""}${enLista?.mejor ? linea("Mejor precio", `<b>${enPalabras(enLista.mejor.precio)}</b> en ${enLista.mejor.tienda}`) : ""}</dl>
          ${p.id === "leche" ? window.Pictos.grafica() : ""}
        </div>`,
        "dialogo-ficha",
      );
    },
    foto() {
      abre(
        "Foto del ticket",
        `<div class="foto-ticket"><p>${S.ticket.tienda}, ${S.ticket.fecha}</p><ul>${S.ticket.lineas
          .map(
            (l) => `<li><span>${l.leido}</span><span>${l.precio}</span></li>`,
          )
          .join("")}</ul><p><b>Total ${S.ticket.total}</b></p></div>`,
      );
    },
    aplicar() {
      if (pendientes() === 0) {
        const ya = estado.aplicado;
        estado.aplicado = true;
        avisa(
          ya
            ? "Este ticket ya está en el inventario."
            : "Ticket añadido al inventario.",
          ya
            ? null
            : () => {
                estado.aplicado = false;
                return "Deshecho. El ticket no está en el inventario.";
              },
          () => $(".tecla"),
        );
        return;
      }
      const primero = $(".pendiente h3");
      avisa(`Antes de añadirlo: ${textoPendientes()}.`, null, () => primero);
      primero?.focus({ preventScroll: true });
      primero?.scrollIntoView({ block: "center" });
    },
    escanear() {
      abre(
        "Escanear",
        `<form method="dialog" novalidate data-form="codigo"><p>No hay cámara disponible. Escribe el código en su lugar.</p>
        <div class="campo-control"><label for="d-codigo">Código de barras</label><input id="d-codigo" inputmode="numeric" autocomplete="off" aria-describedby="d-ayuda" autofocus /><p class="ayuda" id="d-ayuda" aria-live="polite">Los números que hay debajo de las barras.</p></div>
        <button class="boton lleno">Buscar</button></form>`,
      );
    },
    "abrir-alta": () => formulario("alta"),
    "abrir-consumo": () => formulario("consumo"),
    cuenta() {
      abre(
        "Tu cuenta",
        `<p class="dialogo-hogar"><b>${S.persona.nombre}</b>, ${S.hogar}</p>
        <nav class="cuenta-enlaces" aria-label="Más sitios"><a href="#cocina" data-hacer="cerrar-e-ir">${icono("cocina")}<span>Cocina</span></a><a href="#sistema" data-hacer="cerrar-e-ir">${icono("configuracion")}<span>Configuración</span></a></nav>
        ${apariencia()}`,
      );
    },
    cerrar: () => $("#dialogo").close(),
    "cerrar-e-ir": () => $("#dialogo").close(),
  };

  const cuantasQuedan = () => textoPendientes().replace(/\.$/, "");
  function resuelve(i, producto, corregida = false) {
    const antes = { ...estado.ticket[i] };
    const pon = (r) => {
      estado.ticket[i] = r;
      $("#resultado").innerHTML = lineasTicket();
    };
    pon({ hecho: true, como: "confirmado", producto });
    const linea = () => $(`[data-linea="${i}"] h3`);
    avisa(
      `Confirmado: «${producto}». ${cuantasQuedan()}.`,
      () => {
        pon(antes);
        return `Deshecho. ${cuantasQuedan()}.`;
      },
      linea,
    );
    ((corregida ? linea() : $(".pendiente h3")) ?? $("#t-pend")).focus();
  }
  /** `cual` has moved to the other list; whoever was on it goes on from `foco`. */
  function pintaCompra(cual, foco) {
    if (document.documentElement.dataset.seccion !== "compra") return;
    const tenia = document.activeElement?.closest?.("[data-item]");
    $("#resultado").innerHTML = listasCompra();
    if (!tenia) return;
    const id = tenia.dataset.item === cual ? foco : tenia.dataset.item;
    ($(`[data-item="${id}"] button`) ?? $("h1")).focus();
  }

  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-hacer], [data-orden]");
    if (!b || b.getAttribute("aria-disabled") === "true") return;
    if (b.dataset.orden) {
      estado.orden = b.dataset.orden;
      estado.categoria = "";
      estado.busca = "";
    }
    HACER[b.dataset.hacer]?.(b, ev);
  });
  document.addEventListener("input", (ev) => {
    const { id, value } = ev.target;
    if (ev.target.getAttribute("aria-invalid")) corrige(ev.target);
    if (id === "busca") estado.busca = value;
    else if (id === "orden") estado.orden = value;
    else return;
    pintaLista();
  });
  // The strip of categories brings the whole piece in, not only its edge.
  document.addEventListener("focusin", (ev) => {
    if (ev.target.matches(".directorio :focus-visible"))
      ev.target.scrollIntoView({ block: "nearest", inline: "center" });
  });
  document.addEventListener("change", (ev) => {
    const { ajuste } = ev.target.dataset;
    if (ajuste) window.Ajustes.aplicar({ [ajuste]: ev.target.value });
    const { form } = ev.target.form?.dataset ?? {};
    if (ev.target.id !== "d-producto" || form === "corregir") return;
    // Another product, another unit.
    $("#d-ayuda").dataset.ayuda = ayudaCantidad(form, porId(ev.target.value));
    corrige($("#d-cuanto"));
  });
  /** What is wrong with an amount, or nothing. */
  function malaCantidad(escrito, n, tope) {
    if (escrito === "") return "Falta la cantidad. Escribe un número, como 2.";
    if (Number.isNaN(n))
      return `«${escrito}» no es un número. Escribe solo la cifra, como 2.`;
    if (n <= 0) return "Tiene que ser más que cero. Escribe un número, como 2.";
    if (n > tope) return `No hay tanto. Escribe ${num(tope)} o menos.`;
    return "";
  }
  function malCodigo(escrito) {
    if (escrito === "")
      return "Falta el código. Son los números que hay debajo de las barras.";
    if (/\D/.test(escrito))
      return "El código solo lleva números. Quita lo que no lo sea.";
    if (![8, 12, 13, 14].includes(escrito.length))
      return `El código suele tener 13 números, o 8 si es corto, y este tiene ${escrito.length}. Míralo otra vez.`;
    return "";
  }
  document.addEventListener("submit", (ev) => {
    const { form, id } = ev.target.dataset;
    if (form === "corregir") {
      const producto = $("#d-producto").value;
      alCerrar = () => resuelve(id, producto, true);
      return;
    }
    const campo = $(form === "codigo" ? "#d-codigo" : "#d-cuanto");
    const escrito = campo.value.trim().replace(/\s/g, "");
    const p = form === "codigo" ? null : porId($("#d-producto").value);
    const n = Number(escrito.replace(",", "."));
    const mal = p
      ? malaCantidad(escrito, n, form === "consumo" ? p.stock : Infinity)
      : malCodigo(escrito);
    if (mal) {
      ev.preventDefault();
      falla(campo, mal);
      return;
    }
    alCerrar = p
      ? () =>
          form === "alta"
            ? cambia(p, n, "añadido", document.activeElement)
            : cambia(p, -n, "usado", document.activeElement)
      : () =>
          avisa(
            `Ningún producto de casa tiene el código ${escrito}. Búscalo por su nombre en Inventario.`,
            null,
            () => $(".tecla"),
          );
  });
  // Undo from wherever the hands are: the notice is last in the tab order.
  document.addEventListener("keydown", (ev) => {
    if (!(ev.ctrlKey || ev.metaKey) || ev.shiftKey || ev.key !== "z") return;
    if (!caja.deshacer || ev.target.matches("input, select")) return;
    ev.preventDefault();
    HACER.deshacer();
  });

  window.Pictos = {
    PANTALLAS,
    TONO,
    apariencia,
    boton,
    contador,
    interruptor,
    seleccion,
    sello,
    porId,
    filaExistencias,
    avisa,
    HACER,
    MARCA,
    $,
  };
  function otraMedida() {
    const antes = esMesa();
    mide();
    if (esMesa() !== antes) pinta();
  }
  window.addEventListener("resize", otraMedida);
  // One rem wide: it changes when the reader changes the size of the text.
  const regla = document.createElement("i");
  regla.className = "regla";
  document.body.append(regla);
  new ResizeObserver(otraMedida).observe(regla);
  // An observer answers a frame late; a stylesheet put in by the reader, at once.
  new MutationObserver(otraMedida).observe(document.head, { childList: true });
  window.addEventListener("hashchange", () => {
    cierraAviso();
    pinta();
    window.scrollTo(0, 0);
    $("h1").focus({ preventScroll: true });
  });
  // sistema.js adds its screen before the first one is drawn.
  document.addEventListener("DOMContentLoaded", pinta);
})();
