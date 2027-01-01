/** The specimen sheet: every part of the system, in the palette and typeface chosen. */
(() => {
  const { icono, nombres } = ICONOS;
  const { tira, suelta, FIGURAS, CATEGORIAS } = BALDOSA;
  const { boton, solado, insignia, seccion, vacio, n, cuanto, minimo, PAUSA } =
    PIEZAS;

  const TINTAS = [
    ["Pared", "suelo", "el fondo"],
    ["Losa", "losa", "filas y botones"],
    ["Hueco", "campo", "donde se escribe"],
    ["Tinta", "tinta", "texto"],
    ["Tinta suave", "tinta-2", "texto secundario"],
    ["Junta", "junta", "borde de los controles y de los sitios vacíos"],
    ["Esmalte", "esmalte", "la baldosa puesta: lo que hay"],
    ["Acción", "accion", "lo que se pulsa"],
    ["Elegido", "elegido", "dónde estás"],
    ["No queda", "mal", "se acabó o caducó"],
    ["Queda poco", "poco", "por debajo del mínimo"],
  ];

  const LECHE = { id: "leche" };
  const REGLAS = [
    [
      "Faltan 4 litros",
      LECHE,
      2,
      6,
      "Tantos sitios como el mínimo. Lo que hay va puesto. Lo que falta es un sitio vacío, con la sombra de lo que va ahí.",
    ],
    [
      "Nada de 2 paquetes",
      { id: "cafe" },
      0,
      2,
      "Aunque no quede nada, la sombra dice qué falta.",
    ],
    [
      "24 huevos, mínimo 12",
      { id: "huevos" },
      24,
      12,
      "Lo que pasa del mínimo va en blanco, con el dibujo en color. Seis por hilera y nunca más de 12 sitios: aquí cada baldosa son 2 unidades, y la fila lo dice.",
    ],
    [
      "0,6 kilos, sin mínimo",
      { id: "pollo" },
      0.6,
      null,
      "La baldosa se corta a su medida.",
    ],
    [
      "1,5 de 2 kilos",
      { id: "arroz" },
      1.5,
      2,
      "Una entera y otra cortada por la mitad.",
    ],
    [
      "100 unidades, mínimo 40",
      { categoria: "Hogar" },
      100,
      40,
      "Cada baldosa son 10 unidades. La escala es 1, 2, 5, 10, 20, 50… la primera que quepa en 12.",
    ],
  ];

  const marca = (lado) =>
    `<svg class="logo" width="${lado}" height="${lado}" viewBox="0 0 48 48" role="img" aria-label="Icono de la aplicación: cuatro baldosas, falta una">${[
      [3, 3],
      [25, 3],
      [3, 25],
      [25, 25],
    ]
      .map(
        ([x, y], i) =>
          `<rect class="${i === 3 ? "falta" : "esta"}" x="${i === 3 ? x + 1 : x}" y="${i === 3 ? y + 1 : y}" width="${i === 3 ? 18 : 20}" height="${i === 3 ? 18 : 20}" rx="2"/>`,
      )
      .join("")}</svg>`;

  /** Pieces of 5 cents laid from zero, so the lengths can be compared. */
  function precios() {
    const datos = STOKY.precioLeche;
    const mejor = Math.min(...datos.map((d) => d.precio));
    const meses = { oct: "Octubre", nov: "Noviembre", dic: "Diciembre" };
    return `<div class="precios-leche"><p>Precio del litro de leche. Cada pieza son 5 céntimos.</p><ul role="list">${datos
      .map((d) => {
        const piezas = d.precio / 0.05;
        const w = piezas * 12;
        const es = d.precio === mejor;
        const juntas = Array.from(
          { length: Math.ceil(piezas) },
          (_, i) => `<rect x="${i * 12}" width="2" height="24"/>`,
        ).join("");
        return `<li>${meses[d.mes]}, ${d.tienda}<div><svg aria-hidden="true" viewBox="0 0 ${w + 1} 24" style="width:${((w + 1) / 253) * 100}%"><rect class="${es ? "mejor" : "otra"}" width="${w}" height="24"/><g class="junta">${juntas}</g></svg><span>${n(d.precio).padEnd(4, "0")} €${es ? " <b>El mejor</b>" : ""}</span></div></li>`;
      })
      .join("")}</ul></div>`;
  }

  const estados = (clase, texto) =>
    `<div class="fila-estados" inert>${[
      ["", "Normal"],
      ["es-encima", "Con el ratón"],
      ["es-pulsado", "Pulsado"],
      ["es-foco", "Con foco"],
      ["", "Desactivado", "disabled"],
      ["", "Trabajando", 'aria-busy="true"'],
    ]
      .map(
        ([c, rotulo, attr = ""]) =>
          `<div>${boton(`${clase} ${c}`, attr.includes("busy") ? "Guardando…" : texto, null, attr)}<span>${rotulo}</span></div>`,
      )
      .join("")}</div>`;

  PANTALLAS.sistema = (e) => ({
    titulo: "Sistema",
    html: `<div class="encabezado"><h1 tabindex="-1">Baldosa</h1></div>
    <div class="hoja">
      <div class="idea"><p>Una baldosa, una unidad. Lo que hay en casa está puesto, lo que falta es un sitio vacío, y se cuenta sin leer un número.</p><p>Cada baldosa lleva dibujado lo que es, y un dibujo sale solo en una baldosa. Hay un color para lo que tienes, otro más oscuro para lo que se pulsa y dos para los avisos. El módulo es de 48 píxeles y crece con la letra de quien lee.</p></div>
      ${seccion("s-ap", "Apariencia", null, `<div class="losa">${apariencia("hoja")}</div>`)}
      ${seccion("s-fila", "La fila", null, `<ul role="list" class="losas reglas">${REGLAS.map(([t, c, s, m, txt]) => `<li class="losa"><h3>${t}</h3>${tira(c, s, m)}<p>${txt}</p></li>`).join("")}</ul>`, "ancho")}
      ${seccion(
        "s-figuras",
        "Los dibujos",
        null,
        `<p class="texto">Uno por producto. Lo que no tiene el suyo lleva el de su categoría, y una categoría nueva, la caja.</p><ul role="list" class="losa dibujos">${Object.keys(
          FIGURAS,
        )
          .map(
            (f) =>
              `<li>${suelta({ id: f })}<span>${[...e.productos, ...e.lista.items].find((p) => p.id === f)?.nombre ?? (CATEGORIAS.includes(f) ? f : "Una categoría nueva")}</span></li>`,
          )
          .join("")}</ul>`,
        "ancho",
      )}
      ${seccion(
        "s-tamanos",
        "Los tres tamaños",
        null,
        `<div class="losa tamanos">${[
          [48, "Inicio y Cocina"],
          [36, "Inventario"],
          [28, "Compra"],
        ]
          .map(
            ([alto, t]) =>
              `<p>${tira({ id: "merluza" }, 2, 3, { alto })}<span>${alto} píxeles: ${t}</span></p>`,
          )
          .join("")}</div>`,
      )}
      ${seccion("s-color", "Color", null, `<p class="texto">Medido ahora mismo, en la paleta y el tema elegidos. El texto pide 7 a 1; un borde, 3 a 1.</p><ul role="list" class="losas colores">${TINTAS.map(([t, v, uso]) => `<li class="losa" data-color="${v}"><i class="pastilla" style="background:var(--${v})"></i><h3>${t}<span class="suave">${PAUSA}${uso}</span></h3><dl>${["Valor", "Sobre la pared", "Sobre la losa", "Con su texto"].map((que) => `<div><dt>${que}</dt><dd></dd></div>`).join("")}</dl></li>`).join("")}</ul>`, "ancho")}
      ${seccion("s-letra", "Letra", null, `<div class="losa letra"><p class="l-44">Cocina 40</p><p class="l-32">Compra semanal 32</p><p class="l-21">Se está acabando 21</p><p class="l-18">Aceite de oliva virgen extra 18</p><p>Quedan 2 litros, caduca en 5 días 17</p><p class="l-14">paquetes 14, lo más pequeño</p><p class="l-cifras">0123456789 7,44 €</p></div>`)}
      ${seccion(
        "s-modulo",
        "Módulo y junta",
        null,
        `<div class="losa modulos">${[
          ["48", "Un módulo: todo lo que se pulsa"],
          ["36", "Tres cuartos: la baldosa del inventario"],
          ["24", "Medio: los iconos"],
          ["12", "Un cuarto: los márgenes de dentro"],
          ["3", "La junta entre baldosas, y el canto de cada pieza"],
        ]
          .map(
            ([px, t]) =>
              `<p><i style="width:${px / 16}rem;height:${px / 16}rem"></i>${t}, ${px} px</p>`,
          )
          .join("")}</div>`,
      )}
      ${seccion("s-botones", "Botones", null, `<div class="losa botones">${estados("primaria", "Añadir existencias")}${estados("segunda", "Apuntar consumo")}${estados("borrar", "Eliminar lista")}${estados("suelto", "Corregir")}</div>`, "ancho")}
      ${seccion(
        "s-campos",
        "Campos",
        null,
        `<div class="losa formulario" inert><div class="campo"><label for="h-1">Cantidad</label><input id="h-1" inputmode="decimal" value="2" aria-describedby="h-1a" /><p class="ayuda" id="h-1a">Cuánto añades. Por ejemplo: 2.</p></div>
        <div class="campo"><label for="h-2">Cantidad usada</label><input id="h-2" value="9" aria-invalid="true" aria-describedby="h-2e" /><p class="error" id="h-2e">${icono("aviso")}<span>No hay tanto. Solo quedan 2 litros. Escribe esa cantidad o menos.</span></p></div>
        <div class="campo"><label for="h-3">Ubicación</label><div class="elige"><select id="h-3">${STOKY.ubicaciones.map((u) => `<option>${u}</option>`).join("")}</select>${icono("abrir")}</div></div>
        <label class="articulo casilla"><input type="checkbox" checked /><span class="marca">${icono("hecho")}</span><span>Avisar cuando quede poco</span></label></div>`,
      )}
      ${seccion("s-piezas", "Piezas", null, `<div class="losa piezas" inert><p>${insignia("mal", "No queda", "aviso")} ${insignia("poco", "Queda poco", "aviso")} ${insignia("bien", "No falta", "hecho")}</p><div class="vistas" role="group" aria-label="Ejemplo de vistas"><a href="#inventario" aria-current="true">Existencias</a><a href="#inventario-productos">Productos</a></div><div class="aviso"><p>Marcaste «Leche entera» como comprado.</p>${boton("en-aviso", "Deshacer", "deshacer")}</div></div>`)}
      ${seccion("s-mueve", "Movimiento", null, `<div class="losa mueve"><p>Pulsa − o +. La baldosa baja a su sitio, o se levanta y deja su sitio. Es lo único que se mueve: 260 milésimas, y la siguiente pulsación no espera.</p><p class="cuanto"><b>${cuanto(e.productos[0].stock, e.productos[0])}</b>${PAUSA} <span>${minimo(e.productos[0])}</span></p>${solado(e.productos[0], PANTALLAS.nueva(e, e.productos[0]), "hoja-")}</div>`)}
      ${seccion("s-dialogo", "Diálogo", null, `<div class="caja muestra-dialogo" inert><h3>¿Eliminar «Compra semanal» definitivamente?</h3><p>La lista y todo lo que hayas apuntado en ella desaparecen. No se puede deshacer.</p><div class="pie">${boton("segunda", "Cancelar")}${boton("borrar", "Sí, eliminar la lista")}</div></div>`)}
      ${seccion("s-vacio", "Vacío y cargando", null, `<div class="losa" inert>${vacio("Lista vacía", "Añade productos a tu lista.", boton("segunda", "Añadir un producto", "mas"))}</div><div class="losa cargando" aria-busy="true"><p>Cargando…</p>${tira(null, 0, 6)}</div>`)}
      ${seccion("s-precio", "Precio de la leche", null, `<div class="losa">${precios()}</div>`)}
      ${seccion("s-iconos", "Iconos", null, `<ul role="list" class="losa iconos">${nombres.map((i) => `<li>${icono(i)}<span class="oculto">${i === "mas" ? "más" : i}</span></li>`).join("")}</ul>`)}
      ${seccion("s-marca", "Icono de la aplicación", null, `<div class="losa marcas">${marca(192)}${marca(96)}${marca(48)}</div><p class="texto">Cuatro baldosas y falta una: lo que hace la aplicación.</p>`)}
    </div>`,
  });

  /* ------------------------------------------------- what the colours measure */
  const luz = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const razon = (a, b) => {
    const [x, y] = [luz(a), luz(b)].sort((p, q) => p - q);
    return `${n(Math.floor(((y + 0.05) / (x + 0.05)) * 10) / 10)} a 1`;
  };
  window.medirColores = () => {
    const estilo = getComputedStyle(document.documentElement);
    const c = (v) => estilo.getPropertyValue(`--${v}`).trim();
    for (const li of document.querySelectorAll("[data-color]")) {
      const v = li.dataset.color;
      const texto =
        v === "esmalte"
          ? "figura"
          : ["accion", "elegido", "mal", "poco"].includes(v)
            ? `${v}-tinta`
            : ["suelo", "losa", "campo"].includes(v)
              ? "tinta"
              : "losa";
      const celdas = li.querySelectorAll("dd");
      [
        c(v).toUpperCase(),
        razon(c(v), c("suelo")),
        razon(c(v), c("losa")),
        razon(c(v), c(texto)),
      ].forEach((t, i) => (celdas[i].textContent = t));
    }
  };
})();
