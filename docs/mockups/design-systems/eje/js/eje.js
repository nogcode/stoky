/* The axis: what a row measures, what it says and how it is drawn. */
(() => {
  const S = window.STOKY;

  /* The data abbreviates; the page does not. «L» is heard as a letter, and «12u»
     is a cash register's word (WCAG 3.1.4). */
  const UNIDADES = {
    L: ["litro", "litros"],
    kg: ["kilo", "kilos"],
    u: ["unidad", "unidades"],
  };
  const enLetra = (t) =>
    t
      .replace("€/L", "€ por litro")
      .replace("€/", "€ por ")
      .replace(/ (\d+)(L|kg|u)$/, ", $1 $2")
      .replace(
        /(\d+) (L|kg|u)$/,
        (_, n, u) => `${n} ${UNIDADES[u][n === "1" ? 0 : 1]}`,
      );
  for (const p of S.productos)
    if (UNIDADES[p.unidad]) [p.unidad, p.unidades] = UNIDADES[p.unidad];
  for (const i of S.lista.items) {
    i.cantidad = enLetra(i.cantidad);
    i.casa = enLetra(i.casa);
    if (i.mejor) i.mejor.precio = enLetra(i.mejor.precio);
  }
  for (const l of S.ticket.lineas) l.nombre = enLetra(l.nombre);

  const num = (n) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
  const con = (n, p) => `${num(n)} ${n === 1 ? p.unidad : p.unidades}`;
  const redondo = (n) => Math.round(n * 100) / 100;

  /* The drawing is counted, not measured: one piece is one unit, one day or one
     cent, whatever the product. Past a dozen nobody counts, so it is cut. */
  const DOCENA = 12;
  const CORTADO = 5;
  // «unidad» says nothing of the shape; the two that are sold so, do.
  const DE_UNIDAD = { huevos: "huevo", yogur: "vaso" };
  const forma = (p) =>
    p.unidad === "unidad" ? (DE_UNIDAD[p.id] ?? "unidad") : p.unidad;

  const falta = (p) => (p.minimo ? redondo(p.stock - p.minimo) : null);

  const cuantos = (n, p) => {
    const a = Math.abs(n);
    const verbo = n < 0 ? "falta" : "sobra";
    return `${verbo}${a === 1 ? "" : "n"} ${p.unidad === "unidad" ? num(a) : con(a, p)}`;
  };
  const mayuscula = (t) => t[0].toUpperCase() + t.slice(1);

  /** Only the distance, for the voice and for who already knows the amount. */
  function dichoStock(p) {
    const n = falta(p);
    if (p.stock === 0) return "No queda nada";
    if (n === null) return "Sin mínimo";
    return n === 0 ? "Justo el mínimo" : mayuscula(cuantos(n, p));
  }
  /** The whole of it: what there is and the distance. */
  function fraseStock(p, verbo = "Hay") {
    const n = falta(p);
    if (n === null)
      return p.stock
        ? `${verbo} ${con(p.stock, p)}, sin mínimo`
        : "No queda nada";
    if (n === 0) return `${verbo} ${num(p.stock)}, lo justo`;
    return `${p.stock ? `${verbo} ${num(p.stock)}` : "No queda"}, ${cuantos(n, p)}`;
  }
  function dichoDias(p) {
    const n = p.caducaEn;
    if (n === null) return "No caduca";
    if (n === 0) return "Caduca hoy";
    if (n === 1) return "Caduca mañana";
    if (n === -1) return "Caducó ayer";
    return n < 0 ? `Caducó hace ${-n} días` : `Caduca en ${n} días`;
  }

  /** What a row shows of a product, in one measure or the other. `n` is how far
      from the line and to which side; without a line, `null`. */
  const lectura = (p, medida, verbo) =>
    medida === "dias"
      ? { n: p.caducaEn, pieza: "dia", dicho: dichoDias(p) }
      : { n: falta(p), pieza: forma(p), dicho: fraseStock(p, verbo) };

  const lado = (n) =>
    n === null ? "sin" : n < 0 ? "falta" : n > 0 ? "sobra" : "justo";

  const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function dibuja(n, que) {
    const a = Math.abs(n ?? 0);
    const corta = a > DOCENA;
    const hasta = corta ? CORTADO : a;
    let html = "";
    for (let i = 0; i < hasta; i++)
      html += window.pieza(que, Math.min(1, redondo(hasta - i)));
    return html + (corta ? '<i class="corte"></i>' : "");
  }

  /** Writes a reading on a row that already exists, and the pieces that were not
      there come out of the line. */
  function pinta(fila, { n, pieza, dicho }) {
    const antes =
      fila.dataset.dista === undefined ? null : Number(fila.dataset.dista);
    const de = fila.dataset.pieza;
    fila.dataset.lado = lado(n);
    fila.dataset.dista = n ?? 0;
    fila.dataset.pieza = pieza ?? "";
    const en = fila.querySelector(".piezas");
    en.innerHTML = dibuja(n, pieza);
    fila.querySelector("[data-que=dicho]").textContent = dicho;
    if (antes === null || de !== pieza || antes === n || quieto()) return;
    const mismo = Math.sign(antes) === Math.sign(n);
    const desde = mismo ? Math.floor(Math.abs(antes)) : 0;
    [...en.children].slice(desde).forEach((p, i) =>
      p.animate(
        [
          { opacity: 0, translate: `${n < 0 ? 24 : -24}px 0` },
          { opacity: 1, translate: "0 0" },
        ],
        {
          duration: 300,
          delay: Math.min(i, 6) * 30,
          fill: "backwards",
          easing: "cubic-bezier(0.22, 0.8, 0.2, 1)",
        },
      ),
    );
  }

  /** Rows slide from where they are seen, mid-flight or not, to their place. */
  function mueve(filas, cambia) {
    const antes = new Map(filas.map((f) => [f, f.getBoundingClientRect().top]));
    cambia();
    if (quieto()) return;
    for (const f of filas) {
      for (const a of f.getAnimations()) if (a.id === "mueve") a.cancel();
      const dy = antes.get(f) - f.getBoundingClientRect().top;
      if (!dy) continue;
      // Not a transform: the notice lives in the row and is fixed to the window.
      f.animate([{ top: `${dy}px` }, { top: 0 }], {
        id: "mueve",
        duration: 380,
        easing: "cubic-bezier(0.22, 0.8, 0.2, 1)",
      });
    }
  }

  window.Eje = {
    S,
    num,
    con,
    redondo,
    falta,
    dichoStock,
    dichoDias,
    lectura,
    pinta,
    mueve,
  };

  // The three claims the drawing rests on.
  const piezas = (t) => t.split("<svg").length - 1;
  console.assert(piezas(dibuja(-4, "litro")) === 4, "una por unidad");
  console.assert(piezas(dibuja(2.5, "kilo")) === 3, "la última, en parte");
  console.assert(piezas(dibuja(300, "dia")) === CORTADO, "cortado");
})();
