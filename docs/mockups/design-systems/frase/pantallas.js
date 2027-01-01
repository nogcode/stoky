/** The five screens. Each gives its title, its action and its body. */
const PANTALLAS = {};
const marcada = (t, m) => ({ t, m });
const porFecha = (a, b) => (a.caducaEn ?? 1e6) - (b.caducaEn ?? 1e6);
const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, "es");
/** What is gone before what is short, then by how much is missing. */
const porFalta = (a, b) =>
  a.stock / (a.minimo ?? 1) - b.stock / (b.minimo ?? 1) || porNombre(a, b);
/** A figure and its unit, or its "€", on the same line. */
const junto = (t) => t.replaceAll(" ", "\u00a0");
const queda = (p) =>
  `${G.uno(p.stock, p) ? "queda" : "quedan"} ${junto(G.di(p.stock, p))}`;
/** ", quedan 2 litros y faltan 4 para tener 6." */
const loQueFalta = (p) =>
  `${p.stock > 0 ? queda(p) : "no queda nada"}${p.minimo === null ? "" : " y "}${dicho(G.falta(p))}`;

const interruptor = (seccion, opciones) =>
  `<div class="vistas" role="group" aria-label="Vistas de ${seccion}">${opciones
    .map(
      ([id, t]) =>
        `<button type="button" data-vista="${id}" aria-pressed="${E.vista[seccion] === id}"><span>${t}</span></button>`,
    )
    .join("")}</div>`;

/* ---- Inventario ---- */
const ORDENES = {
  estado: "lo que falta",
  fecha: "lo que caduca antes",
  nombre: "por nombre, de la A a la Z",
  lugar: "por sitios de la casa",
};

function tituloInventario() {
  const faltan = E.productos.filter((p) => G.estado(p) !== "ok").length;
  const corren = E.productos.filter(G.corre).length;
  if (!faltan && !corren) return ["Inventario: no falta nada."];
  const t = ["Inventario: "];
  if (faltan)
    t.push(marcada(`${faltan === 1 ? "falta" : "faltan"} ${faltan}`, "falta"));
  if (faltan && corren) t.push(" y ");
  if (corren)
    t.push(
      marcada(
        corren === 1 ? "1 corre prisa" : `${corren} corren prisa`,
        "prisa",
      ),
    );
  return [...t, "."];
}

function gruposInventario(lista) {
  const n = (l, uno, varios) => (l.length === 1 ? uno : varios(l.length));
  if (E.orden === "nombre")
    return [["De la A a la Z", [...lista].sort(porNombre)]];
  if (E.orden === "fecha") {
    const con = lista.filter((p) => p.stock > 0 && p.caducaEn !== null);
    return [
      ["Por orden de caducidad", con.sort(porFecha)],
      ["Sin fecha", lista.filter((p) => !con.includes(p)).sort(porNombre)],
    ];
  }
  if (E.orden === "lugar")
    return G.ubicaciones.map((u) => {
      const l = lista.filter((p) => p.ubicacion === u).sort(porNombre);
      return [
        `${G.May(G.lugar(u))}, ${n(l, "1 producto", (x) => `${x} productos`)}`,
        l,
      ];
    });
  const de = (g) => lista.filter((p) => G.grupo(p) === g);
  return [
    ["Corre prisa", de("prisa").sort(porFecha)],
    ["Falta", de("falta").sort(porFalta)],
    ["Está bien", de("bien").sort(porNombre)],
  ];
}

const filtrar = () => {
  const limpio = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  const q = limpio(E.busca.trim());
  return E.productos.filter((p) =>
    limpio(
      `${p.nombre} ${p.marca ?? ""} ${p.categoria} ${p.ubicacion}`,
    ).includes(q),
  );
};

function listaInventario() {
  const lista = filtrar();
  if (!lista.length)
    return `<div class="vacio"><p>Ningún producto coincide con «${esc(E.busca)}». Prueba con otras palabras.</p>${boton("Quitar la búsqueda", { clase: "segundo", "data-limpiar": true })}</div>`;
  if (E.vista.inventario === "productos") {
    const categorias = [...new Set(E.productos.map((p) => p.categoria))].sort();
    return `<div class="catalogo">${categorias
      .map((c) => [c, lista.filter((p) => p.categoria === c).sort(porNombre)])
      .filter(([, l]) => l.length)
      .map(
        ([c, l]) =>
          `<section><h2>${esc(c)}</h2><ul role="list" class="lineas">${l
            .map(
              (p) =>
                `<li class="linea" data-id="${p.id}"><p><a class="nombre" href="#producto-${p.id}">${esc(p.nombre)}</a>${p.marca ? `, de ${esc(p.marca)}` : ", sin marca"}. <i>${p.minimo === null ? "No tiene mínimo." : `Que haya siempre ${esc(G.di(p.minimo, p))}.`}</i></p></li>`,
            )
            .join("")}</ul></section>`,
      )
      .join("")}</div>`;
  }
  return gruposInventario(lista)
    .filter(([, l]) => l.length)
    .map(
      ([t, l]) =>
        `<section><h2>${esc(t)}</h2><ul role="list" class="frases">${l.map((p) => fila(p)).join("")}</ul></section>`,
    )
    .join("");
}
const cuantos = () => {
  const n = filtrar().length;
  return n === 1 ? "1 producto" : `${n} productos`;
};

PANTALLAS.inventario = {
  nombre: "Inventario",
  titulo: tituloInventario,
  accion: ["Añadir existencias", "anadir"],
  otra: ["Apuntar consumo", "consumir"],
  cuerpo: () => `
    <div class="mando">
      ${interruptor("inventario", [
        ["existencias", "Existencias"],
        ["productos", "Productos"],
      ])}
      <div class="buscar" role="search">${icono("buscar")}<input id="busca" type="search" aria-label="Buscar en el inventario" placeholder="Buscar" value="${esc(E.busca)}"></div>
      <p class="orden"><span><span id="cuantos">${cuantos()}</span>${E.vista.inventario === "productos" ? "" : ","}</span>${
        E.vista.inventario === "productos"
          ? ""
          : `<label for="orden">primero</label> <span class="select"><select id="orden" aria-label="Qué va primero">${Object.entries(
              ORDENES,
            )
              .map(
                ([v, t]) =>
                  `<option value="${v}" ${v === E.orden ? "selected" : ""}>${t}</option>`,
              )
              .join("")}</select>${icono("abajo")}</span>`
      }</p>
    </div>
    <div id="lista">${listaInventario()}</div>`,
  alMontar(main) {
    let reloj;
    $("#busca", main).addEventListener("input", (e) => {
      E.busca = e.target.value;
      $("#lista").innerHTML = listaInventario();
      $("#cuantos").textContent = cuantos();
      // Said once somebody stops typing, not at every letter.
      clearTimeout(reloj);
      reloj = setTimeout(() => {
        if (actual === "inventario")
          decir(
            filtrar().length
              ? `${cuantos()} con «${E.busca}».`
              : $(".vacio p").textContent,
          );
      }, 600);
    });
    $("#orden", main)?.addEventListener("change", (e) => {
      E.orden = e.target.value;
      $("#lista").innerHTML = listaInventario();
      decir(`${cuantos()}, primero ${ORDENES[E.orden]}.`);
    });
  },
};

/* ---- Inicio ---- */
PANTALLAS.inicio = {
  nombre: "Inicio",
  titulo() {
    const faltan = E.productos.filter((p) => G.estado(p) !== "ok").length;
    const pasados = E.productos.filter(
      (p) => p.stock > 0 && p.caducaEn < 0,
    ).length;
    const t = ["Hoy "];
    t.push(
      faltan
        ? marcada(
            G.cuenta(faltan, ["falta", "faltan"], ["cosa", "cosas"]),
            "falta",
          )
        : "no falta nada",
    );
    if (pasados)
      t.push(
        " y ",
        marcada(
          pasados === 1 ? "1 ha caducado" : `${pasados} han caducado`,
          "pasado",
        ),
      );
    return [...t, "."];
  },
  accion: ["Añadir existencias", "anadir"],
  otra: ["Apuntar consumo", "consumir"],
  cuerpo() {
    const caducan = E.productos
      .filter((p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7)
      .sort(porFecha);
    const acaban = E.productos
      .filter((p) => G.estado(p) !== "ok")
      .sort(porFalta);
    // Here the date speaks first even for what is also missing.
    const conFecha = (p) =>
      `<li class="linea" data-id="${p.id}"><p><a class="nombre" href="#producto-${p.id}">${esc(p.nombre)}</a>, ${queda(p)} y ${dicho(G.caduca(p))}</p></li>`;
    const deFalta = (p) =>
      `<li class="linea" data-id="${p.id}"><p><a class="nombre" href="#producto-${p.id}">${esc(p.nombre)}</a>, ${loQueFalta(p)}</p></li>`;
    return `
    <p class="recado">¿Vienes de la compra? ${boton("Subir un ticket", { clase: "segundo", "data-hacer": "subir" })}</p>
    <div class="dos">
      <section><h2>Caduca en los próximos 7 días</h2><ul role="list" class="lineas grandes">${caducan.map(conFecha).join("")}</ul>
      <p><a class="ir" href="#inventario" data-orden="fecha">Ver todo por fecha de caducidad</a></p></section>
      <section><h2>Se está acabando</h2><ul role="list" class="lineas grandes">${acaban.map(deFalta).join("")}</ul>
      <p><a class="ir" href="#compra">Ver la lista de la compra</a></p></section>
    </div>`;
  },
};

/* ---- Compra ---- */
const enCasa = (i) => {
  const p = producto(i.id);
  if (!p) return "Aún no tiene precio ni mínimo.";
  if (p.stock <= 0) return "En casa no queda nada.";
  return `En casa ${queda(p)}.`;
};
const mejor = (i) =>
  !i.mejor
    ? ""
    : i.mejor.tienda === i.tienda
      ? `<mark class="bien">Es el mejor precio</mark>, a\u00a0${esc(G.precio(i.mejor.precio))}.`
      : `Mejor precio en ${esc(i.mejor.tienda)}, a\u00a0${esc(G.precio(i.mejor.precio))}.`;

const donde = (i, nueva) =>
  i.comprado
    ? `, <mark class="bien"><span class="${nueva ? "nueva" : ""}">en el carro</span></mark>.`
    : `${i.tienda ? ` en ${esc(i.tienda)}` : ""}.`;
/** Its name is what to buy; the price and what is at home, its description. */
const articulo = (i) => `<li class="articulo" data-id="${i.id}">
  <label><input type="checkbox" ${i.comprado ? "checked" : ""} aria-labelledby="que-${i.id}" ${i.comprado ? "" : `aria-describedby="mas-${i.id}"`}><span class="caja" aria-hidden="true">${icono("hecho")}</span>
  <span class="texto"><span class="que" id="que-${i.id}"><b class="nombre">${esc(i.nombre)}</b>, ${esc(G.cantidad(i.cantidad))}<span class="va">${donde(i)}</span></span>${i.comprado ? "" : ` <span class="mas-dicho" id="mas-${i.id}"><span>${mejor(i)}</span> <i>${esc(enCasa(i))}</i></span>`}</span></label></li>`;

function cuerpoLista() {
  const quedan = E.lista.filter((i) => !i.comprado);
  const carro = E.lista.filter((i) => i.comprado);
  return `<section><h2>Para comprar</h2>${
    quedan.length
      ? `<ul role="list" class="articulos">${quedan.map((i) => articulo(i)).join("")}</ul>`
      : `<div class="vacio"><p>Ya está todo en el carro.</p></div>`
  }</section>${
    carro.length
      ? `<section><h2>En el carro</h2><ul role="list" class="articulos">${carro.map((i) => articulo(i)).join("")}</ul></section>`
      : ""
  }`;
}
const cuerpoPrecios = () =>
  `<section><h2>El mejor precio de los últimos meses</h2><ul role="list" class="lineas grandes">${E.lista
    .map(
      (i) =>
        `<li class="linea"><p><b class="nombre">${esc(i.nombre)}</b>, ${i.mejor ? `a ${esc(G.precio(i.mejor.precio))} en ${esc(i.mejor.tienda)}.` : "aún no tiene precio."}</p></li>`,
    )
    .join("")}</ul></section>`;

PANTALLAS.compra = {
  nombre: "Compra",
  titulo: () => [
    `Compra semanal: ${E.lista.filter((i) => i.comprado).length} de ${E.lista.length} comprados.`,
  ],
  accion: ["Escanear", "escanear"],
  otra: ["Añadir un producto", "apuntar"],
  cuerpo: () => `
    <div class="mando corto">${interruptor("compra", [
      ["listas", "Listas"],
      ["precios", "Precios"],
    ])}</div>
    <div id="lista">${E.vista.compra === "listas" ? cuerpoLista() : cuerpoPrecios()}</div>`,
};

/* ---- Revisar ticket ---- */
const pendiente = (l) => l.estado === "elegir" || l.estado === "nuevo";
function lineaTicket(l, i, nueva) {
  const m = (t) => `<span class="${nueva ? "nueva" : ""}">${t}</span>`;
  const que = {
    confirmado: () =>
      `es ${m(esc(l.producto))}. <mark class="bien">${m("Confirmado")}</mark>.`,
    auto: () =>
      `es ${esc(l.producto)}. <mark class="bien">Reconocido automáticamente</mark>.`,
    elegir: () => `<mark class="falta junta">¿cuál de estos es?</mark>`,
    nuevo: () => `<mark class="falta junta">no está en tu inventario</mark>.`,
  }[l.estado]();
  const teclas =
    l.estado === "elegir"
      ? l.candidatos
          .map((c) => boton(c, { clase: "segundo", "data-elegir": c }))
          .join("")
      : l.estado === "nuevo"
        ? boton("Crear producto", {
            clase: "segundo",
            "data-crear": true,
            "aria-label": `Crear producto: ${l.nombre}`,
          })
        : "";
  const corregir = boton("Corregir", {
    clase: "llano",
    "data-corregir": true,
    "aria-label": `Corregir la línea «${l.nombre}»`,
  });
  return `<li class="linea-ticket" data-i="${i}"><p><b class="nombre">${esc(l.nombre)}</b>, ${esc(junto(l.precio))}, ${que}</p>${teclas ? `<div class="teclas" role="group" aria-label="${esc(l.nombre)}">${teclas}</div>` : ""}${corregir}</li>`;
}
function cuerpoTicket(nueva) {
  const con = E.lineas.map((l, i) => [l, i]);
  const li = (l) =>
    `<ul role="list" class="lineas-ticket">${l.map(([x, i]) => lineaTicket(x, i, i === nueva)).join("")}</ul>`;
  const faltan = con.filter(([l]) => pendiente(l));
  const hechas = con.filter(([l]) => !pendiente(l));
  return `${faltan.length ? `<section><h2>Por revisar</h2>${li(faltan)}</section>` : ""}<section><h2>Ya reconocido</h2>${li(hechas)}</section>`;
}
PANTALLAS.ticket = {
  nombre: "Tickets",
  documento: "Revisar ticket",
  titulo: () => {
    const n = E.lineas.filter(pendiente).length;
    return [
      "Ticket de Mercadona: ",
      ...(n
        ? [marcada(`${n} por revisar`, "falta"), "."]
        : [
            marcada(
              E.aplicado ? "ya está en el inventario" : "todo revisado",
              "bien",
            ),
            ".",
          ]),
    ];
  },
  accion: ["Añadir al inventario", "aplicar"],
  otra: ["Ver la foto", "foto"],
  cuerpo: () => `
    <p class="recado">Es del ${window.STOKY.ticket.fecha} y suma <b>${junto(window.STOKY.ticket.total)}</b> en total.</p>
    <div id="lista">${cuerpoTicket()}</div>`,
};

/* ---- Cocina ---- */
PANTALLAS.cocina = {
  nombre: "Cocina",
  titulo() {
    const n = E.productos.filter(G.corre).length;
    return n
      ? [
          "Cocina: ",
          marcada(
            n === 1 ? "1\u00a0corre prisa" : `${n}\u00a0corren prisa`,
            "prisa",
          ),
          ".",
        ]
      : ["Cocina: no hay nada a punto de caducar."];
  },
  cuerpo: () => `<div id="lista">${cuerpoCocina()}</div>`,
};
function cuerpoCocina(nueva) {
  const ya = E.productos.filter(G.corre).sort(porFecha);
  const semana = E.productos
    .filter((p) => p.stock > 0 && p.caducaEn > 3 && p.caducaEn <= 7)
    .sort(porFecha);
  const acaban = E.productos.filter((p) => G.estado(p) !== "ok").sort(porFalta);
  const usar = (p) => {
    const n = p.unidad === "unidad" ? "1" : G.di(paso(p), p);
    const verbo = p.caducaEn < 0 ? "He tirado" : "He usado";
    return `<li class="linea-cocina" data-id="${p.id}"><p><b class="nombre">${esc(p.nombre)}</b>, ${G.uno(p.stock, p) ? "queda" : "quedan"} <span class="${p.id === nueva ? "nueva" : ""}">${junto(G.di(p.stock, p))}</span> y ${dicho(G.caduca(p))}</p>${boton(`${verbo} ${n}`, { clase: "segundo", "data-usar": true, "aria-label": `${verbo} ${n} de ${p.nombre}` })}</li>`;
  };
  const acaba = (p) => {
    const ya = E.apuntados.has(p.id);
    return `<li class="linea-cocina" data-id="${p.id}"><p><b class="nombre">${esc(p.nombre)}</b>, ${loQueFalta(p)}</p>${
      ya
        ? `<p class="apuntado" tabindex="-1"><mark class="bien"><span class="${p.id === nueva ? "nueva" : ""}">Ya en la lista</span></mark></p>`
        : boton("Añadir a la lista", {
            clase: "segundo",
            "data-apuntar": true,
            "aria-label": `Añadir a la lista: ${p.nombre}`,
          })
    }</li>`;
  };
  const seccion = (t, l, f, nada) =>
    `<section><h2>${t}</h2>${l.length ? `<ul role="list" class="lineas-cocina">${l.map(f).join("")}</ul>` : `<p>${nada}</p>`}</section>`;
  return `<div class="dos"><div>${seccion("Usar ya", ya, usar, "No hay nada a punto de caducar.")}${seccion("Esta semana", semana, usar, "Nada más caduca esta semana.")}</div><div>${seccion("Se está acabando", acaban, acaba, "No falta nada.")}<p class="hora">Actualizado a las ${window.STOKY.hoy.hora}.</p></div></div>`;
}
