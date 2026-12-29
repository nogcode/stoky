/**
 * The specimen sheet. Its ratios are measured from the tokens as they stand,
 * so they are right in every palette and in both themes.
 */
window.Sistema = (() => {
  const TONOS = [
    [
      "papel",
      "Papel",
      "El fondo de todo",
      [
        ["tinta", 7],
        ["tinta-suave", 7],
        ["carmin", 7],
      ],
    ],
    [
      "hoja",
      "Hoja",
      "La hoja del día y los campos",
      [
        ["tinta", 7],
        ["tinta-suave", 7],
        ["carmin", 7],
      ],
    ],
    ["pulsado", "Papel pulsado", "Bajo el dedo o el ratón", [["tinta", 7]]],
    ["tinta", "Tinta", "Texto y botón principal", [["papel", 7]]],
    ["tinta-suave", "Tinta aguada", "Lo que acompaña", [["papel", 7]]],
    [
      "carmin",
      "Carmín",
      "Solo lo caducado y lo de hoy",
      [
        ["sobre-carmin", 7],
        ["papel", 7],
      ],
    ],
    [
      "corte",
      "Corte",
      "Filetes y bordes de control",
      [
        ["papel", 3],
        ["hoja", 3],
      ],
    ],
    ["cartera", "Cartera", "La navegación y su botón", [["cartera-tinta", 7]]],
    ["lengueta", "Lengüeta", "Dónde estás", [["lengueta-tinta", 7]]],
  ];
  const NOMBRES = Object.fromEntries(
    TONOS.map(([id, n]) => [id, n.toLowerCase()]),
  );
  Object.assign(NOMBRES, {
    "sobre-carmin": "su texto",
    "cartera-tinta": "su texto",
    "lengueta-tinta": "su texto",
  });

  const token = (id) =>
    getComputedStyle(document.documentElement)
      .getPropertyValue(`--${id}`)
      .trim();
  // A browser may hand 320ms back as .32s.
  const ms = (id) => {
    const v = token(id);
    return `${Math.round(Number.parseFloat(v) * (v.endsWith("ms") ? 1 : 1000))} ms`;
  };
  function luz(hex) {
    const [r, g, b] = [1, 3, 5]
      .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function razon(a, b) {
    const [x, y] = [luz(token(a)), luz(token(b))].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  }
  const cifra = (n) =>
    n.toLocaleString("es-ES", {
      minimumFractionDigits: 1,
      // Rounded down, so a sheet never shows a pass that is not one.
      maximumFractionDigits: 1,
      roundingMode: "floor",
    });

  const tonos = () =>
    TONOS.map(
      ([id, nombre, para, pares]) => `
      <li class="tone"><span class="tone-c" style="background:var(--${id})"></span><div><h3>${nombre}</h3><p>${token(id)}. ${para}.</p><p>${pares.map(([b]) => `${cifra(razon(id, b))}:1 con ${NOMBRES[b]}`).join("; ")}</p></div></li>`,
    ).join("");

  /** The drawing shows the shape; the list under it says every figure. */
  function grafico(datos) {
    const meses = ["oct", "nov", "dic"];
    const nombres = ["octubre", "noviembre", "diciembre"];
    const mes = (m) => nombres[meses.indexOf(m)];
    const x = (m) => 60 + meses.indexOf(m) * 118;
    const y = (p) => 210 - ((p - 0.8) / 0.3) * 180;
    const eur = (n) => `${n.toFixed(2).replace(".", ",")} €`;
    const merca = datos.filter((d) => d.tienda === "Mercadona");
    const barato = datos.reduce((a, b) => (b.precio < a.precio ? b : a));
    return `<svg class="chart" viewBox="0 0 360 250" aria-hidden="true">
      ${[0.8, 0.9, 1, 1.1].map((p) => `<path d="M40 ${y(p)}H350" stroke="var(--corte)" stroke-width="1"${p === 0.8 ? "" : ' stroke-dasharray="1 5"'}/><text x="32" y="${y(p) + 5}" text-anchor="end">${p.toFixed(1).replace(".", ",")}</text>`).join("")}
      ${meses.map((m) => `<text x="${x(m)}" y="238" text-anchor="middle">${mes(m)}</text>`).join("")}
      <path d="${merca.map((d, i) => `${i ? "L" : "M"}${x(d.mes)} ${y(d.precio)}`).join("")}" fill="none" stroke="var(--tinta)" stroke-width="2"/>
      ${datos
        .map((d) => {
          const lleno = d === barato;
          return `<rect x="${x(d.mes) - 6}" y="${y(d.precio) - 6}" width="12" height="12" fill="var(--${lleno ? "tinta" : "papel"})" stroke="var(--tinta)" stroke-width="2"/><text x="${x(d.mes)}" y="${y(d.precio) + (lleno ? 24 : -13)}" text-anchor="middle"${lleno ? ' class="strong"' : ""}>${eur(d.precio)}</text>`;
        })
        .join("")}
    </svg>
    <ul class="short short--one">${datos.map((d) => `<li><div><h3>${d.tienda}</h3><p>${mes(d.mes)}${d === barato ? ", el más barato" : ""}</p></div><b>${eur(d.precio)}</b></li>`).join("")}</ul>`;
  }

  /** A leaf held by two staples, its corner already lifting. */
  const marca = (lado) => `
    <svg width="${lado}" height="${lado}" viewBox="0 0 96 96" aria-hidden="true">
      <path d="M0 0h96v96H0z" fill="var(--cartera)"/>
      <path d="M20 24h56v36L58 80H20z" fill="var(--cartera-tinta)"/>
      <path d="M76 60 58 80V60z" fill="var(--carmin-marca)"/>
      <path d="M20 14h56v6H20z" fill="var(--cartera-tinta)"/>
      <path d="M30 17h10M56 17h10" stroke="var(--cartera)" stroke-width="2.5"/>
    </svg>`;

  function dibujar(p) {
    const { boton, hoja, chapa, contador, icon, datos } = {
      ...p,
      icon: window.icon,
    };
    const estados = [
      ["Normal", ""],
      ["Ratón encima", "is-hover"],
      ["Con el foco", "is-focus"],
      ["Pulsado", "is-active"],
    ];
    const muestra = (texto, clase) =>
      estados
        .map(
          ([n, c]) =>
            `<div><span>${n}</span>${boton(texto, "nada", { clase: `${clase} ${c}` })}</div>`,
        )
        .join("") +
      `<div><span>No disponible</span>${boton(texto, "nada", { clase, mas: "disabled" })}</div>`;
    return `
    ${p.cabeza("El sistema", "")}
    <div class="spec">
      <section><h2>La idea</h2><div class="prose">
        <p>Un inventario es cuestión de tiempo. Taco cuelga cada cosa del día en que caduca y ese día es lo primero que se ve en su fila, con el mes encima y el día de la semana debajo, como en el calendario de la cocina.</p>
        <p>Lo que ya pasó sigue en el taco porque nadie lo ha arrancado. Lo que no caduca lo dice y se aparta. Gastar y marcar es arrancar la hoja.</p>
      </div></section>

      <section><h2>Apariencia</h2>${p.apariencia()}</section>

      <section><h2>Color</h2><p>Medido ahora mismo, en la paleta y el tema elegidos. El texto pide 7:1 y los bordes de control, 3:1.</p><ul class="tones" id="tonos">${tonos()}</ul></section>

      <section><h2>La hoja</h2>
        <p>La tinta y el papel dicen cuánto apremia. Las palabras de la fila lo repiten, y el lector de pantalla oye la fecha como se dice: «domingo 27 de diciembre».</p>
        <div class="demo">${[-2, 0, 1, 5, 60, null].map((en) => `<div class="demo-leaf">${hoja(en)}<p>${p.plazo(en)}</p></div>`).join("")}</div>
      </section>

      <section><h2>Movimiento</h2>
        <p>Una sola cosa se mueve: la hoja se suelta por la esquina, cae y desaparece. Pasa al gastar lo último y al marcar algo como comprado. Lo de debajo ya ha cambiado cuando empieza a caer.</p>
        <div class="try"><div id="prueba" data-en="-2" aria-live="polite">${hoja(-2)}</div>${boton("Arrancar la hoja", "probar")}</div>
        <p>Dura ${ms("arranque")} y frena al final: <span class="curve">${token("curva")}</span>. El fondo de un botón cambia en ${ms("respuesta")}. Si el dispositivo pide menos movimiento, el cambio es inmediato y lo cuentan el aviso y la cuenta. El aviso con «Deshacer» no se va solo: espera a que lo cierres.</p>
      </section>

      <section><h2>Letra</h2><div class="sizes">
        <div><span class="big-date" aria-hidden="true">0123456789</span><span>Cifras: solo para el día del mes, de 18 a 104 px</span></div>
        <div><b style="font-size:2.5rem;line-height:1.1">Usar ya</b><span>40 px, para la cocina, a un metro</span></div>
        <div><b style="font-size:1.875rem;line-height:1.1">Inventario</b><span>30 px en el móvil, 36 px en pantallas mayores: el título</span></div>
        <div><b style="font-size:1.375rem">Se está acabando</b><span>22 px: una sección</span></div>
        <div><b style="font-size:1.125rem">Aceite de oliva virgen extra</b><span>18 px: el nombre de una cosa</span></div>
        <div><p style="font-size:1rem">Mejor precio: 8,45 € el litro en Mercadona</p><span>16 px: el texto corriente</span></div>
        <div><p style="font-size:.875rem">septiembre, unidades</p><span>14 px: el mes y la unidad. Solo el lomo, en un móvil de 320, baja a 13</span></div>
      </div></section>

      <section><h2>Forma y espacio</h2>
        <p>Cortes rectos, sin esquinas redondas ni sombras. Un filete separa; una línea de agujeros dice que por ahí se arranca; las grapas, que sigue sujeto.</p>
        <div class="shapes"><div><i class="s-line"></i><span>Filete</span></div><div><i class="s-dots"></i><span>Perforado</span></div><div><i class="s-bind"></i><span>Lomo con grapas</span></div></div>
        <div class="gaps">${[4, 8, 12, 16, 20, 28, 48].map((n) => `<div><i style="width:${n}px"></i><span>${n}</span></div>`).join("")}</div>
      </section>

      <section><h2>Botones</h2>
        <h3>Principal, uno por pantalla</h3><div class="states" inert>${muestra("Añadir existencias", "btn--main")}</div>
        <h3>Secundario</h3><div class="states" inert>${muestra("Apuntar consumo", "")}</div>
        <h3>Discreto y destructivo</h3><div class="demo" inert>${boton("Corregir", "nada", { clase: "btn--quiet", icono: "corregir" })}${boton("Eliminar lista", "nada", { clase: "btn--danger" })}${boton("Añadiendo…", "nada", { clase: "btn--main", mas: 'aria-disabled="true"' })}</div>
      </section>

      <section><h2>Campos</h2>
        <div class="demo" inert>
          <div class="field"><label for="e1">Cantidad</label><input class="input" id="e1" inputmode="decimal" value="2" aria-describedby="e1h" /><span class="hint" id="e1h">Cuánto añades. Por ejemplo: 2.</span></div>
          <div class="field"><label for="e2">Cantidad usada</label><input class="input" id="e2" inputmode="decimal" value="9" aria-invalid="true" aria-describedby="e2h" /><span class="error" id="e2h">${icon("aviso")}<span>De este producto solo quedan 2 litros. Escribe esa cantidad o menos.</span></span></div>
          <div class="field pick"><label for="e3">Ubicación</label><select class="input" id="e3">${datos.ubicaciones.map((u) => `<option>${u}</option>`).join("")}</select>${icon("abajo")}</div>
        </div>
        <div class="demo" inert><label class="check"><input class="box" type="checkbox" checked /> Mantener la sesión iniciada</label><label class="check"><input class="box" type="checkbox" /> Solo lo que se está acabando</label></div>
      </section>

      <section><h2>Estados y controles</h2>
        <div class="demo">${chapa("ok")}${chapa("poco")}${chapa("nada")}${chapa("ok", -2)}</div>
        <div class="demo" inert>${contador(p.producto("huevos")).replaceAll('id="', 'id="demo-').replaceAll("data-do=", "data-demo=")}</div>
        <div class="views views--demo" inert role="group" aria-label="Vistas de ejemplo"><button type="button" aria-pressed="true">${icon("hecho")}Existencias</button><button type="button" aria-pressed="false">Productos</button></div>
      </section>

      <section><h2>Una fila</h2><ul class="rows rows--demo" inert><li class="row">${hoja(5)}<div class="row-head"><h3>Leche entera</h3><p>Nevera, caduca en 5 días</p></div><div class="row-state">${chapa("poco")}<span class="suave">Mínimo 6</span></div>${contador(p.producto("leche")).replaceAll('id="', 'id="demo-').replaceAll("data-do=", "data-demo=")}</li></ul></section>

      <section><h2>Avisos y diálogo</h2>
        <div class="snack-in" inert><p>Has usado 1 bolsa de «Espinacas».</p>${boton("Deshacer", "nada")}</div>
        <div class="dialog-demo" inert><h3>¿Eliminar «Compra semanal» definitivamente?</h3><p>La lista y todo lo que hayas apuntado en ella desaparecen. No se puede deshacer.</p><div class="demo">${boton("Cancelar", "nada")}${boton("Sí, eliminar la lista", "nada", { clase: "btn--danger" })}</div></div>
      </section>

      <section><h2>Vacío y cargando</h2>
        <div class="empty empty--demo" inert><h3>No hay nada apuntado</h3><p>Cuando algo baje del mínimo aparecerá aquí, o añádelo tú desde tus listas.</p>${boton("Añadir un producto", "nada", { icono: "mas" })}</div>
        <div class="row row--ghost" role="img" aria-label="Cargando…"><span class="ghost" style="grid-area:leaf;height:5.5rem"></span><span class="ghost" style="grid-area:head;height:1.25rem;width:60%"></span><span class="ghost" style="grid-area:state;height:1rem"></span><span class="ghost" style="grid-area:step;height:3rem;width:10rem"></span></div>
      </section>

      <section><h2>Precio de la leche</h2><p>El más barato va relleno. Mercadona es la única tienda con tres compras, y por eso la única con línea.</p>${grafico(datos.precioLeche)}</section>

      <section><h2>Iconos</h2><p>Caja de 24, trazo de 2, remates rectos: cortados con guillotina.</p><ul class="glyphs">${Object.keys(
        window.ICONS,
      )
        .map(
          (k) =>
            `<li>${icon(k)}<span>${{ codigo: "código", mas: "más" }[k] ?? k}</span></li>`,
        )
        .join("")}</ul></section>

      <section><h2>Marca</h2><p>Una hoja sujeta por dos grapas, con la esquina ya levantada.</p><div class="mark">${marca(128)}${marca(64)}${marca(40)}</div></section>
    </div>`;
  }

  dibujar.medir = () => {
    const ul = document.getElementById("tonos");
    if (ul) ul.innerHTML = tonos();
  };
  return dibujar;
})();
