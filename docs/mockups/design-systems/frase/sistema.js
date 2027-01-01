/** The specimen sheet. It uses the parts themselves, never a drawing of them. */
const COLORES = {
  fondo: "Página",
  mando: "Mandos y campos",
  tinta: "Tinta y tecla principal",
  suave: "Segunda voz",
  borde: "Borde de un mando",
  falta: "Falta",
  "falta-l": "Línea de falta",
  prisa: "Corre prisa",
  "prisa-l": "Línea de corre prisa",
  "sobre-prisa": "Letra de corre prisa",
  pasado: "Ha caducado",
  "pasado-t": "Letra de ha caducado",
  bien: "Está bien",
};
/** What is set on what in the screens, and what it has to reach. */
const PAREJAS = [
  ["tinta", "fondo", 7, "El texto sobre la página"],
  ["tinta", "mando", 7, "El texto sobre un mando"],
  ["fondo", "tinta", 7, "El texto de la tecla principal"],
  ["suave", "fondo", 7, "La segunda voz"],
  ["tinta", "falta", 7, "Las palabras marcadas de falta"],
  ["sobre-prisa", "prisa", 7, "Las palabras marcadas de prisa"],
  ["pasado-t", "pasado", 7, "Las palabras de lo que ha caducado"],
  ["tinta", "bien", 7, "Las palabras de lo que está bien"],
  ["falta-l", "fondo", 3, "La línea discontinua de falta"],
  ["prisa-l", "fondo", 3, "La línea seguida de prisa"],
  ["pasado", "fondo", 3, "El bloque de lo que ha caducado"],
  ["borde", "fondo", 3, "El borde de un mando"],
];
const token = (n) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--${n}`).trim();
function luz(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contraste = (a, b) => {
  const [x, y] = [luz(token(a)), luz(token(b))].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

function paleta() {
  return `<ul role="list" class="colores">${Object.entries(COLORES)
    .map(
      ([id, nombre]) =>
        `<li><span class="tono" style="background: var(--${id})"></span><b>${nombre}</b> ${token(id)}</li>`,
    )
    .join("")}</ul>
  <ul role="list" class="medidas">${PAREJAS.map(([a, b, minimo, que]) => {
    const r = contraste(a, b);
    return `<li>${que}: <b>${G.cifra(Math.round(r * 10) / 10)} a 1</b>${r < minimo ? ", y no llega" : ""} (mínimo, ${minimo}).</li>`;
  }).join("")}</ul>`;
}

/** The price of milk: first said, then drawn. Heights in rem and widths in %,
    so its letters grow with the rest. */
function grafico() {
  const datos = window.STOKY.precioLeche;
  const meses = ["oct", "nov", "dic"];
  const LADO = ["start", "middle", "end"];
  const x = (mes) => 3 + meses.indexOf(mes) * 47;
  const y = (v) => 11.8 - ((v - 0.8) / 0.3) * 10.5;
  const texto = (mes, alto, t, clase = "") =>
    `<text class="${clase}" x="${mes === "nov" ? 50 : mes === "oct" ? 0 : 100}%" y="${alto}rem" text-anchor="${LADO[meses.indexOf(mes)]}">${t}</text>`;
  const eur = (v) => `${v.toFixed(2).replace(".", ",")} €`;
  const merca = datos.filter((d) => d.tienda === "Mercadona");
  const tramos = merca.slice(1).map((d, i) => {
    const de = merca[i];
    return `<line x1="${x(de.mes)}%" y1="${y(de.precio)}rem" x2="${x(d.mes)}%" y2="${y(d.precio)}rem"/>`;
  });
  const punto = (d) => {
    const lidl = d.tienda === "Lidl";
    const clase = lidl ? "fuerte" : "";
    // The one of October is the start of a line that its end already names.
    const conNombre = d.mes === "dic" || d.tienda === "Carrefour";
    return `<circle class="${d.tienda === "Mercadona" ? "llena" : ""}" cx="${x(d.mes)}%" cy="${y(d.precio)}rem" r="0.3125rem"/>${texto(d.mes, y(d.precio) + (lidl || d.mes === "oct" ? 1.3 : -0.7), eur(d.precio), clase)}${conNombre ? texto(d.mes, y(d.precio) + (lidl ? 2.3 : -1.7), d.tienda, clase) : ""}`;
  };
  return `<figure class="grafico"><figcaption>En diciembre, la leche entera está más barata en Lidl, a 0,85 € el litro. En Mercadona ha subido de 0,89 € a 0,99 € desde octubre.</figcaption>
  <svg role="img" aria-label="Precio del litro de leche: Mercadona, 0,89 € en octubre, 0,95 € en noviembre y 0,99 € en diciembre; Carrefour, 1,05 € en noviembre; Lidl, 0,85 € en diciembre">
    ${tramos.join("")}${datos.map(punto).join("")}
    ${meses.map((m) => texto(m, 13.8, m)).join("")}
  </svg></figure>`;
}

const pieza = (titulo, cuerpo) =>
  `<section class="pieza"><h2>${titulo}</h2>${cuerpo}</section>`;

PANTALLAS.sistema = {
  nombre: "Hoja del sistema",
  titulo: () => ["Frase: la casa se cuenta en frases."],
  cuerpo: () => `
  <p class="entrada">Lo que se lee es lo que se diría en voz alta. El nombre va delante, como al hablar, y lo que tiene que concordar concuerda con la cantidad. Todo el color está en las marcas, detrás de las palabras que lo dicen; lo demás es tinta sobre papel.</p>
  ${pieza("Apariencia", apariencia("hoja"))}
  ${pieza(
    "La frase",
    `<p>Pulsa el menos o el más: solo cambian las palabras que tienen que cambiar. Pulsa la cantidad para escribirla.</p>
     <ul role="list" class="frases" id="ensayo">${fila(producto("leche"))}${fila(producto("tomate"))}${fila(producto("espinacas"))}${fila(producto("aceite"))}</ul>`,
  )}
  ${pieza(
    "Las cuatro marcas",
    `<ul role="list" class="lineas"><li><mark class="falta">Falta</mark>: hay menos de lo que tiene que haber. La línea tiene huecos.</li>
     <li><mark class="prisa">Corre prisa</mark>: caduca en tres días o menos. La línea es seguida.</li>
     <li><mark class="pasado">Ha caducado</mark>: ya no vale. Es un bloque oscuro con la letra clara, y de noche al revés.</li>
     <li><mark class="bien">Está bien</mark>: hay de sobra, o ya está hecho. No lleva línea.</li></ul>`,
  )}
  ${pieza("Color", `<div id="colores">${paleta()}</div>`)}
  ${pieza(
    "Letra",
    `<ul role="list" class="escala"><li class="e-titulo">Faltan 6 cosas</li><li class="e-grupo">Corre prisa</li><li class="nombre">Aceite de oliva virgen extra</li><li>en la despensa queda 1 litro</li><li><i>Caduca en octubre.</i></li></ul>
     <p>La negrita es siempre un nombre, una cantidad o un título. La segunda voz, lo que se añade al final, va en cursiva; Signika no tiene, y ahí va en letra fina. Hay tres tamaños y el menor es de <span id="menor"></span>. Cocina, que se lee de lejos, los agranda.</p>`,
  )}
  ${pieza(
    "Forma, línea y aire",
    `<p>Las frases no llevan caja ni raya entre ellas: las separa el aire. Solo se redondea lo que se pulsa, a 14 píxeles, con 48 de alto como poco. La única raya separa la página de la línea de sitios.</p>`,
  )}
  ${pieza(
    "Movimiento",
    `<p>Se mueve una cosa: la frase, cuando la cambias. Las palabras nuevas se escriben en 0,36 segundos y quedan entintadas un momento, hasta 1,6 segundos. Los mandos responden en 0,2. Si el dispositivo pide menos movimiento, las palabras cambian de golpe y se entintan igual.</p>
     <p id="mudanza" class="mudanza">${dicho(["Quedan 6 huevos y ", marcada("faltan 6", "falta"), "."])}</p>${boton("Usar uno", { clase: "segundo", id: "mudar" })}`,
  )}
  ${pieza(
    "Botones",
    `<div class="teclas" inert>${boton("Principal")}${boton("Segundo", { clase: "segundo" })}${boton("Llano", { clase: "llano" })}</div>
     <div class="teclas" inert>${boton("Desactivado", { disabled: true })}${boton("Guardando…", { "aria-busy": "true" })}</div>
     <p>El foco es una línea de tinta de 3 píxeles alrededor, en todo lo que se pulsa.</p>`,
  )}
  ${pieza(
    "Campos",
    `<div class="campos" inert>${campo("s-cantidad", "Cantidad", { pista: "En la unidad del producto. Por ejemplo: 2." })}
     <div class="campo"><label for="s-mal">Cantidad usada</label><input id="s-mal" value="9" aria-invalid="true" aria-describedby="s-mal-error"><p class="error" id="s-mal-error"><mark class="prisa">No hay tanto. Solo quedan 2 litros.</mark></p></div>
     ${seleccion(
       "s-sitio",
       "Ubicación",
       G.ubicaciones.map((u) => [u, u]),
       "Nevera",
     )}</div>`,
  )}
  ${pieza(
    "Casilla y línea de la compra",
    `<ul role="list" class="articulos" inert>${articulo({ ...E.lista[0], comprado: false })}${articulo({ ...E.lista[5], comprado: true })}</ul>`,
  )}
  ${pieza(
    "Cambio de vista",
    `<div class="vistas" role="group" aria-label="Vistas de ejemplo" inert><button type="button" aria-pressed="true"><span>Existencias</span></button><button type="button" aria-pressed="false"><span>Productos</span></button></div>`,
  )}
  ${pieza(
    "Avisos y diálogos",
    `<div class="teclas">${boton("Ver un aviso", { clase: "segundo", id: "s-aviso" })}${boton("Abrir un diálogo", { clase: "segundo", id: "s-dialogo" })}</div>`,
  )}
  ${pieza(
    "Vacío y cargando",
    `<div class="vacio"><p>No falta nada: todo está por encima de su mínimo.</p>${boton("Ver el inventario", { clase: "segundo", id: "s-vacio" })}</div>
     <p>Consultando lo que queda…</p><div class="cargando" aria-hidden="true"><span></span><span></span><span></span></div>`,
  )}
  ${pieza("El precio de la leche", grafico())}
  ${pieza(
    "Iconos",
    `<p>Los sitios y las acciones van con palabras. Solo hay dibujo donde la palabra no cabe o ya se sabe.</p><ul role="list" class="iconos">${[
      ["menos", "Quitar"],
      ["mas", "Añadir"],
      ["buscar", "Buscar"],
      ["abajo", "Elegir"],
      ["hecho", "Hecho"],
      ["cerrar", "Cerrar"],
    ]
      .map(([i, t]) => `<li>${icono(i)}${t}</li>`)
      .join("")}</ul>`,
  )}
  ${pieza(
    "La marca",
    `<div class="marca"><img src="marca.svg" width="96" height="96" alt="Una coma de tinta con una marca amarilla detrás"><p>Una coma: lo que separa el nombre de lo que se dice de él.</p></div>`,
  )}`,
  alMontar(main) {
    const medir = () => {
      $("#colores", main).innerHTML = paleta();
      $("#menor", main).textContent = getComputedStyle($(".primera", main))
        .fontSize.replace(".", ",")
        .replace(/(,\d\d)\d*/, "$1")
        .replace("px", " píxeles");
    };
    medir();
    PANTALLAS.sistema.medir = medir;
    let huevos = 6;
    $("#mudar", main).addEventListener("click", () => {
      const di = (n) => [
        n === 1 ? "Queda 1 huevo y " : `Quedan ${n} huevos y `,
        marcada(`faltan ${12 - n}`, "falta"),
        ".",
      ];
      const antes = di(huevos);
      huevos = huevos === 1 ? 6 : huevos - 1;
      $("#mudanza").innerHTML = dicho(di(huevos), antes);
      decir(G.texto(di(huevos)));
    });
    $("#s-aviso", main).addEventListener("click", () =>
      avisar("Leche entera, en el carro.", () => {}),
    );
    $("#s-dialogo", main).addEventListener("click", HACER.consumir);
    $("#s-vacio", main).addEventListener("click", () => {
      location.hash = "#inventario";
    });
  },
};
document.addEventListener("ajustes", () => {
  if ($("#colores")) PANTALLAS.sistema.medir();
});
