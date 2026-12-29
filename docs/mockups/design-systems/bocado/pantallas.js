/** What each address shows. Every function returns the whole of `<main>`. */
const PANTALLAS = {
  inicio: "Inicio",
  inventario: "Inventario",
  compra: "Compra",
  ticket: "Tickets",
  cocina: "Cocina",
};
const fecha = `${D.hoy.diaSemana} ${D.hoy.dia} de ${D.hoy.mes}`;

const cabecera = (titulo, nota) => `<header class="cabecera">
    <div><h1 tabindex="-1">${titulo}</h1><p data-parte="nota">${nota}</p></div>
    <button type="button" class="cuenta" data-que="cuenta" data-f="cuenta" aria-haspopup="dialog" aria-label="${D.persona.inicial}, cuenta de ${D.persona.nombre}">${D.persona.inicial}</button>
  </header>`;
const lista = (piezas) =>
  `<ul class="piezas" role="list">${piezas.join("")}</ul>`;

/** Fixed on arrival, so nothing jumps away from the finger that dealt with it. */
let paraHoy = { comer: [], falta: [] };
function mirarLaCasa() {
  const comer = casa.productos
    .filter((p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7)
    .toSorted((a, b) => a.caducaEn - b.caducaEn)
    .map((p) => p.id);
  paraHoy = {
    comer,
    falta: casa.productos
      .filter((p) => estado(p) !== "ok")
      .toSorted((a, b) => a.stock - b.stock)
      .map((p) => p.id),
  };
}
/** Accents are the first thing left out in a hurry. */
const llano = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/**
 * What the filter and the search let through, decided when they change and not
 * when a product does: filling one up must not take it from under the finger.
 */
function mirarElInventario() {
  const busca = llano(casa.busca.trim());
  casa.visibles = casa.productos
    .filter(
      (p) =>
        llano(`${p.nombre} ${p.marca ?? ""} ${p.categoria}`).includes(busca) &&
        (casa.filtro === "todo" ||
          (casa.filtro === "falta" && estado(p) !== "ok") ||
          (casa.filtro === "caduca" && ["maduro", "pasado"].includes(tono(p)))),
    )
    .map((p) => p.id);
}
const cuantosHay = () => {
  const [n, total] = [casa.visibles.length, casa.productos.length];
  return n === total ? `${total} productos` : `${n} de ${total} productos`;
};
/** Milk is both, and one screen cannot hold two pieces with one name. */
const soloFalta = () =>
  paraHoy.falta.filter((id) => !paraHoy.comer.includes(id));

const pendientes = () =>
  casa.lineas.filter((l) => l.estado === "elegir" || l.estado === "nuevo")
    .length;
const porComprar = () => casa.lista.filter((i) => !i.comprado).length;
const faltan = () => {
  const n = porComprar();
  if (n === 0) return "Está todo comprado";
  return `${n === 1 ? "Falta" : "Faltan"} ${n} de ${casa.lista.length}`;
};

const PINTAR = {
  inicio: () => `${cabecera("Inicio", `${D.hogar}, ${fecha}`)}
    <div class="dos">
      <section aria-labelledby="t-comer">
        <h2 id="t-comer">Comer pronto</h2>
        ${lista(paraHoy.comer.map((id) => piezaComer(producto(id))))}
      </section>
      <section aria-labelledby="t-falta">
        <h2 id="t-falta">Se acaba</h2>
        ${lista(soloFalta().map((id) => piezaFalta(producto(id))))}
        <div class="enlaces" data-parte="enlaces">
          <a class="boton suave" href="#compra">Ver la lista, ${porComprar()} por comprar</a>
          ${casa.pasado ? "" : `<a class="boton suave" href="#ticket">Revisar el ticket de ${D.ticket.tienda}</a>`}
        </div>
      </section>
    </div>`,

  inventario: () => {
    // The words of the two halves of Inicio, for the same two questions.
    const filtros = {
      todo: "Todo",
      caduca: "Comer pronto",
      falta: "Se acaba",
    };
    const sitios = D.ubicaciones
      .map((u) => [
        u,
        casa.productos.filter(
          (p) => p.ubicacion === u && casa.visibles.includes(p.id),
        ),
      ])
      .filter(([, ps]) => ps.length > 0);
    return `${cabecera("Inventario", cuantosHay())}
      <div class="mandos">
        <label class="campo buscar"><span>Buscar un producto</span>
          <span class="caja">${icono("buscar")}<input type="search" data-f="buscar" value="${esc(casa.busca)}" autocomplete="off" /></span></label>
        <div class="filtros" role="group" aria-label="Mostrar">
          ${Object.entries(filtros)
            .map(([id, t]) =>
              boton(
                t,
                "filtro",
                id,
                "filtro",
                `aria-pressed="${casa.filtro === id}"`,
              ),
            )
            .join("")}
        </div>
      </div>
      <div class="sitios" data-parte="sitios">${
        sitios
          .map(
            ([u, ps]) => `<section aria-labelledby="t-${u}">
              <h2 id="t-${u}">${u}</h2>${lista(ps.map(piezaExistencias))}
            </section>`,
          )
          .join("") ||
        `<div class="vacio"><p>No hay nada que coincida.</p>${boton("Ver todos los productos", "limpiar")}</div>`
      }</div>`;
  },

  compra: () => {
    const tiendas = [...new Set(casa.lista.map((i) => i.tienda))].toSorted(
      (a, b) => (a === null) - (b === null),
    );
    return `${cabecera("Compra", faltan())}
      <div class="tiendas">${tiendas
        .map(
          (t, n) => `<section aria-labelledby="t-tienda-${n}">
            <h2 id="t-tienda-${n}">${t ?? "En cualquier tienda"}</h2>
            ${lista(casa.lista.filter((i) => i.tienda === t).map(piezaCompra))}
          </section>`,
        )
        .join("")}
        <form class="anadir" data-que="anadir" novalidate>
          ${campo("nombre", "Apuntar otra cosa", "", "Por ejemplo, pilas.")}
          <button class="boton">Apuntar</button>
        </form>
      </div>`;
  },

  ticket: () => {
    const quedan = pendientes();
    let final = `<button type="button" class="boton grande" data-que="pasar" data-f="pasar">Pasar al inventario</button>`;
    if (casa.pasado)
      final = `<a class="boton grande" href="#inventario">Ver el inventario</a>${boton(`${icono("volver")}Deshacer`, "sacar", "", "grande suave", 'aria-label="Deshacer, sacar el ticket del inventario"')}`;
    else if (quedan)
      final = `<button type="button" class="boton grande suave" data-que="pendiente" data-f="pasar">${quedan === 1 ? "Queda 1 línea" : `Quedan ${quedan} líneas`} por decidir</button>`;
    return `${cabecera(`Ticket de ${D.ticket.tienda}`, `${D.ticket.fecha}, ${D.ticket.total}`)}
      <div class="revision">
        <section aria-labelledby="t-lineas">
          <h2 id="t-lineas" data-parte="t-lineas">${casa.pasado ? "Ya está en el inventario" : "¿Está bien leído?"}</h2>
          ${lista(casa.lineas.map(piezaLinea))}
          <div class="final" data-parte="final">${final}</div>
        </section>
        <details class="foto" open><summary>Foto del ticket</summary>
          <figure><p>${D.ticket.tienda}</p>
            <dl>${D.ticket.lineas.map((l) => `<div><dt>${l.leido}</dt><dd>${l.precio}</dd></div>`).join("")}
            <div><dt>TOTAL</dt><dd>${D.ticket.total}</dd></div></dl>
            <figcaption>${D.ticket.fecha}</figcaption></figure>
        </details>
      </div>`;
  },

  cocina:
    () => `${cabecera("Cocina", `${D.hoy.diaSemana} ${D.hoy.dia}, ${D.hoy.hora}`)}
    <section aria-labelledby="t-comer">
      <h2 id="t-comer">Comer pronto</h2>
      ${lista(paraHoy.comer.map((id) => piezaComer(producto(id))))}
    </section>
    <section aria-labelledby="t-falta">
      <h2 id="t-falta">Se acaba</h2>
      ${lista(soloFalta().map((id) => piezaFalta(producto(id))))}
    </section>`,

  sistema: () => hojaDelSistema(),
};

const apariencia = (donde) => {
  const { tema, paleta, tipografia } = Ajustes.estado;
  const grupo = (titulo, que, opciones, actual) => `<fieldset>
      <legend>${titulo}</legend>
      <div>${opciones
        .map(
          (o) =>
            `<label class="opcion"><input type="radio" name="${donde}-${que}" value="${o.id}" data-ajuste="${que}" data-f="${donde}-${que}-${o.id}" ${o.id === actual ? "checked" : ""} /><span>${o.nombre}</span></label>`,
        )
        .join("")}</div>
    </fieldset>`;
  return `<div class="apariencia" data-parte="apariencia-${donde}">
    ${grupo(
      "Luz",
      "tema",
      [
        { id: "sistema", nombre: "Como el móvil" },
        { id: "light", nombre: "Clara" },
        { id: "dark", nombre: "Oscura" },
      ],
      tema,
    )}
    ${grupo("Colores", "paleta", Ajustes.sistema.paletas, paleta)}
    ${grupo("Letra", "tipografia", Ajustes.sistema.tipografias, tipografia)}
  </div>`;
};

/** WCAG contrast of two tokens, measured on what the page is showing. */
function contraste(a, b) {
  const estilo = getComputedStyle(document.documentElement);
  const luz = (token) => {
    const hex = estilo.getPropertyValue(token).trim();
    const [r, g, z] = [1, 3, 5].map((i) => {
      const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * z;
  };
  const [x, y] = [luz(a), luz(b)].toSorted((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const PAREJAS = [
  ["verde", "Verde", "aguanta más de una semana"],
  ["maduro", "Maduro", "caduca en siete días o menos"],
  ["pasado", "Pasado", "caduca hoy o ya ha caducado"],
  ["claro", "Claro", "no caduca, o está por comprar"],
  ["accion", "Acción", "lo que se pulsa"],
];

function preciosLeche() {
  const precios = D.precioLeche.map((p) => p.precio);
  const MESES = { oct: "octubre", nov: "noviembre", dic: "diciembre" };
  return `<ol class="precios" role="list">${D.precioLeche
    .map((p) => {
      const mejor = p.precio === Math.min(...precios);
      return `<li style="--v:${p.precio / Math.max(...precios)}" class="${mejor ? "mejor" : ""}"><span>${MESES[p.mes]}, ${p.tienda}${mejor ? ", el mejor" : ""}</span><strong>${num(p.precio)} €</strong></li>`;
    })
    .join("")}</ol>`;
}

function hojaDelSistema() {
  const razon = (a, b) => `${contraste(a, b).toFixed(1).replace(".", ",")}:1`;
  const muestra = (forma, titulo, texto) =>
    pieza({
      id: `muestra-${forma}`,
      forma,
      color: "maduro",
      dentro: `<div class="texto"><h3>${titulo}</h3><p>${texto}</p></div><span class="hueco"></span>`,
    });
  return `${cabecera("Bocado", "Hoja del sistema")}
    <div class="hoja">
      <section class="idea" aria-labelledby="s-idea"><h2 id="s-idea">Un bocado se entiende sin leer</h2>
        <p>Una cosa entera está entera. Mordida, queda poca. Y si solo queda el rastro, se ha acabado. La forma cuenta cuánto hay, el color cuenta cuánto aguanta, y las palabras lo dicen siempre también.</p>
        <p>El hueco es lo que falta, y el botón que lo tapa está dentro. Vale igual para reponer la leche, tachar la compra o responder a una línea del ticket.</p>
      </section>
      <section aria-labelledby="s-forma"><h2 id="s-forma">La forma: cuánto queda</h2>
        ${lista([
          muestra("entera", "Entera", "Hay suficiente"),
          muestra("mordida", "Mordida", "Por debajo del mínimo"),
          muestra("acabada", "Acabada", "No queda, solo el rastro"),
        ])}
      </section>
      <section aria-labelledby="s-color"><h2 id="s-color">El color: cuánto aguanta</h2>
        <p>Como madura una fruta. De día se oscurece y de noche se enciende: lo que corre prisa es siempre lo que más se separa del fondo.</p>
        <ul class="tintas" role="list" data-parte="tintas">${PAREJAS.map(
          ([t, n, q]) =>
            `<li class="${t}"><strong>${n}</strong><span>${q}</span><span>Texto ${razon(`--${t}-t`, `--${t}`)}</span></li>`,
        ).join("")}
          <li class="fondo"><strong>Suelo</strong><span>Texto ${razon("--tinta", "--suelo")}</span><span class="tenue">Texto tenue ${razon("--tenue", "--suelo")}</span><span>Bordes ${razon("--raya", "--suelo")}</span></li></ul>
      </section>
      <section aria-labelledby="s-apariencia"><h2 id="s-apariencia">Combinar</h2>${apariencia("hoja")}</section>
      <section aria-labelledby="s-letra"><h2 id="s-letra">La letra</h2>
        <p class="t1">Aceite de oliva</p><p class="t2">Pechuga de pollo, 0,6 kilos</p>
        <p class="t3">Queda 1 de 2 litros</p><p>Caduca en 5 días, mínimo 6. Compáralo en Mercadona, 0,85 € el litro.</p>
      </section>
      <section aria-labelledby="s-movimiento"><h2 id="s-movimiento">El movimiento</h2>
        <p>Tres dentelladas en un tercio de segundo, y al reponer se rellena igual. Con movimiento reducido, la forma cambia de golpe.</p>
        ${lista([
          pieza({
            id: "prueba",
            forma: "entera",
            color: "maduro",
            dentro: `<div class="texto"><h3>Galletas María</h3><p>Pulsa para probar</p></div><div class="botones">${boton("Dar un bocado", "bocado")}</div>`,
          }),
        ])}
      </section>
      <section aria-labelledby="s-controles"><h2 id="s-controles">Los controles</h2>
        <div class="fila" inert>${boton("Usar 1 bolsa", "nada")}${boton("Corregir", "nada", "2", "suave")}${boton("Filtro puesto", "nada", "3", "filtro", 'aria-pressed="true"')}${boton("Filtro", "nada", "4", "filtro", 'aria-pressed="false"')}</div>
        <div class="fila" inert>${redondo("menos", "Quitar uno, ejemplo", "nada", "5")}${redondo("mas", "Poner uno, ejemplo", "nada", "6")}${redondo("menos", "Quitar, sin existencias", "nada", "7", 'aria-disabled="true"')}</div>
        <div inert>${campo("muestra", "Producto", "", "", "Escribe qué producto es.")}</div>
      </section>
      <section aria-labelledby="s-precio"><h2 id="s-precio">El precio de la leche, por litro</h2>
        ${preciosLeche()}
      </section>
    </div>`;
}

/** The label names it; the example and what is wrong describe it. */
function campo(nombre, etiqueta, valor, ayuda = "", fallo = "", extra = "") {
  const id = `campo-${nombre}`;
  return `<div class="campo ${fallo ? "mal" : ""}">
      <label for="${id}">${etiqueta}</label>
      ${ayuda ? `<p id="${id}-ayuda">${ayuda}</p>` : ""}
      <p class="fallo" id="${id}-fallo">${fallo}</p>
      <span class="caja"><input id="${id}" name="${nombre}" data-f="${id}" value="${esc(valor)}" required autocomplete="off" aria-invalid="${Boolean(fallo)}" aria-describedby="${ayuda ? `${id}-ayuda ` : ""}${id}-fallo" ${extra} /></span>
    </div>`;
}

const cerrar = `<button type="button" class="redondo cerrar" data-que="cerrar" aria-label="Cerrar">${icono("cerrar")}</button>`;
const DIALOGOS = {
  cuenta: () => `<h2 id="titulo-dialogo">${D.persona.nombre}</h2>${cerrar}
    <p>${D.hogar}</p>${apariencia("cuenta")}
    <p><a class="boton suave" href="#sistema" data-que="cerrar">Ver la hoja del sistema</a></p>`,
  ficha: (id) => {
    const p = producto(id);
    const item = enLista(id);
    const mejor = LISTA.find((i) => i.id === id)?.mejor;
    const datos = [
      ["Sitio", p.ubicacion],
      ["Mínimo", p.minimo === null ? "Sin mínimo" : cuanto(p.minimo, p)],
      ["Caducidad", caduca(p)],
      ["Marca", p.marca ?? "Sin marca"],
      ["Categoría", p.categoria],
      [
        "Mejor precio",
        mejor ? `${mejor.precio} en ${mejor.tienda}` : "Sin precios anteriores",
      ],
    ];
    return `<h2 id="titulo-dialogo">${esc(p.nombre)}</h2>${cerrar}
      <div class="contador">
        ${redondo("menos", `Quitar ${p.stock > 0 ? cuanto(racion(p), p) : "uno"}`, "quitar", id, p.stock > 0 ? "" : 'aria-disabled="true"')}
        <p>${queda(p)}</p>
        ${redondo("mas", `Poner ${cuanto(reponer(p), p)}`, "poner", id)}
      </div>
      <dl class="datos">${datos.map(([t, v]) => `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      ${id === "leche" ? `<h3>Precio por litro</h3>${preciosLeche()}` : ""}
      ${boton(item ? "Quitar de la lista" : "Apuntar en la lista", "apuntar", id, "grande")}`;
  },
  corregir: (n) => {
    const l = casa.lineas[n];
    return `<h2 id="titulo-dialogo">Corregir la línea</h2>${cerrar}
      <p>En el ticket pone «${esc(l.leido)}».</p>
      <form data-que="guardar-linea" data-id="${n}" novalidate>
        ${campo("nombre", "Producto", l.producto ?? l.nombre)}
        ${campo("precio", "Precio", l.precio, "En euros. Por ejemplo, 1,85.", "", 'inputmode="decimal"')}
        <button class="boton grande">Guardar la línea</button>
      </form>`;
  },
};

// Classic scripts: what `app.js` reads.
Object.assign(window, {
  PANTALLAS,
  PINTAR,
  DIALOGOS,
  mirarLaCasa,
  mirarElInventario,
});
