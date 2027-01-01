/**
 * What the house says about a product, as Spanish.
 *
 * The name is a topic, the way it is said aloud ("Leche, quedan 2 litros"): it
 * goes first and nothing agrees with it. Everything that has to agree does so
 * with the figure, so a name somebody typed ("Bimbo", "Coca-Colas") can never
 * produce a wrong sentence.
 *
 * A sentence is a list of clauses and a clause a list of runs: a run is a
 * string, or `{ t, m }` for words with a mark behind them ("falta" | "prisa").
 */
window.Gramatica = (() => {
  const { hoy, ubicaciones } = window.STOKY;
  const DIAS = "domingo lunes martes miércoles jueves viernes sábado".split(
    " ",
  );
  const MESES =
    "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(
      " ",
    );
  const HOY = new Date(2026, MESES.indexOf(hoy.mes), hoy.dia);
  // shortcut: the four places of the fixture; a place typed by a household
  // needs its article asked for, or "en «Garaje»", which is what others get.
  const EN = {
    Nevera: "en la nevera",
    Congelador: "en el congelador",
    Despensa: "en la despensa",
    Trastero: "en el trastero",
  };
  const lugar = (u) => EN[u] ?? `en «${u}»`;

  const cifra = (n) =>
    n.toLocaleString("es-ES", { maximumFractionDigits: 2, useGrouping: false });

  /** Whole words: a screen reader says "2 L" as "dos ele". */
  const PALABRA = {
    kg: ["kilo", "kilos"],
    L: ["litro", "litros"],
    u: ["unidad", "unidades"],
  };
  const unidades = (p) => PALABRA[p.unidad]?.[1] ?? p.unidades;
  const enGramos = (n, p) => p.unidad === "kg" && n > 0 && n < 1;

  /** An amount as it is said: 0.6 kg is "600 gramos", and 24 eggs are "24". */
  function medida(n, p) {
    if (enGramos(n, p)) return { n: Math.round(n * 1000), u: " gramos" };
    if (p.unidad === "unidad") return { n, u: "" };
    const [una, varias] = PALABRA[p.unidad] ?? [p.unidad, p.unidades];
    return { n, u: ` ${n === 1 ? una : varias}` };
  }
  /** What the fixture and the receipt write short, said: "6 L", "12u", "€/L". */
  const cantidad = (t) =>
    t.replace(
      /(\d+) ?(L|kg|u)$/,
      (_, n, u) => `${n} ${PALABRA[u][n === "1" ? 0 : 1]}`,
    );
  /** Held together with hard spaces: "2,55 €", "por litro". */
  const precio = (t) =>
    t
      .replace(" €", "\u00a0€")
      .replace(/\/(.+)$/, (_, u) => ` por\u00a0${PALABRA[u]?.[0] ?? u}`);
  const di = (n, p) => {
    const m = medida(n, p);
    return cifra(m.n) + m.u;
  };
  /** Singular only with exactly one: "queda 1 kilo", "quedan 600 gramos". */
  const uno = (n, p) => medida(n, p).n === 1;

  function cuando(d) {
    const dia = new Date(HOY);
    dia.setDate(dia.getDate() + d);
    if (d < 0)
      return { "-1": "ayer", "-2": "anteayer" }[d] ?? `hace ${-d} días`;
    if (d < 3) return ["hoy", "mañana", "pasado mañana"][d];
    if (d < 7) return `el ${DIAS[dia.getDay()]}`;
    const mes = MESES[dia.getMonth()];
    if (d <= 60) return `el ${dia.getDate()} de ${mes}`;
    return d < 365 ? `en ${mes}` : `en ${mes} de ${dia.getFullYear()}`;
  }

  const estado = (p) =>
    p.stock <= 0
      ? "nada"
      : p.minimo !== null && p.stock < p.minimo
        ? "poco"
        : "ok";
  const corre = (p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 3;
  const grupo = (p) =>
    corre(p) ? "prisa" : estado(p) === "ok" ? "bien" : "falta";

  function verbo(p) {
    if (grupo(p) === "bien") return "hay";
    return uno(p.stock, p) ? "queda" : "quedan";
  }

  function falta(p) {
    if (p.minimo === null) return ["."];
    const n = Math.round((p.minimo - p.stock) * 1000) / 1000;
    const v = uno(n, p) ? "falta" : "faltan";
    if (p.stock <= 0) return [{ t: `${v} ${di(n, p)}`, m: "falta" }, "."];
    // The unit has just been said with the figure; it is said again only when
    // it changes on the way: "quedan 500 gramos y faltan 2,5 kilos para…".
    const igual = !enGramos(n, p) && !enGramos(p.stock, p);
    return [
      { t: `${v} ${igual ? cifra(n) : di(n, p)}`, m: "falta" },
      ` para tener ${igual ? cifra(p.minimo) : di(p.minimo, p)}.`,
    ];
  }

  function caduca(p) {
    const [hoyes, fue] = uno(p.stock, p)
      ? ["caduca", "caducó"]
      : ["caducan", "caducaron"];
    if (p.caducaEn < 0)
      return [{ t: `${fue} ${cuando(p.caducaEn)}`, m: "pasado" }, "."];
    const t = `${hoyes} ${cuando(p.caducaEn)}`;
    return corre(p) ? [{ t, m: "prisa" }, "."] : [`${t}.`];
  }

  const May = (s) => s[0].toUpperCase() + s.slice(1);
  const mayus = ([a, ...resto]) => [
    typeof a === "string" ? May(a) : { ...a, t: May(a.t) },
    ...resto,
  ];

  /**
   * { verbo, cifra, primera, segunda }: "en la nevera quedan" "2 litros"
   * "y faltan 4 para tener 6." "Caducan el domingo."
   * `primera` is what matters most about it today.
   */
  function frase(p) {
    // Of what there is none, the place is where it goes, and it is said last.
    if (p.stock <= 0) {
      const va = [`va ${lugar(p.ubicacion)}.`];
      return {
        lugar: "",
        verbo: "no queda",
        cifra: "nada",
        primera: p.minimo === null ? ["."] : ["y ", ...falta(p)],
        segunda: mayus(va),
      };
    }
    const minimo =
      p.minimo === null
        ? ["no tiene mínimo."]
        : estado(p) === "ok"
          ? // One mark for each sentence: this one only if nothing else has it.
            corre(p)
            ? [`con ${cifra(p.minimo)} basta.`]
            : [{ t: `con ${cifra(p.minimo)} basta`, m: "bien" }, "."]
          : falta(p);
    const fecha = p.caducaEn !== null ? caduca(p) : null;
    const clausulas = [minimo, fecha].filter(Boolean);
    if (corre(p)) clausulas.reverse();
    // Once it has expired, how much there should be of it is beside the point.
    if (fecha && p.caducaEn < 0) clausulas[1] = ["a la basura."];
    const [primera, segunda] = clausulas;
    return {
      lugar: lugar(p.ubicacion),
      verbo: verbo(p),
      cifra: di(p.stock, p),
      primera: ["y ", ...primera],
      segunda: segunda ? mayus(segunda) : null,
    };
  }

  const texto = (runs) =>
    (runs ?? []).map((r) => (typeof r === "string" ? r : r.t)).join("");
  /** The whole of it, for a live region or a test. */
  const entera = (p) => {
    const f = frase(p);
    return `${p.nombre}, ${f.lugar} ${f.verbo} ${f.cifra} ${texto(f.primera)} ${texto(f.segunda)}`
      .replace(/ +/g, " ")
      .replace(" .", ".")
      .trim();
  };

  /** "faltan 6 cosas", "falta 1 cosa". */
  const cuenta = (n, [v1, v2], [s1, s2]) =>
    n === 1 ? `${v1} 1 ${s1}` : `${v2} ${n} ${s2}`;

  return {
    ubicaciones,
    lugar,
    cifra,
    di,
    unidades,
    cantidad,
    precio,
    uno,
    cuando,
    estado,
    corre,
    grupo,
    falta,
    caduca,
    frase,
    texto,
    entera,
    cuenta,
    mayus,
    May,
  };
})();
