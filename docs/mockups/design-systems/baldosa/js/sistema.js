/** The specimen sheet: every part of the system, in the palette and typeface chosen. */
(() => {
  const { icono, nombres } = ICONOS;
  const { tira, avance, suelo, MOLDES, COLOCACIONES } = BALDOSA;
  const { boton, solado, insignia, seccion, vacio, n, cuanto, minimo } = PIEZAS;

  const TINTAS = [
    ["Cemento", "suelo", "el fondo y las juntas"],
    ["Losa", "losa", "filas y botones"],
    ["Hueco", "campo", "donde se escribe"],
    ["Tinta", "tinta", "texto"],
    ["Tinta suave", "tinta-2", "texto secundario"],
    ["Junta", "junta", "borde de cada control"],
    ["Acción", "accion", "lo que se pulsa"],
    ["Elegido", "elegido", "dónde estás"],
    ["Sin stock", "mal", "se acabó o caducó"],
    ["Queda poco", "poco", "por debajo del mínimo"],
  ];
  const PIGMENTOS = [
    ["Hondo", "b-hondo"],
    ["Vivo", "b-vivo"],
    ["Rojo", "b-rojo"],
    ["Claro", "b-claro"],
    ["Negro", "b-negro"],
    ["Cal", "b-cal"],
  ];

  const REGLAS = [
    [
      "Faltan 4 L",
      "Lácteos",
      2,
      6,
      "Tantos sitios como el mínimo. Lo que hay va puesto; lo que falta es cemento a la vista.",
    ],
    [
      "24 huevos, mínimo 12",
      "Frescos",
      24,
      12,
      "Lo que pasa del mínimo se pone liso, sin dibujo. Nunca más de 12 sitios: aquí cada baldosa son 2 unidades, y la fila lo dice.",
    ],
    [
      "0,6 kg, sin mínimo",
      "Frescos",
      0.6,
      null,
      "Una baldosa cortada a su medida. Sin mínimo nada falta, así que no se dibuja ningún hueco.",
    ],
    [
      "1,5 de 2 kg",
      "Despensa",
      1.5,
      2,
      "La baldosa cortada deja ver el resto de su sitio.",
    ],
    [
      "Nada de 2 paquetes",
      "Desayuno",
      0,
      2,
      "Todo cemento. Se ve antes de leerlo.",
    ],
    [
      "100 unidades, mínimo 40",
      "Hogar",
      100,
      40,
      "Cada baldosa son 10 unidades. La escala es 1, 2, 5, 10, 20, 50… la primera que quepa en 12.",
    ],
  ];

  const marca = (lado) =>
    `<svg class="logo" width="${lado}" height="${lado}" viewBox="0 0 48 48" role="img" aria-label="Icono de la aplicación: cuatro baldosas, falta una"><rect class="hueco" width="48" height="48"/>${[
      [0, 0, 0],
      [24, 0, 1],
      [0, 24, 3],
    ]
      .map(
        ([x, y, g]) =>
          `<use href="#m-casa" width="24" height="24" transform="translate(${x} ${y}) rotate(${g * 90} 12 12)"/>`,
      )
      .join("")}</svg>`;

  /** Half tiles of 5 cents laid from zero, so the lengths can be compared. */
  function precios() {
    const datos = STOKY.precioLeche;
    const mejor = Math.min(...datos.map((d) => d.precio));
    const meses = { oct: "Octubre", nov: "Noviembre", dic: "Diciembre" };
    return `<div class="precios-leche"><table><caption>Precio del litro de leche. Cada pieza son 5 céntimos.</caption><thead><tr><th scope="col">Mes y tienda</th><th scope="col">Precio por litro</th></tr></thead><tbody>${datos
      .map((d) => {
        const piezas = d.precio / 0.05;
        const w = piezas * 12;
        const es = d.precio === mejor;
        const juntas = Array.from(
          { length: Math.ceil(piezas) },
          (_, i) => `<rect x="${i * 12}" width="1" height="24"/>`,
        ).join("");
        return `<tr><th scope="row">${meses[d.mes]}, ${d.tienda}</th><td><svg aria-hidden="true" viewBox="0 0 ${w + 1} 24" style="width:${((w + 1) / 253) * 100}%"><rect class="${es ? "mejor" : "otra"}" width="${w}" height="24"/><g class="junta">${juntas}<rect width="${w}" height="1"/><rect y="23" width="${w}" height="1"/><rect x="${w}" width="1" height="24"/></g></svg><span>${n(d.precio).padEnd(4, "0")} €${es ? " <b>El mejor</b>" : ""}</span></td></tr>`;
      })
      .join("")}</tbody></table></div>`;
  }

  const estados = (clase, texto) =>
    `<div class="fila-estados">${[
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
      <div class="idea"><p>La cantidad es un suelo que se va poniendo. Lo que hay en casa está embaldosado, lo que falta es cemento a la vista, y se ve cuánto falta antes de leer un número.</p><p>Todo ocupa un módulo de 48 píxeles o una parte exacta de él. Nada brilla, nada flota y nada lleva esquinas redondas: las piezas se separan por la junta.</p></div>
      ${seccion("s-ap", "Apariencia", null, `<div class="losa">${apariencia("hoja")}</div>`)}
      ${seccion("s-fila", "La fila", null, `<ul class="losas reglas">${REGLAS.map(([t, c, s, m, txt]) => `<li class="losa"><h3>${t}</h3>${tira(c, s, m, { alto: 24 })}<p>${txt}</p></li>`).join("")}</ul>`, "ancho")}
      ${seccion(
        "s-moldes",
        "Un molde por categoría",
        null,
        `<ul class="moldes-hoja">${Object.keys(MOLDES)
          .map(
            (c) => `<li>${tira(c, 4, 4, { alto: 48 })}<span>${c}</span></li>`,
          )
          .join("")}</ul>`,
        "ancho",
      )}
      ${seccion(
        "s-casa",
        "La baldosa de la casa",
        null,
        `<p class="texto">Es siempre la misma. Cada sección la coloca girada de otra manera, como se hacía con un solo molde.</p><ul class="colocaciones">${Object.keys(
          COLOCACIONES,
        )
          .filter((c) => c !== "sistema")
          .map(
            (c) =>
              `<li>${suelo(c)}<span>${{ inicio: "Inicio", inventario: "Inventario", compra: "Compra", ticket: "Tickets", cocina: "Cocina" }[c]}</span></li>`,
          )
          .join("")}</ul>`,
        "ancho",
      )}
      ${seccion("s-color", "Color", null, `<p class="texto">Medido ahora mismo, en la paleta y el tema elegidos. El texto pide 7 a 1; un borde, 3 a 1.</p><div class="desborda" tabindex="0" role="region" aria-label="Tabla de colores"><table class="tabla colores"><thead><tr><th scope="col">Color</th><th scope="col">Valor</th><th scope="col">Sobre cemento</th><th scope="col">Sobre losa</th><th scope="col">Con su texto</th></tr></thead><tbody>${TINTAS.map(([t, v, uso]) => `<tr data-color="${v}"><th scope="row"><i class="pastilla" style="background:var(--${v})"></i><span>${t}<span class="suave">${uso}</span></span></th><td></td><td></td><td></td><td></td></tr>`).join("")}</tbody></table></div><ul class="pigmentos">${PIGMENTOS.map(([t, v]) => `<li data-pigmento="${v}"><i style="background:var(--${v})"></i><b>${t}</b><span></span></li>`).join("")}</ul>`, "ancho")}
      ${seccion("s-letra", "Letra", null, `<div class="losa letra"><p class="l-44">Cocina 40</p><p class="l-32">Compra semanal 32</p><p class="l-21">Se está acabando 21</p><p class="l-18">Aceite de oliva virgen extra 18</p><p>Quedan 2 L, caduca en 5 días 17</p><p class="l-14">paquetes 14, lo más pequeño</p><p class="l-cifras">0123456789 7,44 €</p></div>`)}
      ${seccion(
        "s-modulo",
        "Módulo y junta",
        null,
        `<div class="losa modulos">${[
          ["48", "Un módulo: todo lo que se pulsa"],
          ["36", "Tres cuartos: la fila donde falta algo"],
          ["24", "Medio: la fila que está bien, los iconos"],
          ["12", "Un cuarto: los márgenes de dentro"],
          ["2", "La junta entre losas"],
        ]
          .map(
            ([px, t]) =>
              `<p><i style="width:${px}px;height:${px}px"></i>${t}, ${px} px</p>`,
          )
          .join("")}</div>`,
      )}
      ${seccion("s-botones", "Botones", null, `<div class="losa botones">${estados("primaria", "Añadir stock")}${estados("segunda", "Apuntar consumo")}${estados("borrar", "Eliminar lista")}${estados("suelto", "Corregir")}</div>`, "ancho")}
      ${seccion(
        "s-campos",
        "Campos",
        null,
        `<div class="losa formulario"><div class="campo"><label for="h-1">Cantidad</label><input id="h-1" inputmode="decimal" value="2" aria-describedby="h-1a" /><p class="ayuda" id="h-1a">Cuánto añades. Por ejemplo: 2.</p></div>
        <div class="campo"><label for="h-2">Cantidad usada</label><input id="h-2" value="9" aria-invalid="true" aria-describedby="h-2e" /><p class="error" id="h-2e">No hay tanto. Solo quedan 2 L. Escribe esa cantidad o menos.</p></div>
        <div class="campo"><label for="h-3">Ubicación</label><div class="elige"><select id="h-3">${STOKY.ubicaciones.map((u) => `<option>${u}</option>`).join("")}</select>${icono("abrir")}</div></div>
        <label class="articulo casilla"><input type="checkbox" checked /><span class="marca">${icono("hecho")}</span><span>Avisar cuando quede poco</span></label></div>`,
      )}
      ${seccion("s-piezas", "Piezas", null, `<div class="losa piezas"><p>${insignia("mal", "Sin stock", "aviso")} ${insignia("poco", "Queda poco", "aviso")} ${insignia("bien", "Correcto", "hecho")}</p><div class="vistas" role="group" aria-label="Ejemplo de vistas"><a href="#inventario" aria-current="true">Existencias</a><a href="#inventario-productos">Productos</a></div><div class="aviso"><p>Marcaste «Leche entera» como comprado</p>${boton("en-aviso", "Deshacer", "deshacer")}</div></div>`)}
      ${seccion("s-mueve", "Movimiento", null, `<div class="losa mueve"><p>Pulsa − o +. La baldosa baja a su sitio, o se levanta y deja el cemento. Es lo único que se mueve: 260 milésimas, y la siguiente pulsación no espera.</p><p class="cuanto"><b>${cuanto(e.productos[0].stock, e.productos[0])}</b> <span>${minimo(e.productos[0])}</span></p>${solado(e.productos[0], { alto: 36, ...PANTALLAS.nueva(e, e.productos[0]) }, "hoja-")}</div>`)}
      ${seccion("s-dialogo", "Diálogo", null, `<div class="caja muestra-dialogo"><h3>¿Eliminar «Compra semanal» definitivamente?</h3><p>La lista y todo lo que hayas apuntado en ella desaparecen. No se puede deshacer.</p><div class="pie">${boton("segunda", "Cancelar")}${boton("borrar", "Sí, eliminar la lista")}</div></div>`)}
      ${seccion("s-vacio", "Vacío y cargando", null, `<div class="losa">${vacio("Lista vacía", "Añade productos a tu lista.", boton("segunda", "Añadir un producto", "mas"))}</div><div class="losa cargando" aria-busy="true"><p>Cargando…</p>${avance(0, 6, { alto: 24 })}</div>`)}
      ${seccion("s-precio", "Precio de la leche", null, `<div class="losa">${precios()}</div>`)}
      ${seccion("s-iconos", "Iconos", null, `<ul class="losa iconos">${nombres.map((i) => `<li>${icono(i)}</li>`).join("")}</ul>`)}
      ${seccion("s-marca", "Icono de la aplicación", null, `<div class="losa marcas">${marca(192)}${marca(96)}${marca(48)}</div><p class="texto">Cuatro baldosas y falta una, como en toda cocina vieja.</p>`)}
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
    for (const tr of document.querySelectorAll("[data-color]")) {
      const v = tr.dataset.color;
      const texto = ["accion", "elegido", "mal", "poco"].includes(v)
        ? `${v}-tinta`
        : ["suelo", "losa", "campo"].includes(v)
          ? "tinta"
          : "losa";
      const celdas = tr.querySelectorAll("td");
      [
        c(v).toUpperCase(),
        razon(c(v), c("suelo")),
        razon(c(v), c("losa")),
        razon(c(v), c(texto)),
      ].forEach((t, i) => (celdas[i].textContent = t));
    }
    for (const li of document.querySelectorAll("[data-pigmento]"))
      li.querySelector("span").textContent = c(
        li.dataset.pigmento,
      ).toUpperCase();
  };
})();
