/* What the house holds, and the one question the whole design asks of it:
 * which side of the line is this on? */
const casa = {
  productos: structuredClone(STOKY.productos),
  lista: structuredClone(STOKY.lista.items),
  ticket: structuredClone(STOKY.ticket.lineas),
  guardado: false,
};

const numero = (n) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
const cantidad = (n, p) =>
  `${numero(n)}\u00a0${n === 1 ? p.unidad : p.unidades}`;
const producto = (id) => casa.productos.find((p) => p.id === id);
const enLista = (id) => casa.lista.find((i) => i.id === id);
/** 600 g of chicken goes down in tenths; a carton does not. */
const paso = (p) =>
  Number.isInteger(STOKY.productos.find((x) => x.id === p.id)?.stock ?? 1)
    ? 1
    : 0.1;

const falta = (p) => p.minimo !== null && p.stock < p.minimo;
const corre = (p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 3;
/** "tiempo" and "cantidad" are the painted side; null is the clear one. */
const lado = (p) => (corre(p) ? "tiempo" : falta(p) ? "cantidad" : null);

function caduca(p) {
  const d = p.caducaEn;
  if (d === null) return "No caduca";
  if (d < -1) return `Caducó hace ${-d}\u00a0días`;
  if (d === -1) return "Caducó ayer";
  if (d === 0) return "Caduca hoy";
  if (d === 1) return "Caduca mañana";
  if (d < 60) return `Caduca en ${d}\u00a0días`;
  return `Caduca en ${Math.round(d / 30)}\u00a0meses`;
}
function existencias(p) {
  if (p.stock === 0) return "No queda";
  if (falta(p))
    return `Queda poco: ${numero(p.stock)} de ${cantidad(p.minimo, p)}`;
  return `Hay ${cantidad(p.stock, p)}`;
}

const minimo = (p) =>
  p.minimo === null ? "sin mínimo" : `mínimo ${cantidad(p.minimo, p)}`;

const pendienteTicket = (l) => l.estado === "elegir" || l.estado === "nuevo";
const pendientes = {
  casa: () => casa.productos.filter(lado).length,
  compra: () => casa.lista.filter((i) => !i.comprado).length,
  ticket: () =>
    casa.guardado ? 0 : casa.ticket.filter(pendienteTicket).length,
};
/** "HUEVOS FRESCOS 12U" is twelve: the receipt says how many in its own line. */
const unidadesLeidas = (l) => Number(/(\d+)\s*\w*$/.exec(l.leido)?.[1] ?? 1);
/* The pieces every screen is made of. Each returns HTML. */
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

const TRAZOS = {
  inicio: "M3 11 12 4l9 7v9h-6v-6H9v6H3z",
  inventario: "M4 3v18M20 3v18M4 10h16M4 18h16M8 10V6h4v4M14 18v-4h3v4",
  compra: "M3 9h18l-2 11H5zM8 9a4 5 0 0 1 8 0",
  ticket: "M5 3h14v18l-3.5-2.5L12 21l-3.5-2.5L5 21zM9 8h6M9 13h6",
  cocina:
    "M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM1 11h3M20 11h3M9 6V3M15 6V3",
  buscar: "M16 16l5 5M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z",
  menos: "M5 12h14",
  mas: "M5 12h14M12 5v14",
  hecho: "M4 12.5 9.5 18 20 6.5",
  bajar: "M5 9l7 7 7-7",
  cerrar: "M5 5l14 14M19 5 5 19",
  /* the two marks: a clock's hand for time, a level for quantity */
  tiempo: "M12 7v5.5l4 2.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  cantidad: "M4 4v16h16V4M4 14h16",
};
const icono = (que) =>
  `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[que]}"/></svg>`;

/** A button that does something: `a` is the action, `id` what it acts on. */
const boton = (
  texto,
  a,
  id = "",
  { clase = "", nombre = "", extra = "" } = {},
) =>
  `<button type="button" class="boton ${clase}" data-a="${a}" data-id="${esc(id)}" data-foco="${a}-${esc(id)}" ${nombre ? `aria-label="${esc(nombre)}"` : ""} ${extra}>${texto}</button>`;

/** The court in miniature: less on one side, more on the other, how many in
 * the centre circle. */
const marcador = (p, que = "stock") => {
  const n = p[que] ?? 0;
  const de = que === "stock" ? p.nombre : `el mínimo de ${p.nombre}`;
  return `<div class="marcador" role="group" aria-label="${esc(que === "stock" ? `Cantidad de ${p.nombre}` : `Mínimo de ${p.nombre}`)}">
    ${boton(icono("menos"), `${que}-menos`, p.id, { nombre: `Quitar a ${de}`, extra: n === 0 ? "disabled" : "" })}
    <span class="circulo">${numero(n)}</span>
    ${boton(icono("mas"), `${que}-mas`, p.id, { nombre: `Sumar a ${de}` })}
  </div>`;
};

const nombre = (p) =>
  `<button type="button" class="nombre" data-a="ficha" data-id="${esc(p.id)}" data-foco="ficha-${esc(p.id)}">${esc(p.nombre)}</button>`;

/** What is asked, in words, with the mark of the kind of question it is. */
const pide = (p) => {
  const l = lado(p);
  if (!l) return `<p class="dato">${esc(existencias(p))}</p>`;
  return `<p class="pide ${l}">${icono(l)}<span>${esc(l === "tiempo" ? caduca(p) : existencias(p))}</span></p>`;
};

const fila = (p, detalle, accion, clase = "") =>
  `<li class="fila ${clase}" style="view-transition-name:f-${esc(p.id)}">
    <div class="que">${nombre(p)}${pide(p)}<p class="dato">${detalle}</p></div>
    <div class="accion">${accion}</div>
  </li>`;

const grupo = (titulo, filas, clase = "") =>
  filas.length === 0
    ? ""
    : `<section class="grupo ${clase}"><h2 style="view-transition-name:g-${esc(titulo).toLowerCase().replace(/\W/g, "-")}">${esc(titulo)}</h2><ul>${filas.join("")}</ul></section>`;

const deshacer = () =>
  vista.deshacer
    ? `<div class="deshacer"><span>${esc(vista.deshacer.texto)}</span>${boton("Deshacer", "deshacer")}</div>`
    : "";

/**
 * The screen: a painted side, a line, a clear side.
 *
 * On a phone and an upright tablet the line lies across and is sticky at both
 * ends, so it is always in sight: at the foot while you are above it, at the
 * top once you are below. On a desktop it stands up, and how much floor is
 * painted (`--parte`) is how much is left to do.
 */
function pista({
  clase = "",
  cabeza,
  pintado,
  claro,
  n,
  de,
  porHacer,
  hecho,
  suelo = 36,
}) {
  // Like the rows, the line stays put until the thumb has rested.
  vista.parte ??= Math.min(
    66,
    Math.max(suelo, Math.round((n / (de || 1)) * 100)),
  );
  const texto = `${de - n} ${hecho}`;
  return `<div class="pista ${clase}" style="--parte:${vista.parte}">
    <div class="pintado">
      <i class="piso" aria-hidden="true"></i>
      ${cabeza}
      <div class="grupos">${pintado}</div>
    </div>
    <div class="linea">
      <p class="quedan"><span class="oculto">Quedan </span><b>${n}</b> <span>${porHacer}</span></p>
      <h2 class="ir">${boton(`${texto}${icono("bajar")}`, "claro", "", { nombre: `Ver ${texto}` })}</h2>
      ${deshacer()}
    </div>
    <div class="claro" id="claro" tabindex="-1">
      <h2 class="titulo-claro">${texto}</h2>
      ${claro}
    </div>
  </div>`;
}

const cabeza = (titulo, bajo = "", control = "") =>
  `<div class="cabeza"><h1 tabindex="-1">${esc(titulo)}</h1>${bajo}${control}</div>`;

/** Theme, palette and typeface, shown as the floors they are. */
function apariencia() {
  const opcion = (que, id, texto, dentro = "") =>
    `<label class="opcion">
      <input type="radio" name="${que}" value="${id}" data-ajuste="${que}" data-foco="${que}-${id}" ${Ajustes.estado[que] === id ? "checked" : ""}/>
      ${dentro}<span>${esc(texto)}</span></label>`;
  return `<div class="apariencia">
    <fieldset><legend>Luz</legend><div class="opciones">
      ${opcion("tema", "sistema", "La del aparato")}${opcion("tema", "light", "Claro")}${opcion("tema", "dark", "Oscuro")}
    </div></fieldset>
    <fieldset><legend>Suelo</legend><div class="opciones">
      ${Ajustes.sistema.paletas
        .map((p) =>
          opcion(
            "paleta",
            p.id,
            p.nombre,
            `<i class="suelo" data-paleta="${p.id}" aria-hidden="true"></i>`,
          ),
        )
        .join("")}
    </div></fieldset>
    <fieldset><legend>Letra</legend><div class="opciones">
      ${Ajustes.sistema.tipografias
        .map((t) =>
          opcion(
            "tipografia",
            t.id,
            t.nombre,
            `<i class="letra" data-tipografia="${t.id}" aria-hidden="true">24</i>`,
          ),
        )
        .join("")}
    </div></fieldset>
  </div>`;
}
/* The screens. Rows stand where `vista.lado` last put them, not where they
 * belong this instant: a row that jumped while somebody was still pressing
 * would put another product under the thumb. */
const vista = {
  pantalla: "inicio",
  sitio: null,
  busca: "",
  lado: {},
  editando: null,
  dialogo: null,
  deshacer: null,
};
const asentar = () => {
  vista.lado = {};
  vista.parte = null;
  for (const p of casa.productos) vista.lado[p.id] = lado(p);
  for (const i of casa.lista) vista.lado[`l-${i.id}`] = i.comprado;
};
asentar();

const enLado = (l) =>
  casa.productos
    .filter((p) => vista.lado[p.id] === l)
    .sort((a, b) =>
      l === "tiempo"
        ? a.caducaEn - b.caducaEn
        : l === "cantidad"
          ? a.stock / a.minimo - b.stock / b.minimo
          : 0,
    );

const usar = (p) =>
  p.stock === 0
    ? `<p class="ya">${icono("hecho")}Gastado</p>`
    : p.stock <= 1
      ? boton("Gastado", "usar", p.id, {
          nombre: `Gastado: ${p.nombre}`,
          clase: "lleno",
        })
      : boton("Usar 1", "usar", p.id, {
          nombre: `Usar 1: ${p.nombre}`,
          clase: "lleno",
        });

function apuntar(p) {
  const item = enLista(p.id);
  if (item?.comprado) return `<p class="ya">${icono("hecho")}En el carro</p>`;
  return item
    ? boton(`${icono("hecho")}En la lista`, "lista", p.id, {
        nombre: `En la lista: ${p.nombre}. Quitar`,
        clase: "puesto",
      })
    : boton("A la lista", "lista", p.id, {
        nombre: `A la lista: ${p.nombre}`,
        clase: "lleno",
      });
}

const total = () => casa.productos.length;
const vacio = (texto) => `<p class="vacio">${texto}</p>`;
const porSitio = (lista, pintar) =>
  STOKY.ubicaciones
    .map((u) => grupo(u, lista.filter((p) => p.ubicacion === u).map(pintar)))
    .join("");

const PANTALLAS = {
  inicio() {
    const { diaSemana, dia } = STOKY.hoy;
    return pista({
      clase: "inicio",
      cabeza: cabeza(
        `${diaSemana[0].toUpperCase()}${diaSemana.slice(1)} ${dia}`,
      ),
      n: pendientes.casa(),
      de: total(),
      porHacer: "por atender",
      hecho: "en orden",
      pintado:
        grupo(
          "Comer antes",
          enLado("tiempo").map((p) =>
            fila(
              p,
              p.stock ? `${p.ubicacion}, ${cantidad(p.stock, p)}` : p.ubicacion,
              usar(p),
              "grande",
            ),
          ),
          "tiempo",
        ) +
          grupo(
            "Falta en casa",
            enLado("cantidad").map((p) =>
              fila(
                p,
                p.stock ? p.ubicacion : `${p.ubicacion}, ${minimo(p)}`,
                apuntar(p),
              ),
            ),
            "cantidad",
          ) || vacio("Nada pide nada. La casa está en orden."),
      claro: `<div class="grupos">${porSitio(enLado(null), (p) =>
        fila(p, caduca(p), "", "corta"),
      )}</div>`,
    });
  },

  inventario() {
    const busca = vista.busca.trim().toLocaleLowerCase("es");
    const llano = (s) =>
      s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const cabe = (p) =>
      (!vista.sitio || p.ubicacion === vista.sitio) &&
      llano(`${p.nombre} ${p.marca ?? ""} ${p.categoria}`).includes(
        llano(busca),
      );
    const vistos = casa.productos.filter(cabe);
    const poner = (p) =>
      fila(
        p,
        lado(p) === "tiempo"
          ? `${p.ubicacion}. ${falta(p) ? existencias(p) : cantidad(p.stock, p)}${p.minimo ? `, mínimo ${numero(p.minimo)}` : ""}`
          : lado(p)
            ? `${p.ubicacion}. ${p.stock ? caduca(p) : `M${minimo(p).slice(1)}`}`
            : `${p.minimo ? `Mínimo ${numero(p.minimo)}. ` : ""}${caduca(p)}`,
        marcador(p),
      );
    const sitios = `<div class="sitios" role="group" aria-label="Ver un sitio">${STOKY.ubicaciones
      .map((u) => {
        const n = casa.productos.filter(
          (p) => p.ubicacion === u && lado(p),
        ).length;
        return `<button type="button" data-a="sitio" data-id="${u}" data-foco="sitio-${u}" aria-pressed="${vista.sitio === u}"><b>${n}</b> <span class="oculto">por atender en </span>${u}</button>`;
      })
      .join("")}</div>`;
    const nada =
      vistos.length === 0
        ? `<div class="vacio"><p>No hay «${esc(vista.busca.trim())}»${vista.sitio ? ` en ${vista.sitio}` : " en casa"}.</p>
            ${vista.sitio ? boton("Buscar en toda la casa", "sitio", vista.sitio, { clase: "lleno" }) : boton("Apuntarlo en la compra", "apuntar-busca", "", { clase: "lleno" })}</div>`
        : "";
    return pista({
      clase: "inventario",
      cabeza: cabeza(
        "Inventario",
        "",
        `<label class="campo"><span class="oculto">Buscar producto</span>${icono("buscar")}<input type="search" placeholder="Buscar producto" value="${esc(vista.busca)}" data-campo="busca" data-foco="busca"/></label>${sitios}`,
      ),
      n: vistos.filter(lado).length,
      de: vistos.length,
      porHacer: "por atender",
      hecho: "en orden",
      pintado:
        nada +
          grupo(
            "Comer antes",
            enLado("tiempo").filter(cabe).map(poner),
            "tiempo",
          ) +
          grupo(
            "Falta en casa",
            enLado("cantidad").filter(cabe).map(poner),
            "cantidad",
          ) || vacio("Aquí no hay nada por atender."),
      claro: `<div class="grupos">${porSitio(enLado(null).filter(cabe), poner)}</div>`,
    });
  },

  compra() {
    const linea = (i) => {
      const p = producto(i.id);
      const precio = !i.mejor
        ? "Sin precios todavía"
        : i.mejor.tienda === i.tienda
          ? `${i.mejor.precio}, su mejor precio`
          : `${i.mejor.precio} en ${i.mejor.tienda}, más barato`;
      return `<li class="fila compra" style="view-transition-name:c-${esc(i.id)}">
        <label><input type="checkbox" data-a="coger" data-id="${esc(i.id)}" data-foco="coger-${esc(i.id)}" ${i.comprado ? "checked" : ""} aria-labelledby="n-${esc(i.id)} q-${esc(i.id)}" aria-describedby="d-${esc(i.id)}"/>
          <span class="casilla" aria-hidden="true">${icono("hecho")}</span>
          <span class="que"><b id="n-${esc(i.id)}">${esc(i.nombre)}</b>
            <span class="dato" id="d-${esc(i.id)}">${esc(i.comprado ? (i.tienda ?? "Cualquier tienda") : precio)}<br/>${esc(!p ? i.casa : p.stock ? `En casa: ${numero(p.stock)}${p.minimo ? ` de ${cantidad(p.minimo, p)}` : ` ${p.unidades}`}` : "No queda en casa")}</span></span>
          <span class="cuanto" id="q-${esc(i.id)}">${esc(i.cantidad)}</span></label></li>`;
    };
    const ver = (hecho) =>
      casa.lista.filter((i) => vista.lado[`l-${i.id}`] === hecho);
    const tiendas = [...new Set(casa.lista.map((i) => i.tienda))].sort(
      (a, b) => (a === null ? 1 : b === null ? -1 : 0),
    );
    const n = pendientes.compra();
    return pista({
      clase: "lista",
      cabeza: cabeza(
        STOKY.lista.nombre,
        "",
        `<form class="campo" data-form="apuntar"><label class="oculto" for="nuevo">Apuntar algo más</label><input id="nuevo" name="nombre" placeholder="Apuntar algo más" autocomplete="off" required data-foco="nuevo"/><button class="boton" type="submit">Apuntar</button></form>`,
      ),
      n,
      de: casa.lista.length,
      porHacer: "por coger",
      hecho: "en el carro",
      pintado:
        tiendas
          .map((t) =>
            grupo(
              t ?? "En cualquier tienda",
              ver(false)
                .filter((i) => i.tienda === t)
                .map(linea),
            ),
          )
          .join("") || vacio("Lo tienes todo."),
      claro: `${ver(true).length ? `<ul>${ver(true).map(linea).join("")}</ul>` : "<p>Lo que marques cruza la línea y se queda aquí.</p>"}
        ${casa.lista.some((i) => i.comprado) ? `<div class="cierre">${boton("Guardar el carro en casa", "guardar-compra", "", { clase: "lleno" })}<p>Suma lo del carro al inventario y lo quita de la lista.</p></div>` : ""}`,
    });
  },

  ticket() {
    const t = STOKY.ticket;
    const pinta = (l, k) => {
      const abierto = vista.editando === k;
      const corregir = boton("Corregir", "corregir", k, {
        nombre: `Corregir ${l.nombre}`,
        extra: `aria-expanded="${abierto}"`,
      });
      const pregunta =
        l.estado === "elegir"
          ? `<p class="pregunta">¿Cuál de los dos es?</p><div class="botones">${l.candidatos.map((c) => boton(c, "elegir", `${k}|${c}`, { clase: "lleno" })).join("")}</div>`
          : l.estado === "nuevo"
            ? `<p class="pregunta">No está en casa todavía. ¿Dónde se va a guardar?</p><div class="botones">${STOKY.ubicaciones.map((u) => boton(u, "crear", `${k}|${u}`, { clase: "lleno" })).join("")}</div>`
            : `<p class="dato">${icono("hecho")}<span>${l.estado === "auto" ? "Reconocido como" : l.sitio ? "Nuevo en casa:" : "Es"} <b>${esc(l.producto)}</b>${l.sitio ? `, ${l.sitio}` : ""}</span></p>`;
      const formulario = `<form class="correccion" data-form="corregir" data-k="${k}">
          <label>Nombre<input name="nombre" value="${esc(l.nombre)}" required data-foco="corregir-nombre"/></label>
          <label>Precio<input name="precio" value="${esc(l.precio)}" required inputmode="decimal"/></label>
          <label>Producto de casa<select name="producto"><option value="">Decidirlo luego</option>${[
            ...new Set([l.producto, ...casa.productos.map((p) => p.nombre)]),
          ]
            .filter(Boolean)
            .map(
              (x) =>
                `<option ${x === l.producto ? "selected" : ""}>${esc(x)}</option>`,
            )
            .join("")}</select></label>
          <div class="botones"><button class="boton lleno" type="submit">Guardar la línea</button>${boton("Dejarlo como estaba", "corregir", k)}</div>
        </form>`;
      return `<li class="fila renglon" style="view-transition-name:t-${k}">
        <div class="cruce"><b>${esc(l.nombre)}</b><span class="cuanto">${esc(l.precio)}</span></div>
        <p class="dato leido">En el ticket: ${esc(l.leido)}</p>
        ${abierto ? formulario : `${pregunta}${corregir}`}</li>`;
    };
    const lineas = casa.ticket.map((l, k) => [l, k]);
    const n = pendientes.ticket();
    const sin = lineas
      .filter(([l]) => pendienteTicket(l))
      .map(([l, k]) => pinta(l, k));
    const con = lineas
      .filter(([l]) => !pendienteTicket(l))
      .map(([l, k]) => pinta(l, k));
    return pista({
      clase: "ticket",
      suelo: 50, // the photo needs its column
      cabeza: cabeza(
        `Ticket de ${t.tienda}`,
        `<p class="bajo">${esc(t.fecha)}, ${esc(t.total)}</p>`,
        boton("Ver la foto", "foto", "", { clase: "ver-foto" }),
      ),
      n,
      de: casa.ticket.length,
      porHacer: "por resolver",
      hecho: "resueltas",
      pintado: `${grupo("Por resolver", sin)}${sin.length ? "" : vacio(casa.guardado ? "Este ticket ya está en casa." : "Todo resuelto. Ya se puede guardar.")}
        <div class="foto-fija">${foto()}</div>`,
      claro: `<ul>${con.join("")}</ul><div class="cierre">${
        casa.guardado
          ? `<a class="boton lleno" href="#inventario">Ver el inventario</a>`
          : `${boton("Guardar en casa", "guardar-ticket", "", { clase: "lleno", extra: n ? 'disabled aria-describedby="porque"' : "" })}<p id="porque">${n ? `Antes hay que resolver ${n === 1 ? "la que queda" : `las ${n} que quedan`}.` : "Suma las cuatro líneas al inventario."}</p>`
      }</div>`,
    });
  },

  cocina() {
    return pista({
      clase: "cocina",
      cabeza: cabeza("Cocina", `<p class="bajo">${STOKY.hoy.hora}</p>`),
      n: pendientes.casa(),
      de: total(),
      porHacer: "por atender",
      hecho: "en orden",
      pintado:
        grupo(
          "Comer antes",
          enLado("tiempo").map((p) =>
            fila(
              p,
              p.stock ? `${p.ubicacion}, ${cantidad(p.stock, p)}` : p.ubicacion,
              usar(p),
              "grande",
            ),
          ),
          "tiempo",
        ) +
          grupo(
            "Falta en casa",
            enLado("cantidad").map((p) =>
              fila(
                p,
                p.stock ? p.ubicacion : `${p.ubicacion}, ${minimo(p)}`,
                apuntar(p),
              ),
            ),
            "cantidad",
          ) || vacio("Nada pide nada. La casa está en orden."),
      claro: `<div class="grupos">${porSitio(enLado(null), (p) => fila(p, caduca(p), "", "corta"))}</div>`,
    });
  },

  sistema: () => muestrario(),
};

function foto() {
  const t = STOKY.ticket;
  return `<figure class="papel"><figcaption>Foto del ticket</figcaption>
    <p><b>${t.tienda.toUpperCase()}</b><br/>${t.fecha}</p>
    <dl>${casa.ticket.map((l) => `<div${pendienteTicket(l) ? ' class="duda"' : ""}><dt>${esc(l.leido)}</dt><dd>${esc(l.precio)}</dd></div>`).join("")}
    <div class="suma"><dt>TOTAL</dt><dd>${t.total}</dd></div></dl></figure>`;
}

/* What opens over a screen: a product, the photo, or the account. */
const DIALOGOS = {
  ficha({ id }) {
    const p = producto(id);
    const mejor = STOKY.lista.items.find((i) => i.id === id)?.mejor;
    const historia = id === "leche" ? STOKY.precioLeche : null;
    const tope = historia && Math.max(...historia.map((h) => h.precio));
    const minimo = historia && Math.min(...historia.map((h) => h.precio));
    const euros = (n) =>
      n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
    return {
      titulo: p.nombre,
      cuerpo: `<p>${esc([p.marca, p.categoria].filter(Boolean).join(", "))}</p>
        <div class="resumen ${lado(p) ? "pide-algo" : ""}">${pide(p)}</div>
        <dl class="datos">
          <div><dt>Cuánto hay, en ${esc(p.unidades)}</dt><dd>${marcador(p)}</dd></div>
          <div><dt>Cuánto debería haber</dt><dd>${marcador(p, "minimo")}</dd></div>
          <div><dt>Dónde está</dt><dd>${esc(p.ubicacion)}</dd></div>
          <div><dt>Caducidad</dt><dd>${esc(caduca(p))}</dd></div>
          <div><dt>Mejor precio</dt><dd>${mejor ? `${esc(mejor.precio)}, ${esc(mejor.tienda)}` : "Sin precios todavía"}</dd></div>
        </dl>
        ${
          historia
            ? `<table class="precios"><caption>Lo que ha costado el litro</caption><thead><tr><th scope="col">Mes</th><th scope="col">Tienda</th><th scope="col">Precio</th></tr></thead><tbody>${historia
                .map(
                  (h) =>
                    `<tr class="${h.precio === minimo ? "mejor" : ""}"><td>${h.mes}</td><td>${h.tienda}${h.precio === minimo ? ", el mejor" : ""}</td><td><i style="--largo:${((h.precio / tope) * 100).toFixed(0)}%"></i>${euros(h.precio)}</td></tr>`,
                )
                .join("")}</tbody></table>`
            : ""
        }
        ${apuntar(p)}`,
    };
  },
  foto: () => ({ titulo: `Ticket de ${STOKY.ticket.tienda}`, cuerpo: foto() }),
  cuenta: () => ({
    titulo: STOKY.persona.nombre,
    cuerpo: `<p>${esc(STOKY.hogar)}</p>
      <nav class="enlaces" aria-label="Más sitios"><a class="boton" href="#cocina">${icono("cocina")}Pantalla de cocina</a><a class="boton" href="#sistema">Muestrario del sistema</a></nav>
      <h3>Apariencia</h3>${apariencia()}`,
  }),
};
/* The specimen sheet, drawn on the same floor as everything else. */
const luz = (rgb) =>
  rgb
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
/** The ratio between two tokens as the browser resolves them right now. */
function razon(a, b) {
  const estilo = getComputedStyle(document.documentElement);
  const [x, y] = [a, b]
    .map((t) => estilo.getPropertyValue(`--${t}`).trim())
    .map((h) =>
      luz([1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16))),
    )
    .sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
const TINTAS = [
  ["raya", "pintado", "Texto y líneas en el lado pintado", 7],
  ["pelota", "pintado", "El tiempo: lo que hay que comer antes", 7],
  ["sobre-raya", "raya", "Botón lleno en el lado pintado", 7],
  ["tinta", "claro", "Texto en el lado claro", 7],
  ["tinta-suave", "claro", "Datos secundarios", 7],
  ["borde", "claro", "Bordes de lo que se puede tocar", 3],
  ["raya", "pintado", "Bordes en el lado pintado", 3],
];

function muestrario() {
  const { paleta, tipografia } = Ajustes.estado;
  const nombreDe = (lista, id) => lista.find((x) => x.id === id).nombre;
  const p = producto("leche");
  return `<div class="muestrario">
    <div class="pintado"><i class="piso" aria-hidden="true"></i>
      ${cabeza("Una sola línea", `<p class="bajo">En el lado pintado está lo que pide algo; en el claro, lo que está en orden. Al resolver una cosa, cruza. Cuanto más color hay en la pantalla, más queda por hacer.</p>`)}
      <section class="demo" aria-labelledby="mov"><h2 id="mov">El movimiento</h2>
        <p>Es uno solo: la cosa cruza y la línea va a su encuentro. Espera a que el pulgar descanse, para no poner otra cosa debajo.</p>
        ${boton("Ver cómo cruza", "demo", "", { clase: "lleno" })}
      </section>
      <div id="demo" class="demo-pista" aria-hidden="true">
        <div class="arriba"><span class="ficha-demo" style="view-transition-name:demo-a">Leche</span><span class="ficha-demo" style="view-transition-name:demo-b">Café</span></div>
        <div class="medio" style="view-transition-name:demo-l"><b class="antes">2</b><b class="luego">1</b></div>
        <div class="abajo"><span class="ficha-demo" style="view-transition-name:demo-c">Arroz</span></div>
      </div>
    </div>
    <div class="claro">
      <section><h2>Suelo, luz y letra</h2>${apariencia()}</section>
      <section><h2>Tintas: ${esc(nombreDe(Ajustes.sistema.paletas, paleta))}</h2>
        <p>Medidas ahora mismo, en esta pantalla y con esta luz.</p>
        <ul class="tintas">${TINTAS.map(([a, b, uso, pide]) => {
          const r = razon(a, b);
          return `<li><span class="muestra" style="background:var(--${b});color:var(--${a})" aria-hidden="true"><i></i></span><span><b>${uso}</b><br/>${r.toLocaleString("es-ES", { maximumFractionDigits: 1 })} a 1, ${r >= pide ? "cumple" : "NO cumple"} el ${pide} a 1</span></li>`;
        }).join("")}</ul></section>
      <section><h2>Letra: ${esc(nombreDe(Ajustes.sistema.tipografias, tipografia))}</h2>
        <p class="t-titulo">Aceite de oliva</p><p>Título, ancho y pesado, como lo que se pinta en un suelo.</p>
        <p class="t-nombre">Lomos de merluza</p><p>Nombre de una cosa. Nunca se corta: pasa a la línea siguiente.</p>
        <p class="t-cifras">0,6 2 24 10</p><p>Cifras, siempre del mismo ancho para que no bailen al cambiar.</p></section>
      <section><h2>Formas</h2>
        <ul class="formas">
          <li><svg viewBox="0 0 120 80" aria-hidden="true"><path class="f-pintado" d="M0 0h120v36H0z"/><path class="f-pintado" d="M34 36a26 26 0 0 0 52 0z"/><path class="f-raya" d="M0 36h120"/></svg><span><b>La línea y su círculo.</b> El número dice cuánto queda en el lado pintado.</span></li>
          <li>${icono("tiempo")}<span><b>El color de la pelota y un reloj: tiempo.</b> En un polideportivo cada deporte pinta sus líneas de un color. Aquí hay dos juegos sobre el mismo suelo, y este es el de la caducidad.</span></li>
          <li>${icono("cantidad")}<span><b>Blanco y nivel: cantidad.</b> Queda poco o no queda.</span></li>
        </ul></section>
      <section class="piezas"><h2>Piezas y estados</h2>
        <h3>Marcador</h3><p>Una pista en pequeño: menos a un lado, más al otro.</p>${marcador(p)}
        <h3>Botones</h3><div class="botones">${boton("Guardar en casa", "nada", "1", { clase: "lleno" })}${boton("Corregir", "nada", "2")}${boton(`${icono("hecho")}En la lista`, "nada", "3", { clase: "puesto" })}${boton("Sin acabar", "nada", "4", { extra: "disabled" })}</div>
        <h3>Foco</h3><p>Doble anillo, para que se vea sobre los dos suelos.</p><div class="botones">${boton("Así se ve", "nada", "5", { clase: "lleno con-foco" })}</div>
      </section>
    </div>
  </div>`;
}
const $ = (s) => document.querySelector(s);
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const DESTINOS = [
  ["inicio", "Inicio", "casa", "por atender"],
  ["inventario", "Inventario"],
  ["compra", "Compra", "compra", "por coger"],
  ["ticket", "Ticket", "ticket", "por resolver"],
  ["cocina", "Cocina"],
];

function barra() {
  const enlaces = DESTINOS.map(([id, texto, que, resto]) => {
    const n = que ? pendientes[que]() : 0;
    return `<a href="#${id}" class="ir-${id}" data-foco="ir-${id}" ${vista.pantalla === id ? 'aria-current="page"' : ""}><span class="signo">${icono(id)}${n ? `<b>${n}</b>` : ""}</span><span>${n ? `<span class="oculto">${n} ${resto} en </span>` : ""}${texto}</span></a>`;
  }).join("");
  return `<nav aria-label="Principal">${enlaces}</nav>${deshacer()}
    <button type="button" class="cuenta" data-a="cuenta" data-foco="cuenta" aria-label="Cuenta de ${STOKY.persona.nombre}: ajustes y apariencia">${STOKY.persona.inicial}</button>`;
}

const visible = (s) =>
  [...document.querySelectorAll(s)].find((el) => el.checkVisibility());

/** Draws everything again and leaves the focus and the caret where they were. */
function pintar() {
  const activo = document.activeElement;
  const foco = activo?.dataset?.foco;
  const enDialogo = $("#ficha").contains(activo);
  const cursor = activo?.selectionStart;
  $("#barra").innerHTML = barra();
  $("#contenido").innerHTML = PANTALLAS[vista.pantalla]();
  const d = vista.dialogo && DIALOGOS[vista.dialogo.tipo](vista.dialogo);
  if (d)
    $("#ficha").innerHTML =
      `<div class="caja"><div class="tapa"><h2 id="ficha-titulo">${esc(d.titulo)}</h2>${boton(icono("cerrar"), "cerrar", "", { nombre: "Cerrar", clase: "redondo" })}</div>${d.cuerpo}</div>`;
  if (!foco) return;
  const raiz = enDialogo ? $("#ficha") : document;
  const otra = raiz.querySelector(`[data-foco="${CSS.escape(foco)}"]`);
  // At zero the minus switches off: the plus beside it is the nearest thing.
  const destino = otra?.disabled
    ? otra.parentElement.querySelector(":enabled")
    : otra;
  (
    destino ??
    (enDialogo
      ? $("#ficha .redondo")
      : (visible('[data-a="deshacer"]') ?? $("h1")))
  )?.focus({ preventScroll: true });
  if (
    otra &&
    typeof cursor === "number" &&
    otra.type !== "radio" &&
    otra.type !== "checkbox"
  )
    otra.setSelectionRange?.(cursor, cursor);
}

/** The one movement: things cross the line, and the line moves to meet them. */
function cruzar(despues) {
  const hacer = () => {
    pintar();
    despues?.();
  };
  // Moving pieces are drawn above everything, an open dialog included.
  if (!document.startViewTransition || quieto.matches || $("#ficha").open)
    return hacer();
  document.startViewTransition(hacer);
}

let reposo;
function cambiar(aviso, deshacible) {
  const antes = structuredClone(casa);
  deshacible.hacer();
  if (deshacible.texto) {
    clearTimeout(vista.deshacer?.reloj);
    vista.deshacer = {
      texto: deshacible.texto,
      antes,
      reloj: setTimeout(function acabar() {
        // Somebody on the button is still deciding.
        if (
          document.activeElement?.matches('[data-a="deshacer"]:focus-visible')
        ) {
          vista.deshacer.reloj = setTimeout(acabar, 4000);
          return;
        }
        vista.deshacer = null;
        pintar();
      }, 12000),
    };
  }
  pintar();
  $("#aviso").textContent = aviso;
  // Nothing crosses until the thumb has rested.
  clearTimeout(reposo);
  reposo = setTimeout(() => {
    asentar();
    cruzar();
  }, 1100);
}

const redondo = (n) => Math.max(0, Math.round(n * 10) / 10);
const dice = (p) => `${p.nombre}. ${existencias(p)}`;

function sumarCampo(id, que, signo) {
  const p = producto(id);
  const salto = que === "stock" ? paso(p) : 1;
  cambiar("", {
    hacer() {
      p[que] = redondo((p[que] ?? 0) + signo * salto);
      if (que === "minimo" && p.minimo === 0) p.minimo = null;
    },
  });
  $("#aviso").textContent = dice(p);
}

function entrar(nombreProducto, n, sitio) {
  const p = casa.productos.find((x) => x.nombre === nombreProducto);
  if (p) p.stock = redondo(p.stock + n);
  else
    casa.productos.push({
      id: `nuevo-${casa.productos.length}`,
      nombre: nombreProducto,
      marca: null,
      categoria: "Sin categoría",
      ubicacion: sitio ?? "Despensa",
      stock: n,
      minimo: null,
      unidad: "unidad",
      unidades: "unidades",
      caducaEn: null,
    });
}

function apuntarNuevo(texto) {
  const p = casa.productos.find(
    (x) => x.nombre.toLowerCase() === texto.toLowerCase(),
  );
  if (casa.lista.some((i) => i.nombre.toLowerCase() === texto.toLowerCase())) {
    $("#aviso").textContent = `${texto} ya estaba en la lista`;
    return;
  }
  cambiar(`${texto}, a la lista`, {
    texto: `${texto}, a la lista`,
    hacer: () => {
      casa.lista.push(nuevoItem(p, texto));
      asentar();
    },
  });
}
const nuevoItem = (p, texto) => ({
  id: p?.id ?? `apuntado-${casa.lista.length}`,
  nombre: texto,
  cantidad: p
    ? cantidad(Math.max(1, (p.minimo ?? 0) - p.stock), p)
    : "1 unidad",
  tienda: null,
  casa: "No está en el inventario",
  mejor: null,
  comprado: false,
});

function abrir(tipo, id) {
  vista.dialogo = { tipo, id };
  pintar();
  const d = $("#ficha");
  d.dataset.vuelta = document.activeElement?.dataset?.foco ?? "";
  if (!d.open) d.showModal();
}

const ACCIONES = {
  "stock-menos": (id) => sumarCampo(id, "stock", -1),
  "stock-mas": (id) => sumarCampo(id, "stock", 1),
  "minimo-menos": (id) => sumarCampo(id, "minimo", -1),
  "minimo-mas": (id) => sumarCampo(id, "minimo", 1),
  usar(id) {
    const p = producto(id);
    const queda = p.stock <= 1 ? 0 : redondo(p.stock - 1);
    const texto =
      queda === 0
        ? `${p.nombre}: gastado`
        : `${p.nombre}: quedan ${numero(queda)}`;
    cambiar(texto, { texto, hacer: () => (p.stock = queda) });
  },
  lista(id) {
    const p = producto(id);
    const esta = enLista(id);
    const texto = `${p.nombre}, ${esta ? "fuera de la lista" : "a la lista"}`;
    cambiar(texto, {
      texto,
      hacer() {
        if (esta) casa.lista = casa.lista.filter((i) => i !== esta);
        else casa.lista.push(nuevoItem(p, p.nombre));
      },
    });
  },
  coger(id) {
    const i = enLista(id);
    const texto = `${i.nombre}, ${i.comprado ? "otra vez por coger" : "al carro"}`;
    cambiar(texto, { texto, hacer: () => (i.comprado = !i.comprado) });
  },
  "guardar-compra"() {
    const n = pendientesCarro().length;
    const texto = `${n} ${n === 1 ? "cosa guardada" : "cosas guardadas"} en casa`;
    cambiar(texto, {
      texto,
      hacer() {
        for (const i of pendientesCarro())
          entrar(i.nombre, Number.parseFloat(i.cantidad.replace(",", ".")));
        casa.lista = casa.lista.filter((i) => !i.comprado);
      },
    });
  },
  elegir(id) {
    const [k, que] = id.split("|");
    resolver(k, que);
  },
  crear(id) {
    const [k, sitio] = id.split("|");
    resolver(k, casa.ticket[k].nombre, sitio);
  },
  corregir(k) {
    vista.editando = vista.editando === Number(k) ? null : Number(k);
    pintar();
    $('[data-foco="corregir-nombre"]')?.focus();
  },
  "guardar-ticket"() {
    cambiar("Ticket guardado en casa", {
      texto: "Ticket guardado en casa",
      hacer() {
        for (const l of casa.ticket)
          entrar(l.producto, unidadesLeidas(l), l.sitio);
        casa.guardado = true;
      },
    });
  },
  deshacer() {
    clearTimeout(vista.deshacer.reloj);
    clearTimeout(reposo);
    Object.assign(casa, vista.deshacer.antes);
    vista.deshacer = null;
    asentar();
    $("#aviso").textContent = "Deshecho";
    cruzar();
  },
  sitio(u) {
    vista.sitio = vista.sitio === u ? null : u;
    vista.parte = null;
    cruzar();
  },
  "apuntar-busca"() {
    const texto = vista.busca.trim();
    vista.busca = "";
    apuntarNuevo(texto[0].toUpperCase() + texto.slice(1));
  },
  claro() {
    $("#claro").focus({ preventScroll: true });
    const alto = $(".linea").offsetHeight;
    window.scrollTo({
      top: $("#claro").getBoundingClientRect().top + scrollY - alto,
      behavior: quieto.matches ? "auto" : "smooth",
    });
  },
  ficha: (id) => abrir("ficha", id),
  foto: () => abrir("foto"),
  cuenta: () => abrir("cuenta"),
  cerrar: () => $("#ficha").close(),
  demo() {
    const caja = $("#demo");
    const mover = () => caja.classList.toggle("cruzada");
    if (!document.startViewTransition || quieto.matches) mover();
    else document.startViewTransition(mover);
  },
};
const pendientesCarro = () => casa.lista.filter((i) => i.comprado);
function resolver(k, que, sitio) {
  const l = casa.ticket[k];
  const texto = `${l.nombre}: ${sitio ? `nuevo, en ${sitio}` : que}`;
  cambiar(texto, {
    texto,
    hacer: () =>
      Object.assign(l, { estado: "confirmado", producto: que, sitio }),
  });
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (b) ACCIONES[b.dataset.a]?.(b.dataset.id);
  else if (e.target.id === "ficha" || e.target.closest("#ficha a"))
    $("#ficha").close();
});
document.addEventListener("input", (e) => {
  if (e.target.dataset.campo === "busca") {
    vista.busca = e.target.value;
    pintar();
  }
  const { ajuste } = e.target.dataset;
  if (ajuste) Ajustes.aplicar({ [ajuste]: e.target.value });
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const datos = new FormData(e.target);
  if (e.target.dataset.form === "apuntar") {
    e.target.reset();
    apuntarNuevo(datos.get("nombre").trim());
    return;
  }
  const l = casa.ticket[e.target.dataset.k];
  vista.editando = null;
  const que = datos.get("producto");
  cambiar(`${datos.get("nombre")}, corregido`, {
    texto: `${datos.get("nombre")}, corregido`,
    hacer: () =>
      Object.assign(l, {
        nombre: datos.get("nombre"),
        precio: datos.get("precio"),
        producto: que || undefined,
        estado: que ? "confirmado" : l.candidatos ? "elegir" : "nuevo",
      }),
  });
});
document.addEventListener("ajustes", pintar);
$("#ficha").addEventListener("close", () => {
  vista.dialogo = null;
  const v = $("#ficha").dataset.vuelta;
  if (v) $(`[data-foco="${CSS.escape(v)}"]`)?.focus();
});

function ir() {
  const id = location.hash.slice(1);
  if (!PANTALLAS[id] && location.hash) return;
  const primera = !$("#contenido").innerHTML;
  vista.pantalla = id || "inicio";
  vista.editando = null;
  asentar();
  document.title = `${DESTINOS.find((d) => d[0] === id)?.[1] ?? (id === "sistema" ? "Muestrario" : "Inicio")}, Pista`;
  if (primera) return pintar();
  cruzar(() => {
    window.scrollTo(0, 0);
    $("h1").focus({ preventScroll: true });
  });
}
window.addEventListener("hashchange", ir);
ir();
