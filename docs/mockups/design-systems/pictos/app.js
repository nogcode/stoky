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
  const unidad = (p, n) => (n === 1 ? p.unidad : p.unidades);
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
  /** Black plate for what cannot wait, bold for this week, plain for the rest. */
  const caducidadHtml = (p) => {
    const d = p.caducaEn;
    if (d < 0)
      return `<span class="placa">Caducado</span> hace ${d === -1 ? "1 día" : `${-d} días`}`;
    if (d === 0) return `<span class="placa">Caduca hoy</span>`;
    return d !== null && d <= 7 ? `<b>${caducidad(p)}</b>` : caducidad(p);
  };
  const estadoHtml = (p) => {
    const e = estadoDe(p);
    return `<span data-que="estado" class="${{ ok: "", poco: "fuerte", nada: "placa" }[e]}">${ESTADO[e]}</span>`;
  };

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
    enLista: new Set(),
  };
  const ancho = matchMedia("(min-width: 1024px)");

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
      <button type="button" data-hacer="usar" data-id="${p.id}" aria-label="Gastar ${cuanto(p, usaUno(p))} de ${p.nombre}" ${p.stock <= 0 ? 'aria-disabled="true"' : ""}>${icono("menos")}</button>
      <span class="contador-valor"><b data-que="numero">${num(p.stock)}</b> <span data-que="unidad">${junto}</span></span>
      <button type="button" data-hacer="sumar" data-id="${p.id}" aria-label="Añadir 1 ${p.unidad} de ${p.nombre}">${icono("mas")}</button>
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

  /** The black symbol a row begins with, standing on the field. */
  const sello = (p) =>
    `<span class="sello">${simbolo(p.categoria, estadoDe(p), p.nombre)}</span>`;
  /** A row's product, all of it one target that opens its sheet. */
  const ficha = (p, texto) =>
    `<button type="button" class="ficha-abre" data-hacer="ficha" data-id="${p.id}">${sello(p)}<span class="fila-texto"><span class="fila-nombre">${p.nombre}</span>${texto}</span></button>`;

  /* ---- Inventario ------------------------------------------------------- */
  const CATEGORIAS = [...new Set(S.productos.map((p) => p.categoria))];
  const ORDENES = [
    ["falta", "Lo que falta"],
    ["caduca", "Caduca antes"],
    ["nombre", "Por nombre"],
    ["lugar", "Por ubicación"],
  ];

  const directorio = () => `
    <nav class="directorio" aria-label="Categorías">
      ${[["", "Todo"], ...CATEGORIAS.map((c) => [c, c])]
        .map(([id, texto]) => {
          const n = id
            ? S.productos.filter((p) => p.categoria === id).length
            : S.productos.length;
          return `<button type="button" data-hacer="categoria" data-id="${id}" aria-pressed="${estado.categoria === id}">${id ? simbolo(id) : icono("todo", "simbolo")}<span>${texto}</span><span class="directorio-n" aria-hidden="true">${n}</span></button>`;
        })
        .join("")}
    </nav>`;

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
    <li class="fila fila-stock" data-producto="${p.id}">
      ${ficha(p, `<span class="fila-dato">${estadoHtml(p)}</span>${p.caducaEn === null ? "" : `<span class="fila-dato">${caducidadHtml(p)}</span>`}<span class="fila-dato">${p.ubicacion}</span>`)}
      ${contador(p)}
    </li>`;

  const tablaExistencias = (lista) => `
    <table class="tabla">
      <thead><tr><th class="sello"><span class="oculto">Categoría</span></th><th scope="col">Producto</th><th scope="col">Ubicación</th><th scope="col">Quedan</th><th scope="col">Mínimo</th><th scope="col">Estado</th><th scope="col">Caducidad</th></tr></thead>
      <tbody>${lista
        .map(
          (p) => `<tr data-producto="${p.id}">
            <td class="sello">${simbolo(p.categoria, estadoDe(p), p.nombre)}<span class="oculto">${p.categoria}</span></td>
            <th scope="row"><button type="button" class="ficha-abre" data-hacer="ficha" data-id="${p.id}"><span class="fila-nombre">${p.nombre}</span>${p.marca ? ` <span class="tabla-marca">${p.marca}</span>` : ""}</button></th>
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
    return ancho.matches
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
      <h2 class="oculto">Lo que hay en casa</h2>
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
  const enListaHtml = `<p class="en-lista">${icono("tick")}<span>En la lista</span></p>`;
  const aLaLista = (p, texto, clase) =>
    estado.enLista.has(p.id)
      ? enListaHtml
      : boton(texto, {
          clase,
          mas: `data-hacer="a-la-lista" data-id="${p.id}" aria-label="${texto}: ${p.nombre}"`,
        });
  const filaInicio = (p, accion) => `
    <li class="fila fila-accion" data-producto="${p.id}">
      ${ficha(
        p,
        accion === "usar"
          ? `<span class="fila-dato">${caducidadHtml(p)}</span><span class="fila-dato" data-que="queda">${queda(p, "usar")}</span>`
          : `<span class="fila-dato">${estadoHtml(p)}</span><span class="fila-dato" data-que="queda">${queda(p, "lista")}</span>`,
      )}
      ${
        accion === "usar"
          ? boton(`Usar ${cuanto(p, usaUno(p))}`, {
              clase: "suave",
              mas: `data-hacer="usar" data-id="${p.id}" aria-label="Usar ${cuanto(p, usaUno(p))} de ${p.nombre}"`,
            })
          : aLaLista(p, "A la lista", "suave")
      }
    </li>`;

  /* ---- Compra ----------------------------------------------------------- */
  const categoriaDe = (item) => porId(item.id)?.categoria ?? item.nombre;
  /** What there is at home, and "enough" once it is in the trolley. */
  const enCasa = (item) => {
    if (item.comprado) return "ok";
    const p = porId(item.id);
    return p ? estadoDe(p) : "nada";
  };
  const filaCompra = (item) => `
    <li class="fila fila-compra" data-item="${item.id}">
      <button type="button" data-hacer="comprar" data-id="${item.id}" aria-pressed="${item.comprado}">
        <span class="sello">${simbolo(categoriaDe(item), enCasa(item), item.nombre)}</span>
        <span class="fila-texto">
          <span class="fila-nombre">${item.nombre}</span>
          <span class="fila-dato fila-cantidad"><b>${item.cantidad}</b>${item.tienda ? ` en ${item.tienda}` : " en cualquier sitio"}</span>
          ${item.comprado ? "" : `<span class="fila-dato">${item.mejor ? `Mejor precio: <b>${item.mejor.precio}</b> <span class="junto">en ${item.mejor.tienda}</span>` : "Sin precios todavía"}</span><span class="fila-dato">${item.casa}</span>`}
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
        <div class="fila-texto"><h3>${seguro(r.producto)}</h3>
          <p>${r.como === "auto" ? "Reconocido automáticamente" : "Confirmado"}</p>
          <p class="leido">En el ticket: ${l.nombre}</p></div>
        <p class="importe">${l.precio}</p>
        <div class="fila-acciones">${boton("Corregir", { ic: "corregir", clase: "suave", mas: `data-hacer="corregir" data-id="${i}" aria-label="Corregir la línea «${l.nombre}»"` })}</div></li>`;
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
        : `<div class="crear"><div class="campo-control"><label for="nuevo${i}">Nombre del producto</label><input id="nuevo${i}" value="${l.nombre.replace(/ \d+\w+$/, "")}" aria-describedby="ayuda${i}" autocomplete="off" /><p class="ayuda" id="ayuda${i}">Cómo lo llamáis en casa.</p></div>${boton("Crear producto", { ic: "mas", clase: "suave", mas: `data-hacer="crear" data-id="${i}"` })}</div>`;
    return `<li class="fila fila-linea pendiente" data-linea="${i}">
      <div class="sello">${l.estado === "elegir" ? icono("duda", "simbolo") : simbolo(l.nombre, "nada")}</div>
      <div class="fila-texto"><h3 tabindex="-1">${l.nombre}</h3></div><p class="importe">${l.precio}</p>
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
      <section aria-labelledby="t-pend"><h2 id="t-pend">${textoPendientes()}</h2>${pendientes() ? `<ul class="lista">${de(false)}</ul>` : ""}</section>
      <section aria-labelledby="t-listo"><h2 id="t-listo">Ya reconocidos</h2><ul class="lista">${de(true)}</ul></section>`;
  }
  const ticket = () => ({
    titulo: "Revisar ticket",
    cabecera: `
      <dl class="datos"><div><dt class="oculto">Tienda</dt><dd><b>${S.ticket.tienda}</b></dd></div><div><dt class="oculto">Fecha de compra</dt><dd>${S.ticket.fecha}</dd></div><div class="total"><dt>Importe total</dt><dd>${S.ticket.total}</dd></div></dl>
      ${boton("Ver la foto del ticket", { ic: "foto", clase: "blanco", mas: 'data-hacer="foto"' })}`,
    hoja: `<div id="resultado" class="dos">${lineasTicket()}</div>`,
  });

  /* ---- Cocina ------------------------------------------------------------ */
  const usaUno = (p) => Math.min(1, p.stock || 1);
  const filaCocina = (p, accion) => `
    <li class="cocina-fila" data-producto="${p.id}">
      ${simbolo(p.categoria, estadoDe(p), p.nombre)}
      <div class="cocina-texto"><h3>${p.nombre}</h3>
        <p>${accion === "usar" ? caducidadHtml(p) : estadoHtml(p)}</p>
        <p data-que="queda">${queda(p, accion)}</p></div>
      ${
        accion === "usar"
          ? boton(`He usado ${cuanto(p, usaUno(p))}`, {
              clase: "blanco",
              mas: `data-hacer="usar" data-id="${p.id}"`,
            })
          : aLaLista(p, "Añadir a la lista", "blanco")
      }
    </li>`;
  const queda = (p, accion) => {
    if (p.stock <= 0)
      return accion === "usar" ? "No queda nada" : mayuscula(minimo(p));
    const verbo = p.stock === 1 ? "Queda" : "Quedan";
    return accion === "usar"
      ? `${verbo} ${cuanto(p)}`
      : `${verbo} ${num(p.stock)} de ${cuanto(p, p.minimo)}`;
  };
  const parteCocina = (id, titulo, lista, accion) => `
    <section class="cocina-${id}" aria-labelledby="c-${id}"><h2 id="c-${id}">${titulo}</h2>
      <ul>${lista.map((p) => filaCocina(p, accion)).join("")}</ul></section>`;
  const cocina = () => ({
    titulo: "Cocina",
    cabecera: `<p class="cabecera-texto">Actualizado a las ${S.hoy.hora}</p>`,
    entera: `
      ${parteCocina("ya", "Usar ya", porCaducar(3), "usar")}
      <div class="cocina-lado">
      ${parteCocina("semana", "Esta semana", porCaducar(7, 3), "usar")}
      ${parteCocina("acaba", "Se está acabando", acabandose(), "lista")}</div>`,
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
    inventario: ["Añadir existencias", "mas", "abrir-alta"],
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
      ${texto ? `<button type="button" class="tecla" data-hacer="${hacer}">${icono(ic)}<span>${texto}</span></button>` : ""}</div>
      <button type="button" class="cuenta" data-hacer="cuenta" aria-label="Tu cuenta: ${S.persona.nombre}">${icono("cuenta")}</button>`;
  }

  const PANTALLAS = { inicio, inventario, compra, ticket, cocina };
  function pinta() {
    const donde = PANTALLAS[location.hash.slice(1)]
      ? location.hash.slice(1)
      : "inicio";
    const p = PANTALLAS[donde]();
    document.documentElement.dataset.seccion = donde;
    document.title = `${p.titulo}, Stoky`;
    pintaBarra(donde);
    $("#contenido").innerHTML = `
      <header class="cabecera">
        <h1 tabindex="-1">${p.titulo}</h1>${p.cabecera}
      </header>
      ${p.entera ? `<div class="entera">${p.entera}</div>` : `<div class="hoja">${p.hoja}</div>`}`;
    p.despues?.();
  }

  /* ---- Snackbar ---------------------------------------------------------- */
  let reloj;
  function avisa(texto, deshacer) {
    const caja = $("#aviso");
    caja.innerHTML = `<p>${texto}</p>${deshacer ? boton("Deshacer", { ic: "deshacer", mas: 'data-hacer="deshacer"' }) : ""}`;
    caja.deshacer = deshacer;
    caja.classList.add("visible");
    clearTimeout(reloj);
    reloj = setTimeout(cierraAviso, 10_000);
  }
  function cierraAviso() {
    $("#aviso").classList.remove("visible");
    $("#aviso").innerHTML = "";
  }

  /* ---- What changes a product ------------------------------------------- */
  /** In place: the row stays put and its symbol turns. */
  function refresca(p) {
    const e = estadoDe(p);
    for (const fila of $$(`[data-producto="${p.id}"]`)) {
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
      $('[data-hacer="usar"]', fila)?.setAttribute(
        "aria-disabled",
        String(p.stock <= 0),
      );
    }
  }
  function cambia(p, cuantoMas, texto) {
    const antes = p.stock;
    p.stock = Math.max(0, Math.round((p.stock + cuantoMas) * 100) / 100);
    refresca(p);
    avisa(texto, () => {
      p.stock = antes;
      refresca(p);
    });
  }

  /* ---- Dialogs ------------------------------------------------------------ */
  function abre(titulo, cuerpo, clase = "") {
    const d = $("#dialogo");
    d.className = `dialogo ${clase}`;
    d.innerHTML = `<div class="dialogo-cabeza"><h2 id="dialogo-titulo">${titulo}</h2><button type="button" class="redondo" data-hacer="cerrar" aria-label="Cerrar">${icono("cerrar")}</button></div>${cuerpo}`;
    d.showModal();
  }
  const formulario = (tipo) => {
    const alta = tipo === "alta";
    const lista = S.productos.filter((p) => alta || p.stock > 0);
    abre(
      alta ? "Añadir stock" : "Apuntar consumo",
      `<form method="dialog" data-form="${tipo}">
        ${seleccion(
          "d-producto",
          "Producto",
          lista.map((p) => [p.id, p.nombre]),
          lista[0].id,
        )}
        <div class="campo-control"><label for="d-cuanto">${alta ? "Cantidad" : "Cantidad usada"}</label><input id="d-cuanto" inputmode="decimal" value="1" aria-describedby="d-ayuda" /><p class="ayuda" id="d-ayuda">${alta ? "Cuánto añades" : "Cuánto has usado"}, en la unidad del producto. Por ejemplo: 2.</p></div>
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
      cambia(p, -n, `Has apuntado ${cuanto(p, n)} de «${p.nombre}».`);
    },
    sumar(b) {
      const p = porId(b.dataset.id);
      cambia(p, 1, `Has añadido ${cuanto(p, 1)} de «${p.nombre}».`);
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
      const pon = (comprado) => {
        item.comprado = comprado;
        // The symbol turns first; the row then goes to its new place.
        const s = $(`[data-item="${item.id}"] .simbolo`);
        if (s) s.dataset.estado = enCasa(item);
        $(`[data-item="${item.id}"] button`)?.setAttribute(
          "aria-pressed",
          String(comprado),
        );
        const espera = matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : 400;
        clearTimeout(pintaCompra.reloj);
        pintaCompra.reloj = setTimeout(() => pintaCompra(item.id), espera);
        $("#progreso").textContent = progreso();
      };
      const antes = item.comprado;
      pon(!antes);
      avisa(
        antes
          ? `«${item.nombre}» vuelve a la lista.`
          : `«${item.nombre}», en el carro.`,
        () => pon(antes),
      );
    },
    deshacer() {
      const vuelve = $("#aviso").deshacer;
      cierraAviso();
      vuelve?.();
      $("h1")?.focus({ preventScroll: true });
    },
    "a-la-lista"(b) {
      const p = porId(b.dataset.id);
      const pon = (dentro) => {
        estado.enLista[dentro ? "add" : "delete"](p.id);
        const enCocina = $(`.cocina-acaba [data-producto="${p.id}"]`);
        const fila = enCocina ?? $(`#t-acaba ~ ul [data-producto="${p.id}"]`);
        if (fila)
          fila.outerHTML = (enCocina ? filaCocina : filaInicio)(p, "lista");
      };
      pon(true);
      avisa(`«${p.nombre}», en la lista de la compra.`, () => pon(false));
    },
    elegir: (b) => resuelve(b.dataset.id, b.dataset.productoElegido),
    crear(b) {
      const campo = $(`#nuevo${b.dataset.id}`);
      if (campo.value.trim()) resuelve(b.dataset.id, campo.value.trim());
      else campo.focus();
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
          <p>En el ticket: ${l.nombre}, ${l.precio}</p>
          <button class="boton lleno">Guardar corrección</button></form>`,
      );
    },
    ficha(b) {
      const p = porId(b.dataset.id);
      const enLista = S.lista.items.find((i) => i.id === p.id);
      const dato = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
      abre(
        p.nombre,
        `<div class="ficha" data-producto="${p.id}">
          <div class="ficha-simbolo">${simbolo(p.categoria, estadoDe(p), p.nombre)}</div>
          <div class="ficha-ahora"><p class="ficha-estado">${estadoHtml(p)}</p>${contador(p)}</div>
          <dl>${dato("Mínimo", p.minimo === null ? "Sin mínimo" : cuanto(p, p.minimo))}${dato("Caducidad", caducidadHtml(p))}${dato("Ubicación", p.ubicacion)}${dato("Categoría", p.categoria)}${p.marca ? dato("Marca", p.marca) : ""}${enLista?.mejor ? dato("Mejor precio", `<b>${enLista.mejor.precio}</b> en ${enLista.mejor.tienda}`) : ""}</dl>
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
        avisa("Ticket añadido al inventario.");
        return;
      }
      avisa(`Antes de añadirlo: ${textoPendientes()}.`);
      const primero = $(".pendiente h3");
      primero?.focus({ preventScroll: true });
      primero?.scrollIntoView({ block: "center" });
    },
    escanear() {
      abre(
        "Escanear",
        `<form method="dialog" data-form="codigo"><p>No hay cámara disponible. Escribe el código en su lugar.</p>
        <div class="campo-control"><label for="d-codigo">Código de barras</label><input id="d-codigo" inputmode="numeric" autofocus /></div>
        <button class="boton lleno">Buscar</button></form>`,
      );
    },
    "abrir-alta": () => formulario("alta"),
    "abrir-consumo": () => formulario("consumo"),
    cuenta() {
      abre(
        S.persona.nombre,
        `<p class="dialogo-hogar">${S.hogar}</p>
        <nav class="cuenta-enlaces" aria-label="Tu cuenta"><a href="#cocina" data-hacer="cerrar-e-ir">${icono("cocina")}<span>Cocina</span></a><a href="#sistema" data-hacer="cerrar-e-ir">${icono("configuracion")}<span>Configuración</span></a></nav>
        ${apariencia()}`,
      );
    },
    cerrar: () => $("#dialogo").close(),
    "cerrar-e-ir": () => $("#dialogo").close(),
  };

  function resuelve(i, producto) {
    const antes = { ...estado.ticket[i] };
    const pon = (r) => {
      estado.ticket[i] = r;
      $("#resultado").innerHTML = lineasTicket();
    };
    pon({ hecho: true, como: "confirmado", producto });
    avisa(`Confirmado: «${seguro(producto)}».`, () => pon(antes));
    ($(".pendiente h3") ?? $("h1")).focus({ preventScroll: true });
  }
  function pintaCompra(foco) {
    if (document.documentElement.dataset.seccion !== "compra") return;
    const tenia = document.activeElement?.closest?.("[data-item]");
    $("#resultado").innerHTML = listasCompra();
    if (tenia && foco)
      $(`[data-item="${foco}"] button`)?.focus({ preventScroll: true });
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
    if (id === "busca") estado.busca = value;
    else if (id === "orden") estado.orden = value;
    else return;
    pintaLista();
  });
  document.addEventListener("change", (ev) => {
    const { ajuste } = ev.target.dataset;
    if (ajuste) window.Ajustes.aplicar({ [ajuste]: ev.target.value });
  });
  document.addEventListener("submit", (ev) => {
    const { form, id } = ev.target.dataset;
    if (form === "corregir") resuelve(id, $("#d-producto").value);
    if (form !== "alta" && form !== "consumo") return;
    const p = porId($("#d-producto").value);
    const n = Number($("#d-cuanto").value.replace(",", "."));
    if (!(n > 0) || (form === "consumo" && n > p.stock)) {
      ev.preventDefault();
      const campo = $("#d-cuanto");
      campo.setAttribute("aria-invalid", "true");
      $("#d-ayuda").innerHTML =
        `<b>${n > 0 ? `No hay tanto: de este producto solo quedan ${cuanto(p)}.` : "Escribe una cantidad mayor que cero."}</b>`;
      campo.focus();
      return;
    }
    cambia(
      p,
      form === "alta" ? n : -n,
      `Has ${form === "alta" ? "añadido" : "apuntado"} ${cuanto(p, n)} de «${p.nombre}».`,
    );
  });

  window.Pictos = {
    PANTALLAS,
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
  ancho.addEventListener("change", pinta);
  window.addEventListener("hashchange", () => {
    cierraAviso();
    pinta();
    window.scrollTo(0, 0);
    $("h1").focus({ preventScroll: true });
  });
  // sistema.js adds its screen before the first one is drawn.
  document.addEventListener("DOMContentLoaded", pinta);
})();
