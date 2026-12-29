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

  /* The scale. The line stands at one third of the lane. In stock, a third is
     the product's own minimum, so the left edge is an empty shelf and the right
     edge three times the minimum. In days, a third is a week. Past an edge the
     bar is cut (`tope`) and the words carry the figure. */
  const SEMANA = 7;
  function escala(valor) {
    if (valor === null) return { d: 0, sin: true, tope: false };
    return {
      d: Math.max(-1, Math.min(2, valor)),
      sin: false,
      tope: valor > 2 || valor < -1,
    };
  }
  const deStock = (p) => (p.minimo ? p.stock / p.minimo - 1 : null);
  const deDias = (p) => (p.caducaEn === null ? null : p.caducaEn / SEMANA);

  function dichoStock(p) {
    if (p.stock === 0) return "No queda nada";
    if (!p.minimo) return "Sin mínimo";
    const resto = redondo(p.stock - p.minimo);
    if (resto === 0) return "Justo el mínimo";
    const n = Math.abs(resto);
    const cuanto = p.unidad === "unidad" ? num(n) : con(n, p);
    if (resto < 0) return `${n === 1 ? "Falta" : "Faltan"} ${cuanto}`;
    // The unit is just above, against the line: the short half has no room twice.
    return `${n === 1 ? "Sobra" : "Sobran"} ${num(n)}`;
  }
  function dichoDias(p) {
    const n = p.caducaEn;
    if (n === null) return "No caduca";
    if (n === 0) return "Caduca hoy";
    if (n === 1) return "Caduca mañana";
    if (n === -1) return "Caducó ayer";
    return n < 0 ? `Caducó hace ${-n} días` : `Caduca en ${n} días`;
  }

  /** Everything a row shows of a product, in one measure or the other. */
  function lectura(p, medida) {
    if (medida === "dias") {
      const n = p.caducaEn;
      return {
        ...escala(deDias(p)),
        cifra: n === null ? "" : n === 0 ? "Hoy" : num(n).replace("-", "−"),
        unidad: n === null || n === 0 ? "" : Math.abs(n) === 1 ? "día" : "días",
        // Short: the figure beside it and the switch above already say what of.
        dicho: n === 1 ? "Mañana" : n > 1 ? `En ${n} días` : dichoDias(p),
        bajo: con(p.stock, p),
        lugar: p.ubicacion,
        cuando: p.minimo ? `mínimo ${con(p.minimo, p)}` : "sin mínimo",
      };
    }
    return {
      ...escala(deStock(p)),
      cifra: num(p.stock),
      unidad: p.stock === 1 ? p.unidad : p.unidades,
      dicho: dichoStock(p),
      bajo: p.minimo ? `Mínimo ${num(p.minimo)}` : "",
      lugar: p.ubicacion,
      cuando: dichoDias(p).toLowerCase(),
    };
  }

  const lado = (l) =>
    l.sin ? "sin" : l.d < 0 ? "falta" : l.d > 0 ? "sobra" : "justo";

  /** Writes a reading on a row that already exists, so the bar can travel. */
  function pinta(fila, l) {
    fila.dataset.lado = lado(l);
    fila.toggleAttribute("data-tope", l.tope);
    fila.toggleAttribute("data-letra", l.cifra === "Hoy");
    fila.style.setProperty("--d", l.d);
    for (const que of ["cifra", "unidad", "dicho", "bajo", "lugar", "cuando"]) {
      const el = fila.querySelector(`[data-que=${que}]`);
      if (el && l[que] !== undefined) el.textContent = l[que];
    }
  }

  const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    escala,
    deStock,
    deDias,
    dichoStock,
    dichoDias,
    lectura,
    pinta,
    mueve,
  };

  // The three claims the drawing rests on.
  console.assert(escala(deStock({ stock: 0, minimo: 2 })).d === -1, "vacío");
  console.assert(escala(deStock({ stock: 4, minimo: 4 })).d === 0, "justo");
  console.assert(escala(3.1).tope && escala(3.1).d === 2, "tope");
})();
