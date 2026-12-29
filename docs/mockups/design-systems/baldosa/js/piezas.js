/** The parts every screen is built from, and the words for amounts and days. */
window.PIEZAS = (() => {
  const { icono } = ICONOS;
  const { tira, reparto } = BALDOSA;
  const numero = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });
  const n = (valor) => numero.format(valor);
  /** Units in full: "L" and "kg" are read letter by letter, or not understood. */
  const UNIDADES = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
  const enLetra = (p) => {
    const [unidad, unidades] = UNIDADES[p.unidad] ?? [p.unidad, p.unidades];
    return { ...p, unidad, unidades };
  };
  /** The same for a text that carries its amount: "6 L", "0,85 €/L", "LECHE 1L". */
  const palabras = (texto) =>
    texto
      .replace(/\/L$/, " por litro")
      .replace("/", " por ")
      .replace(/ €/, "\u00a0€")
      .replace(/ ?\b(\d+) ?(L|kg|u)$/, (_, c, u) => {
        const [una, varias] = UNIDADES[u] ?? ["unidad", "unidades"];
        return ` ${c} ${c === "1" ? una : varias}`;
      })
      .trim();
  const cuanto = (cantidad, p) =>
    `${n(cantidad)} ${cantidad === 1 ? p.unidad : p.unidades}`;
  const quedan = (p) =>
    `${p.stock === 1 ? "Queda" : "Quedan"} ${cuanto(p.stock, p)}`;
  const seguro = (texto) =>
    String(texto).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const falta = (p) =>
    p.minimo === null
      ? 0
      : Math.round(Math.max(0, p.minimo - p.stock) * 100) / 100;

  const faltan = (p) =>
    `${falta(p) === 1 ? "Falta" : "Faltan"} ${cuanto(falta(p), p)}`;
  /** What the drawing says, for who does not see it. */
  const suelo = (p) =>
    p.minimo === null
      ? `${cuanto(p.stock, p)}, sin mínimo`
      : falta(p)
        ? `${cuanto(p.stock, p)} de ${cuanto(p.minimo, p)}. ${faltan(p)}`
        : p.stock > p.minimo
          ? `${cuanto(p.stock, p)}, ${n(Math.round((p.stock - p.minimo) * 100) / 100)} más del mínimo`
          : `${cuanto(p.stock, p)}, justo el mínimo`;

  const estado = (p) =>
    p.stock <= 0
      ? "nada"
      : p.minimo !== null && p.stock < p.minimo
        ? "poco"
        : "ok";

  const insignia = (tono, texto, dibujo) =>
    `<span class="insignia ${tono}">${dibujo ? icono(dibujo) : ""}${texto}</span>`;

  /** Texts told apart by where they sit are heard as one: this puts the stop. */
  const PAUSA = `<span class="oculto">. </span>`;

  const insigniaEstado = (p) =>
    ({
      nada: insignia("mal", "No queda", "aviso"),
      poco: insignia("poco", "Queda poco", "aviso"),
      ok: insignia("bien", "No falta", "hecho"),
    })[estado(p)];

  const caduca = (dias) => {
    if (dias === null) return "No caduca";
    if (dias < -1) return `Caducó hace ${-dias} días`;
    return (
      { "-1": "Caducó ayer", 0: "Caduca hoy", 1: "Caduca mañana" }[dias] ??
      `Caduca en ${n(dias)} días`
    );
  };
  const caducidad = (dias) =>
    `<span class="caducidad ${dias !== null && dias <= 0 ? "ya" : dias !== null && dias <= 3 ? "pronto" : ""}">${dias !== null && dias <= 3 ? icono("reloj") : ""}${caduca(dias)}</span>`;

  const minimo = (p) =>
    p.minimo === null ? "Sin mínimo" : `Mínimo ${cuanto(p.minimo, p)}`;

  /** Said only when a tile stands for more than one. */
  const escala = (p) => {
    const { paso } = reparto(p.stock, p.minimo);
    return paso === 1 ? "" : `Cada baldosa, ${cuanto(paso, p)}`;
  };

  const cantidadPaso = (p) => (p.stock > 0 && p.stock < 1 ? p.stock : 1);

  /**
   * The stepper is the floor itself: a tile is laid or lifted at the ends of its
   * own row, so what the button does is seen where it is pressed.
   */
  const solado = (p, opciones = {}, clave = "") => {
    const menos = cantidadPaso(p);
    return `<div class="solado" role="group" aria-label="«${p.nombre}»: ${suelo(p)}">
      <button type="button" data-hacer="quitar" data-id="${p.id}" data-foco="menos-${clave}${p.id}" aria-label="Quitar ${cuanto(menos, p)} de «${p.nombre}»"${p.stock <= 0 ? ' aria-disabled="true"' : ""}>${icono("menos")}</button>
      ${tira(p.categoria, p.stock, p.minimo, opciones)}
      <button type="button" data-hacer="poner" data-id="${p.id}" data-foco="mas-${clave}${p.id}" aria-label="Añadir ${cuanto(1, p)} de «${p.nombre}»">${icono("mas")}</button>
    </div>`;
  };

  /** `clase`: primaria | segunda | borrar | suelto. */
  const boton = (clase, texto, dibujo, atributos = "") =>
    `<button type="button" class="boton ${clase}" ${atributos}>${dibujo ? icono(dibujo) : ""}<span>${texto}</span></button>`;

  const enlace = (texto, destino) =>
    `<a class="enlace" href="${destino}">${texto}${icono("ir")}</a>`;

  /** Two views of one section. Real links: they can be opened, shared and gone back from. */
  const vistas = (seccion, opciones, actual) =>
    `<nav class="vistas" aria-label="Vistas de ${seccion}">${opciones
      .map(
        ([texto, destino]) =>
          `<a href="${destino}" data-foco="${destino}"${destino === actual ? ' aria-current="page"' : ""}>${texto}</a>`,
      )
      .join("")}</nav>`;

  const seccion = (id, titulo, cuantos, cuerpo, clase = "") =>
    `<section class="grupo ${clase}" aria-labelledby="${id}"><h2 id="${id}">${titulo}${cuantos === null ? "" : `<span class="oculto">:</span> <span class="cuantos">${cuantos}</span>`}</h2>${cuerpo}</section>`;

  const vacio = (titulo, texto, accion) =>
    `<div class="vacio">${tira("Lácteos", 2, 7, { alto: 48 })}${tira("Despensa", 1, 7, { alto: 48 })}<h3>${titulo}</h3><p>${texto}</p>${accion}</div>`;

  return {
    n,
    enLetra,
    PAUSA,
    palabras,
    faltan,
    suelo,
    cuanto,
    quedan,
    seguro,
    falta,
    estado,
    insignia,
    insigniaEstado,
    caduca,
    caducidad,
    minimo,
    escala,
    cantidadPaso,
    solado,
    boton,
    enlace,
    vistas,
    seccion,
    vacio,
  };
})();
