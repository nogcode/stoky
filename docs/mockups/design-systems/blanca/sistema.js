/* The specimen sheet. Ratios and hexes are measured on the page itself, so
   they are always those of the palette and theme being looked at. */
const SUPERFICIES = [
  ["pared", "Pared", "Lo que hay detrás del aparato"],
  ["hueco", "Hueco", "Campos, ranuras: lo que está hundido"],
  ["panel", "Panel", "Lo que está bien"],
  ["alto", "Panel alto", "Lo que pide algo"],
  ["mando", "Mando", "Título, lugares y tecla"],
];
const hex = (nombre) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue(`--${nombre}`)
    .trim();
function luz(color) {
  const c = [1, 3, 5].map((i) => {
    const v = Number.parseInt(color.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const razon = (a, b) => {
  const [x, y] = [luz(hex(a)), luz(hex(b))].sort((m, n) => n - m);
  return `${((x + 0.05) / (y + 0.05)).toLocaleString("es-ES", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}:1`;
};
const color = (id, nombre, uso, medidas) => `
  <li><i style="background: var(--${id})"></i><span class="nombre">${nombre}</span><span class="dato">${hex(id)}</span>
  <span class="leve">${uso}. ${medidas}.</span></li>`;
const medidas = () => `<ul role="list" class="lineas colores">
  ${SUPERFICIES.map(([id, n, uso]) => {
    const t = id === "mando" ? "mando-tinta" : "tinta";
    return color(
      id,
      n,
      uso,
      `Tinta encima ${razon(t, id)}, tinta suave ${razon(`${t}-2`, id)}`,
    );
  }).join("")}
  ${color("junta", "Junta", "La sombra entre dos paneles", "No lleva texto")}
  ${color("tinta", "Tinta", "Lo que hay que leer, y lo elegido", `Sobre el panel alto ${razon("tinta", "alto")}`)}
  ${color("tinta-2", "Tinta suave", "Lo que acompaña", `Sobre el panel ${razon("tinta-2", "panel")}, sobre el hueco ${razon("tinta-2", "hueco")}`)}
  ${color("borde", "Borde", "El filo de un campo o una casilla", `Sobre el panel alto ${razon("borde", "alto")}, sobre el hueco ${razon("borde", "hueco")}`)}
  ${color("gris", "Tecla gris", "Todo lo demás que se pulsa", `Su texto ${razon("tinta", "gris")}`)}
  ${color("tecla", "La tecla", "La acción principal y nada más", `Su texto ${razon("tecla-tinta", "tecla")}`)}
</ul>`;

/** Every size as it is set in the typeface that is on. */
const letra = (nombre, token, texto) => {
  const rem = getComputedStyle(document.documentElement)
    .getPropertyValue(`--${token}`)
    .match(/([\d.]+)rem/)[1];
  return `<li><span style="font: var(--${token})">${texto}</span><span class="leve">${nombre}, ${numero(Math.round(rem * 160) / 10)}</span></li>`;
};
const letras = () =>
  letra("Título", "t-titulo", "Inventario") +
  letra("Sección", "t-seccion", "Piden algo") +
  letra("Nombre", "t-nombre", "Aceite de oliva virgen extra") +
  letra("Texto", "t-texto", "Cómo lo llamáis en casa.") +
  letra("Estado", "t-estado", "Caducó hace 2 días") +
  letra("Apoyo", "t-apoyo", "Nevera, mínimo 6 L") +
  letra("Cifra", "t-cifra", "0123456789") +
  letra("Mínimo", "t-minimo", "unidades") +
  letra("Cocina", "t-lejos-titulo", "Usar ya");

const apariencia = (sufijo) => {
  const grupo = (que, titulo, opciones) => `
    <fieldset><legend>${titulo}</legend>${opciones
      .map(
        ([id, nombre, extra = "", cara = ""]) => `<label class="opcion">
        <input type="radio" name="${que}-${sufijo}" value="${id}" data-hacer-cambio="ajuste" data-que="${que}" ${Ajustes.estado[que] === id ? "checked" : ""} />
        <span class="que" ${cara}>${nombre}</span>${extra}</label>`,
      )
      .join("")}</fieldset>`;
  return `<div class="apariencia">
    ${grupo("tema", "Tema", [
      ["sistema", "El del dispositivo"],
      ["light", "Claro"],
      ["dark", "Oscuro"],
    ])}
    ${grupo(
      "paleta",
      "Paleta",
      Ajustes.sistema.paletas.map((p) => [
        p.id,
        p.nombre,
        `<span class="muestra" aria-hidden="true">${p.muestra.map((c) => `<i style="background:${c}"></i>`).join("")}</span>`,
      ]),
    )}
    ${grupo(
      "tipografia",
      "Tipografía",
      Ajustes.sistema.tipografias.map((t) => [
        t.id,
        t.nombre,
        "",
        `data-cara style="font-family: 'Muestra ${t.id}', var(--familia)"`,
      ]),
    )}</div>`;
};

/** One line of stock to play the movement on, without touching the house. */
const filaMuestra = (p) =>
  `<li data-fila="muestra"><span class="nombre">${esc(p.nombre)}</span><span class="palabras">${palabras(p).join("")}</span><span class="cuanto suelta"><b>${numero(p.stock)}</b> ${medida(p)}</span></li>`;

function grafica() {
  const x = { oct: 46, nov: 146, dic: 246 };
  const y = (precio) => 196 - (precio - 0.8) * 640;
  const eur = (n) => n.toLocaleString("es-ES", { minimumFractionDigits: 2 });
  const puntos = casa.precioLeche;
  const linea = puntos.filter((p) => p.tienda === "Mercadona");
  const mejor = puntos.reduce((a, b) => (b.precio < a.precio ? b : a));
  return `<figure class="grafica">
    <svg viewBox="0 0 330 240" role="img" aria-labelledby="g-titulo">
      <title id="g-titulo">Precio del litro de leche entera de octubre a diciembre. En Mercadona sube de 0,89 a 0,99 €. El mejor es el de Lidl en diciembre, 0,85 €.</title>
      ${[0.8, 0.9, 1].map((v) => `<path class="reja" d="M36 ${y(v)}H320"/><text x="0" y="${y(v) + 5}">${eur(v)}</text>`).join("")}
      ${Object.entries(x)
        .map(
          ([m, px]) =>
            `<text x="${px}" y="226" text-anchor="middle">${m}</text>`,
        )
        .join("")}
      <polyline points="${linea.map((p) => `${x[p.mes]},${y(p.precio)}`).join(" ")}"/>
      ${linea.map((p) => `<circle cx="${x[p.mes]}" cy="${y(p.precio)}" r="5"/>`).join("")}
      <rect x="${x.nov - 5}" y="${y(1.05) - 5}" width="10" height="10" class="otra"/>
      <circle cx="${x.dic}" cy="${y(mejor.precio)}" r="6" class="otra"/>
      <text x="${x.nov + 12}" y="${y(1.05) + 5}">Carrefour</text>
      <text x="${x.dic}" y="${y(0.99) - 12}" text-anchor="middle">Mercadona</text>
      <text x="${x.dic}" y="${y(mejor.precio) + 22}" text-anchor="middle" class="fuerte">Lidl, ${eur(mejor.precio)} €</text>
    </svg>
    <figcaption class="leve">Euros por litro. El mejor precio lo dice la palabra más negra, no un color.</figcaption>
  </figure>`;
}

function sistema() {
  const parte = (id, titulo, dentro, alto = true) =>
    `<section class="panel ${alto ? "alto" : ""}" aria-labelledby="s-${id}"><div class="rotulo"><h2 id="s-${id}">${titulo}</h2></div>${dentro}</section>`;
  return `
    <section class="panel mando cabeza">
      <h1 tabindex="-1">Sistema Blanca</h1>
      <p class="credo">Un buen electrodoméstico no se nota hasta que hace falta, y entonces no hay duda de qué pulsar. Todo es blanco, gris y palabras. El color está solo en la tecla, y la tecla está siempre en el mismo sitio.</p>
    </section>
    <div class="hojas">
    ${parte("apariencia", "Apariencia", apariencia("s"))}
    ${parte("color", "Colores, medidos en esta página", `<div id="medidas">${medidas()}</div>`)}
    ${parte(
      "letra",
      "Letra",
      `<ul role="list" class="lineas letras" id="letras">${letras()}</ul>
      <p class="leve">En píxeles, con el texto del dispositivo a su tamaño normal. Crece con él.</p>`,
    )}
    ${parte(
      "forma",
      "Forma, junta y espacio",
      `<div class="formas" aria-hidden="true"><i></i><i></i><i></i></div>
       <p class="leve">Un panel es una zona de la pantalla, nunca una cosa. Por fuera, 26 px de radio; donde se tocan, 5. Entre ellos, una junta de 2 px de sombra, y ninguna sombra más. Lo que se pulsa tiene 9 px de radio y al menos 48 de lado. El aire va de 8 en 8.</p>`,
    )}
    ${parte(
      "tecla",
      "La tecla y las grises",
      `<div class="muestrario">
        <div><p class="leve">La tecla</p><span class="tecla fija">Añadir existencias</span></div>
        <div><p class="leve">Pulsada</p><span class="tecla fija hundida">Añadir existencias</span></div>
        <div><p class="leve">Con el foco</p><span class="tecla fija enfocada">Añadir existencias</span></div>
        <div><p class="leve">Trabajando</p><span class="tecla fija apagada">Añadiendo existencias…</span></div>
        <div><p class="leve">Aún no toca</p><span class="tecla fija apagada"><span>Añadir al inventario</span> <small>Faltan 2</small></span></div>
        <div><p class="leve">Todo lo demás</p><button type="button" class="gris" inert>Apuntar consumo</button></div>
        <div><p class="leve">Corregir algo</p><button type="button" class="texto" inert>${icono("corregir")}Corregir</button></div>
        <div><p class="leve">Destruir</p><button type="button" class="gris" inert>Sí, eliminar la lista</button></div>
      </div>
      <p class="leve">Las muestras de la tecla no se pulsan: la de verdad está en el mando, y en ninguna otra parte.</p>`,
    )}
    ${parte(
      "mueve",
      "Movimiento",
      `<ul role="list" class="lineas muestra-mueve" id="muestra-mueve">${filaMuestra(producto("leche"))}</ul>
      <button type="button" class="gris" data-hacer="probar"><span>Añadir 1 <abbr title="litros">L</abbr></span></button>
      <p class="leve">La tecla baja 2 px y vuelve en 160 ms, y el panel contesta a la vez: la cifra cae a su sitio y la línea cambia de fondo. Los cajones y el interruptor corren por su junta en 240 o 340 ms, frenando al final. Nada se mueve solo: una línea que ya está bien baja a su panel la próxima vez que se dibuja la lista. Con el movimiento reducido, la línea cambia de fondo sin moverse.</p>`,
    )}
    ${parte(
      "campos",
      "Campos",
      `<div class="columnas" inert>
      ${campo("s-cantidad", "Cantidad", '<input id="s-cantidad" inputmode="decimal" aria-describedby="s-cantidad-pista" />', "Cuánto añades. Por ejemplo: 2.")}
      <div class="campo"><label for="s-usada">Cantidad usada</label><input id="s-usada" value="5" inputmode="decimal" aria-invalid="true" aria-describedby="s-usada-error" /><p class="error" id="s-usada-error">${icono("falta")}<span>No hay tanto: solo quedan 2 L. Escribe esa cantidad o menos.</span></p></div>
      <div class="campo"><label for="s-sitio">Ubicación</label><div class="elige"><select id="s-sitio">${casa.ubicaciones.map((u) => `<option>${u}</option>`).join("")}</select>${icono("abrir")}</div></div>
      <div><label class="marcar sola"><input type="checkbox" checked /><span class="casilla">${icono("hecho")}</span><span class="nombre">Café molido natural</span></label>
      <label class="marcar sola"><input type="checkbox" /><span class="casilla">${icono("hecho")}</span><span class="nombre">Leche entera</span></label></div></div>`,
    )}
    ${parte(
      "partes",
      "Una línea, sus estados y su balancín",
      `<ul role="list" class="lineas existencias" inert>${["leche", "cafe", "arroz"].map((id) => filaProducto(casaOriginal(id))).join("")}</ul>
      <p class="leve">Los estados se dicen con palabras: en negro lo que pide algo, en gris lo que está bien. No hay etiquetas de color.</p>`,
    )}
    ${parte(
      "avisos",
      "Aviso, diálogo, vacío y espera",
      `<div class="aviso quieto" inert><p>Leche entera: quedan 3 L</p><button type="button">Deshacer</button><button type="button" class="cerrar" aria-label="Quitar este aviso">${icono("cerrar")}</button></div>
      <div class="teclas"><button type="button" class="gris" data-hacer="stock">Abrir un cajón</button></div>
      <div class="dos"><div class="vacio"><p class="nombre">No hay nada apuntado</p><p>Cuando algo baje del mínimo aparecerá aquí, o añádelo tú desde tus listas.</p></div>
      <div class="espera"><p class="leve">Cargando el inventario…</p><i></i><i></i><i></i></div></div>`,
    )}
    ${parte("precio", "Evolución de precios: leche entera", grafica())}
    ${parte(
      "iconos",
      "Iconos",
      `<ul role="list" class="iconos">${Object.keys(TRAZOS)
        .map(
          (id) =>
            `<li>${icono(id)}<span class="leve">${id === "mas" ? "más" : id}</span></li>`,
        )
        .join("")}</ul>`,
    )}
    ${parte(
      "marca",
      "La marca en el móvil",
      `<div class="marcas">${[96, 64, 40].map((t) => `<svg width="${t}" height="${t}" viewBox="0 0 96 96" role="img" aria-label="Marca de ${t} píxeles"><rect width="96" height="96" rx="22" fill="var(--junta)"/><path d="M4 26A22 22 0 0 1 26 4H70A22 22 0 0 1 92 26V33a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="var(--panel)"/><path d="M4 45a4 4 0 0 1 4-4H88a4 4 0 0 1 4 4V70A22 22 0 0 1 70 92H26A22 22 0 0 1 4 70z" fill="var(--alto)"/><path d="M20 20V30M20 48V66" stroke="var(--tinta)" stroke-width="7"/></svg>`).join("")}</div>
      <p class="leve">Dos puertas y una junta. Sin color: el color es de la tecla, no de la marca.</p>`,
    )}
    </div>`;
}
/** The line as it comes in the fixture, whatever has been pressed since. */
const casaOriginal = (id) => window.STOKY.productos.find((p) => p.id === id);

/* Classic scripts share one scope; this says what the others use. */
Object.assign(window, { letras, sistema });
