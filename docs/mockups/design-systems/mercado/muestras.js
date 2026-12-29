/** The specimen sheet. Its ratios are measured from the tokens as it is drawn. */
(() => {
  const S = STOKY;
  const {
    TRAZOS,
    icono,
    cartel,
    pegatina,
    cartelStock,
    paso,
    existencia,
    estadoFila,
    boton,
    selector,
    graficaLeche,
    cartelMarca,
    apariencia,
    $,
    porId,
    titulo,
  } = Piezas;

  const COLORES = [
    ["suelo", "Suelo", "La pared", "tinta"],
    ["suelo-2", "Cajón", "Barras y fondos", "tinta"],
    ["tinta", "Tinta", "Texto y botones", "sobre-tinta"],
    ["tinta-suave", "Tinta suave", "Texto secundario", "suelo"],
    ["borde", "Borde", "Bordes de control", "suelo"],
    ["amarillo", "Cartón amarillo", "Queda poco, precio", "sobre-amarillo"],
    ["rosa", "Cartón rosa", "Sin stock, caducado", "sobre-rosa"],
    ["error", "Error", "Avisos de un campo", "suelo"],
  ];

  /** Tokens of the current palette in either theme, whatever the page wears. */
  function leeTemas() {
    const sonda = document.createElement("i");
    document.body.append(sonda);
    const lee = (tema) => {
      sonda.dataset.paleta = Ajustes.estado.paleta;
      sonda.dataset.theme = tema;
      const estilo = getComputedStyle(sonda);
      return (nombre) => estilo.getPropertyValue(`--${nombre}`).trim();
    };
    const leido = ["light", "dark"].map((tema) => {
      const v = lee(tema);
      return COLORES.map(([id, , , par]) => ({ hex: v(id), par: v(par) }));
    });
    sonda.remove();
    return leido;
  }

  const luminancia = (hex) => {
    const [r, g, b] = [1, 3, 5]
      .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contraste = (a, b) => {
    const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
    return ((x + 0.05) / (y + 0.05)).toFixed(1).replace(".", ",");
  };

  function mideMuestras() {
    const [claro, oscuro] = leeTemas();
    const celda = ({ hex, par }) =>
      `<td><span class="tono" style="background:${hex}"></span><span>${hex}<br />${contraste(hex, par)} : 1</span></td>`;
    $("#colores tbody").innerHTML = COLORES.map(
      ([, nombre, uso, par], i) =>
        `<tr><th scope="row">${nombre}<span>${uso}. Medido con ${par.replaceAll("-", " ")}</span></th>${celda(claro[i])}${celda(oscuro[i])}</tr>`,
    ).join("");
  }

  /** `muda`: it only shows a state, and does nothing if pressed. */
  const pieza = (titulo, contenido, muda = true) =>
    `<div class="pieza"><h3>${titulo}</h3><div ${muda ? "inert" : ""}>${contenido}</div></div>`;

  const capitulo = (id, titulo, intro, contenido) =>
    `<section class="capitulo" aria-labelledby="m-${id}"><h2 id="m-${id}">${titulo}</h2>${intro ? `<p class="intro">${intro}</p>` : ""}${contenido}</section>`;

  function muestras() {
    const leche = porId("leche");
    const huevos = porId("huevos");
    return `${titulo("Mercado", { bajo: "Hoja de muestras" })}
  <p class="filosofia">Di en voz alta lo que importa y todo lo demás en voz normal. Un cartel vale para todo su cajón, y en él va la cifra que decide: en Compra lo que gastarás en cada tienda, en Inventario cuántas cosas faltan, en Cocina los días. El resto de la pantalla es pared y tinta.</p>
  ${capitulo("apariencia", "Apariencia", "", apariencia("m"))}
  ${capitulo(
    "cartel",
    "El cartel",
    "Cartón cortado a mano: cuatro bordes rectos, ninguno del todo paralelo. El entero va grande, los decimales arriba y subrayados, la unidad debajo. La palabra dice lo mismo que el color.",
    `<ul class="muestrario">
      <li>${cartel({ palabra: "en Lidl", valor: "0,85", ud: "€/litro", tono: "amarillo", clase: "grande" })}<p>Precio</p></li>
      <li>${cartel({ palabra: "Queda poco", valor: "2", ud: "litros", tono: "amarillo", clase: "grande" })}<p>Falta algo</p></li>
      <li>${cartel({ palabra: "Caducado hace", valor: "2", ud: "días", tono: "rosa", clase: "grande" })}<p>Ahora mismo</p></li>
      <li>${cartel({ palabra: "Correcto", valor: "24", ud: "unidades", clase: "grande" })}<p>Todo bien: sin cartón</p></li>
    </ul>
    <h3>El cartel de un cajón</h3>
    <p class="intro">En una línea, encima de todo aquello para lo que vale.</p>
    <p class="juntas">${cartel({ palabra: "Lidl", valor: "10,20", ud: "€", tono: "amarillo", clase: "tira" })}${cartel({ palabra: "Sin stock", valor: "2", ud: "", tono: "rosa", clase: "tira" })}</p>
    <h3>La pegatina</h3>
    <p class="intro">El óvalo de la fruta marca un estado en una cosa que ya tiene su sitio.</p>
    <p class="juntas">${pegatina("Caducado hace 2 días", "rosa")}${pegatina("Caduca mañana", "amarillo")}${pegatina("Confirmado", "tinta", "visto")}${pegatina("Reconocido automáticamente")}</p>`,
  )}
  ${capitulo(
    "color",
    "Color",
    "El cartón es siempre un fondo para la tinta, nunca texto ni borde.",
    `<table class="colores" id="colores"><thead><tr><th scope="col">Nombre</th><th scope="col">Claro</th><th scope="col">Oscuro</th></tr></thead><tbody></tbody></table>`,
  )}
  ${capitulo(
    "letra",
    "Letra",
    "Las cifras de los carteles tienen su propia letra. Todo lo demás usa una sola familia.",
    `<p class="cifra numeros"><span class="entero">0123456789</span></p>
    <dl class="escala">
      <div><dt>Título, 32 a 40</dt><dd class="e-titulo">Compra semanal</dd></div>
      <div><dt>Sección, 22 a 24</dt><dd class="e-seccion">Se está acabando</dd></div>
      <div><dt>Producto, 18</dt><dd class="nombre">Aceite de oliva virgen extra</dd></div>
      <div><dt>Texto, 16</dt><dd>Caduca en los próximos 7 días</dd></div>
      <div><dt>Detalle, 15</dt><dd class="donde">Despensa, mínimo 2</dd></div>
      <div><dt>Mínimo, 14</dt><dd class="e-minimo">Queda poco</dd></div>
    </dl>`,
  )}
  ${capitulo(
    "forma",
    "Forma, línea y espacio",
    "",
    `<ul class="formas">
      <li><span class="forma f-control"></span><p>Controles: esquina de 6 px y borde de 1,5 o 2 px</p></li>
      <li><span class="forma f-carton"></span><p>Cartel: corte recto con 1 a 3 px de desvío</p></li>
      <li><span class="forma f-ovalo"></span><p>Estado y elección: óvalo</p></li>
      <li><span class="forma f-trazo"></span><p>Lo elegido va subrayado con rotulador</p></li>
    </ul>
    <p class="intro">Espacios de 4, 8, 16, 28 y 64 px. Las filas se separan con una línea de 1 px y las secciones empiezan con otra de 1,5 px en tinta.</p>`,
  )}
  ${capitulo(
    "movimiento",
    "Movimiento",
    "Todo lo que se mueve lo escribe el rotulador, de izquierda a derecha, y solo cuando alguien toca algo. Una cifra nueva se escribe en 220 ms, y también el subrayado de una vista y la marca de lo comprado. Si el cartel cambia de color, se clava otro en 320 ms. Quien pide menos movimiento ve el cambio de golpe.",
    `<div class="demo"><output id="m-demo" data-queda="3">${cartelStock({ ...leche, stock: 3, minimo: 3 }, "grande")}</output>${boton("Usar 1 litro", { clase: "linea", attrs: "data-escribe" })}</div>`,
  )}
  ${capitulo(
    "botones",
    "Botones",
    "",
    `<div class="piezas">
    ${pieza("Principal", `${boton("Añadir existencias", { icon: "mas" })}${boton("Encima", { icon: "mas", clase: "es-hover" })}${boton("Con foco", { icon: "mas", clase: "es-foco" })}${boton("Añadir existencias", { icon: "mas", attrs: "disabled" })}${boton("Añadiendo…", { attrs: 'aria-busy="true" aria-disabled="true"', clase: "ocupado" })}`)}
    ${pieza("Secundario", `${boton("Apuntar consumo", { clase: "linea" })}${boton("Encima", { clase: "linea es-hover" })}${boton("Con foco", { clase: "linea es-foco" })}${boton("Apuntar consumo", { clase: "linea", attrs: "disabled" })}`)}
    ${pieza("De fila y de borrar", `${boton("Corregir", { icon: "corregir", clase: "texto" })}${boton("Eliminar lista", { clase: "peligro" })}`)}
    </div>`,
  )}
  ${capitulo(
    "campos",
    "Campos y controles",
    "",
    `<div class="piezas">
    ${pieza("Campo", `<div class="campo"><label for="m-cantidad">Cantidad</label><input id="m-cantidad" inputmode="decimal" value="2" aria-describedby="m-pista" /><p class="pista" id="m-pista">Cuánto añades, en litros. Por ejemplo: 2.</p></div>`, false)}
    ${pieza("Campo con error", `<div class="campo"><label for="m-usada">Cantidad usada</label><input id="m-usada" inputmode="decimal" value="9" aria-invalid="true" aria-describedby="m-error" /><p class="error" id="m-error">${icono("aviso")}Solo quedan 2 litros. Escribe esa cantidad o menos.</p></div>`)}
    ${pieza(
      "Lista desplegable",
      selector(
        "m-sitio",
        "Ubicación",
        S.ubicaciones.map((u) => [u, u]),
        "Nevera",
      ),
      false,
    )}
    ${pieza("Casilla", `<label class="opcion"><input type="checkbox" checked /><span class="ovalo" aria-hidden="true">${icono("visto")}</span><span>Leche entera</span></label><label class="opcion"><input type="checkbox" /><span class="ovalo" aria-hidden="true">${icono("visto")}</span><span>Café molido natural</span></label>`, false)}
    ${pieza("Cantidad", [leche, huevos].map((p) => `<ul class="suelta" data-grupo=""><li data-producto="${p.id}">${existencia(p)}${paso(p)}<span class="estado">${estadoFila(p, "")}</span></li></ul>`).join(""), false)}
    ${pieza("Cambio de vista", `<div class="vistas" role="group" aria-label="Vistas de ejemplo"><button type="button" aria-pressed="true"><span>Existencias</span></button><button type="button" aria-pressed="false"><span>Productos</span></button></div>`)}
    </div>`,
  )}
  ${capitulo(
    "filas",
    "Fila, aviso y diálogo",
    "",
    `<div class="piezas">
    ${pieza("Fila", `<ul class="filas"><li class="fila-inicio"><div><p class="nombre">${leche.nombre}</p><p>0,85 €/litro en Lidl</p></div>${cartelStock(leche)}</li></ul>`)}
    ${pieza("Aviso", `<div class="aviso"><p>Marcaste «Leche entera» como comprado</p><div class="aviso-botones"><button type="button">Deshacer</button><button type="button" class="solo-icono">${icono("cerrar")}</button></div></div>`)}
    ${pieza("Diálogo", boton("Abrir el diálogo", { clase: "linea", attrs: 'data-dialogo="consumir"' }), false)}
    ${pieza("Vacío", `<div class="vacio"><p>Todavía no tienes listas. Crea una para apuntar lo que hace falta.</p>${boton("Crear lista", { icon: "mas" })}</div>`)}
    ${pieza("Cargando", `<div class="cargando"><p>Cargando…</p>${`<div aria-hidden="true"><i></i><i></i></div>`.repeat(2)}</div>`)}
    </div>`,
  )}
  ${capitulo(
    "iconos",
    "Iconos",
    "Dibujados para esto: rejilla de 24, trazo de 2,25 y punta redonda.",
    `<ul class="iconos">${Object.keys(TRAZOS)
      .map((n) => `<li>${icono(n)}<span>${n}</span></li>`)
      .join("")}</ul>`,
  )}
  ${capitulo("precio", "El precio de la leche", "La línea es la tienda de siempre. El cartel va en el mejor precio.", graficaLeche())}
  ${capitulo("marca", "La marca", "Un cartel clavado en su cajón.", `<div class="marcas"><span class="app">${cartelMarca()}</span><span class="app pequena">${cartelMarca()}</span></div>`)}`;
  }

  window.Muestras = { muestras, mideMuestras };
})();
