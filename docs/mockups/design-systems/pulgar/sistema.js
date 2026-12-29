/** The specimen sheet: it keeps the contract it explains, and measures itself. */
window.Muestrario = (() => {
  const { tecla, teclado, icono, esc, PAUSA } = Piezas;
  const COLORES = ["leer", "tocar", "tecla", "urge", "tinta", "alarma"];
  const PARES = [
    ["tinta", "leer", "Lo que se lee", 7],
    ["suave", "leer", "Dónde estás, el mínimo", 7],
    ["alarma", "leer", "Lo que pide algo", 7],
    ["sobre", "tocar", "Títulos entre teclas", 7],
    ["sobre", "tecla", "Tecla en orden", 7],
    ["urge-tinta", "urge", "Tecla que pide algo", 7],
    ["mando-tinta", "mando", "Tecla elegida y acción", 7],
    ["mando", "tocar", "Borde de la acción", 3],
    ["tinta", "hueco", "Lo que hay, sobre lo que falta", 3],
    ["hueco", "leer", "Lo que falta, en el arco", 3],
  ];

  function tokens(paleta, tema) {
    const e = document.createElement("i");
    Object.assign(e.dataset, { paleta, theme: tema });
    document.body.append(e);
    const estilo = getComputedStyle(e);
    const nombres = new Set([...COLORES, ...PARES.flatMap(([a, b]) => [a, b])]);
    const t = Object.fromEntries(
      [...nombres].map((n) => [n, estilo.getPropertyValue(`--${n}`).trim()]),
    );
    e.remove();
    return t;
  }
  function luz(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contraste(a, b) {
    const [x, y] = [luz(a), luz(b)].toSorted((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  }
  const coma = (n) => (Math.floor(n * 10) / 10).toFixed(1).replace(".", ",");
  const parte = (titulo, cuerpo) =>
    `<section class="grupo muestra"><h2>${titulo}</h2>${cuerpo}</section>`;

  return (elegida) => {
    const { estado, sistema } = Ajustes;
    const tema = document.documentElement.dataset.theme;
    const ahora = tokens(estado.paleta, tema);
    const paletas = sistema.paletas.flatMap((p) =>
      ["light", "dark"].map((t) => {
        const c = tokens(p.id, t);
        const menor = Math.min(
          ...PARES.filter((x) => x[3] === 7).map(([a, b]) =>
            contraste(c[a], c[b]),
          ),
        );
        return `<div class="paleta" data-paleta="${p.id}" data-theme="${t}"><p class="alta"><b>${esc(p.nombre)}</b> ${t === "light" ? "clara" : "oscura"}<small>Caduca hoy</small></p><p>Texto, al menos ${coma(menor)}:1</p><ul aria-hidden="true">${COLORES.map((n) => `<li style="background:var(--${n})"></li>`).join("")}</ul></div>`;
      }),
    );
    const muestra = (id, titulo, bajo, clase) =>
      tecla({ f: `prueba:${id}`, titulo, bajo, clase, puesta: elegida === id });
    return (
      parte(
        "La regla",
        `<div class="columnas"><p>Una cosa a la vez arriba, en grande. Abajo, donde llega el pulgar, todo lo que se pulsa. Pulsar una tecla cambia lo que se lee; las acciones de lo leído están siempre en el mismo sitio, junto a la mano.</p><p>El borde entre las dos zonas es el arco que dibuja un pulgar desde su esquina, y todas las teclas se cortan por él. En Cuenta se elige mano y todo se da la vuelta.</p><p>El arco también cuenta: un tramo por cada unidad que debería haber, lleno si la hay. Prueba con los botones «1 litro».</p></div>`,
      ) +
      parte(
        "Teclas",
        `<p>La encendida pide algo. La hueca, no queda. La elegida lleva el color del botón principal y un tramo del arco. Cada una lo dice también con palabras.</p>${teclado(
          [
            muestra("arroz", "Arroz redondo", "5 kilos", ""),
            muestra(
              "leche",
              "Leche entera",
              `2 litros${PAUSA}<b>Queda poco</b>`,
              "pide",
            ),
            muestra("cafe", "Café molido natural", "<b>No queda</b>", "vacia"),
            muestra(
              "aceite",
              "Aceite de oliva virgen extra",
              `1 litro${PAUSA}<b>Queda poco</b>`,
              "pide",
            ),
          ],
        )}`,
      ) +
      parte(
        "Colores",
        `<p>Cada paleta es un guante: el color es lo que toca, y el papel de arriba lo que se lee.</p><div class="paletas">${paletas.join("")}</div><h3>Contraste de la paleta puesta</h3><table><thead><tr><th scope="col">Para qué</th><th scope="col">Pide</th><th scope="col">Tiene</th></tr></thead><tbody>${PARES.map(([a, b, para, pide]) => `<tr><td>${para}</td><td>${pide}:1</td><td>${coma(contraste(ahora[a], ahora[b]))}:1</td></tr>`).join("")}</tbody></table>`,
      ) +
      parte(
        "Letra",
        `<div class="columnas">${sistema.tipografias.map((t) => `<div class="tipo" data-tipografia="${t.id}"><b>${t.nombre}, 24 huevos</b><p>Caduca mañana. Mejor precio, 0,85 € el litro en Lidl. Aceite de oliva virgen extra, 1 de 2 litros.</p></div>`).join("")}</div>`,
      ) +
      parte(
        "Dibujos",
        `<p>${["hoy", "inventario", "compra", "ticket", "cocina", "cuenta", "buscar", "mas", "menos", "si", "aviso", "volver"].map(icono).join(" ")}</p><p>Un solo trazo redondo. En la barra van siempre con su palabra.</p>`,
      ) +
      parte(
        "Movimiento",
        `<div class="columnas"><p>Barrido, 340 ms: lo nuevo se abre desde la esquina del pulgar que lo ha pedido.</p><p>Cesión, 160 ms: la tecla cede hacia la mano al pulsarla.</p><p>Con el movimiento reducido, los dos cambios son inmediatos.</p></div>`,
      )
    );
  };
})();
