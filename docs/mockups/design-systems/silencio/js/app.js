/* What a thing says about itself, and the parts every screen is set with. */
const S = window.STOKY;
const numero = (n) =>
  n.toLocaleString("es-ES", { maximumFractionDigits: 2, useGrouping: false });
/** A number and its unit never part at the end of a line. */
const junto = (texto) => texto.replace(" ", "\u00a0");
const plural = (n, uno, varios) =>
  `${numero(n)}\u00a0${n === 1 ? uno : varios}`;
const cantidad = (p, n = p.stock) => plural(n, p.unidad, p.unidades);
const producto = (id) => S.productos.find((p) => p.id === id);
const escapar = (texto) =>
  texto.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/* Units in words, as somebody would say them: "2 litros", "0,85 € el litro".
   And how much a tap adds: a thing kept in tenths is counted in tenths. */
const UNIDADES = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
const CADA = {
  L: "el litro",
  kg: "el kilo",
  paquete: "el paquete",
  botella: "la botella",
  caja: "la caja",
  lata: "la lata",
};
const MESES = { oct: "octubre", nov: "noviembre", dic: "diciembre" };
const enPalabras = (texto) =>
  texto
    .replace(/\/(\S+)/, (_, u) => ` ${CADA[u] ?? `por ${u}`}`)
    .replace(
      /(\S+) (L|kg)$/,
      (_, n, u) => `${n} ${UNIDADES[u][n === "1" ? 0 : 1]}`,
    );
for (const p of S.productos) {
  p.salto = Number.isInteger(p.stock) ? 1 : 0.1;
  [p.unidad, p.unidades] = UNIDADES[p.unidad] ?? [p.unidad, p.unidades];
}
for (const i of S.lista.items) {
  i.cantidad = enPalabras(i.cantidad);
  i.casa = enPalabras(i.casa);
  if (i.mejor) i.mejor.precio = enPalabras(i.mejor.precio);
}

/* Why a thing asks for something, in the order it is told. "ya": three days
   or less, which is also what the kitchen calls "Usar ya". */
const PASOS = ["nada", "falta", "ya", "bien"];
const enDias = (p, dias) =>
  p.stock > 0 && p.caducaEn !== null && p.caducaEn <= dias;
function paso(p) {
  if (p.stock === 0) return "nada";
  if (p.minimo !== null && p.stock < p.minimo) return "falta";
  return enDias(p, 3) ? "ya" : "bien";
}
const porPaso = (a, b) =>
  PASOS.indexOf(paso(a)) - PASOS.indexOf(paso(b)) ||
  (a.caducaEn ?? 1e4) - (b.caducaEn ?? 1e4);

function caducidad(p) {
  const d = p.caducaEn;
  if (d === null || p.stock === 0) return "";
  if (d < 0) return d === -1 ? "Caducó ayer" : `Caducó hace ${-d} días`;
  if (d === 0) return "Caduca hoy";
  if (d === 1) return "Caduca mañana";
  if (d <= 60) return `Caduca en ${d} días`;
  return `Caduca en ${Math.round(d / 30)} meses`;
}
/* The marks. How much there is: "agotado", a band; "falta", a line with gaps.
   The date: "caducado", a band; "ya", a whole line, which is also what has to
   be put right now. In italics, what can wait. */
const marca = (que, texto) => `<mark class="${que}">${texto}</mark>`;
const luego = (texto) => texto && `<i>${texto}</i>`;
/** Said in pieces: air between them for the eye, a stop for the ear. */
const piezas = (...partes) =>
  partes
    .filter(Boolean)
    .map((parte) => `<span>${parte}</span>`)
    .join('<span class="oculto">. </span>');
const vence = (p) => {
  if (enDias(p, -1)) return marca("caducado", caducidad(p));
  if (enDias(p, 3)) return marca("ya", caducidad(p));
  return enDias(p, 7) ? caducidad(p) : "";
};
const estado = (p) =>
  ({
    nada: marca("agotado", "Sin stock"),
    falta: marca("falta", "Queda poco"),
    bien: "Correcto",
  })[paso(p)] ?? "";
const dicho = (p) => piezas(estado(p), vence(p));
/** What somebody looking the product up came to read. */
function detalle(p) {
  const mejor = S.lista.items.find((i) => i.id === p.id)?.mejor;
  return luego(
    [
      p.ubicacion,
      p.marca,
      p.minimo === null
        ? "Sin mínimo fijado"
        : p.stock < p.minimo
          ? ""
          : `Mínimo ${cantidad(p, p.minimo)}`,
      enDias(p, 7) ? "" : caducidad(p),
      mejor ? `Mejor precio, ${junto(mejor.precio)} en ${mejor.tienda}` : "",
    ]
      .filter(Boolean)
      .join(". "),
  );
}
/** Short of the minimum, the amount says how short. */
const enCasa = (p) =>
  p.minimo !== null && p.stock < p.minimo
    ? `${numero(p.stock)} de ${cantidad(p, p.minimo)}`
    : cantidad(p);

const euros = (n) =>
  `${n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

/* Drawn here: one weight, square ends, the stroke of the bold. */
const DIBUJOS = {
  menos: "M3 10h14",
  mas: "M3 10h14M10 3v14",
  hecho: "M4 10.5l4 4 8-9",
  abrir: "M5 8l5 5 5-5",
};
const icono = (que) =>
  `<svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><path d="${DIBUJOS[que]}"/></svg>`;

const boton = (texto, atributos = "", clase = "") =>
  `<button type="button" class="boton ${clase}" ${atributos}>${texto}</button>`;
const rotulo = (texto, nivel = 3) =>
  `<h${nivel} class="nombre">${escapar(texto)}</h${nivel}>`;
/** The first group follows the title, which says the same: only heard, until
    there are two columns and each needs its own. */
const grupo = (titulo, contenido, primero = false) =>
  `<section class="grupo"><h2${primero ? ' class="primero"' : ""}>${titulo}</h2>${contenido}</section>`;
const cosas = (filas, clase = "") =>
  `<ul role="list" class="cosas ${clase}">${filas.join("")}</ul>`;

/** A name is bold while the thing asks for something, and only then. */
const sereno = (si) => (si ? ' class="sereno"' : "");
function contador(p) {
  return `<div class="cuanto" role="group" aria-label="Cantidad de ${p.nombre}">
    <button type="button" data-suma="-1" aria-label="Quitar ${cantidad(p, p.salto)} de ${p.nombre}" aria-disabled="${p.stock === 0}">${icono("menos")}</button>
    <span data-cantidad>${enCasa(p)}</span>
    <button type="button" data-suma="1" aria-label="Añadir ${cantidad(p, p.salto)} de ${p.nombre}">${icono("mas")}</button>
  </div>`;
}
const existencia = (p, entera = false) =>
  `<li data-id="${p.id}"${sereno(paso(p) === "bien")}>${rotulo(p.nombre)}<p class="dicho">${dicho(p)}</p>${contador(p)}${entera ? `<p class="detalle">${detalle(p)}</p>` : ""}</li>`;

const desplegable = (etiqueta, id, opciones, elegida, clase = "") =>
  `<div class="campo ${clase}"><select id="${id}" ${etiqueta ? `aria-label="${etiqueta}"` : ""}>${opciones
    .map(
      ([valor, texto]) =>
        `<option value="${valor}"${valor === elegida ? " selected" : ""}>${texto}</option>`,
    )
    .join("")}</select>${icono("abrir")}</div>`;
const apartado = (id, etiqueta, control, ayuda = "") =>
  `<div class="apartado"><label for="${id}">${etiqueta}</label>${control}${ayuda && `<p id="${id}-ayuda">${ayuda}</p>`}</div>`;
const entrada = (id, atributos = "") =>
  `<div class="campo"><input id="${id}" aria-describedby="${id}-ayuda" ${atributos}></div>`;

/* Theme, palette and typeface, in the system's own controls. */
function apariencia(prefijo) {
  const { estado: actual, sistema } = window.Ajustes;
  const juego = (que, titulo, opciones) =>
    `<fieldset><legend>${titulo}</legend><div class="opciones">${opciones
      .map(
        ([id, contenido]) =>
          `<label class="boton opcion"><input type="radio" name="${prefijo}-${que}" data-ajuste="${que}" value="${id}"${actual[que] === id ? " checked" : ""}>${contenido}<span class="elegida">${icono("hecho")}</span></label>`,
      )
      .join("")}</div></fieldset>`;
  return [
    juego("tema", "Tema", [
      ["sistema", "El del dispositivo"],
      ["light", "Claro"],
      ["dark", "Oscuro"],
    ]),
    juego(
      "paleta",
      "Paleta",
      sistema.paletas.map((p) => [
        p.id,
        `<span aria-hidden="true">${papeles(p, () => "a<i></i><i></i>")}</span>${p.nombre}`,
      ]),
    ),
    juego(
      "tipografia",
      "Tipografía",
      sistema.tipografias.map((t) => [
        t.id,
        `<span class="muestra-${t.id}">${t.nombre}</span>`,
      ]),
    ),
  ].join("");
}
/** A palette by day and by night, each half in its own tokens. */
function papeles({ id }, contenido) {
  const mitad = (tema) =>
    `<span data-paleta="${id}" data-theme="${tema}">${contenido(tema)}</span>`;
  return `<span class="par">${mitad("light")}${mitad("dark")}</span>`;
}

/* The screens. Each returns its title, its one main action and its contents. */
let busca = "";
/** What was in the cart when the list was opened. Nothing changes place while
    somebody looks at it: what is ticked now moves the next time. */
let enCarro = new Set();

const alfabeto = (a, b) => a.nombre.localeCompare(b.nombre, "es");
const minusculas = (t) =>
  t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function encontrados() {
  const palabras = minusculas(busca).split(/\s+/).filter(Boolean);
  return S.productos
    .filter((p) => {
      const texto = minusculas(
        [p.nombre, p.marca, p.ubicacion, p.categoria].join(" "),
      );
      return palabras.every((palabra) => texto.includes(palabra));
    })
    .sort(alfabeto);
}
function resultados() {
  const lista = encontrados();
  return lista.length
    ? cosas(
        lista.map((p) => existencia(p, true)),
        "seguidas",
      )
    : `<p>Ningún producto coincide con «${escapar(busca)}». Prueba con otras palabras.</p>`;
}

const PANTALLAS = {
  /** What is missing, what will not keep, and then what is fine. */
  inicio() {
    const todos = [...S.productos].sort(porPaso);
    const de = (...pasos) =>
      todos.filter((p) => pasos.includes(paso(p))).map((p) => existencia(p));
    const falta = de("nada", "falta");
    const ya = de("ya");
    const bien = de("bien");
    const resto = `<div class="grupo">${ya.length ? grupo("Usar ya", cosas(ya)) : ""}${bien.length ? grupo("Lo demás está bien", cosas(bien)) : ""}</div>`;
    return {
      nombre: "Casa",
      titulo: falta.length
        ? `${falta.length === 1 ? "Falta 1 cosa" : `Faltan ${falta.length} cosas`}`
        : "No falta nada",
      nota: ya.length ? `y ${ya.length} que usar ya` : "",
      accion: ["Añadir", "anadir", "Añadir stock"],
      html: falta.length
        ? `<div class="dos">${grupo("Se está acabando", cosas(falta), true)}${resto}</div>`
        : `<div class="silencio"></div>${resto}`,
    };
  },

  /** The house from A to Z, everything about each thing, and a field. */
  inventario() {
    return {
      nombre: "Buscar",
      titulo: "",
      accion: ["Añadir", "anadir", "Añadir stock"],
      html: `<div class="campo busca" role="search"><label for="buscar">Buscar</label><input id="buscar" type="search" autocomplete="off" value="${escapar(busca)}"></div><section class="grupo"><h2 class="oculto">Productos, de la A a la Z</h2><div id="resultados">${resultados()}</div></section>`,
    };
  },

  compra() {
    const { items, nombre: lista } = S.lista;
    const urgencia = ({ id }) => {
      const p = producto(id);
      return PASOS.indexOf(p ? paso(p) : "bien");
    };
    /** Only what has run out at home is marked: the rest can be read. */
    const razones = ({ id, casa, mejor, comprado }) => {
      const agotado = producto(id)?.stock === 0;
      const resto = [
        agotado ? "" : casa.replace(":", ","),
        mejor ? `Mejor precio, ${junto(mejor.precio)} en ${mejor.tienda}` : "",
      ].filter(Boolean);
      return [
        agotado && !comprado && marca("agotado", "Nada en casa"),
        luego(resto.join(". ")),
      ];
    };
    const fila = (i) =>
      `<li data-id="${i.id}"${sereno(i.comprado)}><label><input type="checkbox" data-compra="${i.id}" aria-labelledby="n-${i.id}" aria-describedby="d-${i.id}"${i.comprado ? " checked" : ""}>
        <span class="nombre" id="n-${i.id}">${i.nombre}</span>
        <span class="dicho" id="d-${i.id}">${enCarro.has(i.id) ? i.cantidad : piezas(junto(i.cantidad), ...razones(i))}</span><span class="casilla">${icono("hecho")}</span></label></li>`;
    const faltan = items
      .filter((i) => !enCarro.has(i.id))
      .sort((a, b) => urgencia(a) - urgencia(b));
    const carro = items.filter((i) => enCarro.has(i.id));
    return {
      nombre: "Compra",
      titulo: lista,
      nota: `${items.filter((i) => i.comprado).length} de ${items.length} comprados`,
      accion: ["Escanear", "escanear"],
      html: `<div class="dos">${
        faltan.length
          ? grupo("Para comprar", cosas(faltan.map(fila), "compra"), true)
          : '<p class="grupo silencio">Ya lo llevas todo.</p>'
      }${carro.length ? grupo("En el carro", cosas(carro.map(fila), "compra")) : ""}</div>`,
    };
  },

  ticket() {
    const t = S.ticket;
    const espera = (l) => l.estado === "elegir" || l.estado === "nuevo";
    const abiertas = t.lineas.filter(espera).length;
    const fila = (l, n) => {
      const corregir = boton(
        "Corregir",
        `data-abrir="corregir" data-linea="${n}" aria-label="Corregir la línea «${escapar(l.nombre)}»"`,
      );
      const elegir = {
        elegir: () =>
          l.candidatos
            .map((c) =>
              boton(
                c,
                `data-linea="${n}" data-elige="${c}" aria-label="${c}: es lo que pone en «${escapar(l.nombre)}»"`,
              ),
            )
            .join(""),
        nuevo: () =>
          boton(
            "Crear producto",
            `data-linea="${n}" data-crea aria-label="Crear producto: «${escapar(l.nombre)}»"`,
          ),
      }[l.estado];
      const texto = {
        confirmado: () => luego(`Confirmado: ${escapar(l.producto)}`),
        auto: () => luego(`Automático: ${escapar(l.producto)}`),
        elegir: () => marca("falta", "¿Cuál de estos productos es?"),
        nuevo: () => marca("falta", "No está en tus productos"),
      }[l.estado]();
      return `<li${sereno(!espera(l))}>${rotulo(l.nombre, 2)}<p class="precio">${l.precio}</p><p class="detalle">${texto}</p><div class="botones">${elegir?.() ?? ""}${corregir}</div></li>`;
    };
    return {
      nombre: "Tickets",
      titulo: t.tienda,
      nota: `${t.fecha}. Importe total, ${junto(t.total)}.<br>${
        t.aplicado
          ? "Este ticket ya está en el inventario."
          : abiertas
            ? `${plural(abiertas, "producto pendiente", "productos pendientes")} de revisión.`
            : "Todo revisado: ya puedes añadirlo al inventario."
      }`,
      accion: t.aplicado
        ? undefined
        : ["Añadir", "aplicar", "Añadir al inventario"],
      html: `<div class="foto">${boton("Ver la foto del ticket", 'data-abrir="foto"')}</div><div class="dos"><div class="grupo">${cosas(t.lineas.map(fila), "ticket")}</div><section class="grupo leido"><h2>Lo que pone en el ticket</h2>${leido()}</section></div>`,
    };
  },

  cocina() {
    const caducan = S.productos
      .filter((p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7)
      .sort((a, b) => a.caducaEn - b.caducaEn);
    const usar = (p) => {
      const uso = cantidad(p, Math.min(1, p.stock));
      return `<li data-id="${p.id}"${sereno(paso(p) === "bien")}>${rotulo(p.nombre)}<p class="dicho">${piezas(vence(p), `${p.stock === 1 ? "Queda" : "Quedan"} ${cantidad(p)}`)}</p>${boton(`He usado ${uso}`, `data-usa="${p.id}" aria-label="He usado ${uso} de «${p.nombre}»"`)}</li>`;
    };
    const enLista = (p) => S.lista.items.find((i) => i.id === p.id);
    const falta = S.productos
      .filter((p) => ["nada", "falta"].includes(paso(p)))
      .sort(porPaso)
      .map(
        (p) =>
          `<li data-id="${p.id}">${rotulo(p.nombre)}<p class="dicho">${piezas(estado(p), p.stock > 0 && enCasa(p))}</p>${
            enLista(p)
              ? `<p class="lista">${luego(`${enLista(p).comprado ? "En el carro" : "Ya en la lista"}: ${enLista(p).cantidad}`)}</p>`
              : boton(
                  "Añadir a la lista",
                  `data-apunta="${p.id}" aria-label="Añadir a la lista: «${p.nombre}»"`,
                )
          }</li>`,
      );
    const ya = caducan.filter((p) => p.caducaEn <= 3).map(usar);
    const semana = caducan.filter((p) => p.caducaEn > 3).map(usar);
    return {
      nombre: "Cocina",
      titulo: "Cocina",
      nota: `Actualizado a las ${S.hoy.hora}`,
      clase: "cocina",
      html: `<div class="dos"><div class="grupo">${grupo("Usar ya", ya.length ? cosas(ya) : "<p>No hay nada a punto de caducar.</p>")}${grupo("Esta semana", semana.length ? cosas(semana) : "<p>Nada más caduca esta semana.</p>")}</div>
        ${grupo("Se está acabando", falta.length ? cosas(falta) : "<p>No falta nada.</p>")}</div>`,
    };
  },

  sistema() {
    const { sistema, estado: actual } = window.Ajustes;
    const parte = (titulo, contenido) =>
      `<section><h2>${titulo}</h2>${contenido}</section>`;
    const tintas = (p) => {
      const m = p.muestra;
      const cuenta = ([papel, tinta, cantidadC, fechaC]) =>
        `papel ${papel}; tinta ${tinta}, ${contraste(papel, tinta)}; cantidad ${cantidadC} y fecha ${fechaC}, ${contraste(papel, cantidadC)} y ${contraste(papel, fechaC)} sobre el papel y más de 7:1 bajo las letras de una banda`;
      const dia = (tema) =>
        `<span>${tema === "light" ? "Día" : "Noche"}</span><span>${marca("agotado", "Sin stock")}</span><span>${marca("falta", "Queda poco")}</span><span>${marca("caducado", "Caducó ayer")}</span><span>${marca("ya", "Caduca hoy")}</span>`;
      return `<li>${papeles(p, dia)}<p><strong>${p.nombre}${p.id === actual.paleta ? ", la elegida" : ""}</strong></p><p>De día, ${cuenta(m.slice(0, 4))}.</p><p>De noche, ${cuenta(m.slice(4))}.</p></li>`;
    };
    const muestra = (marcado, significa) =>
      `<li><p>${marcado}</p><p>${significa}</p></li>`;
    const precios = S.precioLeche;
    const minimo = Math.min(...precios.map((p) => p.precio));
    const maximo = Math.max(...precios.map((p) => p.precio));
    return {
      nombre: "Silencio",
      titulo: "Silencio, el sistema",
      html: `<div class="muestrario">
      ${parte("Apariencia", `<div class="formulario">${apariencia("s")}</div>`)}
      ${parte("Filosofía", "<p>Un papel, una tinta y un solo tamaño de letra, pequeño y siempre igual. Y dos colores de contraste que solo hablan de lo que falta y de lo que se va a estropear: nada más en la página lleva color. Se ve antes de leerlo, y lo demás es hueco.</p>")}
      ${parte("Las marcas", `${cosas([muestra(marca("agotado", "Sin stock"), "Cantidad, banda: no queda. También «Nada en casa»."), muestra(marca("falta", "Queda poco"), "Cantidad, línea con huecos: falta algo, sea cantidad o un dato del ticket."), muestra(marca("caducado", "Caducó ayer"), "Fecha, banda: ya no está bueno."), muestra(marca("ya", "Caduca mañana"), "Fecha, línea entera: ahora. Caduca entre hoy y dentro de 3 días. También lo que hay que corregir para seguir."), muestra("Correcto", "Sin marca: está bien.")], "marcas")}<p>El color dice de qué se trata, la forma hasta dónde ha llegado, y la palabra lo dice siempre. Nunca van en un nombre, una cantidad, un título ni un botón.</p>`)}
      ${parte("Peso e inclinación", cosas([muestra("<strong>Leche entera</strong>", "En negrita, los títulos y el nombre de lo que pide algo."), muestra("Arroz redondo", "En normal, lo que está bien, lo que ya va en el carro y lo que se dice de cada cosa."), muestra("<i>Nevera</i>", "En cursiva, lo que puede esperar: dónde está, la marca, el mejor precio.")], "marcas"))}
      ${parte("Movimiento", `<p>Una marca nueva se traza de izquierda a derecha en 320 milésimas de segundo, y los bordes responden en 160. Nada más se mueve. Pulsa el signo más o el signo menos.</p>${cosas([existencia(producto("cafe")), existencia(producto("arroz"))])}`)}
      ${parte("Un papel, una tinta y dos contrastes", `<ul role="list" class="tintas">${sistema.paletas.map(tintas).join("")}</ul>`)}
      ${parte("Letra", `<p>Una familia, dos pesos y su cursiva. Todo mide lo mismo: 19 píxeles (px), 18 en los móviles más estrechos. La cocina se lee de más lejos: 29 en la tablet y 24 en el móvil.</p><p>Ñandú, cigüeña, 1,85 € el kilo<br><strong>Ñandú, cigüeña, 1,85 € el kilo</strong><br><i>Ñandú, cigüeña, 1,85 € el kilo</i></p>`)}
      ${parte("Forma, línea y espacio", `<p>Ni cajas ni rellenos. Solo tiene borde lo que se pulsa o se escribe. Entre una cosa y la siguiente hay 24 px, y entre lo que falta y lo que hay, 72 px de silencio.</p><div class="fila" inert>${boton("Borde fino, 1,5 px")}${boton("Borde grueso, 3 px", "", "principal")}</div>`)}
      ${parte("Botones", `<div class="fila" inert>${boton("Añadir stock", "", "principal")}${boton("He usado 1 bolsa")}${boton("Eliminar lista")}${boton("Añadiendo…", "disabled")}</div><p>El borde grueso es la acción principal; el fino, las demás; el cortado todavía no se puede pulsar. Al pasar por encima o pulsar, el fino se vuelve grueso.</p>`)}
      ${parte(
        "Campos",
        `<div class="hoja" style="margin:0;padding:0" inert>${apartado("m1", "Cantidad", entrada("m1", 'inputmode="decimal" value="2"'), "Cuánto añades. Por ejemplo: 2.")}${apartado("m2", "Cantidad usada", entrada("m2", 'inputmode="decimal" value="9" aria-invalid="true"'), `${marca("ya", "No hay tanto: solo quedan 2 litros.")} Escribe esa cantidad o menos.`)}${apartado(
          "m3",
          "Ubicación",
          desplegable(
            "",
            "m3",
            S.ubicaciones.map((u) => [u, u]),
            "Nevera",
          ),
        )}</div>`,
      )}
      ${parte("Casilla y contador", `<div inert><div class="fila"><label class="marca"><input type="checkbox" checked><span class="casilla">${icono("hecho")}</span>Comprado</label><label class="marca"><input type="checkbox"><span class="casilla">${icono("hecho")}</span>Por comprar</label></div>${contador(producto("huevos"))}</div>`)}
      ${parte("Aviso y hoja", `<div class="fila">${boton("Enseñar un aviso", "data-avisa")}${boton("Abrir una hoja", 'data-abrir="anadir"')}</div><p>El aviso entero es el botón que deshace, y espera hasta que lo cierras. La hoja es una página limpia, sin marco.</p>`)}
      ${parte("Vacío y carga", '<p class="silencio">No falta nada.</p><p>Cargando…</p>')}
      ${parte(
        "Iconos",
        `<ul role="list" class="fila iconos">${[
          ["menos", "Quitar"],
          ["mas", "Añadir"],
          ["hecho", "Comprado"],
          ["abrir", "Desplegar"],
        ]
          .map(([i, t]) => `<li>${icono(i)}${t}</li>`)
          .join(
            "",
          )}</ul><p>Son cuatro, porque lo demás se dice antes con una palabra.</p>`,
      )}
      ${parte("Precio de la leche entera, por litro", `<p>Van del más antiguo al más reciente, y el más barato, ${euros(minimo)}, va en negrita.</p><ol class="grafica" aria-label="Precio de la leche, del más antiguo al más reciente">${precios.map((p) => `<li style="left:${{ oct: 0, nov: 30, dic: 62 }[p.mes]}%;top:${((maximo - p.precio) / (maximo - minimo)) * 80}%">${p.precio === minimo ? `<strong>${euros(minimo)}</strong>` : euros(p.precio)}<span>${p.tienda}, ${MESES[p.mes]}</span></li>`).join("")}</ol><details><summary class="boton">Ver como tabla</summary><div class="tabla" role="region" aria-label="Precios de la leche, tabla" tabindex="0"><table><thead><tr><th scope="col">Mes</th><th scope="col">Tienda</th><th scope="col">Precio</th></tr></thead><tbody>${precios.map((p) => `<tr><td>${MESES[p.mes]}</td><td>${p.tienda}</td><td>${euros(p.precio)}</td></tr>`).join("")}</tbody></table></div></details>`)}
      ${parte("Icono de la aplicación", `<svg class="icono-app" viewBox="0 0 96 96" role="img" aria-label="Una balda con un hueco"><path d="M10 58h20V26H10zM34 58h20V26H34zM4 64h88v7H4z"/></svg><p>Una balda con el sitio de lo que falta.</p>`)}
      </div>`,
    };
  },
};

const leido = () =>
  `<ul role="list" class="papel-ticket">${S.ticket.lineas.map((l) => `<li><span>${l.leido}</span><span>${l.precio}</span></li>`).join("")}<li><strong>TOTAL</strong><strong>${S.ticket.total}</strong></li></ul>`;

function contraste(a, b) {
  const luz = (hex) => {
    const [r, g, b] = [1, 3, 5]
      .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [clara, oscura] = [luz(a), luz(b)].sort((x, y) => y - x);
  return `${numero(Math.floor(((clara + 0.05) / (oscura + 0.05)) * 10) / 10)}:1`;
}

/** As people write it: "2,5", "3,20 €". Not a number if it is not one. */
const aNumero = (texto) => {
  const n = texto.trim().replace(/\s*€$/, "").replace(",", ".");
  return n === "" ? NaN : Number(n);
};

/* The sheets a person opens from a button. */
const HOJAS = {
  cuenta: () => ({
    titulo: `Tu cuenta: ${S.persona.nombre}`,
    html: `<p>${S.hogar}</p><p class="fila"><a class="boton" href="#cocina">Pantalla de cocina</a><a class="boton" href="#sistema">Ver el sistema entero</a></p><h3>Configuración</h3>${apariencia("c")}`,
  }),
  anadir: () => ({
    titulo: "Añadir stock",
    html: `<form class="formulario" novalidate data-anade>${apartado(
      "que",
      "Producto",
      desplegable(
        "",
        "que",
        [...S.productos].sort(alfabeto).map((p) => [p.id, p.nombre]),
        [...S.productos].sort(porPaso)[0].id,
      ),
    )}${apartado("cuanto", "Cantidad", entrada("cuanto", 'inputmode="decimal" value="1" autocomplete="off" required'), "Cuánto añades. Por ejemplo: 2.")}<button class="boton principal">Añadir stock</button></form><p>¿Vienes de la compra? Con el ticket se añade todo de una vez.</p><p><a class="boton" href="#ticket">Revisar el ticket</a></p>`,
  }),
  escanear: () => ({
    titulo: "Escanear",
    html: `<form class="formulario" novalidate data-escanea>${apartado("codigo", "Código de barras", entrada("codigo", 'inputmode="numeric" autocomplete="off" required'), "No hay cámara disponible: escribe tú el código. Son los 13 números de debajo de las barras, u 8 si el envase es pequeño.")}<button class="boton principal">Buscar</button></form>`,
  }),
  foto: () => ({
    titulo: "Foto del ticket",
    html: `<p>${S.ticket.tienda}, ${S.ticket.fecha}. Esto es lo que pone:</p>${leido()}`,
  }),
  corregir: ({ linea }) => {
    const l = S.ticket.lineas[linea];
    return {
      titulo: "Corregir la línea",
      html: `<form class="formulario" novalidate data-corrige="${linea}">${apartado("l-nombre", "Producto", entrada("l-nombre", `value="${escapar(l.nombre)}" required`), `En el ticket pone «${l.leido}».`)}${apartado("l-precio", "Importe", entrada("l-precio", `inputmode="decimal" value="${escapar(l.precio)}"`), "Lo que costó la línea entera, no cada unidad. Por ejemplo: 2,50. Si no lo sabes, déjalo vacío.")}<button class="boton principal">Guardar corrección</button></form>`,
    };
  },
};

const raiz = document.documentElement;
const $ = (selector, en = document) => en.querySelector(selector);
const main = $("main");
const principal = $("#principal");
const hoja = $("dialog");
let actual = "inicio";

/** Said where it is heard: behind an open sheet, the page is mute. Emptied
    first, or the same words said twice would be heard once. */
let voz;
const decir = (texto, espera = 150) => {
  const boca = hoja.open ? $("[role=status]", hoja) : $("#voz");
  boca.textContent = "";
  clearTimeout(voz);
  voz = setTimeout(() => {
    boca.textContent = texto;
  }, espera);
};

/** Drawing a screen again takes away the button that was pressed. The reader
    goes on from the same one, or the one now in its place, or the title. */
function enfocar(mismo, iguales, puesto = 0) {
  const parecidos = iguales ? [...document.querySelectorAll(iguales)] : [];
  const vale = (el) => el?.checkVisibility() && el;
  (
    vale(mismo && $(mismo)) ||
    parecidos[Math.min(puesto, parecidos.length - 1)] ||
    $("h1")
  ).focus();
}
const lugar = (el, iguales) =>
  [...document.querySelectorAll(iguales)].indexOf(el);

/* What stays put says how tall it is, because larger letters make it taller;
   when it would take more than a sixth of the window, it stays put no more. */
const pie = $("#pie");
const medir = () => {
  raiz.style.setProperty("--alto-pie", `${pie.offsetHeight}px`);
  raiz.style.setProperty("--alto-aviso", `${$("#aviso").offsetHeight}px`);
  raiz.toggleAttribute("data-corta", pie.offsetHeight > innerHeight / 6);
};
const vigia = new ResizeObserver(medir);
vigia.observe(pie);
vigia.observe($("#aviso"));
addEventListener("resize", medir);

function pintar() {
  const {
    nombre,
    titulo,
    nota,
    accion,
    html,
    clase = "",
  } = PANTALLAS[actual]();
  document.title = `${nombre} | Stoky`;
  // On the body, so that the places grow with the rest: one size, all of it.
  document.body.className = clase;
  main.innerHTML = `<header>${encabezado(titulo || cuantos(), nota)}</header>${html}`;
  principal.hidden = !accion;
  if (accion) {
    principal.textContent = accion[0];
    principal.dataset.abrir = accion[1];
    principal.setAttribute("aria-label", accion[2] ?? accion[0]);
  }
  for (const a of document.querySelectorAll("nav a")) {
    if (a.hash === `#${actual}`) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}
const encabezado = (titulo, nota) =>
  `<h1 tabindex="-1">${titulo}</h1>${nota ? `<p>${nota}</p>` : ""}`;
const cuantos = () => plural(encontrados().length, "producto", "productos");
function navegar() {
  const pedida = location.hash.slice(1);
  actual = pedida in PANTALLAS ? pedida : "inicio";
  if (actual !== "inventario") busca = "";
  if (hoja.open) hoja.close();
  enCarro = new Set(S.lista.items.filter((i) => i.comprado).map((i) => i.id));
  callar();
  pintar();
  scrollTo(0, 0);
}

/* The row answers where it is, and changes group when the screen is opened
   again: never from under the finger. Only a mark that is new is drawn. */
function sumar(li, cuanto) {
  const p = producto(li.dataset.id);
  if (cuanto < 0 && p.stock === 0)
    return decir(`No queda nada de ${p.nombre}.`);
  const marcas = () =>
    [...li.querySelectorAll("mark")].map((m) => m.textContent).join();
  const antes = marcas();
  p.stock = Math.max(0, Math.round((p.stock + cuanto * p.salto) * 100) / 100);
  const dice = $(".dicho", li);
  $("[data-cantidad]", li).textContent = enCasa(p);
  li.classList.toggle("sereno", paso(p) === "bien");
  dice.innerHTML = dicho(p);
  dice.classList.toggle("trazada", marcas() !== antes);
  // Not `disabled`: that throws the focus away, and on to the + it would undo.
  $('[data-suma="-1"]', li).setAttribute("aria-disabled", p.stock === 0);
  if (actual === "inicio") {
    const { titulo, nota } = PANTALLAS.inicio();
    $("main > header").innerHTML = encabezado(titulo, nota);
  }
  decir(`${p.nombre}: ${enCasa(p)}. ${dice.textContent}`);
}

/* ---- Notice, and the way back ----
   It waits: whoever reads slowly has as long as they want to undo. */
let pendiente = {};
function avisar(texto, atras, vuelve) {
  const aviso = $("#aviso");
  pendiente = { atras, vuelve };
  aviso.innerHTML = atras
    ? boton(
        "<span></span> <strong>Deshacer</strong>",
        'data-deshace aria-keyshortcuts="Control+Z"',
      ) + boton("Cerrar", 'data-calla aria-label="Cerrar el aviso"')
    : boton("<span></span> <strong>Cerrar</strong>", "data-calla");
  $("span", aviso).textContent = texto;
  aviso.hidden = false;
  despejar();
  decir(texto);
}
/** The notice is never put over what has the focus. */
function despejar() {
  medir();
  const el = document.activeElement;
  if (!hoja.open && main.contains(el)) el.scrollIntoView({ block: "nearest" });
}
function callar() {
  pendiente = {};
  $("#aviso").hidden = true;
}
function deshacer() {
  const { atras, vuelve } = pendiente;
  callar();
  atras();
  pintar();
  decir("Deshecho.");
  enfocar(vuelve);
}

function abrirHoja(cual, datos = {}) {
  const { titulo, html } = HOJAS[cual](datos);
  hoja.innerHTML = `<div class="hoja"><header><h2 id="titulo-hoja" tabindex="-1">${titulo}</h2>${boton("Cerrar", "data-cierra")}</header>${html}<p class="oculto" role="status"></p></div>`;
  if (!hoja.open) hoja.showModal();
  ($("form input, form select", hoja) ?? $("h2", hoja)).focus();
}
// A sheet hands the focus back to its button, unless that was drawn again.
hoja.addEventListener("close", () => {
  const el = document.activeElement;
  if (el === document.body || hoja.contains(el))
    enfocar('main [data-abrir="anadir"]');
});
function equivocado(campo, texto) {
  campo.setAttribute("aria-invalid", "true");
  const [que, ...como] = texto.split(/(?<=\.) /);
  $(`#${campo.id}-ayuda`).innerHTML =
    `<span class="trazada">${marca("ya", escapar(que))}</span> ${escapar(como.join(" "))}`;
  campo.focus();
  decir(texto);
}

function aplicarTicket() {
  const t = S.ticket;
  const abierta = $(".ticket li:not(.sereno)");
  if (abierta) {
    abierta.scrollIntoView({ block: "center" });
    $(".boton", abierta).focus({ preventScroll: true });
    avisar(
      "Antes, di qué es cada producto pendiente.",
      null,
      ".ticket li:not(.sereno) .boton",
    );
    return;
  }
  const antes = S.productos.map((p) => p.stock);
  for (const l of t.lineas) {
    const p = S.productos.find((x) => x.nombre === l.producto);
    if (p) p.stock += l.leido.includes("12U") ? 12 : 1;
  }
  t.aplicado = true;
  pintar();
  enfocar();
  avisar(
    "Ticket añadido al inventario.",
    () => {
      S.productos.forEach((p, i) => {
        p.stock = antes[i];
      });
      t.aplicado = false;
    },
    "#principal",
  );
}
function resolver(n, cambios, texto) {
  const l = S.ticket.lineas[n];
  const antes = { ...l };
  Object.assign(l, cambios);
  pintar();
  const corregir = `[data-abrir="corregir"][data-linea="${n}"]`;
  enfocar(corregir);
  avisar(texto, () => Object.assign(l, antes), corregir);
}

/* What draws the screen again puts another button under the finger: a second
   tap of the same hand, too soon to be meant, is not for that one. */
let pulsado = -1e4;

document.addEventListener("click", (evento) => {
  const b = evento.target.closest("button, a");
  if (!b) return;
  const d = b.dataset;
  if (b.id === "saltar") {
    evento.preventDefault();
    return $("h1").focus();
  }
  if (d.usa || d.elige || d.apunta || "crea" in d) {
    if (evento.timeStamp - pulsado < 450) return;
    pulsado = evento.timeStamp;
  }
  if ("deshace" in d) return deshacer();
  if ("calla" in d) {
    const { vuelve } = pendiente;
    callar();
    return enfocar(vuelve);
  }
  if (b.hash === `#${actual}`) {
    if (hoja.open) hoja.close();
    scrollTo(0, 0);
  }
  if (d.abrir === "aplicar") return aplicarTicket();
  if (d.abrir) return abrirHoja(d.abrir, d);
  if ("cierra" in d) return hoja.close();
  if (d.suma) {
    const li = b.closest("li[data-id]");
    if (li) sumar(li, Number(d.suma));
    return;
  }
  if (d.elige)
    return resolver(
      d.linea,
      { estado: "confirmado", producto: d.elige },
      `Es ${d.elige}.`,
    );
  if ("crea" in d) {
    const { nombre: n } = S.ticket.lineas[d.linea];
    return resolver(
      d.linea,
      { estado: "confirmado", producto: n },
      `Producto creado: ${n}.`,
    );
  }
  if (d.usa) {
    const p = producto(d.usa);
    const antes = p.stock;
    const usado = Math.min(1, antes);
    const mismo = `[data-usa="${p.id}"]`;
    const puesto = lugar(b, "[data-usa]");
    p.stock = Math.round((antes - usado) * 100) / 100;
    pintar();
    enfocar(mismo, "[data-usa]", puesto);
    return avisar(
      `Has usado ${cantidad(p, usado)} de ${p.nombre}.`,
      () => {
        p.stock = antes;
      },
      mismo,
    );
  }
  if (d.apunta) {
    const p = producto(d.apunta);
    const n = Math.max(1, (p.minimo ?? 1) - p.stock);
    const nuevo = {
      id: p.id,
      nombre: p.nombre,
      cantidad: cantidad(p, n),
      casa: p.stock ? `En casa: ${enCasa(p)}` : "No queda nada en casa",
      mejor: null,
      comprado: false,
    };
    const puesto = lugar(b, "[data-apunta]");
    S.lista.items.push(nuevo);
    pintar();
    enfocar(null, "[data-apunta]", puesto);
    return avisar(
      `${p.nombre}, en la lista.`,
      () => {
        S.lista.items.splice(S.lista.items.indexOf(nuevo), 1);
      },
      `[data-apunta="${p.id}"]`,
    );
  }
  if ("avisa" in d)
    avisar("Has usado 1 bolsa de Espinacas.", () => {}, "[data-avisa]");
});

document.addEventListener("change", ({ target }) => {
  if (target.dataset.ajuste)
    window.Ajustes.aplicar({ [target.dataset.ajuste]: target.value });
  if (target.dataset.compra) {
    const i = S.lista.items.find((x) => x.id === target.dataset.compra);
    const mismo = `[data-compra="${i.id}"]`;
    const si = target.checked;
    i.comprado = si;
    pintar();
    $(mismo).focus({ preventScroll: true });
    avisar(
      si ? `${i.nombre}, en el carro.` : `${i.nombre}, a la lista.`,
      () => {
        i.comprado = !si;
      },
      mismo,
    );
  }
});
document.addEventListener("input", ({ target }) => {
  if (target.id !== "buscar") return;
  busca = target.value;
  $("#resultados").innerHTML = resultados();
  $("h1").textContent = cuantos();
  // Once the typing stops, or every letter would interrupt the one before.
  decir(
    $("#resultados").querySelector("li")
      ? cuantos()
      : "Ningún producto coincide.",
    600,
  );
});
document.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const { anade, corrige } = evento.target.dataset;
  if (anade !== undefined) {
    const p = producto($("#que").value);
    const campo = $("#cuanto");
    const n = aNumero(campo.value);
    if (!(n > 0))
      return equivocado(
        campo,
        `${campo.value.trim() ? `«${campo.value.trim()}» no sirve como cantidad` : "Falta la cantidad"}. Escribe un número mayor que cero, por ejemplo 2.`,
      );
    hoja.close();
    p.stock = Math.round((p.stock + n) * 100) / 100;
    pintar();
    // Taken back, not put back: the + and − may have been used since.
    return avisar(
      `Has añadido ${cantidad(p, n)} de ${p.nombre}.`,
      () => {
        p.stock = Math.max(0, Math.round((p.stock - n) * 100) / 100);
      },
      "#principal",
    );
  }
  if (corrige) {
    const texto = $("#l-nombre").value.trim();
    if (!texto)
      return equivocado(
        $("#l-nombre"),
        "Falta el nombre. Escribe qué producto es, por ejemplo Leche entera.",
      );
    const precio = $("#l-precio");
    const importe = aNumero(precio.value);
    if (precio.value.trim() && !(importe >= 0))
      return equivocado(
        precio,
        `«${precio.value.trim()}» no es un importe. Escribe solo el número, por ejemplo 2,50, o déjalo vacío.`,
      );
    hoja.close();
    return resolver(
      corrige,
      {
        nombre: texto,
        precio: precio.value.trim() ? euros(importe) : "Sin importe",
      },
      "Línea corregida.",
    );
  }
  const codigo = $("#codigo");
  const cifras = codigo.value.replace(/\s/g, "");
  if (!/^(\d{8}|\d{13})$/.test(cifras))
    return equivocado(
      codigo,
      !cifras
        ? "Falta el código. Escribe los 13 números de debajo de las barras."
        : /\D/.test(cifras)
          ? "El código solo lleva números. Quita las letras y los signos."
          : `Has escrito ${plural(cifras.length, "número", "números")} y el código tiene 13, u 8 si el envase es pequeño. Repásalo.`,
    );
  hoja.close();
  avisar("Código guardado. Se buscará cuando haya señal.", null, "#principal");
});
document.addEventListener("ajustes", () => {
  if (actual !== "sistema") return;
  const { ajuste, value } = {
    ...document.activeElement?.dataset,
    value: document.activeElement?.value,
  };
  pintar();
  if (ajuste && !hoja.open)
    $(`main [data-ajuste="${ajuste}"][value="${value}"]`).focus({
      preventScroll: true,
    });
});
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && !hoja.open && !$("#aviso").hidden) {
    const dentro = $("#aviso").contains(document.activeElement);
    const { vuelve } = pendiente;
    callar();
    if (dentro) enfocar(vuelve);
    return;
  }
  if (!(evento.ctrlKey || evento.metaKey) || evento.key !== "z") return;
  // In a field, Control and Z are the field's own.
  if (!pendiente.atras || hoja.open || evento.target.closest(".campo")) return;
  evento.preventDefault();
  deshacer();
});
addEventListener("hashchange", () => {
  navegar();
  $(actual === "inventario" ? "#buscar" : "h1").focus({ preventScroll: true });
});
navegar();
