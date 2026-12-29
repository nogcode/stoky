/* The six screens. Each gives the panels of its front: what needs you on the
   raised one (`alto`), what is fine on the one below, closed. */
const estado = {
  inventario: {
    vista: "existencias",
    busca: "",
    orden: "urge",
    sitio: "",
    abierto: false,
  },
  compra: { vista: "listas", abierto: false },
  ticket: { aplicado: false },
};
const escritorio = matchMedia("(min-width: 1024px)");

/* ---------- Parts ---------- */
const interruptor = (seccion, vistas, actual) => `
  <div class="vistas" role="group" aria-label="Vistas de ${seccion}">
    ${vistas
      .map(
        ([id, nombre]) =>
          `<button type="button" data-hacer="vista" data-valor="${id}" aria-pressed="${id === actual}">${nombre}</button>`,
      )
      .join("")}
  </div>`;

const balancin = (p) => `
  <div class="balancin" role="group" aria-label="Cantidad de ${esc(p.nombre)}">
    <button type="button" data-hacer="gastar" data-id="${p.id}" aria-label="Quitar ${numero(paso(p))} ${esc(unidad(p, paso(p)))} de ${esc(p.nombre)}" ${p.stock <= 0 ? "disabled" : ""}>${icono("menos")}</button>
    <span class="cuanto"><b>${numero(p.stock)}</b> ${esc(unidad(p))}</span>
    <button type="button" data-hacer="reponer" data-id="${p.id}" aria-label="Añadir ${numero(paso(p))} ${esc(unidad(p, paso(p)))} de ${esc(p.nombre)}">${icono("mas")}</button>
  </div>`;

/** The words of a product: what is wrong in ink, the rest in grey. */
function palabras(p) {
  const e = estadoDe(p);
  const cuando = caduca(p);
  const de = (texto, pesa) =>
    `<span class="${pesa ? "pesa" : "leve"}">${texto}</span>`;
  return [
    e === "ok" && vencePronto(p) ? "" : de(ESTADO[e], e !== "ok"),
    cuando ? de(cuando, vencePronto(p)) : "",
  ];
}
const minimo = (p) =>
  p.minimo === null ? "sin mínimo" : `mínimo ${cantidad(p, p.minimo)}`;

const cajonera = (id, titulo, resumen, dentro, abierto) => `
  <details class="panel plegable" data-cajon="${id}" ${abierto ? "open" : ""}>
    <summary>
      <h2>${titulo}</h2>
      <span class="resumen">${resumen}</span>
      ${icono("abrir", "gira")}
    </summary>
    ${dentro}
  </details>`;

const vacio = (titulo, texto) =>
  `<div class="vacio"><p class="nombre">${titulo}</p><p>${texto}</p></div>`;

/* ---------- Inicio ---------- */
function inicio() {
  const cerca = casa.productos
    .filter((p) => vencePronto(p))
    .sort((a, b) => a.caducaEn - b.caducaEn);
  const faltan = seAcaban();
  const { diaSemana, dia, mes } = casa.hoy;
  return `
    <section class="panel mando cabeza">
      <h1 tabindex="-1">Inicio</h1>
      <p class="apoyo">${casa.hogar}, ${diaSemana} ${dia} de ${mes}</p>
      <div class="teclas">
        <button type="button" class="gris" data-hacer="consumo">Apuntar consumo</button>
        <a class="gris" href="#ticket">Subir un ticket</a>
      </div>
    </section>
    <section class="panel alto" aria-labelledby="i-caduca">
      <div class="rotulo"><h2 id="i-caduca">Caduca en los próximos 7 días</h2></div>
      ${
        cerca.length
          ? `<ul class="lineas avisos">${cerca
              .map(
                (p) => `<li data-fila="${p.id}">
                  <span class="nombre">${esc(p.nombre)}</span>
                  <span class="dato">${caduca(p)}</span>
                  <span class="leve">${esc(cantidad(p))} ${esc(enSitio(p))}</span>
                </li>`,
              )
              .join("")}</ul>`
          : vacio("No hay nada caducado ni a punto de caducar.", "")
      }
      <a class="ir" href="#inventario">Ver el inventario ${icono("seguir")}</a>
    </section>
    <section class="panel alto" aria-labelledby="i-falta">
      <div class="rotulo"><h2 id="i-falta">Se está acabando</h2></div>
      ${
        faltan.length
          ? `<ul class="lineas avisos">${faltan
              .map(
                (p) => `<li data-fila="${p.id}">
                  <span class="nombre">${esc(p.nombre)}</span>
                  <span class="dato">${p.stock <= 0 ? "Sin stock" : `Queda${p.stock === 1 ? "" : "n"} ${esc(cantidad(p))}`}</span>
                  <span class="leve">${minimo(p).replace("m", "M")}</span>
                </li>`,
              )
              .join("")}</ul>`
          : vacio("No falta nada: todo está por encima de su mínimo.", "")
      }
      <a class="ir" href="#compra">Ver la lista de la compra ${icono("seguir")}</a>
    </section>`;
}

/* ---------- Inventario ---------- */
const filaProducto = (p) => `
  <li data-fila="${p.id}">
    <span class="nombre">${esc(p.nombre)}</span>
    <span class="sitio leve">${esc(p.ubicacion)}${p.minimo === null ? "" : `, mínimo ${numero(p.minimo)}`}</span>
    <span class="palabras">${palabras(p).join("")}</span>
    ${balancin(p)}
  </li>`;

function tablaProductos(lista, titulo) {
  if (!escritorio.matches)
    return `<ul class="lineas existencias">${lista.map(filaProducto).join("")}</ul>`;
  return `<table class="tabla">
    <caption class="oculto">${titulo}</caption>
    <thead><tr><th scope="col">Producto</th><th scope="col">Ubicación</th><th scope="col">Estado</th><th scope="col">Caducidad</th><th scope="col" class="num">Mínimo</th><th scope="col" class="centro">En casa</th></tr></thead>
    <tbody>${lista
      .map((p) => {
        const cuando = caduca(p);
        return `<tr data-fila="${p.id}">
          <th scope="row"><span class="nombre">${esc(p.nombre)}</span> <span class="leve">${esc(p.marca ?? "")}</span></th>
          <td>${esc(p.ubicacion)}</td>
          <td>${palabras(p)[0]}</td>
          <td><span class="${vencePronto(p) ? "pesa" : "leve"}">${cuando ?? (p.stock > 0 ? "No caduca" : "")}</span></td>
          <td class="num leve">${p.minimo === null ? "Sin mínimo" : esc(cantidad(p, p.minimo))}</td>
          <td>${balancin(p)}</td>
        </tr>`;
      })
      .join("")}</tbody></table>`;
}

/** Only the list, so that typing in the search field keeps its focus. */
function inventarioLista() {
  const { busca, orden, abierto, vista } = estado.inventario;
  // The filter by place exists only where the left-hand door has room for it.
  const sitio = escritorio.matches ? estado.inventario.sitio : "";
  const llano = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const hay = casa.productos
    .filter((p) => !sitio || p.ubicacion === sitio)
    .filter((p) =>
      llano(`${p.nombre} ${p.marca ?? ""}`).includes(llano(busca.trim())),
    )
    .sort(ORDENES[orden][1]);
  if (!hay.length)
    return `<section class="panel alto">${vacio(
      `Ningún producto coincide con «${esc(busca)}».`,
      "Prueba con otras palabras.",
    )}<button type="button" class="gris suelta" data-hacer="limpiar">Quitar la búsqueda</button></section>`;
  if (vista === "productos")
    return `<section class="panel alto" aria-labelledby="v-productos">
      <div class="rotulo"><h2 id="v-productos">Todos los productos</h2></div>
      <ul class="lineas avisos catalogo">${hay
        .sort(orden === "urge" ? ORDENES.az[1] : ORDENES[orden][1])
        .map(
          (p) => `<li><span class="nombre">${esc(p.nombre)}</span>
          <span class="dato">${minimo(p).replace(/^./, (c) => c.toUpperCase())}</span>
          <span class="leve">${p.marca ? `${esc(p.marca)}, ` : ""}${esc(p.marca ? p.categoria.toLowerCase() : p.categoria)}</span></li>`,
        )
        .join("")}</ul></section>`;
  const piden = hay.filter(pideAlgo);
  const bien = hay.filter((p) => !pideAlgo(p));
  // Nothing here is urgent, so without another order it goes by name.
  if (orden === "urge") bien.sort(ORDENES.az[1]);
  return `
    <section class="panel alto" aria-labelledby="v-piden">
      <div class="rotulo">
        <h2 id="v-piden">Piden algo <span class="leve">${piden.length}</span></h2>
        <label class="orden"><span class="oculto">Ordenar</span>
          <select data-hacer-cambio="orden">${Object.entries(ORDENES)
            .map(
              ([id, [n]]) =>
                `<option value="${id}" ${id === orden ? "selected" : ""}>${n}</option>`,
            )
            .join("")}</select>${icono("abrir")}</label>
      </div>
      ${piden.length ? tablaProductos(piden, "Productos que piden algo") : vacio("Aquí no hay nada que hacer.", "Lo que has buscado está en orden, justo debajo.")}
    </section>
    ${
      bien.length
        ? cajonera(
            "inventario",
            `En orden <span class="leve">${bien.length}</span>`,
            enumerar(bien.map((p) => esc(p.nombre))),
            tablaProductos(bien, "Productos en orden"),
            abierto || busca.trim() !== "",
          )
        : ""
    }`;
}

function inventario() {
  const { vista, busca } = estado.inventario;
  return `
    <section class="panel mando cabeza">
      <h1 tabindex="-1">Inventario</h1>
      <p class="apoyo">${cuantos(casa.productos.length)}</p>
      ${interruptor(
        "Inventario",
        [
          ["existencias", "Existencias"],
          ["productos", "Productos"],
        ],
        vista,
      )}
      <div class="buscar">
        <label class="oculto" for="buscar">Buscar en el inventario</label>
        ${icono("buscar")}
        <input id="buscar" type="search" autocomplete="off" placeholder="Buscar un producto" value="${esc(busca)}" />
      </div>
      <fieldset class="sitios"><legend>Ubicación</legend>${[
        "",
        ...casa.ubicaciones,
      ]
        .map(
          (
            u,
          ) => `<label class="opcion"><input type="radio" name="sitio" value="${u}" data-hacer-cambio="sitio" ${u === estado.inventario.sitio ? "checked" : ""} />
          <span class="que">${u || "Toda la casa"}</span><span class="leve">${casa.productos.filter((p) => !u || p.ubicacion === u).length}</span></label>`,
        )
        .join("")}</fieldset>
    </section>
    <div class="puertas" id="lista">${inventarioLista()}</div>`;
}

/* ---------- Compra ---------- */
const filaCompra = (i) => `
  <li data-fila="${i.id}">
    <label class="marcar">
      <input type="checkbox" data-hacer-cambio="marcar" data-id="${i.id}" ${i.comprado ? "checked" : ""} />
      <span class="casilla">${icono("hecho")}</span>
      <span class="que"><span class="nombre">${esc(i.nombre)}</span>
        <span class="pesa">${esc(i.cantidad)}</span>
        <span class="leve">${esc(i.casa)}</span></span>
      ${
        i.mejor
          ? `<span class="precio"><span class="oculto">Mejor precio: </span><b>${esc(i.mejor.precio)}</b> <span class="leve">en ${esc(i.mejor.tienda)}</span></span>`
          : `<span class="precio leve">Sin precio</span>`
      }
    </label>
  </li>`;

function compra() {
  const { items, nombre } = casa.lista;
  const { vista, abierto } = estado.compra;
  const carro = items.filter((i) => i.comprado);
  const faltan = items.filter((i) => !i.comprado);
  const cabeza = `
    <section class="panel mando cabeza">
      <h1 tabindex="-1">${vista === "precios" ? "Compra" : esc(nombre)}</h1>
      <p class="apoyo">${vista === "precios" ? "El mejor precio que has visto" : `${carro.length} de ${items.length} comprados`}</p>
      ${interruptor(
        "Compra",
        [
          ["listas", "Listas"],
          ["precios", "Precios"],
        ],
        vista,
      )}
    </section>`;
  if (vista === "precios")
    return `${cabeza}<div class="puertas"><section class="panel alto" aria-labelledby="c-mejor">
      <div class="rotulo"><h2 id="c-mejor">Mejor precio</h2></div>
      <ul class="lineas avisos">${items
        .filter((i) => i.mejor)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
        .map(
          (i) =>
            `<li><span class="nombre">${esc(i.nombre)}</span><span class="dato">${esc(i.mejor.precio)}</span><span class="leve">en ${esc(i.mejor.tienda)}</span></li>`,
        )
        .join("")}</ul></section></div>`;
  return `${cabeza}
    <div class="puertas">
    <section class="panel alto" aria-labelledby="c-comprar">
      <div class="rotulo"><h2 id="c-comprar">Para comprar <span class="leve">${faltan.length}</span></h2></div>
      ${faltan.length ? `<ul class="lineas compra">${faltan.map(filaCompra).join("")}</ul>` : vacio("Todo comprado", "Lo de esta lista está ya en el carro.")}
    </section>
    ${
      carro.length
        ? cajonera(
            "compra",
            `En el carro <span class="leve">${carro.length}</span>`,
            enumerar(carro.map((i) => esc(i.nombre))),
            `<ul class="lineas compra">${carro.map(filaCompra).join("")}</ul>`,
            abierto,
          )
        : ""
    }</div>`;
}

/* ---------- Revisar ticket ---------- */
const pendientes = () =>
  casa.ticket.lineas.filter((l) => ["elegir", "nuevo"].includes(l.estado));

function lineaTicket(l, n) {
  const PALABRA = {
    confirmado: "Confirmado",
    auto: "Reconocido automáticamente",
    elegir: "¿Cuál de estos productos es?",
    nuevo: "No está en tus productos",
  };
  const pide = l.estado === "elegir" || l.estado === "nuevo";
  return `<li data-fila="t${n}">
    <span class="nombre">${esc(l.producto ?? l.nombre)}</span>
    <span class="dato">${l.precio}</span>
    <span class="leve leido">En el ticket: ${esc(l.leido)}</span>
    <span class="${pide ? "pesa" : "leve"} como" id="como${n}">${PALABRA[l.estado]}</span>
    <button type="button" class="texto" data-hacer="corregir" data-id="${n}" aria-label="Corregir la línea «${esc(l.nombre)}»">${icono("corregir")}Corregir</button>
    ${
      l.estado === "elegir"
        ? `<div class="teclas" role="group" aria-labelledby="como${n}">${l.candidatos
            .map(
              (c) =>
                `<button type="button" class="gris" data-hacer="elegir" data-id="${n}" data-valor="${esc(c)}">${esc(c)}</button>`,
            )
            .join("")}</div>`
        : ""
    }
    ${l.estado === "nuevo" ? `<div class="teclas"><button type="button" class="gris" data-hacer="crear" data-id="${n}">Crear producto</button></div>` : ""}
  </li>`;
}

const fotoTicket = () =>
  `<figure class="foto"><ul>${casa.ticket.lineas
    .map((l) => `<li><span>${esc(l.leido)}</span><span>${l.precio}</span></li>`)
    .join(
      "",
    )}</ul><figcaption>En el prototipo, lo leído ocupa el lugar de la foto.</figcaption></figure>`;

function ticket() {
  const t = casa.ticket;
  const faltan = pendientes();
  const lineas = t.lineas.map((l, n) => [l, n]);
  const pide = lineas.filter(([l]) => faltan.includes(l));
  const bien = lineas.filter(([l]) => !faltan.includes(l));
  return `
    <section class="panel mando cabeza">
      <h1 tabindex="-1">Revisar ticket</h1>
      <p class="apoyo">${t.tienda}, ${t.fecha}</p>
      <dl class="total"><dt>Importe total</dt><dd>${t.total}</dd></dl>
      <div class="teclas"><button type="button" class="gris" data-hacer="foto">${icono("foto")}Ver la foto del ticket</button></div>
    </section>
    <section class="panel junto" aria-labelledby="t-foto"><div class="rotulo"><h2 id="t-foto">Foto del ticket</h2></div>${fotoTicket()}</section>
    <div class="puertas">
    <section class="panel alto" aria-labelledby="t-pide">
      <div class="rotulo"><h2 id="t-pide" tabindex="-1">${
        estado.ticket.aplicado
          ? "Este ticket ya está en el inventario"
          : faltan.length
            ? `${cuantos(faltan.length, "producto pendiente", "productos pendientes")} de revisión`
            : "Todo revisado: ya puedes añadirlo al inventario"
      }</h2></div>
      ${pide.length ? `<ul class="lineas ticket">${pide.map(([l, n]) => lineaTicket(l, n)).join("")}</ul>` : ""}
    </section>
    <section class="panel" aria-labelledby="t-bien">
      <div class="rotulo"><h2 id="t-bien">Revisados <span class="leve">${bien.length}</span></h2></div>
      <ul class="lineas ticket">${bien.map(([l, n]) => lineaTicket(l, n)).join("")}</ul>
    </section></div>`;
}

/* ---------- Cocina ---------- */
function cocina() {
  const cerca = casa.productos
    .filter((p) => vencePronto(p))
    .sort((a, b) => a.caducaEn - b.caducaEn);
  const faltan = seAcaban();
  const usar = (p) => `<li data-fila="${p.id}">
      <span class="nombre">${esc(p.nombre)}</span>
      <span class="palabras"><span class="pesa">${caduca(p)}</span> <span class="leve">${esc(cantidad(p))} ${esc(enSitio(p))}</span></span>
      <button type="button" class="gris" data-hacer="usado" data-id="${p.id}">He usado ${esc(cantidad(p, Math.min(1, p.stock)))}</button>
    </li>`;
  const falta = (p) => {
    const ya = casa.lista.items.find((i) => i.id === p.id && !i.comprado);
    return `<li data-fila="f${p.id}">
      <span class="nombre">${esc(p.nombre)}</span>
      <span class="palabras"><span class="pesa">${ESTADO[estadoDe(p)]}</span> <span class="leve">${numero(p.stock)} de ${esc(cantidad(p, p.minimo))}</span></span>
      ${ya ? `<span class="puesto">${icono("hecho")}Ya en la lista: ${esc(ya.cantidad.replace(" ", "\u00a0"))}</span>` : `<button type="button" class="gris" data-hacer="apuntar" data-id="${p.id}" aria-label="Añadir a la lista: «${esc(p.nombre)}»">Añadir a la lista</button>`}
    </li>`;
  };
  const panel = (id, titulo, alto, lista, fila, nada) => `
    <section class="panel ${alto ? "alto" : ""}" aria-labelledby="${id}">
      <div class="rotulo"><h2 id="${id}">${titulo}</h2></div>
      ${lista.length ? `<ul class="lineas lejos">${lista.map(fila).join("")}</ul>` : `<p class="nada">${nada}</p>`}
    </section>`;
  return `
    <section class="panel mando cabeza">
      <h1 tabindex="-1">Cocina</h1>
      <p class="apoyo">Actualizado a las ${casa.hoy.hora}</p>
    </section>
    ${panel(
      "k-ya",
      "Usar ya",
      true,
      cerca.filter((p) => p.caducaEn <= 3),
      usar,
      "No hay nada a punto de caducar",
    )}
    ${panel(
      "k-semana",
      "Esta semana",
      false,
      cerca.filter((p) => p.caducaEn > 3),
      usar,
      "Nada más caduca esta semana",
    )}
    ${panel("k-falta", "Se está acabando", false, faltan, falta, "No falta nada")}`;
}

/* Classic scripts share one scope; this says what the others use. */
Object.assign(window, { inicio, inventario, compra, ticket, cocina });
