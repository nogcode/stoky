/**
 * Ámbar. One document, one screen at a time, drawn from ../fixture.js.
 *
 * The only idea in here is `nivel()`: how full a glass is. The minimum is
 * always half way up, so a glass filled to the rim holds twice what the house
 * wants to have, and a level under the ring is something to buy.
 */
(() => {
  const S = window.STOKY;
  const main = document.querySelector("main");
  const aviso = document.querySelector(".aviso");
  const dialogo = document.querySelector("#dialogo");
  const producto = (id) => S.productos.find((p) => p.id === id);
  const listar = (xs, f) => xs.map(f).join("");
  const icono = (id) =>
    `<svg class="icono" aria-hidden="true"><use href="#i-${id}" /></svg>`;

  // ---- What the data says, in words -------------------------------------
  const num = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
  const cuanto = (p, n = p.stock) =>
    `${num(n)} ${n === 1 ? p.unidad : p.unidades}`;
  const nivel = (stock, minimo) => Math.min(1, stock / (2 * minimo)) * 100;
  const estado = (p) =>
    p.stock === 0 ? "nada" : p.minimo && p.stock < p.minimo ? "poco" : "ok";
  const fria = (p) => ["Nevera", "Congelador"].includes(p.ubicacion);
  const pronto = (p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7;

  function caduca({ caducaEn: d }) {
    if (d === null) return "";
    if (d < 0) return `caducó hace ${-d} ${d === -1 ? "día" : "días"}`;
    if (d === 0) return "caduca hoy";
    if (d === 1) return "caduca mañana";
    if (d <= 60) return `caduca en ${d} días`;
    return `caduca en ${Math.round(d / 30)} meses`;
  }
  const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  function insignia(p) {
    if (estado(p) === "nada")
      return `<span class="insignia peligro">${icono("aviso")}Sin stock</span>`;
    if (p.caducaEn !== null && p.caducaEn < 0)
      return `<span class="insignia peligro">${icono("aviso")}Caducado</span>`;
    if (estado(p) === "poco")
      return `<span class="insignia poco">Queda poco</span>`;
    return "";
  }

  // ---- The glass -----------------------------------------------------------
  /** A row that is a vessel. No minimum: nothing to measure against, a plate. */
  function vaso({ clases = "", pct, frio, fluye, dentro }) {
    const tipo = pct === null ? "plato" : "";
    return `<div class="vaso ${tipo} ${frio ? "frio" : ""} ${fluye ? "caduca" : ""} ${clases}">
      <div class="hueco">
        <div class="liquido" ${pct === null ? "" : `style="--izq:${pct}%;--der:${pct}%"`}></div>
        ${dentro}
      </div>
    </div>`;
  }
  const pctDe = (p) => (p.minimo ? nivel(p.stock, p.minimo) : null);

  const cantidad = (p, sinCaducado) =>
    p.stock === 0
      ? `${insignia(p)} <span>${p.minimo ? `mínimo ${cuanto(p, p.minimo)}` : "sin mínimo"}</span>`
      : `<strong>${cuanto(p)}</strong> <span>${p.minimo ? `mínimo ${num(p.minimo)}` : "sin mínimo"}</span> ${sinCaducado && estado(p) === "ok" ? "" : insignia(p)}`;
  /** Under the heading of its shelf, a product does not repeat the place. */
  const donde = (p, enEstante) => {
    const c = p.stock > 0 ? caduca(p) : "";
    const cuando = enEstante ? mayuscula(c) : c;
    const dicho = pronto(p) ? `<b>${cuando}</b>` : cuando;
    return enEstante ? dicho : `${p.ubicacion}${c ? `, ${dicho}` : ""}`;
  };

  function filaInventario(p, enEstante) {
    return `<li data-producto="${p.id}">${vaso({
      pct: pctDe(p),
      frio: fria(p),
      fluye: pronto(p),
      dentro: `<div class="texto">
          <div class="arriba"><h3>${p.nombre}</h3><p data-donde>${donde(p, enEstante)}</p></div>
          <p class="abajo" data-cantidad>${cantidad(p)}</p>
        </div>
        <div class="verter" role="group" aria-label="Cantidad de ${p.nombre}">
          <button type="button" data-sumar="1" aria-label="Añadir 1 ${p.unidad} de ${p.nombre}">${icono("mas")}</button>
          <button type="button" data-sumar="-1" aria-label="Quitar 1 ${p.unidad} de ${p.nombre}" ${p.stock === 0 ? "disabled" : ""}>${icono("menos")}</button>
        </div>`,
    })}</li>`;
  }

  /** The amount changed: pour. Rows stay where they are, under the finger. */
  function verter(id) {
    const p = producto(id);
    for (const li of document.querySelectorAll(`[data-producto="${id}"]`)) {
      const pct = pctDe(p);
      const liquido = li.querySelector(".liquido");
      if (pct !== null) {
        liquido.style.setProperty("--izq", `${pct}%`);
        liquido.style.setProperty("--der", `${pct}%`);
      }
      li.querySelector(".vaso").classList.toggle("caduca", pronto(p));
      li.querySelector(".vaso").classList.toggle("vacio", p.stock === 0);
      li.querySelector("[data-cantidad]").innerHTML = cantidad(
        p,
        li.closest(".cocina") !== null,
      );
      const d = li.querySelector("[data-donde]");
      if (d) d.innerHTML = donde(p, li.closest(".vitrina") !== null);
      const menos = li.querySelector('[data-sumar="-1"]');
      if (menos) menos.disabled = p.stock === 0;
    }
  }
  function sumar(id, n) {
    const p = producto(id);
    p.stock = Math.max(0, Math.round((p.stock + n) * 100) / 100);
    verter(id);
  }

  // ---- Snackbar and dialog -------------------------------------------------
  let reloj;
  function avisar(texto, deshacer) {
    clearTimeout(reloj);
    aviso.innerHTML = `<p>${texto}</p>${deshacer ? '<button type="button">Deshacer</button>' : ""}`;
    aviso.classList.add("visible");
    aviso.querySelector("button")?.addEventListener("click", () => {
      deshacer();
      aviso.classList.remove("visible");
    });
    reloj = setTimeout(() => aviso.classList.remove("visible"), 7000);
  }
  function abrir(titulo, cuerpo) {
    dialogo.innerHTML = `<div class="cabeza"><h2 id="dialogo-titulo">${titulo}</h2>
      <button type="button" class="redondo" data-hacer="cerrar" aria-label="Cerrar">${icono("cerrar")}</button></div>${cuerpo}`;
    dialogo.showModal();
  }

  // ---- Shared pieces -------------------------------------------------------
  const boton = (texto, atributos = "", clase = "", ico = "") =>
    `<button type="button" class="boton ${clase}" ${atributos}>${ico ? icono(ico) : ""}<span>${texto}</span></button>`;
  const cabecera = (titulo, extra = "") =>
    `<div class="cabecera"><h1 tabindex="-1">${titulo}</h1>${extra}</div>`;
  /** The screen's one primary action, always at the end of the tray. The phone
      shows the first word or so; the name is the whole sentence. */
  const PRIMARIA = {
    inicio: ["anadir", "mas", "Añadir", "stock"],
    inventario: ["anadir", "mas", "Añadir", "existencias"],
    compra: ["escanear", "escanear", "Escanear", ""],
    ticket: ["aplicar", "mas", "Añadir", "al inventario"],
  };
  const vistas = (seccion, nombres, activa) =>
    `<div class="vistas" role="group" aria-label="Vistas de ${seccion}">${listar(
      nombres,
      (n) =>
        `<button type="button" data-vista="${n}" aria-pressed="${n === activa}">${n}</button>`,
    )}</div>`;
  const elegir = (id, etiqueta, opciones, oculta) =>
    `<label class="campo ${oculta ? "compacto" : ""}" for="${id}"><span class="${oculta ? "oculto" : ""}">${etiqueta}</span>
      <span class="select"><select id="${id}">${listar(opciones, ([v, t]) => `<option value="${v}">${t}</option>`)}</select>${icono("abajo")}</span></label>`;

  // ---- Inicio --------------------------------------------------------------
  const seAcaba = () =>
    S.productos
      .filter((p) => estado(p) !== "ok")
      .sort((a, b) => a.stock / a.minimo - b.stock / b.minimo);
  const caducan = () =>
    S.productos.filter(pronto).sort((a, b) => a.caducaEn - b.caducaEn);

  const tonoFecha = (p) =>
    p.caducaEn < 0
      ? "insignia peligro"
      : p.caducaEn <= 1
        ? "insignia poco"
        : "";
  const copa = (p) => `<li>
      <a href="#inventario" class="copa">
        ${vaso({ clases: "alto", pct: pctDe(p), frio: fria(p), dentro: `<p class="cuanto">${p.stock === 0 ? "Sin stock" : cuanto(p)}</p>` })}
        <strong>${p.nombre}</strong>
        <span>mínimo ${num(p.minimo)}</span>
      </a></li>`;

  function inicio() {
    return `${cabecera("Inicio")}
    <div class="segundas">${boton("Apuntar consumo", 'data-hacer="consumir"', "segundo")}
      <a class="boton segundo" href="#ticket"><span>Subir un ticket</span></a></div>
    <div class="dos">
      <section aria-labelledby="s-acaba">
        <h2 id="s-acaba">Se está acabando</h2>
        <ul class="copas">${listar(seAcaba(), copa)}</ul>
        <a class="enlace" href="#compra">Ver la lista de la compra</a>
      </section>
      <section aria-labelledby="s-caduca">
        <h2 id="s-caduca">Caduca en los próximos 7 días</h2>
        <ul class="lineas">${listar(
          caducan(),
          (p) => `<li><a href="#inventario">
            <span class="nombre"><strong>${p.nombre}</strong><span>${cuanto(p)}, ${p.ubicacion}</span></span>
            <span class="cuando ${tonoFecha(p)}">${mayuscula(caduca(p))}</span></a></li>`,
        )}</ul>
        <a class="enlace" href="#inventario">Ver el inventario</a>
      </section>
    </div>`;
  }

  // ---- Inventario ----------------------------------------------------------
  const ORDENES = [
    ["nivel", "Por nivel"],
    ["caducidad", "Por caducidad"],
    ["ubicacion", "Por ubicación"],
    ["nombre", "Por nombre"],
  ];
  let orden = "nivel";
  let busca = "";
  let vistaInventario = "Existencias";
  const ancho = matchMedia("(min-width: 700px)");

  const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, "es");
  /** The list itself goes from empty to full; what has no level goes last. */
  const porNivel = (a, b) =>
    (a.minimo ? a.stock / a.minimo : 99) - (b.minimo ? b.stock / b.minimo : 99);
  const cuando = (p) => (p.stock > 0 ? (p.caducaEn ?? 9998) : 9999);
  const ORDENAR = {
    nivel: porNivel,
    ubicacion: porNivel,
    caducidad: (a, b) => cuando(a) - cuando(b),
    nombre: porNombre,
  };

  function existencias() {
    const plano = (t) =>
      t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const q = plano(busca.trim());
    const ps = S.productos
      .filter((p) => plano(`${p.nombre} ${p.marca ?? ""}`).includes(q))
      .sort(porNombre)
      .sort(ORDENAR[orden]);
    if (ps.length === 0)
      return `<div class="nada"><h2>Ningún producto coincide con la búsqueda</h2>
        <p>Prueba con otras palabras.</p>${boton("Ver todo el inventario", 'data-hacer="limpiar"', "segundo")}</div>`;
    // Wide enough for a cabinet: a shelf for each place, all of it in sight.
    if (!ancho.matches && orden !== "ubicacion")
      return `<h2 class="oculto">Productos</h2><ul class="filas">${listar(ps, (p) => filaInventario(p, false))}</ul>`;
    return `<div class="vitrina">${listar(S.ubicaciones, (u) => {
      const suyos = ps.filter((p) => p.ubicacion === u);
      return suyos.length === 0
        ? ""
        : `<section class="${u.toLowerCase()}" aria-labelledby="u-${u}"><h2 id="u-${u}">${u}</h2>
          <ul class="filas">${listar(suyos, (p) => filaInventario(p, true))}</ul></section>`;
    })}</div>`;
  }
  const catalogo = () =>
    `<h2 class="oculto">Productos</h2><ul class="lineas catalogo">${listar(
      [...S.productos].sort(porNombre),
      (p) =>
        `<li><div><span class="nombre"><strong>${p.nombre}</strong><span>${p.marca ?? "Sin marca"}</span></span><span>${p.categoria}</span></div></li>`,
    )}</ul>`;

  function inventario() {
    const son = vistaInventario === "Existencias";
    return `${cabecera("Inventario", `<p class="cuenta-de">${S.productos.length} productos</p>`)}
    <div class="mandos">
      ${vistas("Inventario", ["Existencias", "Productos"], vistaInventario)}
      ${
        son
          ? `<label class="campo compacto buscar" for="buscar"><span class="oculto">Buscar producto</span>${icono("buscar")}<input id="buscar" type="search" placeholder="Buscar" autocomplete="off" value="${busca.replaceAll('"', "&quot;")}" /></label>
      ${elegir("orden", "Ordenar", ORDENES, true)}`
          : ""
      }
    </div>
    <div id="existencias">${son ? existencias() : catalogo()}</div>`;
  }
  const pintarExistencias = () => {
    const caja = document.querySelector("#existencias");
    if (caja && vistaInventario === "Existencias")
      caja.innerHTML = existencias();
  };

  // ---- Compra --------------------------------------------------------------
  let vistaCompra = "Listas";
  let recoger;
  /** Ticking pours what you bought into the glass at home, and says so. */
  const conCarro = (i) =>
    producto(i.id).stock + (i.comprado ? Number.parseFloat(i.cantidad) : 0);
  function nivelCompra(i) {
    const p = producto(i.id);
    return p?.minimo ? nivel(conCarro(i), p.minimo) : null;
  }
  const enCasa = (i) => {
    const p = producto(i.id);
    return i.comprado && p?.minimo
      ? `Con esto en casa: ${num(conCarro(i))} de ${cuanto(p, p.minimo)}`
      : i.casa;
  };
  const lineaCompra = (
    i,
  ) => `<li><button type="button" class="linea-compra" role="checkbox" aria-checked="${i.comprado}" data-item="${i.id}">
      ${vaso({
        pct: nivelCompra(i),
        frio: producto(i.id) ? fria(producto(i.id)) : false,
        dentro: `<span class="casilla">${icono("hecho")}</span>
        <span class="texto"><span class="arriba"><strong>${i.nombre}</strong><span><b>${i.cantidad}</b>, ${i.mejor ? `a ${i.mejor.precio} en ${i.mejor.tienda}` : "sin precios todavía"}</span></span>
        <span class="abajo">${enCasa(i)}</span></span>`,
      })}</button></li>`;

  function listas() {
    const faltan = S.lista.items.filter((i) => !i.comprado);
    const carro = S.lista.items.filter((i) => i.comprado);
    return `<div class="lista-compra"><section aria-labelledby="c-falta"><h2 id="c-falta">Para comprar</h2>
      ${
        faltan.length
          ? `<ul class="filas">${listar(faltan, lineaCompra)}</ul>`
          : '<div class="nada"><p>Ya está todo en el carro.</p></div>'
      }</section>
      <section aria-labelledby="c-carro"><h2 id="c-carro">En el carro</h2>
      ${carro.length ? `<ul class="filas">${listar(carro, lineaCompra)}</ul>` : "<p>Todavía no hay nada.</p>"}</section></div>`;
  }
  const precios = () =>
    `<section class="precios"><h2>Mejor precio reciente</h2><ul class="lineas">${listar(
      S.lista.items.filter((i) => i.mejor),
      (i) =>
        `<li><div><span class="nombre"><strong>${i.nombre}</strong><span>${i.mejor.tienda}</span></span><b>${i.mejor.precio}</b></div></li>`,
    )}</ul></section><section><h2>Leche entera, precio por litro</h2>${grafica()}</section>`;

  const comprados = () => S.lista.items.filter((i) => i.comprado).length;
  const progreso = () => `${comprados()} de ${S.lista.items.length} comprados`;
  function compra() {
    return `${cabecera("Compra semanal")}
    <div class="mandos">${vistas("Compra", ["Listas", "Precios"], vistaCompra)}
      ${
        vistaCompra === "Listas"
          ? `<div class="medida"><div class="tira" aria-hidden="true"><i style="--parte:${(comprados() / S.lista.items.length) * 100}%"></i></div><p id="progreso">${progreso()}</p></div>`
          : ""
      }</div>
    <div id="lista">${vistaCompra === "Listas" ? listas() : precios()}</div>`;
  }
  function marcar(id, valor) {
    const i = S.lista.items.find((x) => x.id === id);
    i.comprado = valor;
    const b = document.querySelector(`[data-item="${id}"]`);
    if (!b) return;
    b.setAttribute("aria-checked", valor);
    const pct = nivelCompra(i);
    if (pct !== null)
      for (const lado of ["--izq", "--der"])
        b.querySelector(".liquido").style.setProperty(lado, `${pct}%`);
    b.querySelector(".abajo").textContent = enCasa(i);
    document.querySelector("#progreso").textContent = progreso();
    document
      .querySelector(".tira i")
      .style.setProperty(
        "--parte",
        `${(comprados() / S.lista.items.length) * 100}%`,
      );
    // Rows move to the trolley once the taps stop, never under a finger.
    clearTimeout(recoger);
    recoger = setTimeout(() => {
      const lista = document.querySelector("#lista");
      if (!lista || vistaCompra !== "Listas") return;
      const foco = document.activeElement?.dataset.item;
      lista.innerHTML = listas();
      if (foco)
        document
          .querySelector(`[data-item="${foco}"]`)
          ?.focus({ preventScroll: true });
    }, 1500);
  }

  // ---- Ticket --------------------------------------------------------------
  const abierta = (l) => ["elegir", "nuevo"].includes(l.estado);
  function lineaTicket(l, n) {
    const dicho = {
      confirmado: `${icono("hecho")}Confirmado: ${l.producto}`,
      auto: `${icono("hecho")}Reconocido automáticamente`,
      elegir: "¿Cuál de estos productos es?",
      nuevo: "Este producto no está en tu catálogo.",
    }[l.estado];
    const resolver = {
      elegir: () =>
        `<div class="candidatos">${listar(l.candidatos, (c) => boton(c, `data-candidato="${c}"`, "segundo"))}</div>`,
      nuevo:
        () => `<div class="crear"><label class="campo" for="nuevo-${n}"><span>Nombre del producto</span><input id="nuevo-${n}" type="text" value="${l.nombre}" /></label>
        ${boton("Crear producto", 'data-hacer="crear"', "", "mas")}</div>`,
    }[l.estado];
    return `<li data-linea="${n}" class="${abierta(l) ? "abierta" : ""}">
      <div class="cabeza-linea"><h3>${l.nombre}</h3><b>${l.precio}</b></div>
      <div class="pie-linea"><p>${dicho}</p>
      <button type="button" class="discreto" data-hacer="corregir" aria-label="Corregir la línea «${l.nombre}»">${icono("lapiz")}Corregir</button></div>
      ${resolver ? resolver() : ""}</li>`;
  }
  function ticket() {
    const t = S.ticket;
    const quedan = t.lineas.filter(abierta).length;
    const frase =
      quedan === 0
        ? "Todo revisado: ya puedes añadirlo al inventario."
        : quedan === 1
          ? "1 producto pendiente de revisión"
          : `${quedan} productos pendientes de revisión`;
    const hechas = t.lineas.length - quedan;
    // What needs an answer comes first; what was understood waits below.
    const grupo = (titulo, cuales) =>
      t.lineas.some(cuales)
        ? `<section><h2>${titulo}</h2><ul class="ticket">${t.lineas.map((l, n) => (cuales(l) ? lineaTicket(l, n) : "")).join("")}</ul></section>`
        : "";
    return `${cabecera("Revisar ticket")}
    <div class="revision">
      <aside aria-label="Datos del ticket">
        <p>${t.tienda}, ${t.fecha}<br /><strong class="total">Importe total ${t.total}</strong></p>
        ${boton("Ver la foto del ticket", 'data-hacer="foto"', "segundo", "foto")}
        <div class="medida ancha"><div class="tira" aria-hidden="true"><i style="--parte:${(hechas / t.lineas.length) * 100}%"></i></div><p>${frase}</p></div>
      </aside>
      <div class="grupos">${grupo("Por revisar", abierta)}${grupo("Reconocidos", (l) => !abierta(l))}</div>
    </div>`;
  }
  function resolver(n, cambios, texto) {
    const l = S.ticket.lineas[n];
    const antes = { ...l };
    Object.assign(l, cambios);
    pintar();
    document.querySelector(`[data-linea="${n}"] button`)?.focus();
    avisar(texto, () => {
      Object.assign(l, antes);
      pintar();
    });
  }

  // ---- Cocina --------------------------------------------------------------
  const enLista = new Set();
  const usar = (p) => Math.min(1, p.stock);
  const filaCocina = (p, accion) =>
    `<li data-producto="${p.id}">${vaso({
      clases: "grande",
      pct: pctDe(p),
      frio: fria(p),
      fluye: accion === "usar",
      dentro: `<div class="texto"><div class="arriba"><h3>${p.nombre}</h3>${accion === "usar" ? `<p class="${tonoFecha(p)}">${mayuscula(caduca(p))}</p>` : `<p>${p.ubicacion}</p>`}</div>
      <p class="abajo" data-cantidad>${cantidad(p, true)}</p></div>
      ${
        accion === "usar"
          ? boton(`He usado ${cuanto(p, usar(p) || 1)}`, 'data-hacer="usar"')
          : boton(
              enLista.has(p.id) ? "Ya en la lista" : "Añadir a la lista",
              `data-hacer="apuntar" ${enLista.has(p.id) ? "disabled" : ""}`,
              "segundo",
              enLista.has(p.id) ? "hecho" : "",
            )
      }`,
    })}</li>`;
  function cocina() {
    const ya = S.productos
      .filter((p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 3)
      .sort((a, b) => a.caducaEn - b.caducaEn);
    const semana = caducan().filter((p) => p.caducaEn > 3);
    return `${cabecera("Cocina", `<p>Actualizado a las ${S.hoy.hora}</p>`)}
    <div class="cocina">
      <div><section aria-labelledby="k-ya"><h2 id="k-ya">Usar ya</h2><ul class="filas">${listar(ya, (p) => filaCocina(p, "usar"))}</ul></section>
      <section aria-labelledby="k-sem"><h2 id="k-sem">Esta semana</h2><ul class="filas">${listar(semana, (p) => filaCocina(p, "usar"))}</ul></section></div>
      <section aria-labelledby="k-aca"><h2 id="k-aca">Se está acabando</h2><ul class="filas">${listar(seAcaba(), (p) => filaCocina(p, "apuntar"))}</ul></section>
    </div>`;
  }

  // ---- Apariencia ----------------------------------------------------------
  const TEMAS = [
    { id: "sistema", nombre: "El del dispositivo" },
    { id: "light", nombre: "Claro" },
    { id: "dark", nombre: "Oscuro" },
  ];
  /** `donde` keeps the names of the two copies (menu and sheet) apart. */
  function apariencia(donde) {
    const grupo = (que, titulo, opciones, dibujo) =>
      `<fieldset><legend>${titulo}</legend>${listar(
        opciones,
        (o) =>
          `<label class="opcion"><input type="radio" name="${donde}-${que}" value="${o.id}" data-ajuste="${que}" ${window.Ajustes.estado[que] === o.id ? "checked" : ""} />${dibujo(o)}</label>`,
      )}</fieldset>`;
    return `<div class="apariencia">
      ${grupo("tema", "Tema", TEMAS, (o) => `<span>${o.nombre}</span>`)}
      ${grupo("paleta", "Paleta", window.Ajustes.sistema.paletas, (o) => `<span>${o.nombre}</span><span class="muestra" aria-hidden="true">${listar(o.muestra, (c) => `<i style="background:${c}"></i>`)}</span>`)}
      ${grupo("tipografia", "Tipografía", window.Ajustes.sistema.tipografias, (o) => `<span class="en-${o.id}">${o.nombre}</span>`)}
    </div>`;
  }

  // ---- Price chart: glasses again, from zero -------------------------------
  function grafica() {
    const menor = Math.min(...S.precioLeche.map((d) => d.precio));
    return `<ol class="grafica">${listar(
      S.precioLeche,
      (
        d,
      ) => `<li>${vaso({ clases: "alto", frio: true, pct: (d.precio / 1.2) * 100, dentro: `<p class="cuanto">${d.precio.toFixed(2).replace(".", ",")} €</p>` })}
        <strong>${d.tienda}</strong><span>${d.mes}</span>${d.precio === menor ? '<span class="insignia neutra">Mejor precio</span>' : ""}</li>`,
    )}</ol>`;
  }

  // ---- The specimen sheet --------------------------------------------------
  const TOKENS = [
    ["fondo", "El mantel", "la mesa, y lo que falta dentro del vaso"],
    ["fondo2", "El borde del mantel", "barras de navegación y de acciones"],
    ["tinta", "Tinta", "texto y botones"],
    ["tinta2", "Tinta suave", "texto secundario, solo sobre el mantel"],
    ["borde", "Borde", "campos y controles"],
    ["a-pared", "Pared", "el vidrio visto de canto"],
    ["a-1", "Una capa", "lo que hay"],
    ["a-2", "Dos capas", "donde coincide con el mínimo o con una caducidad"],
    ["v-pared", "Pared fría", "nevera y congelador"],
    ["v-1", "Una capa fría", "lo que hay, en frío"],
    ["v-2", "Dos capas frías", "coincidencia, en frío"],
    ["peligro", "Peligro", "caducado, sin stock, error"],
    ["aviso", "Atención", "queda poco"],
  ];
  const css = (v) =>
    getComputedStyle(document.documentElement)
      .getPropertyValue(`--${v}`)
      .trim();
  function luz(hex) {
    const [r, g, b] = [1, 3, 5]
      .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  /** Measured from the page as it is, so the sheet cannot quote an old number. */
  function contraste(a, b) {
    const [x, y] = [luz(css(a)), luz(css(b))].sort((m, n) => n - m);
    return `${((x + 0.05) / (y + 0.05)).toFixed(1).replace(".", ",")}:1`;
  }
  const contra = {
    fondo: "tinta",
    fondo2: "tinta",
    "a-1": "tinta",
    "a-2": "tinta",
    "v-1": "tinta",
    "v-2": "tinta",
    peligro: "peligro-txt",
    aviso: "aviso-txt",
  };
  const colores = () =>
    `<ul class="colores">${listar(
      TOKENS,
      ([t, nombre, uso]) =>
        `<li><i style="background:var(--${t})"></i><div><strong>${nombre}</strong><span>${css(t)}, ${contra[t] ? `su texto ${contraste(contra[t], t)}` : `sobre el mantel ${contraste(t, "fondo")}`}</span><span>${mayuscula(uso)}</span></div></li>`,
    )}</ul>`;

  const MUESTRAS = [
    [
      "Nada",
      { stock: 0, minimo: 2 },
      "0, mínimo 2",
      "El vaso está vacío y se ve el mantel. Queda el anillo del mínimo.",
    ],
    [
      "Por debajo",
      { stock: 1, minimo: 2 },
      "1, mínimo 2",
      "El nivel no llega al anillo.",
    ],
    [
      "En el mínimo",
      { stock: 2, minimo: 2 },
      "2, mínimo 2",
      "El nivel cubre el anillo, que se oscurece.",
    ],
    [
      "El doble o más",
      { stock: 4, minimo: 2 },
      "4, mínimo 2",
      "Lleno hasta el borde. No se dibuja nada por encima.",
    ],
    [
      "Caduca en 7 días o menos",
      { stock: 3, minimo: 2, caduca: true },
      "3, mínimo 2",
      "El pie del vaso se estría.",
    ],
    [
      "Sin mínimo",
      { stock: 1, minimo: null },
      "1, sin mínimo",
      "Un plato: no hay con qué comparar, así que no hay nivel.",
    ],
  ];

  function sistema() {
    const bloque = (id, titulo, cuerpo) =>
      `<section aria-labelledby="h-${id}"><h2 id="h-${id}">${titulo}</h2>${cuerpo}</section>`;
    return `${cabecera("Ámbar")}
    <div class="hoja">
      ${bloque("ap", "Apariencia", apariencia("hoja"))}
      ${bloque("idea", "La idea", "<p>El vidrio prensado deja ver lo que queda. Cada producto es un vaso visto de canto: el mínimo es un anillo a media altura y la cantidad es el nivel. Donde dos capas de vidrio coinciden, el color se hace más hondo, porque está en la masa y no pintado encima.</p><p>La cantidad siempre está escrita. El nivel sirve para no tener que leerla.</p>")}
      ${bloque(
        "nivel",
        "El nivel",
        `<ul class="muestras">${listar(MUESTRAS, ([nombre, d, texto, explica]) => `<li>${vaso({ pct: d.minimo ? nivel(d.stock, d.minimo) : null, fluye: d.caduca, dentro: `<div class="texto"><div class="arriba"><h3>${nombre}</h3></div><p class="abajo"><strong>${texto}</strong></p></div>` })}<p>${explica}</p></li>`)}</ul>`,
      )}
      ${bloque(
        "mov",
        "Movimiento",
        `<p>El nivel sube o baja 400 ms; el lado por donde se vierte llega antes y la superficie se asienta. Todo lo demás cambia en 150 ms. Con movimiento reducido, el cambio es inmediato.</p>
        <ul class="filas prueba">${filaInventario(producto("tomate"), false)}</ul>`,
      )}
      ${bloque("col", "Colores", `<div id="colores">${colores()}</div>`)}
      ${bloque(
        "tipo",
        "Tipografía",
        '<ul class="tipos"><li class="t-cocina">Cocina, 40</li><li class="t-h1">Título de pantalla, 30</li><li class="t-h2">Título de sección, 21</li><li class="t-nombre">Nombre de producto, 18</li><li>Texto, 16: Aceite de oliva virgen extra, 8,45 €/L</li><li class="t-nota">Detalle, 15: caduca mañana, mínimo 12</li></ul>',
      )}
      ${bloque(
        "forma",
        "Forma y espacio",
        `<p>Recto por arriba, muy curvo por abajo: el perfil de un vaso. El borde lleva doble contorno, como el labio prensado. No hay sombras ni degradados.</p>
        <ul class="formas"><li><i class="f-vaso"></i>Vaso, 28</li><li><i class="f-boton"></i>Botón, 10 y 20</li><li><i class="f-linea"></i>Línea, 2 y 1</li></ul>
        <ul class="espacios">${listar([4, 8, 12, 16, 24, 40], (n) => `<li><i style="width:${n}px"></i>${n}</li>`)}</ul>`,
      )}
      ${bloque(
        "bot",
        "Botones",
        `<div class="fila">${boton("Añadir stock", "", "", "mas")}${boton("Apuntar consumo", "", "segundo", "menos")}<button type="button" class="discreto">${icono("lapiz")}Corregir</button>${boton("Eliminar", "", "destruir")}</div>
        <div class="fila">${boton("Encima", "", "es-encima")}${boton("Con foco", "", "es-foco")}${boton("Pulsado", "", "es-pulsado")}${boton("Desactivado", "disabled")}${boton("Guardando…", 'aria-disabled="true" aria-busy="true"', "es-ocupado")}</div>`,
      )}
      ${bloque(
        "campos",
        "Campos",
        `<div class="rejilla"><label class="campo" for="e-uno"><span>Cantidad</span><input id="e-uno" type="text" inputmode="decimal" aria-describedby="e-uno-p" /><small id="e-uno-p">Cuánto añades. Por ejemplo: 2.</small></label>
        <label class="campo" for="e-dos"><span>Cantidad usada</span><input id="e-dos" type="text" value="0" aria-invalid="true" aria-describedby="e-dos-p" /><small id="e-dos-p" class="error">${icono("aviso")}Escribe una cantidad mayor que cero.</small></label>
        ${elegir(
          "e-tres",
          "Ubicación",
          S.ubicaciones.map((u) => [u, u]),
        )}
        <label class="opcion"><input type="checkbox" checked /><span>Solo lo que se está acabando</span></label></div>`,
      )}
      ${bloque("ins", "Estados", `<div class="fila"><span class="insignia peligro">${icono("aviso")}Sin stock</span><span class="insignia peligro">${icono("aviso")}Caducado</span><span class="insignia poco">Queda poco</span><span class="insignia neutra">Mejor precio</span><span>Correcto</span></div><p>Lo que está bien no lleva insignia.</p>`)}
      ${bloque("vis", "Cambio de vista", vistas("la hoja", ["Existencias", "Productos"], "Existencias"))}
      ${bloque(
        "avisos",
        "Aviso, diálogo y espera",
        `<div class="fila">${boton("Mostrar un aviso", 'data-hacer="probar-aviso"', "segundo")}${boton("Abrir un diálogo", 'data-hacer="anadir"', "segundo")}</div>
        <div class="aviso muestra-aviso"><p>Has usado 1 bolsa de Espinacas</p><button type="button">Deshacer</button></div>
        <div class="rejilla"><div class="nada"><h3>No falta nada</h3><p>Todo está por encima de su mínimo.</p>${boton("Añadir un producto", 'data-hacer="anadir"', "segundo")}</div>
        <div aria-busy="true"><p>Cargando…</p><div class="vaso espera"><div class="hueco"></div></div></div></div>`,
      )}
      ${bloque(
        "ico",
        "Iconos",
        `<ul class="iconario">${listar(
          [
            ["inicio", "Inicio"],
            ["compra", "Compra"],
            ["inventario", "Inventario"],
            ["tickets", "Tickets"],
            ["cocina", "Cocina"],
            ["mas", "Añadir"],
            ["menos", "Quitar"],
            ["buscar", "Buscar"],
            ["abajo", "Desplegar"],
            ["hecho", "Hecho"],
            ["aviso", "Atención"],
            ["foto", "Foto"],
            ["lapiz", "Corregir"],
            ["escanear", "Escanear"],
            ["ajustes", "Configuración"],
            ["cerrar", "Cerrar"],
          ],
          ([i, n]) => `<li>${icono(i)}<span>${n}</span></li>`,
        )}</ul>`,
      )}
      ${bloque("graf", "Leche entera, precio por litro", grafica())}
      ${bloque("marca", "Icono de la aplicación", '<div class="fila"><span class="app grande"><svg aria-hidden="true"><use href="#marca" /></svg></span><span class="app"><svg aria-hidden="true"><use href="#marca" /></svg></span></div>')}
    </div>`;
  }

  // ---- Dialogs -------------------------------------------------------------
  const cuerpoCuenta =
    () => `<ul class="menu"><li><a href="#cocina">${icono("cocina")}Pantalla de cocina</a></li><li><a href="#sistema">${icono("inventario")}Hoja del sistema</a></li><li><button type="button" data-hacer="configuracion">${icono("ajustes")}Configuración</button></li></ul>
    <h3>Apariencia</h3>${apariencia("menu")}`;
  const cuerpoCantidad = (
    signo,
  ) => `<form method="dialog" data-signo="${signo}">
      ${elegir(
        "d-producto",
        "Producto",
        [...S.productos].sort(porNombre).map((p) => [p.id, p.nombre]),
      )}
      <label class="campo" for="d-cantidad"><span>${signo > 0 ? "Cantidad" : "Cantidad usada"}</span><input id="d-cantidad" type="text" inputmode="decimal" value="1" aria-describedby="d-pista" /><small id="d-pista"></small></label>
      <div class="fila final">${boton("Cancelar", 'data-hacer="cerrar"', "segundo")}<button type="submit" class="boton"><span>${signo > 0 ? "Añadir stock" : "Apuntar consumo"}</span></button></div></form>`;
  const pista = () => {
    const p = producto(dialogo.querySelector("#d-producto").value);
    const s = dialogo.querySelector("#d-pista");
    s.className = "";
    s.textContent = `Ahora hay ${cuanto(p)}.`;
    dialogo.querySelector("#d-cantidad").removeAttribute("aria-invalid");
  };

  const HACER = {
    cuenta: () => abrir("Tu cuenta", cuerpoCuenta()),
    cerrar: () => dialogo.close(),
    configuracion: () => {
      dialogo.close();
      avisar("Configuración no forma parte de este prototipo.");
    },
    anadir: () => (abrir("Añadir stock", cuerpoCantidad(1)), pista()),
    consumir: () => (abrir("Apuntar consumo", cuerpoCantidad(-1)), pista()),
    limpiar: () => {
      busca = "";
      pintar();
      document.querySelector("#buscar").focus();
    },
    escanear: () =>
      abrir(
        "Escanear",
        `<form method="dialog"><label class="campo" for="d-codigo"><span>Código de barras</span><input id="d-codigo" type="text" inputmode="numeric" autofocus aria-describedby="d-cod" /><small id="d-cod">No hay cámara disponible. Escribe el código de barras.</small></label><div class="fila final">${boton("Cancelar", 'data-hacer="cerrar"', "segundo")}<button type="submit" class="boton"><span>Buscar</span></button></div></form>`,
      ),
    foto: () =>
      abrir(
        "Foto del ticket",
        `<div class="foto"><p>${S.ticket.tienda}, ${S.ticket.fecha}</p><ul>${listar(S.ticket.lineas, (l) => `<li><span>${l.leido}</span><span>${l.precio}</span></li>`)}</ul><p><strong>Total ${S.ticket.total}</strong></p></div>`,
      ),
    corregir: (el) => {
      const n = el.closest("[data-linea]").dataset.linea;
      const l = S.ticket.lineas[n];
      abrir(
        "Corregir la línea",
        `<form method="dialog" data-corrige="${n}"><p>En el ticket pone «${l.leido}».</p><label class="campo" for="d-nombre"><span>Producto</span><input id="d-nombre" type="text" required /></label><label class="campo" for="d-importe"><span>Importe</span><input id="d-importe" type="text" value="${l.precio}" /></label><div class="fila final">${boton("Cancelar", 'data-hacer="cerrar"', "segundo")}<button type="submit" class="boton"><span>Guardar corrección</span></button></div></form>`,
      );
      dialogo.querySelector("#d-nombre").value = l.nombre;
    },
    crear: (el) => {
      const li = el.closest("[data-linea]");
      const nombre = li.querySelector("input").value.trim();
      if (!nombre) return li.querySelector("input").focus();
      resolver(
        li.dataset.linea,
        { estado: "confirmado", producto: limpio(nombre) },
        "Producto creado",
      );
    },
    aplicar: () => {
      const n = S.ticket.lineas.findIndex(abierta);
      if (n < 0) return avisar("Ticket añadido al inventario");
      const li = document.querySelector(`[data-linea="${n}"]`);
      li.scrollIntoView({ block: "center" });
      li.querySelector(".candidatos button, input").focus({
        preventScroll: true,
      });
      avisar("Antes de añadirlo, revisa los productos pendientes.");
    },
    usar: (el) => {
      const p = producto(el.closest("[data-producto]").dataset.producto);
      const n = usar(p);
      sumar(p.id, -n);
      el.disabled = p.stock === 0;
      avisar(`Has usado ${cuanto(p, n)} de ${p.nombre}`, () => {
        sumar(p.id, n);
        el.disabled = false;
      });
    },
    apuntar: (el) => {
      const p = producto(el.closest("[data-producto]").dataset.producto);
      enLista.add(p.id);
      el.disabled = true;
      el.innerHTML = `${icono("hecho")}<span>Ya en la lista</span>`;
      avisar(`${p.nombre} está en la lista`, () => {
        enLista.delete(p.id);
        el.disabled = false;
        el.innerHTML = "<span>Añadir a la lista</span>";
      });
    },
    "probar-aviso": () => avisar("Has usado 1 bolsa de Espinacas", () => {}),
  };
  /** What somebody typed goes back into markup, so it cannot bring any. */
  const limpio = (t) => t.replace(/[<>&"]/g, "");

  // ---- Events --------------------------------------------------------------
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button, a");
    if (!el) return;
    if (el.closest("#dialogo a")) dialogo.close();
    const d = el.dataset;
    if (d.hacer) HACER[d.hacer](el);
    else if (d.sumar)
      sumar(el.closest("[data-producto]").dataset.producto, Number(d.sumar));
    else if (d.item) {
      const valor = el.getAttribute("aria-checked") !== "true";
      const i = S.lista.items.find((x) => x.id === d.item);
      marcar(d.item, valor);
      avisar(
        `${i.nombre}: ${valor ? "en el carro" : "vuelve a la lista"}`,
        () => marcar(d.item, !valor),
      );
    } else if (d.candidato)
      resolver(
        el.closest("[data-linea]").dataset.linea,
        { estado: "confirmado", producto: d.candidato },
        `Confirmado: ${d.candidato}`,
      );
    else if (d.vista) {
      if (["Existencias", "Productos"].includes(d.vista)) {
        if (pantalla() === "inventario") vistaInventario = d.vista;
      } else vistaCompra = d.vista;
      if (pantalla() === "sistema") {
        for (const b of el.parentElement.children)
          b.setAttribute("aria-pressed", b === el);
        return;
      }
      pintar();
      document.querySelector(`[data-vista="${d.vista}"]`).focus();
    }
  });
  dialogo.addEventListener("click", (e) => {
    if (e.target === dialogo) dialogo.close();
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "buscar") {
      busca = e.target.value;
      pintarExistencias();
    }
  });
  document.addEventListener("change", (e) => {
    const { id, dataset, value } = e.target;
    if (id === "orden") {
      orden = value;
      pintarExistencias();
    } else if (id === "d-producto") pista();
    else if (dataset.ajuste)
      window.Ajustes.aplicar({ [dataset.ajuste]: value });
  });
  dialogo.addEventListener("submit", (e) => {
    const { signo, corrige } = e.target.dataset;
    if (corrige) {
      const nombre = limpio(dialogo.querySelector("#d-nombre").value);
      const precio = limpio(dialogo.querySelector("#d-importe").value);
      dialogo.close();
      resolver(corrige, { nombre, precio }, "Corrección guardada");
    } else if (signo) {
      const campo = dialogo.querySelector("#d-cantidad");
      const n = Number(campo.value.replace(",", "."));
      const p = producto(dialogo.querySelector("#d-producto").value);
      const mal = !(n > 0)
        ? "Escribe una cantidad mayor que cero."
        : signo < 0 && n > p.stock
          ? `Solo hay ${cuanto(p)}. Escribe esa cantidad o menos.`
          : "";
      if (mal) {
        e.preventDefault();
        campo.setAttribute("aria-invalid", "true");
        const s = dialogo.querySelector("#d-pista");
        s.className = "error";
        s.textContent = mal;
        campo.focus();
        return;
      }
      sumar(p.id, n * signo);
      if (pantalla() === "inicio") pintar();
      avisar(
        `${signo > 0 ? "Has añadido" : "Has usado"} ${cuanto(p, n)} de ${p.nombre}`,
        () => {
          sumar(p.id, -n * signo);
          if (pantalla() === "inicio") pintar();
        },
      );
    }
  });
  document.addEventListener("ajustes", () => {
    for (const r of document.querySelectorAll("[data-ajuste]"))
      r.checked = window.Ajustes.estado[r.dataset.ajuste] === r.value;
    const c = document.querySelector("#colores");
    if (c) c.innerHTML = colores();
  });
  ancho.addEventListener("change", pintarExistencias);

  // ---- One screen at a time ------------------------------------------------
  const PANTALLAS = { inicio, inventario, compra, ticket, cocina, sistema };
  const pantalla = () =>
    PANTALLAS[location.hash.slice(1)] ? location.hash.slice(1) : "inicio";
  function pintar() {
    main.className = `p-${pantalla()}`;
    main.innerHTML = PANTALLAS[pantalla()]();
    document.title = `${main.querySelector("h1").textContent}, Stoky`;
    const o = document.querySelector("#orden");
    if (o) o.value = orden;
    const accion = PRIMARIA[pantalla()];
    document.querySelector(".accion").innerHTML = accion
      ? `<button type="button" class="boton" data-hacer="${accion[0]}">${icono(accion[1])}<span>${accion[2]}<span class="resto"> ${accion[3]}</span></span></button>`
      : "";
    for (const a of document.querySelectorAll(".bandeja nav a"))
      if (a.hash === `#${pantalla()}`) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
  }
  addEventListener("hashchange", () => {
    if (location.hash === "#contenido") return main.focus();
    aviso.classList.remove("visible");
    pintar();
    scrollTo(0, 0);
    main.querySelector("h1").focus({ preventScroll: true });
  });
  pintar();
})();
