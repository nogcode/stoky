/* 1. The parts every screen is set with. Strings in, HTML strings out. */
const trazos = {
  buscar: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  menos: '<path d="M5 12h14"/>',
  desplegar: '<path d="m6 9.5 6 6 6-6"/>',
  cerrar: '<path d="m6 6 12 12M18 6 6 18"/>',
  marcar: '<path d="m5 12.5 5 5L19.5 7"/>',
  escanear:
    '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8.5v7M12 8.5v7M16 8.5v7"/>',
  foto: '<path d="M4 7.5h4L9.5 5h5L16 7.5h4V19H4z"/><circle cx="12" cy="13" r="3.5"/>',
  corregir: '<path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/>',
};
const icono = (n) =>
  `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true">${trazos[n]}</svg>`;

const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
const num = (n) =>
  n.toLocaleString("es-ES", { maximumFractionDigits: 2, useGrouping: false });
const cuanto = (n, p) => `${num(n)}\u00a0${n === 1 ? p.unidad : p.unidades}`;
const rubrica = (s, si = true) =>
  si ? `<em class="rubrica">${s}</em>` : `<span>${s}</span>`;

/** The index line: what it is, the dots, how much of it. */
const linea = (
  nombre,
  cifra,
  { rojo = false, etiqueta = "span", clase = "", tachado = "" } = {},
) => `<span class="linea ${clase}">
  <${etiqueta} class="nombre ${tachado}"><span>${esc(nombre)}</span></${etiqueta}><i class="puntos"></i>
  <span class="cifra${rojo ? " rubrica" : ""}">${esc(cifra)}</span></span>`;

/* The app's own answers, in its own words (StockStatus, ExpiryStatus). */
const pide = (p) => p.estado !== "ok";
const pronto = (p) => p.caducaEn !== null && p.caducaEn <= 3;
function estadoDe(p) {
  if (p.stock === 0) return "nada";
  return p.minimo !== null && p.stock < p.minimo ? "poco" : "ok";
}
function caducidad(d) {
  if (d === null) return "sin caducidad";
  if (d < 0) return d === -1 ? "caducó ayer" : `caducó hace ${-d}\u00a0días`;
  if (d === 0) return "caduca hoy";
  if (d === 1) return "caduca mañana";
  return d <= 60
    ? `caduca en ${d}\u00a0días`
    : `caduca en ${Math.round(d / 30)}\u00a0meses`;
}
const mayuscula = (s) => s[0].toUpperCase() + s.slice(1);
function existencias(p) {
  const minimo = p.minimo === null ? "sin mínimo" : `mínimo ${num(p.minimo)}`;
  const palabra = { ok: "Correcto", poco: "Queda poco", nada: "Sin stock" };
  return rubrica(`${palabra[p.estado]}, ${minimo}.`, pide(p));
}

const pasos = (p) => `<div class="pasos" role="group" aria-label="${p.nombre}">
  <button class="redondo" type="button" data-paso="-1"${p.stock === 0 ? ' aria-disabled="true"' : ""} aria-label="Quitar 1 ${p.unidad} de ${p.nombre}"><span class="aro">${icono("menos")}</span></button>
  <button class="redondo" type="button" data-paso="1" aria-label="Añadir 1 ${p.unidad} de ${p.nombre}"><span class="aro">${icono("mas")}</span></button>
</div>`;

/** Room for the steppers beside the line; without it, the figure opens them. */
const ancha = matchMedia("(min-width: 43.75em)");

const entrada = (p, abierta = ancha.matches) => {
  const cifra = `<span class="cifra${pide(p) ? " rubrica" : ""}">${cuanto(p.stock, p)}</span>`;
  const motivo = pide(p)
    ? existencias(p)
    : pronto(p)
      ? rubrica(`${mayuscula(caducidad(p.caducaEn))}.`)
      : "";
  return `<li class="entrada${abierta ? " abierta" : ""}" data-id="${p.id}">
  <span class="linea"><span class="nombre"><span>${p.nombre}</span></span><i class="puntos"></i>
    ${ancha.matches ? cifra : `<button class="cambiar" type="button" data-cambia="${p.id}" aria-expanded="${abierta}">${cifra}<span class="oculto"> de ${p.nombre}, cambiar</span></button>`}</span>
  ${
    abierta
      ? `<div class="notas"><p>${existencias(p)}</p> <p>${p.ubicacion}, ${rubrica(`${caducidad(p.caducaEn)}.`, pronto(p))}</p></div>${pasos(p)}`
      : `<p class="notas">${motivo} ${p.ubicacion}.</p>`
  }
</li>`;
};

/** Whole dots only: paper covers them in steps of one dot, as set by hand. */
function componer(raiz) {
  const PUNTO = 7;
  const medidas = [...raiz.querySelectorAll(".linea")]
    .filter((l) => l.querySelector(":scope > .puntos"))
    .map((l) => {
      const nombre = l.querySelector(":scope > .nombre > span");
      const cifra = l.querySelector(":scope > .cifra, :scope > button");
      nombre?.style.removeProperty("--hueco");
      cifra?.style.removeProperty("min-width");
      return [l, nombre, cifra];
    })
    .map(([l, nombre, cifra]) => [
      nombre,
      cifra,
      l.getBoundingClientRect().right -
        ([...(nombre?.getClientRects() ?? [])].at(-1)?.right ?? 0),
      cifra?.getBoundingClientRect().width,
    ]);
  for (const [nombre, cifra, hueco, ancho] of medidas) {
    if (nombre)
      nombre.style.setProperty("--hueco", `${PUNTO + (hueco % PUNTO)}px`);
    if (cifra) cifra.style.minWidth = `${Math.ceil(ancho / PUNTO) * PUNTO}px`;
  }
}

/** What finds a control again after its list has been written anew. */
function sena(el) {
  if (!el || !$("main").contains(el)) return null;
  if (el.id) return `#${el.id}`;
  const fila = el.closest("[data-id]");
  const suyas = [...el.attributes].filter(
    (a) =>
      a.name.startsWith("data-") || a.name === "name" || a.name === "value",
  );
  if (!suyas.length) return null;
  const propia = suyas
    .map((a) => `[${a.name}="${CSS.escape(a.value)}"]`)
    .join("");
  return `${fila && fila !== el ? `[data-id="${fila.dataset.id}"] ` : ""}${propia}`;
}
const pulsables = (caja) => $$("button, a[href], input, select", caja);
/** Writes a list anew without taking the focus from who was on it. If what
    they were on is gone, they are left on what has taken its place: on the
    line and not on its button, or a second Enter would use up the next thing. */
function repinta(caja, html) {
  const foco = document.activeElement;
  const dentro = caja.contains(foco);
  const donde = dentro && sena(foco);
  const puesto = dentro && pulsables(caja).indexOf(foco);
  caja.innerHTML = html;
  componer(caja);
  medir();
  if (!dentro) return;
  const otro = pulsables(caja)[puesto];
  const fila = otro?.closest("li");
  if (fila) fila.tabIndex = -1;
  enfoca(donde, fila ?? otro);
}
function enfoca(donde, siNo) {
  const el =
    (donde && $(`#v-${actual} ${donde}`)) || siNo || $(`#v-${actual} h1`);
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "nearest" });
}

const cabecera = (titulo, cifra, accion) => `<div class="cabecera">
  <div class="linea"><h1 class="nombre" tabindex="-1"><span>${titulo}</span></h1>${cifra ? `<i class="puntos"></i><p class="cifra">${cifra}</p>` : ""}</div>
  ${accion ? `<div class="accion"><button class="boton primario" type="button" data-accion="${accion[0]}">${accion[1]}</button></div>` : ""}
</div>`;

const vistas = (seccion, opciones, actual) =>
  `<div class="vistas" role="group" aria-label="Vistas de ${seccion}">${opciones
    .map(
      (o) =>
        `<button type="button" data-t="${o}" data-vista="${o}" aria-pressed="${o === actual}">${o}</button>`,
    )
    .join("")}</div>`;

const seleccion = (id, rotulo, opciones, elegido) => `<div class="campo">
  <label for="${id}">${rotulo}</label>
  <div class="renglon desplegable"><select id="${id}" name="${id}">${opciones
    .map(
      ([v, t]) =>
        `<option value="${v}"${v === elegido ? " selected" : ""}>${t}</option>`,
    )
    .join("")}</select>${icono("desplegar")}</div></div>`;

const opcion = (grupo, valor, texto, marcada, extra = "") =>
  `<label class="opcion"><input type="radio" name="${grupo}" value="${valor}"${marcada ? " checked" : ""}><span class="linea">${texto}${extra}</span></label>`;

/** Theme, palette and typeface: the same three fieldsets wherever they go. */
function apariencia(donde) {
  const { estado, sistema } = Ajustes;
  const nombre = (t, estilo = "") =>
    `<span class="nombre"><span${estilo}>${t}</span></span>`;
  const grupo = (que, titulo, filas) =>
    `<fieldset class="grupo" data-ajuste="${que}"><legend>${titulo}</legend>${filas}</fieldset>`;
  return `<div class="apariencia">
    ${grupo(
      "tema",
      "Tema",
      [
        ["sistema", "El del dispositivo"],
        ["light", "Claro"],
        ["dark", "Oscuro"],
      ]
        .map(([v, t]) =>
          opcion(`${donde}-tema`, v, nombre(t), v === estado.tema),
        )
        .join(""),
    )}
    ${grupo(
      "paleta",
      "Paleta",
      sistema.paletas
        .map((p) =>
          opcion(
            `${donde}-paleta`,
            p.id,
            nombre(p.nombre),
            p.id === estado.paleta,
            `<i class="puntos"></i><span class="colores" aria-hidden="true">${p.muestra
              .slice(0, 3)
              .map((c) => `<i style="background:${c}"></i>`)
              .join("")}</span>`,
          ),
        )
        .join(""),
    )}
    ${grupo(
      "tipografia",
      "Tipografía",
      sistema.tipografias
        .map((t) =>
          opcion(
            `${donde}-tipografia`,
            t.id,
            nombre(t.nombre, ` style="font-family:'Muestra ${t.id}'"`),
            t.id === estado.tipografia,
          ),
        )
        .join(""),
    )}
  </div>`;
}

/* 2. The screens, and what happens on them. */
const D = window.STOKY;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* A page that is read, aloud too, writes its units in full: "2 litros", and
   "0,85 € el litro" where the data says "0,85 €/L". */
const LETRA = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
const enLetra = (s) =>
  s
    .replace(/\/(\S+)/, (_, u) => {
      const una = LETRA[u]?.[0] ?? u;
      return `\u00a0${/(a|dad)$/.test(una) ? "la" : "el"}\u00a0${una}`;
    })
    .replace(
      /(\S+) (L|kg)$/,
      (_, n, u) => `${n} ${LETRA[u][n === "1" ? 0 : 1]}`,
    );
const productos = structuredClone(D.productos).map((p) => {
  const [unidad, unidades] = LETRA[p.unidad] ?? [p.unidad, p.unidades];
  return { ...p, unidad, unidades };
});
const compra = structuredClone(D.lista.items).map((i) => ({
  ...i,
  cantidad: enLetra(i.cantidad),
  casa: enLetra(i.casa),
  mejor: i.mejor && { ...i.mejor, precio: enLetra(i.mejor.precio) },
}));
const lineas = structuredClone(D.ticket.lineas);
const deProducto = (id) => productos.find((p) => p.id === id);
const ver = {
  inventario: "Existencias",
  compra: "Listas",
  orden: "nombre",
  busca: "",
  corrige: null,
  aplicado: false,
  abierto: null,
};
const enLista = new Set();

const pendientes = () =>
  lineas.filter((l) => l.estado === "elegir" || l.estado === "nuevo").length;
const comprados = () => compra.filter((i) => i.comprado).length;
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, "es");
const porDias = (a, b) => (a.caducaEn ?? 1e6) - (b.caducaEn ?? 1e6);
const caducan = () =>
  productos
    .filter((p) => p.caducaEn !== null && p.caducaEn <= 7 && p.stock > 0)
    .toSorted(porDias);
const acaban = () =>
  productos
    .filter(pide)
    .toSorted((a, b) => (a.stock > 0) - (b.stock > 0) || porNombre(a, b));

/** [title, products] in the order asked for: letters, or chapters. */
function capitulos(lista) {
  const grupo = {
    nombre: (p) =>
      p.nombre[0].normalize("NFD").replace(/\p{M}/gu, "").toUpperCase(),
    lugar: (p) => p.ubicacion,
    categoria: (p) => p.categoria,
    caducidad: (p) =>
      p.caducaEn === null
        ? "Sin caducidad"
        : p.caducaEn < 0
          ? "Caducado"
          : p.caducaEn <= 7
            ? "Esta semana"
            : "Más adelante",
    falta: (p) => (pide(p) ? "Se está acabando" : "Correcto"),
  }[ver.inventario === "Productos" ? "categoria" : ver.orden];
  const orden = {
    lugar: (a, b) =>
      D.ubicaciones.indexOf(a.ubicacion) - D.ubicaciones.indexOf(b.ubicacion),
    caducidad: porDias,
    falta: (a, b) => pide(b) - pide(a),
  }[ver.inventario === "Productos" ? "" : ver.orden];
  const ordenados = lista.toSorted((a, b) => orden?.(a, b) || porNombre(a, b));
  return [...Map.groupBy(ordenados, grupo)];
}

/* ---- Screens ---- */
const pantallas = {
  inicio: () => {
    const resumen = (p, texto, rojo) =>
      `<li>${linea(p.nombre, texto, { rojo })}</li>`;
    return `${cabecera("Inicio", `${D.hoy.diaSemana} ${D.hoy.dia}<span class="de-mes"> de ${D.hoy.mes}</span>`, ["anadir", "Añadir stock"])}
    <div class="rapidas"><button class="boton" type="button" data-accion="consumir">Apuntar consumo</button><a class="boton" href="#ticket">Subir un ticket</a></div>
    <div class="sumario pliego">
      <section class="bloque"><h2>Caduca en los próximos 7 días</h2><ul>${caducan()
        .map((p) => resumen(p, caducidad(p.caducaEn), pronto(p)))
        .join(
          "",
        )}</ul><a class="enlace" href="#inventario">Ver el inventario</a></section>
      <section class="bloque"><h2>Se está acabando</h2><ul>${acaban()
        .map((p) =>
          resumen(
            p,
            p.stock === 0
              ? "sin stock"
              : `${num(p.stock)} de ${num(p.minimo)} ${p.unidades}`,
            true,
          ),
        )
        .join(
          "",
        )}</ul><a class="enlace" href="#compra">Ver la lista de la compra</a></section>
    </div>`;
  },

  inventario:
    () => `${cabecera("Inventario", plural(productos.length, "producto", "productos"), ["anadir", "Añadir stock"])}
    <div class="herramientas">
      ${vistas("Inventario", ["Existencias", "Productos"], ver.inventario)}
      <div class="buscar"><div class="renglon"><label for="busca">${icono("buscar")}Buscar</label><input id="busca" type="search" placeholder="producto o marca" autocomplete="off" value="${esc(ver.busca)}"></div></div>
      <div class="orden"><label for="orden">Orden:</label><div class="renglon desplegable"><select id="orden">${[
        ["nombre", "nombre"],
        ["lugar", "ubicación"],
        ["caducidad", "caducidad"],
        ["falta", "falta"],
      ]
        .map(
          ([v, t]) =>
            `<option value="${v}"${v === ver.orden ? " selected" : ""}>${t}</option>`,
        )
        .join("")}</select>${icono("desplegar")}</div></div>
      </div>
    <div class="indice">${indice()}</div>`,

  compra: () => {
    const precios = ver.compra === "Precios";
    const cabeza = `${cabecera("Compra", cuantos(), ["escanear", "Escanear"])}
      ${vistas("Compra", ["Listas", "Precios"], ver.compra)}`;
    if (precios)
      return `${cabeza}<div class="lista"><h2>Mejor precio</h2><ul class="pliego">${compra
        .filter((i) => i.mejor)
        .toSorted(porNombre)
        .map(
          (i) =>
            `<li class="entrada">${linea(i.nombre, i.mejor.precio)}<p>${i.mejor.tienda}</p></li>`,
        )
        .join("")}</ul></div>`;
    const fila = (i) => {
      const falta = i.casa.startsWith("No queda");
      const tienda =
        i.mejor?.tienda === i.tienda ? "aquí" : `en ${i.mejor?.tienda}`;
      // Its name never changes; "marcada" is what says it is in the trolley.
      return `<li><label class="compra" data-id="${i.id}"><input class="casilla" type="checkbox" data-compra="${i.id}"${i.comprado ? " checked" : ""} aria-label="${i.nombre}, ${i.cantidad}, comprado"${i.comprado ? "" : ` aria-describedby="nota-${i.id}"`}>
        ${linea(i.nombre, i.cantidad, { tachado: i.comprado ? "tachado" : "" })}
        ${i.comprado ? "" : `<span class="nota" id="nota-${i.id}">${rubrica(`${i.casa}.`, falta)} ${i.mejor ? `<span style="display:inline-block">Mejor precio ${tienda}: ${i.mejor.precio.replace(" ", "\u00a0")}.</span>` : ""}</span>`}</label></li>`;
    };
    const quedan = compra.filter((i) => !i.comprado);
    const tiendas = [
      ...Map.groupBy(quedan, (i) => i.tienda ?? "En cualquier sitio"),
    ];
    tiendas.sort(
      ([a], [b]) => (a === "En cualquier sitio") - (b === "En cualquier sitio"),
    );
    const carro = compra.filter((i) => i.comprado);
    return `${cabeza}<div class="lista pliego"><section><h2>${D.lista.nombre}</h2>${
      quedan.length
        ? tiendas
            .map(
              ([t, items]) =>
                `<h3 class="tienda">${t}</h3><ul>${items.map(fila).join("")}</ul>`,
            )
            .join("")
        : `<div class="vacio"><p>Ya lo llevas todo.</p><a class="boton" href="#ticket">Subir un ticket</a></div>`
    }</section>
      <section class="carro"><h2>En el carro</h2>${carro.length ? `<ul>${carro.map(fila).join("")}</ul>` : "<p>Lo que taches pasará aquí cuando vuelvas a esta lista.</p>"}</section></div>`;
  },

  ticket: () => {
    const n = pendientes();
    const T = D.ticket;
    return `${cabecera("Revisar ticket", T.total, ver.aplicado ? null : ["aplicar", "Añadir al inventario"])}
    <div class="pliego"><div class="recibo">
      <h2>${T.tienda}</h2><p>${T.fecha}</p>
      <p>${ver.aplicado ? "Este ticket ya está en el inventario." : n ? rubrica(`${plural(n, "producto pendiente", "productos pendientes")} de revisión.`) : "Todo revisado: ya puedes añadirlo al inventario."}</p>
      <button class="enlace sin-pliego" type="button" data-abre="foto">${icono("foto")}Ver la foto del ticket</button>
      <ul>${lineas.map(partida).join("")}</ul>
      <div class="total">${linea("Importe total", T.total)}</div>
    </div>
    <div class="solo-pliego"><h2>Foto del ticket</h2><p>Lo que se ha leído, línea a línea.</p><br>${foto()}</div></div>`;
  },

  cocina: () => {
    const plato = (p, cifra, rojo, pie) =>
      `<li class="plato" data-id="${p.id}">${linea(p.nombre, cifra, { rojo })}<div class="pie">${pie}</div></li>`;
    const caduca = (p) =>
      plato(
        p,
        caducidad(p.caducaEn),
        pronto(p),
        `<span>${p.ubicacion}, ${p.stock === 1 ? "queda" : "quedan"} ${cuanto(p.stock, p)}</span><button class="boton" type="button" data-usar="${p.id}">He usado ${cuanto(Math.min(1, p.stock), p)}<span class="oculto"> de ${p.nombre}</span></button>`,
      );
    const falta = (p) =>
      plato(
        p,
        p.stock === 0
          ? "sin stock"
          : `${num(p.stock)} de ${num(p.minimo)} ${p.unidades}`,
        true,
        `<button class="boton" type="button" data-pedir="${p.id}"${enLista.has(p.id) ? ' aria-disabled="true"' : ""}>${enLista.has(p.id) ? "Ya en la lista" : "Añadir a la lista"}<span class="oculto">: ${p.nombre}</span></button>`,
      );
    const ya = caducan().filter((p) => p.caducaEn <= 3);
    const semana = caducan().filter((p) => p.caducaEn > 3);
    return `${cabecera("Cocina", `Actualizado a las ${D.hoy.hora}`)}
      <div class="pliego"><div>
        <h2>Usar ya</h2>${ya.length ? `<ul>${ya.map(caduca).join("")}</ul>` : "<p>No hay nada a punto de caducar.</p>"}
        <h2>Esta semana</h2>${semana.length ? `<ul>${semana.map(caduca).join("")}</ul>` : "<p>Nada más caduca esta semana.</p>"}
      </div><div class="falta"><h2>Se está acabando</h2><ul>${acaban().map(falta).join("")}</ul></div></div>`;
  },

  sistema: () => hoja(),
};

function indice() {
  const busca = ver.busca.trim().toLowerCase();
  const lista = productos.filter((p) =>
    `${p.nombre} ${p.marca ?? ""}`.toLowerCase().includes(busca),
  );
  if (!lista.length)
    return `<div class="vacio"><p>Ningún producto coincide con «${esc(ver.busca)}».</p><button class="boton" type="button" data-accion="todo">Ver todo el inventario</button></div>`;
  const catalogo = ver.inventario === "Productos";
  const letras = !catalogo && ver.orden === "nombre";
  const ficha = (p) =>
    `<li class="entrada">${linea(p.nombre, p.marca ?? "sin marca")}</li>`;
  return capitulos(lista)
    .map(
      ([titulo, ps]) =>
        `<section class="${letras ? "letra" : "capitulo"}"><h2>${titulo}</h2><ul>${ps.map((p) => (catalogo ? ficha(p) : entrada(p, ancha.matches || p.id === ver.abierto))).join("")}</ul></section>`,
    )
    .join("");
}

function partida(l, i) {
  const estado = {
    confirmado: "Confirmado",
    auto: "Reconocido automáticamente",
  };
  const corregir = `<button class="enlace" type="button" data-corrige="${i}" aria-label="Corregir la línea «${esc(l.nombre)}»">Corregir</button>`;
  let pie;
  if (ver.corrige === i)
    pie = `<form data-linea="${i}">
      ${campo(`nombre-${i}`, "Producto", esc(l.nombre))}
      ${campo(`precio-${i}`, "Importe", esc(l.precio), "Lo que costó la línea entera, no cada unidad.")}
      <div class="botones"><button class="boton primario">Guardar corrección</button><button class="boton" type="button" data-corrige="no">Cancelar</button></div></form>`;
  else if (l.estado === "elegir")
    pie = `<div class="pie"><p id="cual-${i}">${rubrica("¿Cuál de estos productos es?")}</p>${corregir}</div><div class="opciones" role="group" aria-labelledby="cual-${i}">${l.candidatos
      .map(
        (c) =>
          `<button class="boton" type="button" data-elige="${i}" data-valor="${c}">${c}</button>`,
      )
      .join("")}</div>`;
  else if (l.estado === "nuevo")
    pie = `<div class="pie"><p>${rubrica("No está en tu catálogo.")}</p>${corregir}</div><button class="boton" type="button" data-crea="${i}">Crear producto<span class="oculto"> «${esc(l.nombre)}»</span></button>`;
  else
    pie = `<div class="pie"><p>${estado[l.estado]}: ${l.producto}</p>${corregir}</div>`;
  return `<li class="partida" data-i="${i}" tabindex="-1">${linea(l.nombre, l.precio)}${pie}</li>`;
}
const campo = (id, rotulo, valor, ayuda = "") => `<div class="campo">
  <label for="${id}">${rotulo}</label><div class="renglon"><input id="${id}" name="${id}" value="${valor}" autocomplete="off" aria-describedby="${id}-error${ayuda ? ` ${id}-ayuda` : ""}"></div>
  <p class="error rubrica" id="${id}-error"></p>${ayuda ? `<p id="${id}-ayuda">${ayuda}</p>` : ""}</div>`;
/** Says under a field what is wrong and how to put it right; "" clears it. */
function falla(input, texto) {
  input.closest(".campo").classList.toggle("mal", texto !== "");
  if (texto) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
  $(`#${input.id}-error`).textContent = texto;
}
const foto = () =>
  `<figure class="foto" aria-label="Foto del ticket de ${D.ticket.tienda}">${D.ticket.lineas
    .map((l) => linea(l.leido, l.precio))
    .join("")}${linea("TOTAL", D.ticket.total)}</figure>`;

/* ---- Laying over: the notice and the dialog ---- */
/** It stays until it is closed, undone, replaced or the page is turned: a
    notice that leaves on a timer leaves before some people have read it. */
function avisar(texto, deshacer) {
  const caja = $(".aviso");
  const vuelta = sena(document.activeElement);
  caja.innerHTML = `<div><p>${texto}</p><div>${deshacer ? '<button class="enlace" type="button">Deshacer</button>' : ""}<button class="redondo" type="button" aria-label="Cerrar el aviso">${icono("cerrar")}</button></div></div>`;
  medir();
  const quitar = (dicho) => {
    caja.innerHTML = "";
    medir();
    enfoca(vuelta);
    if (dicho) decir(dicho);
  };
  $(".redondo", caja).onclick = () => quitar();
  if (deshacer)
    $(".enlace", caja).onclick = () => {
      deshacer();
      quitar("Deshecho.");
    };
}
/** Says, to who cannot see it, what has changed where they are. Only the last
    of a run of presses is said. */
function decir(texto) {
  clearTimeout(decir.espera);
  decir.espera = setTimeout(() => ($("#voz").textContent = texto), 300);
}
/** The foot and the margin are as tall as their words, whatever the size of
    the letter; what is stacked on them and the page itself ask for it here. */
function medir() {
  const alto = (s) => {
    const el = $(s);
    return el?.checkVisibility() ? el.offsetHeight : 0;
  };
  const { style } = document.documentElement;
  style.setProperty("--alto-sitios", `${alto(".cabeza > nav")}px`);
  style.setProperty("--alto-accion", `${alto("main .accion")}px`);
  style.setProperty("--alto-aviso", `${alto(".aviso > div")}px`);
}

const dialogos = {
  cuenta: () => [
    D.persona.nombre,
    `<p>${D.hogar}</p>
     <ul><li><a class="enlace" href="#cocina">Pantalla de cocina</a></li>
     <li><button class="enlace" type="button" data-accion="fuera">Configuración</button></li>
     <li><a class="enlace" href="#sistema">Muestrario del sistema</a></li></ul>
     <h3>Apariencia</h3>${apariencia("cuenta")}`,
  ],
  foto: () => ["Foto del ticket", foto()],
  anadir: () => ["Añadir stock", movimiento(1)],
  consumir: () => ["Apuntar consumo", movimiento(-1)],
};
const enCasa = (p) =>
  `En casa ${p.stock === 1 ? "queda" : "quedan"} ${cuanto(p.stock, p)}. Escribe la cantidad en ${p.unidades}.`;
const movimiento = (signo) => {
  const lista = productos
    .filter((p) => signo > 0 || p.stock > 0)
    .toSorted(porNombre);
  return `<form data-mueve="${signo}">
  ${seleccion(
    "producto",
    "Producto",
    lista.map((p) => [p.id, p.nombre]),
  )}
  ${campo("cantidad", signo > 0 ? "Cuánto añades" : "Cuánto se ha usado", "1", enCasa(lista[0]))}
  <button class="boton primario">${signo > 0 ? "Añadir stock" : "Apuntar consumo"}</button></form>`;
};

function abrir(cual) {
  const [titulo, cuerpo] = dialogos[cual]();
  const d = $("#dialogo");
  d.innerHTML = `<div class="alto"><h2 id="dialogo-titulo">${titulo}</h2><button class="redondo" type="button" data-cierra aria-label="Cerrar">${icono("cerrar")}</button></div>${cuerpo}`;
  const vuelta = sena(document.activeElement);
  // The page may have been written anew under the dialog.
  d.onclose = () => {
    const foco = document.activeElement;
    if (foco === document.body || d.contains(foco)) enfoca(vuelta);
  };
  d.showModal();
  componer(d);
}

/* ---- What changes the stock ---- */
function poner(p, stock) {
  p.stock = Math.round(Math.max(0, stock) * 100) / 100;
  p.estado = estadoDe(p);
  const fila = $(`#v-inventario .entrada[data-id="${p.id}"]`);
  if (fila) {
    const cifra = $(".cifra", fila);
    cifra.textContent = cuanto(p.stock, p);
    cifra.classList.toggle("rubrica", pide(p));
    $(".notas p", fila).innerHTML = existencias(p);
    const menos = $('[data-paso="-1"]', fila);
    if (p.stock === 0) menos.setAttribute("aria-disabled", "true");
    else menos.removeAttribute("aria-disabled");
    decir(
      `${p.nombre}: ${cuanto(p.stock, p)}. ${$(".notas p", fila).textContent}`,
    );
    componer(fila);
    trazar($(".linea", fila));
  }
  sitios();
}
/** The dots draw out to the new figure. */
function trazar(l) {
  l.classList.remove("cambia");
  void l.offsetWidth;
  l.classList.add("cambia");
}

/** The pen goes through it and the line stays where it is, so that a second
    tap by mistake takes back the same thing. The trolley is written up the
    next time the list is opened. */
function marcar(item, comprado) {
  item.comprado = comprado;
  sitios();
  const fila = $(`#v-compra [data-id="${item.id}"]`);
  if (!fila) return;
  $("input", fila).checked = comprado;
  $(".nombre", fila).classList.toggle("tachado", comprado);
  $(".nombre", fila).classList.toggle("tachando", comprado);
  $("#v-compra .cabecera .cifra").textContent = cuantos();
}
const cuantos = () => `${comprados()} de ${compra.length} comprados`;

/* ---- The contents: each place with the figure of what waits in it ---- */
let actual;
function sitios() {
  const espera = {
    compra: [compra.length - comprados(), "por comprar"],
    ticket: [pendientes(), "por revisar"],
  };
  for (const a of $$(".sitios a")) {
    const id = a.hash.slice(1);
    a.dataset.t ??= a.textContent;
    const [n, que] = espera[id] ?? [0];
    a.innerHTML = n
      ? `<span>${a.dataset.t}</span><i class="puntos"></i> <span class="rubrica">${n}<span class="oculto"> ${que}</span></span>`
      : `<span>${a.dataset.t}</span>`;
    if (id === actual) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}

const pintaIndice = () => repinta($(".indice"), indice());
const pinta = (id) => repinta($(`#v-${id}`), pantallas[id]());
function ir(foco = true) {
  const id = location.hash.slice(1);
  actual = pantallas[id] ? id : "inicio";
  $("#dialogo").close();
  $(".aviso").innerHTML = "";
  $("#voz").textContent = "";
  for (const s of $$("main > section")) {
    s.hidden = s.id !== `v-${actual}`;
    if (s.hidden) s.innerHTML = "";
  }
  pinta(actual);
  sitios();
  const h1 = $(`#v-${actual} h1`);
  document.title = `${h1.textContent.trim()}, Stoky`;
  scrollTo(0, 0);
  if (foco) h1.focus({ preventScroll: true });
}

/* ---- Events, all of them ---- */
const porRevisar = () => {
  const n = pendientes();
  return n
    ? `${n === 1 ? "Queda 1 línea" : `Quedan ${n} líneas`} por revisar.`
    : "Todo revisado.";
};
const acciones = {
  anadir: () => abrir("anadir"),
  consumir: () => abrir("consumir"),
  escanear: () =>
    avisar("No hay cámara disponible. Marca los productos en la lista."),
  fuera: () => {
    $("#dialogo").close();
    avisar("Configuración no está dibujada en este prototipo.");
  },
  todo: () => {
    ver.busca = "";
    pinta("inventario");
    $("#busca").focus();
  },
  aplicar: () => {
    const primera = $$("#v-ticket .partida").find((_, i) =>
      ["elegir", "nuevo"].includes(lineas[i].estado),
    );
    if (primera) {
      primera.classList.add("ahora");
      primera.scrollIntoView({ block: "center" });
      primera.focus({ preventScroll: true });
      const n = pendientes();
      avisar(
        `Antes hay que revisar «${esc(lineas[primera.dataset.i].nombre)}»${n > 1 ? ` y ${n - 1} más` : ""}.`,
      );
    } else {
      ver.aplicado = true;
      pinta("ticket");
      avisar("Ticket añadido al inventario.", () => {
        ver.aplicado = false;
        pinta("ticket");
      });
    }
  },
};

document.addEventListener("click", (e) => {
  const b = e.target.closest("button, a");
  if (!b) return;
  const d = b.dataset;
  if (b.matches(".saltar")) {
    e.preventDefault();
    $(`#v-${actual} h1`).focus();
  } else if (b.hash && b.hash === location.hash) ir();
  else if (d.accion) acciones[d.accion]();
  else if (d.abre) abrir(d.abre);
  else if ("cierra" in d) $("#dialogo").close();
  else if (d.vista && actual !== "sistema") {
    ver[actual] = d.vista;
    pinta(actual);
  } else if (d.paso && b.closest("#v-inventario")) {
    const p = deProducto(b.closest("[data-id]").dataset.id);
    if (b.ariaDisabled === "true") decir(`${p.nombre}: ya no queda.`);
    else poner(p, p.stock + Number(d.paso));
  } else if (d.cambia && actual === "inventario") {
    ver.abierto = ver.abierto === d.cambia ? null : d.cambia;
    pintaIndice();
  } else if (d.usar) {
    const p = deProducto(d.usar);
    const antes = p.stock;
    const usado = Math.min(1, antes);
    poner(p, antes - usado);
    pinta("cocina");
    avisar(`Has usado ${cuanto(usado, p)} de «${p.nombre}».`, () => {
      poner(p, antes);
      pinta("cocina");
    });
  } else if (d.pedir && !enLista.has(d.pedir)) {
    enLista.add(d.pedir);
    pinta("cocina");
    avisar(`«${deProducto(d.pedir).nombre}» está en la lista.`, () => {
      enLista.delete(d.pedir);
      pinta("cocina");
    });
  } else if (d.corrige) {
    const antes = ver.corrige;
    ver.corrige = d.corrige === "no" ? null : Number(d.corrige);
    pinta("ticket");
    if (ver.corrige === null) enfoca(`[data-corrige="${antes}"]`);
    else $("#v-ticket form input").focus();
  } else if (d.crea) {
    const l = lineas[d.crea];
    l.estado = "confirmado";
    l.producto = l.nombre;
    pinta("ticket");
    sitios();
    enfoca(`[data-corrige="${d.crea}"]`);
    avisar(`Has creado «${esc(l.nombre)}». ${porRevisar()}`, () => {
      l.estado = "nuevo";
      pinta("ticket");
      sitios();
    });
  } else if (d.elige) {
    const l = lineas[d.elige];
    l.estado = "confirmado";
    l.producto = d.valor;
    pinta("ticket");
    sitios();
    enfoca(`[data-corrige="${d.elige}"]`);
    avisar(`Es «${d.valor}». ${porRevisar()}`, () => {
      l.estado = "elegir";
      pinta("ticket");
      sitios();
    });
  }
});

document.addEventListener("change", (e) => {
  const c = e.target;
  const ajuste = c.closest("[data-ajuste]");
  if (ajuste) Ajustes.aplicar({ [ajuste.dataset.ajuste]: c.value });
  else if (c.id === "producto") {
    $("#cantidad-ayuda").textContent = enCasa(deProducto(c.value));
    decir($("#cantidad-ayuda").textContent);
  } else if (c.id === "orden") {
    ver.orden = c.value;
    pintaIndice();
  } else if (c.matches("#v-compra .casilla")) {
    const item = compra.find((i) => i.id === c.closest("[data-id]").dataset.id);
    marcar(item, c.checked);
    avisar(
      c.checked
        ? `«${item.nombre}» está en el carro.`
        : `«${item.nombre}» vuelve a la lista.`,
      () => marcar(item, !item.comprado),
    );
  }
});

document.addEventListener("input", (e) => {
  if (e.target.id !== "busca") return;
  ver.busca = e.target.value;
  pintaIndice();
  const n = $$(".indice .entrada").length;
  decir(n ? plural(n, "producto", "productos") : $(".indice p").textContent);
});

document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.dataset.linea) {
    const l = lineas[f.dataset.linea];
    const [nombre, precio] = $$("input", f);
    const importe = precio.value.trim().replace(/\s*€$/, "").replace(".", ",");
    falla(
      nombre,
      nombre.value.trim()
        ? ""
        : "Falta el producto. Escribe su nombre, por ejemplo: Arroz redondo.",
    );
    falla(
      precio,
      /^\d+(,\d{1,2})?$/.test(importe)
        ? ""
        : "Falta el importe o no es un número. Escríbelo así: 1,85.",
    );
    const mal = $("[aria-invalid]", f);
    if (mal) return mal.focus();
    const antes = { ...l };
    const [enteros, centimos = ""] = importe.split(",");
    l.nombre = nombre.value.trim();
    l.precio = `${enteros},${centimos.padEnd(2, "0")} €`;
    ver.corrige = null;
    pinta("ticket");
    enfoca(`[data-corrige="${f.dataset.linea}"]`);
    avisar("Corrección guardada.", () => {
      Object.assign(l, antes);
      pinta("ticket");
    });
  } else if (f.dataset.mueve) {
    const signo = Number(f.dataset.mueve);
    const campoCantidad = $("#cantidad", f);
    const n = Number(campoCantidad.value.replace(",", "."));
    const p = deProducto($("#producto", f).value);
    const antes = p.stock;
    const error = !(n > 0 && n < 1e6)
      ? "Escribe la cantidad con números, mayor que cero. Por ejemplo: 1 o 0,5."
      : signo < 0 && n > antes
        ? `Solo ${antes === 1 ? "queda" : "quedan"} ${cuanto(antes, p)} de «${p.nombre}». Escribe esa cantidad o menos.`
        : "";
    falla(campoCantidad, error);
    if (error) return campoCantidad.focus();
    const cambio = n;
    $("#dialogo").close();
    poner(p, antes + signo * cambio);
    if (actual === "inicio") pinta("inicio");
    avisar(
      `Has ${signo > 0 ? "añadido" : "usado"} ${cuanto(cambio, p)} de «${p.nombre}».`,
      () => {
        poner(p, antes);
        if (actual === "inicio") pinta("inicio");
      },
    );
  }
});

$(".cuenta").textContent = D.persona.inicial;
$(".cuenta").setAttribute(
  "aria-label",
  `${D.persona.inicial}, tu cuenta: ${D.persona.nombre}`,
);
addEventListener("hashchange", () => ir());
addEventListener("DOMContentLoaded", () => ir(false));
ancha.addEventListener("change", () => pinta(actual));
const recomponer = () => {
  componer($("main"));
  componer($("#dialogo"));
  componer($(".sitios"));
  medir();
};
addEventListener("resize", recomponer);
new ResizeObserver(medir).observe($(".cabeza > nav"));
document.fonts.addEventListener("loadingdone", recomponer);
document.addEventListener("ajustes", () =>
  document.fonts.ready.then(recomponer),
);

/* 3. The specimen sheet. Its hex values and ratios are read from the page, so
   they are those of the palette and theme being looked at. */
function hoja() {
  const estilo = getComputedStyle(document.documentElement);
  const color = (n) => estilo.getPropertyValue(`--${n}`).trim();
  const luz = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const razon = (a, b) => {
    const [x, y] = [luz(color(a)), luz(color(b))].sort((m, n) => n - m);
    return `${num(Math.floor(((x + 0.05) / (y + 0.05)) * 10) / 10)} a 1`;
  };
  const tinta = (n, nombre, uso, cifra) =>
    `<li><div class="tinta-muestra" style="background:var(--${n})"></div>${linea(nombre, color(n))}<p>${uso}</p><p>${cifra}</p></li>`;
  const tipo = (rol, nombre, muestra) => {
    const m = estilo.getPropertyValue(`--${rol}`);
    const [, peso, talla, alto] = m.match(
      /(\d+)\s+([\d.]+)rem\s*\/\s*([\d.]+)rem/,
    );
    return `<li style="padding-bottom:16px"><p style="font:var(--${rol})">${muestra}</p><p>${nombre}: ${talla * 16} sobre ${alto * 16}, peso ${peso}</p></li>`;
  };
  const oct = { oct: "Octubre", nov: "Noviembre", dic: "Diciembre" };
  const precios = D.precioLeche;
  const menor = Math.min(...precios.map((p) => p.precio));
  const p = deProducto("leche");
  const q = deProducto("cafe");

  return `${cabecera("Recetario", "muestrario")}
  <p class="prosa">Basta con la tipografía. Si la página está bien compuesta, la mano y el ojo encuentran la línea solos, como en el índice del libro que está siempre junto al fogón.</p>
  <p class="prosa">En negro, lo que hay. En rojo, lo que hay que hacer: eso es una rúbrica. Las palabras lo dicen siempre; el rojo solo ayuda a encontrarlo.</p>

  <section><h2>Apariencia</h2><div data-apariencia>${apariencia("sistema")}</div></section>

  <section><h2>Papel y dos tintas</h2><ul class="tres">
    ${tinta("papel", "Papel", "El fondo de todo. No hay otro.", "Todo se mide contra él.")}
    ${tinta("tinta", "Tinta", "Texto, puntos y bordes. No hay gris: lo menos importante va más pequeño.", `Sobre papel, ${razon("tinta", "papel")}`)}
    ${tinta("rubrica", "Rúbrica", "Lo que falta, lo que caduca y lo que está mal. En cursiva dentro del texto.", `Sobre papel, ${razon("rubrica", "papel")}`)}
  </ul></section>

  <section><h2>Tipografía</h2><ul class="dos">
    ${tipo("titulo", "Título", "Inventario")}
    ${tipo("capitulo", "Capítulo", "Se está acabando")}
    ${tipo("linea", "Línea", "Aceite de oliva virgen extra")}
    ${tipo("cifra", "Cifra", '<span style="--figuras:lining-nums tabular-nums">0,85 € y 24 unidades</span>')}
    ${tipo("nota", "Nota", "Nevera, caduca en 21 días.")}
    ${tipo("letra", "Letra al margen", "A C D E G")}
    ${tipo("boton", "Botón", "Apuntar consumo")}
    ${tipo("cocina-titulo", "Título en la cocina", "Usar ya")}
  </ul></section>

  <section><h2>Forma, línea y espacio</h2><div class="dos">
    <p class="prosa">Lo que se pulsa acaba en redondo. Sobre lo que se escribe hay un renglón. Lo que se lee no lleva nada: ni caja, ni fondo, ni sombra.</p>
    <p class="prosa">Hay tres trazos: 1 píxel para los bordes, 2 píxeles para lo que se pone encima de la página y 3 píxeles para la acción principal y el foco.</p>
    <p class="prosa">Todas las líneas miden un múltiplo de 4 píxeles y los espacios son 8, 16, 24, 32 y 48. Lo que se toca mide al menos 48 por 48.</p>
    <p class="prosa">Los puntos van cada 7 píxeles contados desde el margen derecho, así que los de una línea caen debajo de los de la anterior.</p>
  </div></section>

  <section><h2>Movimiento</h2>
    <p class="prosa">Al cambiar una cantidad, los puntos se trazan hasta la cifra nueva en 300 milésimas de segundo. Al marcar una línea, la pluma la tacha en 250 milésimas. Nada más se mueve.</p>
    <ul class="ancho"><li class="entrada" data-prueba>${linea(p.nombre, "2 litros", { rojo: true })}<p>Prueba a cambiarla.</p>${pasos({ ...p, stock: 2 })}</li>
    <li><label class="compra"><input class="casilla" type="checkbox" data-tacha aria-label="Tomate triturado, 2 latas, comprado">${linea("Tomate triturado", "2 latas")}<span class="nota">Prueba a marcarla.</span></label></li></ul></section>

  <section><h2>Botones</h2>
    <div class="estados" inert><button class="boton primario" type="button">Añadir stock</button><button class="boton" type="button">Apuntar consumo</button><button class="boton destruir" type="button">Eliminar lista</button><button class="enlace" type="button">Ver el inventario</button></div>
    <h3>Estados</h3>
    <div class="estados" inert><button class="boton" type="button">Normal</button><button class="boton" type="button" style="box-shadow:0 0 0 1px">Al pasar por encima</button><button class="boton" type="button" style="box-shadow:0 0 0 2px">Pulsado</button><button class="boton" type="button" style="outline:3px solid;outline-offset:3px">Con el foco</button><button class="boton" type="button" disabled>Desactivado</button><button class="boton" type="button" aria-disabled="true">Añadiendo…</button></div></section>

  <section><h2>Campos</h2><div inert class="dos" style="row-gap:24px">
    ${campo("m-nombre", "Nombre de la lista", "Compra semanal", "Por ejemplo: Compra del sábado.")}
    <div class="campo mal"><label for="m-mal">Cantidad</label><div class="renglon"><input id="m-mal" value="0" aria-invalid="true" aria-describedby="m-mal-error"></div><p class="error rubrica" id="m-mal-error">Escribe la cantidad con números, mayor que cero. Por ejemplo: 1 o 0,5.</p></div>
    ${seleccion(
      "m-sitio",
      "Ubicación",
      D.ubicaciones.map((u) => [u, u]),
    )}
    <label class="opcion"><input class="casilla" type="checkbox" checked>Mantener la sesión iniciada</label>
  </div></section>

  <section><h2>Estados en palabras</h2><ul class="ancho">
    <li>${linea("Queda bastante", "Correcto")}</li><li>${linea("Está por debajo del mínimo", "Queda poco", { rojo: true })}</li><li>${linea("No queda nada", "Sin stock", { rojo: true })}</li><li>${linea("Ha pasado la fecha", "Caducó hace 2 días", { rojo: true })}</li></ul></section>

  <section><h2>Línea de lista y vistas</h2><div inert>${vistas("la muestra", ["Existencias", "Productos"], "Existencias")}<ul class="ancho">${entrada({ ...p, stock: 2, estado: "poco" })}${entrada({ ...q, stock: 0, estado: "nada" })}</ul></div></section>

  <section><h2>Encima de la página</h2><div class="estados"><button class="boton" type="button" data-muestra="aviso">Ver un aviso</button><button class="boton" type="button" data-abre="consumir">Abrir un diálogo</button></div></section>

  <section class="dos"><div><h2>Vacío</h2><div class="vacio" inert><p>No hay nada apuntado. Cuando algo baje del mínimo aparecerá aquí.</p><a class="boton" href="#compra">Ver mis listas</a></div></div>
    <div class="cargando"><h2>Cargando</h2><p role="note">Cargando inventario…</p>${'<div class="linea" aria-hidden="true"><i class="puntos"></i></div>'.repeat(3)}</div></section>

  <section><h2>Iconos</h2><ul class="iconos">${Object.keys(trazos)
    .map(
      (n) =>
        `<li>${icono(n)}<span>${mayuscula(n === "mas" ? "más" : n)}</span></li>`,
    )
    .join("")}</ul></section>

  <section><h2>Precio de la leche, por litro</h2><p>La línea de puntos mide el precio desde cero.</p><ul class="grafico">${precios
    .map(
      (x) =>
        `<li class="${x.precio === menor ? "menor" : ""}"><span class="mes">${oct[x.mes]}, ${x.tienda}</span><span class="barra"><i style="width:${(x.precio / 1.05) * 58}%"></i><span>${x.precio.toLocaleString("es-ES", { minimumFractionDigits: 2 })} €${x.precio === menor ? ", el más bajo" : ""}</span></span></li>`,
    )
    .join("")}</ul></section>

  <section><h2>Icono de la aplicación</h2><div class="marca">${[128, 64, 48]
    .map(
      (t) =>
        `<svg width="${t / 16}rem" height="${t / 16}rem" viewBox="0 0 128 128" role="img" aria-label="Una S, dos puntos negros y uno rojo"><text x="14" y="92">S</text><circle cx="72" cy="88" r="5" fill="var(--tinta)"/><circle cx="89" cy="88" r="5" fill="var(--tinta)"/><circle cx="106" cy="88" r="5" fill="var(--rubrica)"/></svg>`,
    )
    .join("")}</div></section>`;
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("#v-sistema button");
  const prueba = b?.closest("[data-prueba]");
  if (b?.dataset.muestra) avisar("«Leche entera» está en el carro.", () => {});
  if (!prueba || !b.dataset.paso) return;
  const cifra = $(".cifra", prueba);
  const n = Math.max(0, parseInt(cifra.textContent) + Number(b.dataset.paso));
  cifra.textContent = cuanto(n, deProducto("leche"));
  decir(cifra.textContent);
  cifra.classList.toggle("rubrica", n < 6);
  trazar($(".linea", prueba));
});
document.addEventListener("change", (e) => {
  if (!e.target.matches("[data-tacha]")) return;
  $(".nombre", e.target.parentElement).classList.toggle(
    "tachado",
    e.target.checked,
  );
  $(".nombre", e.target.parentElement).classList.toggle(
    "tachando",
    e.target.checked,
  );
});
document.addEventListener("ajustes", () => {
  if (document.querySelector("#v-sistema:not([hidden]) h1")) {
    // The measurements change with the choice; `pinta` keeps the focus.
    const y = scrollY;
    pinta("sistema");
    scrollTo(0, y);
  }
});
