/** What the screens are made of: words for the data, icons, keys and the arc. */
window.Piezas = (() => {
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const num = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
  // The data abbreviates; what is read or heard does not.
  const ENTERAS = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
  const uds = (p, n) => {
    const [una, varias] = ENTERAS[p.unidad] ?? [p.unidad, p.unidades];
    return n === 1 ? una : varias;
  };
  const una = (u) => ENTERAS[u]?.[0] ?? u;
  /** "2 de 6 L", "0,85 €/L" and "7,90 €/botella", as somebody would say them. */
  const palabras = (s) =>
    s
      .replace(/(\d) L\b/g, "$1 litros")
      .replace(
        /€\/(\S+)/g,
        (_, u) => `€ ${/(a|dad)$/.test(u) ? "la" : "el"} ${una(u)}`,
      );
  const cant = (p, n = p.stock) => `${num(n)} ${uds(p, n)}`;
  /** One press of the plus or the minus. */
  const paso = (p) => (p.unidad === "kg" && p.stock % 1 ? 0.1 : 1);

  const DIBUJOS = {
    hoy: "M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 7.5V12l3 2",
    inventario: "M5 3.5h14v17H5zM5 11h14M9 6.5v2M9 14v3",
    compra: "M3 5h2.5l2 10.5h10L20 8H6.2M9 19.5h.01M16 19.5h.01",
    ticket: "M6 3.5h12v17l-3-2-3 2-3-2-3 2zM9 8.5h6M9 12.5h6",
    cocina:
      "M5 10h14v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM2.5 11H5M19 11h2.5M9 6.5V4M15 6.5V4",
    cuenta: "M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4.5 20.5a7.5 7.5 0 0 1 15 0",
    menos: "M5 12h14",
    mas: "M5 12h14M12 5v14",
    si: "M4.5 12.5l5 5L19.5 7",
    buscar: "M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M15.5 15.5L20.5 20.5",
    volver: "M10 6l-6 6 6 6M4.5 12H20",
    aviso: "M12 3.5L21.5 20h-19zM12 10v4.5M12 17.2v.1",
    otros: "M5 12h.01M12 12h.01M19 12h.01",
  };
  const icono = (id) =>
    `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="${DIBUJOS[id]}"/></svg>`;

  function caduca(d) {
    if (d === null) return "No caduca";
    if (d < -1) return `Caducó hace ${-d} días`;
    if (d === -1) return "Caducó ayer";
    if (d === 0) return "Caduca hoy";
    if (d === 1) return "Caduca mañana";
    if (d < 60) return `Caduca en ${d} días`;
    return `Caduca en ${Math.round(d / 30)} meses`;
  }
  const estado = (p) =>
    p.stock <= 0
      ? "nada"
      : p.minimo !== null && p.stock < p.minimo
        ? "poco"
        : "ok";
  const urgeFecha = (p) =>
    p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 3;

  /** The one thing worth saying about a product, and whether it asks for something. */
  function aviso(p) {
    if (urgeFecha(p)) return { texto: caduca(p.caducaEn), pide: true };
    if (estado(p) === "nada") return { texto: "No queda", pide: true };
    if (estado(p) === "poco") return { texto: "Queda poco", pide: true };
    return { texto: "", pide: false };
  }

  /** A pause for who hears a line whose parts are only told apart by looking. */
  const PAUSA = '<span class="oculto">, </span>';

  /** A key: `f` is what it is, so that focus finds it again after a repaint. */
  function tecla({
    f,
    titulo,
    bajo = "",
    clase = "",
    puesta = false,
    lee = true,
  }) {
    return `<button type="button" class="tecla ${clase}" data-f="${esc(f)}"${lee ? ` aria-pressed="${puesta}"` : ""}><span class="tecla-d"><span class="tecla-t">${esc(titulo)}</span>${bajo ? `${bajo.startsWith('<span class="mini') ? "" : PAUSA}<span class="tecla-b">${bajo}</span>` : ""}</span></button>`;
  }
  function teclaProducto(p, puesta) {
    const a = aviso(p);
    const clase = p.stock <= 0 ? "vacia" : a.pide ? "pide" : "";
    const bajo =
      p.stock <= 0
        ? "<b>No queda</b>"
        : `${cant(p)}${a.pide ? `${PAUSA}<b>${a.texto}</b>` : ""}`;
    return tecla({ f: `ver:${p.id}`, titulo: p.nombre, bajo, clase, puesta });
  }
  /** A bare number beside a title counts products; who hears it is told so. */
  const grupo = (titulo, detalle, cuerpo, clase = "") =>
    `<section class="grupo ${clase}"><h2>${titulo}${detalle ? `${PAUSA} <span>${detalle}</span>${typeof detalle === "number" ? `<span class="oculto"> ${detalle === 1 ? "producto" : "productos"}</span>` : ""}` : ""}</h2>${cuerpo}</section>`;
  const teclado = (teclas) => `<div class="teclado">${teclas.join("")}</div>`;

  const mando = (f, texto, { icon = "", clase = "", nombre = "" } = {}) =>
    `<button type="button" class="mando ${clase}" data-f="${esc(f)}"${nombre ? ` aria-label="${esc(nombre)}"` : ""}>${icon ? icono(icon) : ""}${texto ? `<span>${esc(texto)}</span>` : ""}</button>`;

  /**
   * The arc a thumb draws from its corner: how far down the edge is at each x.
   * Flat over the thumb, deepest at the far side.
   */
  function curva(ancho, fondo, mano) {
    const r = (ancho * ancho + fondo * fondo) / (2 * fondo);
    return (x) => {
      const lejos = mano === "derecha" ? ancho - x : x;
      return r - Math.sqrt(r * r - lejos * lejos);
    };
  }

  function renglones(tecla) {
    const lineas = [];
    const textos = document.createTreeWalker(tecla, NodeFilter.SHOW_TEXT);
    while (textos.nextNode()) {
      if (textos.currentNode.parentElement.className === "oculto") continue;
      const trozo = document.createRange();
      trozo.selectNodeContents(textos.currentNode);
      lineas.push(...trozo.getClientRects());
    }
    return lineas.length ? lineas : [tecla.getBoundingClientRect()];
  }

  const PUNTOS = 8;
  /**
   * Cuts one key out of the fan. Its box starts where the arc is highest over
   * it; the clip follows the arc above and below, less the joint.
   */
  function corta(tecla, y, ancho) {
    const { left, right } = tecla.getBoundingClientRect();
    const [a, b] = [Math.max(0, left), Math.min(ancho, right)];
    const alto = Math.min(y(a), y(b));
    const bajo = Math.max(y(a), y(b));
    const xs = Array.from({ length: PUNTOS + 1 }, (_, i) => i / PUNTOS);
    const en = (t) => y(a + (b - a) * t);
    const px = (n) => `${n.toFixed(1)}px`;
    const arriba = xs.map((t) => `${t * 100}% ${px(en(t) - alto)}`);
    // The stretch of arc the chosen key carries: 5px under its edge, 5 thick.
    const raya = [
      ...xs.map((t) => `${t * 100}% ${px(en(t) - alto + 5)}`),
      ...xs.toReversed().map((t) => `${t * 100}% ${px(en(t) - alto + 10)}`),
    ];
    const abajo = xs
      .toReversed()
      .map((t) => `${t * 100}% calc(100% - ${px(bajo - en(t))})`);
    // Each line of text is pushed just clear of the arc above and below it.
    const lineas = renglones(tecla);
    const [cima, pie] = [
      Math.min(...lineas.map((l) => l.top)),
      Math.max(...lineas.map((l) => l.bottom)),
    ];
    const sube = lineas.map(
      (l) => Math.max(y(l.left), y(l.right)) - alto - (l.top - cima),
    );
    const baja = lineas.map(
      (l) => bajo - Math.min(y(l.left), y(l.right)) - (pie - l.bottom),
    );
    return {
      top: px(alto),
      marginBottom: px(alto - bajo),
      paddingTop: px(Math.max(0, ...sube)),
      paddingBottom: px(Math.max(0, ...baja)),
      corte: `polygon(${[...arriba, ...abajo].join()})`,
      raya: `polygon(${raya.join()})`,
    };
  }

  /** The edge itself: one stretch per unit there should be, filled if it is there. */
  function arco(svg, y, { ancho, fondo, partes, llenas }) {
    const linea = (a, b) => {
      const n = 24;
      return Array.from({ length: n + 1 }, (_, i) => {
        const x = a + ((b - a) * i) / n;
        return `${x.toFixed(1)} ${y(x).toFixed(1)}`;
      }).join("L");
    };
    const deep = y(0) > y(ancho);
    let marcas = "";
    for (let i = 0; i < (partes ?? 0); i++) {
      const junta = Math.min(4, (ancho / partes) * 0.15);
      const a = (ancho * i) / partes + junta / 2;
      const b = (ancho * (i + 1)) / partes - junta / 2;
      const lado = (x) => (deep ? x : ancho - x);
      const parte = Math.max(0, Math.min(1, llenas - i));
      marcas += `<path class="hueco" d="M${linea(lado(a), lado(b))}"/>`;
      if (parte > 0)
        marcas += `<path class="lleno" d="M${linea(lado(a), lado(a + (b - a) * parte))}"/>`;
    }
    svg.setAttribute("viewBox", `0 0 ${ancho} ${fondo}`);
    svg.innerHTML = `<path class="fondo" d="M0 -1L${linea(0, ancho)}L${ancho} -1Z"/>${marcas}`;
  }

  return {
    esc,
    num,
    uds,
    palabras,
    PAUSA,
    cant,
    paso,
    icono,
    caduca,
    estado,
    urgeFecha,
    aviso,
    tecla,
    teclaProducto,
    grupo,
    teclado,
    mando,
    curva,
    corta,
    arco,
  };
})();
