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

/* The signature, whole: four steps, always these, always for these reasons. */
const PASOS = ["nada", "poco", "caduca", "bien"];
function paso(p) {
  if (p.stock === 0) return "nada";
  if (p.minimo !== null && p.stock < p.minimo) return "poco";
  if (p.caducaEn !== null && p.caducaEn <= 7) return "caduca";
  return "bien";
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
/** Every part of the sentence is there for a reason; the empty ones go. */
const frase = (...partes) => partes.filter(Boolean).join(". ") + ".";
const urge = (p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7;
const estado = (p) =>
  ({ nada: "Sin stock", poco: "Queda poco" })[paso(p)] ?? "Correcto";
/** Why the name has the size it has, and where the thing is. */
const dicho = (p) =>
  frase(
    paso(p) === "caduca" ? "" : estado(p),
    urge(p) ? caducidad(p) : "",
    p.ubicacion,
  );
/** What somebody looking the product up came to read. */
function detalle(p) {
  const mejor = S.lista.items.find((i) => i.id === p.id)?.mejor;
  return frase(
    p.marca,
    p.minimo === null ? "Sin mínimo fijado" : `Mínimo ${cantidad(p, p.minimo)}`,
    urge(p) ? "" : caducidad(p),
    mejor ? `Mejor precio, ${junto(mejor.precio)} en ${mejor.tienda}` : "",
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

const palabra = (texto, atributos = "") =>
  `<button type="button" class="palabra" ${atributos}>${texto}</button>`;
const boton = (texto, atributos = "", clase = "") =>
  `<button type="button" class="boton ${clase}" ${atributos}>${texto}</button>`;
const rotulo = (texto, nivel = 3) =>
  `<h${nivel} class="nombre">${escapar(texto)}</h${nivel}>`;
const grupo = (titulo, contenido, visible = true) =>
  `<section class="grupo"><h2${visible ? "" : ' class="oculto"'}>${titulo}</h2>${contenido}</section>`;
const cosas = (filas, clase = "") =>
  `<ul role="list" class="cosas ${clase}">${filas.join("")}</ul>`;

function contador(p) {
  return `<div class="cuanto" role="group" aria-label="Cantidad de ${p.nombre}">
    <button type="button" data-suma="-1" aria-label="Quitar ${cantidad(p, p.salto)} de ${p.nombre}" aria-disabled="${p.stock === 0}">${icono("menos")}</button>
    <span data-cantidad>${enCasa(p)}</span>
    <button type="button" data-suma="1" aria-label="Añadir ${cantidad(p, p.salto)} de ${p.nombre}">${icono("mas")}</button>
  </div>`;
}
const existencia = (p, entera = false) =>
  `<li data-id="${p.id}" data-paso="${paso(p)}">${rotulo(p.nombre)}<p class="dicho">${dicho(p)}</p>${contador(p)}${entera ? `<p class="detalle">${detalle(p)}</p>` : ""}</li>`;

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
      sistema.paletas.map((p) => [p.id, `${papeles(p, "a")}${p.nombre}`]),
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
/** A palette is a paper and an ink, twice: shown as exactly that. */
function papeles({ muestra: [papel, tinta, papelNoche, tintaNoche] }, texto) {
  const uno = (fondo, color, t) =>
    `<span style="background:${fondo};color:${color}">${t}</span>`;
  const [dia, noche] = Array.isArray(texto) ? texto : [texto, texto];
  return `<span class="par"${Array.isArray(texto) ? "" : ' aria-hidden="true"'}>${uno(papel, tinta, dia)}${uno(papelNoche, tintaNoche, noche)}</span>`;
}

/* The screens. Each returns its title, its one main action and its contents. */
let busca = "";
/** The last thing ticked keeps its place until the next one is: the hand, the
    eye and the focus are still on it. */
let reciente = null;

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
  /** What is missing, what will not keep, and then, small, what is fine. */
  inicio() {
    const todos = [...S.productos].sort(porPaso);
    const de = (...pasos) =>
      todos.filter((p) => pasos.includes(paso(p))).map((p) => existencia(p));
    const gastar = todos.filter(urge).length;
    const falta = de("nada", "poco");
    const caduca = de("caduca");
    const bien = de("bien");
    const resto = `<div class="grupo">${caduca.length ? grupo("Caduca en los próximos 7 días", cosas(caduca), false) : ""}${bien.length ? grupo("Lo demás está bien", cosas(bien)) : ""}</div>`;
    return {
      nombre: "Casa",
      titulo: falta.length
        ? `${falta.length === 1 ? "Falta 1 cosa" : `Faltan ${falta.length} cosas`}`
        : "No falta nada",
      nota: gastar ? `y ${gastar} por gastar pronto` : "",
      accion: ["Añadir", "anadir", "Añadir stock"],
      html: falta.length
        ? `<div class="dos">${grupo("Se está acabando", cosas(falta), false)}${resto}</div>`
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
    const falta = (i) => {
      const p = producto(i.id);
      return p && paso(p) !== "bien" ? paso(p) : "caduca";
    };
    const pasoDe = (i) => (i.comprado ? "bien" : falta(i));
    const enCarro = (i) =>
      i.id === reciente?.id ? reciente.enCarro : i.comprado;
    const fila = (i) =>
      `<li data-id="${i.id}" data-paso="${pasoDe(i)}"><label><input type="checkbox" data-compra="${i.id}" aria-labelledby="n-${i.id}" aria-describedby="d-${i.id}"${i.comprado ? " checked" : ""}>
        <span class="nombre" id="n-${i.id}">${i.nombre}</span>
        <span class="dicho" id="d-${i.id}">${
          i.comprado
            ? i.cantidad
            : `<strong>${junto(i.cantidad)}</strong>. ${i.casa}.${i.mejor ? ` Mejor precio, ${junto(i.mejor.precio)} en ${i.mejor.tienda}.` : ""}`
        }</span><span class="casilla">${icono("hecho")}</span></label></li>`;
    const faltan = items
      .filter((i) => !enCarro(i))
      .sort((a, b) => PASOS.indexOf(falta(a)) - PASOS.indexOf(falta(b)));
    const carro = items.filter(enCarro);
    return {
      nombre: "Compra",
      titulo: lista,
      nota: `${items.filter((i) => i.comprado).length} de ${items.length} comprados`,
      accion: ["Escanear", "escanear"],
      html: `<div class="dos">${
        faltan.length
          ? grupo("Para comprar", cosas(faltan.map(fila), "compra"), false)
          : '<p class="grupo silencio">Ya lo llevas todo.</p>'
      }${carro.length ? grupo("En el carro", cosas(carro.map(fila), "compra")) : ""}</div>`,
    };
  },

  ticket() {
    const t = S.ticket;
    const espera = (l) => l.estado === "elegir" || l.estado === "nuevo";
    const abiertas = t.lineas.filter(espera).length;
    const fila = (l, n) => {
      const corregir = palabra(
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
        confirmado: () => `Confirmado: ${escapar(l.producto)}.`,
        auto: () => `Reconocido automáticamente: ${escapar(l.producto)}.`,
        elegir: () => "¿Cuál de estos productos es?",
        nuevo: () => "No está en tus productos.",
      }[l.estado]();
      return `<li data-id="l${n}" data-paso="${espera(l) ? "poco" : "bien"}">${rotulo(l.nombre, 2)}<p class="precio">${l.precio}</p><p class="detalle">${texto}</p><div class="botones">${elegir?.() ?? ""}${corregir}</div></li>`;
    };
    return {
      nombre: "Tickets",
      titulo: t.tienda,
      nota: `${t.fecha}. Importe total, ${junto(t.total)}.<br>${
        t.aplicado
          ? "Este ticket ya está en el inventario."
          : abiertas
            ? `<strong>${plural(abiertas, "producto pendiente", "productos pendientes")} de revisión.</strong>`
            : "Todo revisado: ya puedes añadirlo al inventario."
      }`,
      accion: t.aplicado
        ? undefined
        : ["Añadir", "aplicar", "Añadir al inventario"],
      html: `<div class="foto">${palabra("Ver la foto del ticket", 'data-abrir="foto"')}</div><div class="dos"><div class="grupo">${cosas(t.lineas.map(fila), "ticket")}</div><section class="grupo leido"><h2>Lo que pone en el ticket</h2>${leido()}</section></div>`,
    };
  },

  cocina() {
    const caducan = S.productos
      .filter((p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7)
      .sort((a, b) => a.caducaEn - b.caducaEn);
    const usar = (p) =>
      `<li data-id="${p.id}" data-paso="${paso(p)}">${rotulo(p.nombre)}<p class="dicho">${frase(caducidad(p), `${p.stock === 1 ? "Queda" : "Quedan"} ${cantidad(p)}`)}</p>${boton(`He usado ${cantidad(p, Math.min(1, p.stock))}`, `data-usa="${p.id}" aria-label="He usado ${cantidad(p, Math.min(1, p.stock))} de «${p.nombre}»"`)}</li>`;
    const enLista = (p) => S.lista.items.find((i) => i.id === p.id);
    const falta = S.productos
      .filter((p) => ["nada", "poco"].includes(paso(p)))
      .sort(porPaso)
      .map(
        (p) =>
          `<li data-id="${p.id}" data-paso="${paso(p)}">${rotulo(p.nombre)}<p class="dicho">${p.stock === 0 ? "Sin stock" : `Queda poco: ${p.minimo === null ? cantidad(p) : `${numero(p.stock)} de ${cantidad(p, p.minimo)}`}`}.</p>${
            enLista(p)
              ? `<p class="lista">${enLista(p).comprado ? "En el carro" : "Ya en la lista"}: ${enLista(p).cantidad}</p>`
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
    const muestra = (p, texto, dicho) =>
      `<li data-paso="${p}"><span class="nombre">${texto}</span><span class="dicho">${dicho}</span></li>`;
    const precios = S.precioLeche;
    const minimo = Math.min(...precios.map((p) => p.precio));
    const maximo = Math.max(...precios.map((p) => p.precio));
    return {
      nombre: "Silencio",
      titulo: "Silencio, el sistema",
      html: `<div class="muestrario">
      ${parte("Apariencia", `<div class="formulario">${apariencia("s")}</div>`)}
      ${parte("Filosofía", "<p>Lo que está bien no necesita palabras: la casa solo habla de lo que le falta. El tamaño de un nombre es cuánto se necesita, y nada más en la página levanta la voz. Cuando no falta nada, la pantalla se queda casi en blanco.</p>")}
      ${parte("Los cuatro pasos", cosas([muestra("nada", "Café", "Sin stock. 72 píxeles (px) en el móvil, 112 en la tablet, 92 en el escritorio."), muestra("poco", "Leche entera", "Queda poco. 46, 68 y 58 px."), muestra("caduca", "Huevos frescos", "Caduca en 7 días o menos. 30, 40 y 36 px."), muestra("bien", "Arroz redondo", "Correcto, y todo el texto. 19 y 20 px.")], "escala"))}
      ${parte("Movimiento", `<p>Al comprar o usar algo, su nombre cambia de tamaño y los vecinos le hacen sitio en 360 milésimas de segundo, con una curva que frena. Los bordes responden en 160. Pulsa el signo más o el signo menos.</p>${cosas([existencia(producto("cafe")), existencia(producto("arroz"))], "prueba")}`)}
      ${parte("Un papel y una tinta", `<ul role="list" class="tintas">${sistema.paletas.map((p) => `<li>${papeles(p, ["Día", "Noche"])}<p><strong>${p.nombre}${p.id === actual.paleta ? ", la elegida" : ""}</strong></p><p>Papel ${p.muestra[0]}, tinta ${p.muestra[1]}: ${contraste(p.muestra[0], p.muestra[1])}. De noche, ${p.muestra[2]} y ${p.muestra[3]}: ${contraste(p.muestra[2], p.muestra[3])}.</p></li>`).join("")}</ul>`)}
      ${parte("Letra", `<p>Una familia, dos pesos. El normal dice; el grueso señala dónde estás, qué has elegido y cómo se titula cada grupo.</p><p class="grande">Ñandú, cigüeña, 1,85 € el kilo <strong>Ñandú, cigüeña, 1,85 € el kilo</strong></p>`)}
      ${parte("Forma, línea y espacio", `<p>Ni cajas, ni rayas, ni rellenos. Solo tiene borde lo que se pulsa o se escribe. El hueco agrupa: crece con el tamaño del nombre, y entre lo que falta y lo que hay caben 72 px de silencio.</p><div class="fila" inert>${boton("Borde fino, 1,5 px")}${boton("Borde grueso, 3 px", "", "principal")}</div>`)}
      ${parte("Botones", `<div class="fila" inert>${boton("Añadir stock", "", "principal")}${boton("He usado 1 bolsa")}${boton("Eliminar lista")}${boton("Añadiendo…", "disabled")}</div><p>El borde grueso es la acción principal; el fino, las demás; el cortado todavía no se puede pulsar. Al pasar por encima o pulsar, el fino se vuelve grueso.</p><div inert>${palabra("Corregir")}</div><p>Lo que apenas se usa es una palabra subrayada.</p>`)}
      ${parte(
        "Campos",
        `<div class="hoja" style="margin:0;padding:0" inert>${apartado("m1", "Cantidad", entrada("m1", 'inputmode="decimal" value="2"'), "Cuánto añades. Por ejemplo: 2.")}${apartado("m2", "Cantidad usada", entrada("m2", 'inputmode="decimal" value="9" aria-invalid="true"'), "<strong>No hay tanto: solo quedan 2 litros. Escribe esa cantidad o menos.</strong>")}${apartado(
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
      ${parte("Estados, en palabras", "<p>Sin stock. Queda poco. Correcto. Caduca mañana. Caducó hace 2 días. Mejor precio.</p><p>No hay distintivos: la palabra va siempre, y el tamaño la repite.</p>")}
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
      ${parte("Precio de la leche entera, por litro", `<p>Van del más antiguo al más reciente, y el más barato, ${euros(minimo)}, es el más grande.</p><ol class="grafica" aria-label="Precio de la leche, del más antiguo al más reciente">${precios.map((p) => `<li data-paso="${p.precio === minimo ? "poco" : "caduca"}" style="left:${{ oct: 0, nov: 30, dic: 62 }[p.mes]}%;top:${((maximo - p.precio) / (maximo - minimo)) * 80}%"><strong style="font-size:var(--talla-cosa)">${euros(p.precio)}</strong><span>${p.tienda}, ${MESES[p.mes]}</span></li>`).join("")}</ol><details><summary class="palabra">Ver como tabla</summary><div class="tabla" role="region" aria-label="Precios de la leche, tabla" tabindex="0"><table><thead><tr><th scope="col">Mes</th><th scope="col">Tienda</th><th scope="col">Precio</th></tr></thead><tbody>${precios.map((p) => `<tr><td>${MESES[p.mes]}</td><td>${p.tienda}</td><td>${euros(p.precio)}</td></tr>`).join("")}</tbody></table></div></details>`)}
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
    html: `<p>${S.hogar}</p><p><a class="palabra" href="#cocina">Pantalla de cocina</a></p><h3>Configuración</h3>${apariencia("c")}<p><a class="palabra" href="#sistema">Ver el sistema entero</a></p>`,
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
    )}${apartado("cuanto", "Cantidad", entrada("cuanto", 'inputmode="decimal" value="1" autocomplete="off" required'), "Cuánto añades. Por ejemplo: 2.")}<button class="boton principal">Añadir stock</button></form><p>¿Vienes de la compra? <a href="#ticket">Revisa el ticket</a> y se añade todo de una vez.</p>`,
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

/* What moves: from one place to another, and from one size to another. */
const raiz = document.documentElement;
const $ = (selector, en = document) => en.querySelector(selector);
const main = $("main");
const principal = $("#principal");
const hoja = $("dialog");
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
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
  main.className = clase;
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
  reciente = null;
  callar();
  pintar();
  scrollTo(0, 0);
}

/* ---- The signature: size is need ----
   The change is laid out at once and only then played, with transforms, so a
   cheap phone moves layers and never sets type again. */
function mover(cambio, ancla) {
  const mirar = () =>
    new Map(
      [...main.querySelectorAll("li[data-id]")].map((li) => [
        li.dataset.id,
        {
          li,
          y: li.getBoundingClientRect().top,
          talla: Number.parseFloat(getComputedStyle($(".nombre", li)).fontSize),
          pasos: [
            ...li.querySelectorAll(
              ".dicho, .cuanto, .detalle, .precio, .botones, .casilla, .boton:not(.botones *)",
            ),
          ].map((e) => e.getBoundingClientRect().top),
        },
      ]),
    );
  const antes = mirar();
  const estaba = ancla?.().getBoundingClientRect().top;
  cambio();
  // The finger is on the button: keep the button under the finger.
  if (ancla) scrollBy(0, ancla().getBoundingClientRect().top - estaba);
  if (quieto.matches) return;
  const estilo = getComputedStyle(raiz);
  const tiempo = {
    duration: Number.parseFloat(estilo.getPropertyValue("--mover")),
    easing: estilo.getPropertyValue("--curva"),
  };
  for (const [id, hoy] of mirar()) {
    const ayer = antes.get(id);
    if (!ayer) continue;
    const alto = innerHeight;
    if (Math.min(ayer.y, hoy.y) > alto || Math.max(ayer.y, hoy.y) < -alto)
      continue;
    const cambia = ayer.talla !== hoy.talla;
    const dy = ayer.y - hoy.y;
    if (!cambia) {
      if (dy)
        hoy.li.animate(
          [{ transform: `translateY(${dy}px)` }, { transform: "none" }],
          tiempo,
        );
      continue;
    }
    $(".nombre", hoy.li).animate(
      [
        {
          transform: `translateY(${dy}px) scale(${ayer.talla / hoy.talla})`,
        },
        { transform: "none" },
      ],
      tiempo,
    );
    const resto = [
      ...hoy.li.querySelectorAll(
        ".dicho, .cuanto, .detalle, .precio, .botones, .casilla, .boton:not(.botones *)",
      ),
    ];
    resto.forEach((parte, i) => {
      const paso = (ayer.pasos[i] ?? hoy.pasos[i] + dy) - hoy.pasos[i];
      if (paso)
        parte.animate(
          [{ transform: `translateY(${paso}px)` }, { transform: "none" }],
          tiempo,
        );
    });
  }
}

/* A stepper is tapped several times in a row. The amount and the words answer
   each tap; the size waits until the hand has stopped, or the button would
   leave from under it. */
const esperas = new Map();
function sumar(li, cuanto) {
  const p = producto(li.dataset.id);
  if (cuanto < 0 && p.stock === 0)
    return decir(`No queda nada de ${p.nombre}.`);
  p.stock = Math.max(0, Math.round((p.stock + cuanto * p.salto) * 100) / 100);
  $("[data-cantidad]", li).textContent = enCasa(p);
  $(".dicho", li).textContent = dicho(p);
  // Not `disabled`: that throws the focus away, and on to the + it would undo.
  $('[data-suma="-1"]', li).setAttribute("aria-disabled", p.stock === 0);
  if (actual === "inicio") {
    const { titulo, nota } = PANTALLAS.inicio();
    $("main > header").innerHTML = encabezado(titulo, nota);
  }
  decir(`${p.nombre}: ${enCasa(p)}. ${dicho(p)}`);
  clearTimeout(esperas.get(p.id));
  esperas.set(
    p.id,
    setTimeout(() => {
      if (!li.isConnected || li.dataset.paso === paso(p)) return;
      mover(
        () => {
          li.dataset.paso = paso(p);
        },
        () => $(".cuanto", li),
      );
    }, 450),
  );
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
      ) + palabra("Cerrar", 'data-calla aria-label="Cerrar el aviso"')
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
  reciente = null;
  mover(() => {
    atras();
    pintar();
  });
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
  $(`#${campo.id}-ayuda`).innerHTML = `<strong>${escapar(texto)}</strong>`;
  campo.focus();
  decir(texto);
}

function aplicarTicket() {
  const t = S.ticket;
  const abierta = $('.ticket [data-paso="poco"]');
  if (abierta) {
    abierta.scrollIntoView({ block: "center" });
    $(".boton", abierta).focus({ preventScroll: true });
    avisar(
      "Antes, di qué es cada producto pendiente.",
      null,
      '.ticket [data-paso="poco"] .boton',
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
  mover(() => {
    Object.assign(l, cambios);
    pintar();
  });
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
    mover(() => {
      p.stock = Math.round((antes - usado) * 100) / 100;
      pintar();
    });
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
    // Pressed again before it moved: it is still where it was.
    const enCarro = reciente?.id === i.id ? reciente.enCarro : !si;
    i.comprado = si;
    clearTimeout(esperas.get("compra"));
    esperas.set(
      "compra",
      setTimeout(() => {
        if (actual !== "compra") return;
        const conFoco = document.activeElement?.dataset.compra;
        reciente = { id: i.id, enCarro };
        mover(pintar, () => $(`li:has(${mismo}) .casilla`));
        if (conFoco)
          $(`[data-compra="${conFoco}"]`).focus({ preventScroll: true });
        despejar();
      }, 450),
    );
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
    mover(() => {
      p.stock = Math.round((p.stock + n) * 100) / 100;
      pintar();
    });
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
