/**
 * Tres montones: everything in a house is still to buy, at home, or used up.
 * One thing alone is said where it is, in a tap. Several are picked up, stay in
 * the hand from place to place, and then it is said once what has happened to
 * all of them: each answer stands over the pile they go to.
 */
const B = window.BARAJA;
const P = window.PIEZAS;
const C = window.COMUN;

const porCoger = () =>
  B.lista().filter((i) => !i.marcado && !C.guardadas.has(i.id));
const enElCarro = () =>
  B.lista().filter(
    (i) => i.marcado && B.producto(i.id) && !C.guardadas.has(i.id),
  );
const MONTONES = {
  compra: {
    nombre: "La compra",
    dibujo: "cesta",
    verbo: "Hace falta",
    hay: porCoger,
  },
  casa: {
    nombre: "En casa",
    dibujo: "casa",
    verbo: "He traído",
    hay: () => B.productos().filter((p) => p.stock > 0),
    asoma: () => B.urgentes(),
  },
  gastado: {
    nombre: "Gastado",
    dibujo: "olla",
    verbo: "He usado",
    hay: () => B.productos().filter((p) => p.stock <= 0),
  },
};
const ORDEN = Object.keys(MONTONES);

/* ---- The hand ------------------------------------------------------------------ */

/* What is in it, and how much of each. */
const mano = new Map();
const base = (p) => (p.stock > 0 ? Math.min(1, p.stock) : 1);
const enLaMano = () => [...mano].map(([id, n]) => [B.producto(id), n]);
const juntas = (xs) =>
  xs.length > 1 ? `${xs.slice(0, -1).join(", ")} y ${xs.at(-1)}` : xs[0];

const coger = (id, si = true) => {
  const p = B.producto(id);
  if (si) mano.set(id, base(p));
  else mano.delete(id);
  B.decir(
    si
      ? `«${p.nombre}», en la mano. ${mano.size === 1 ? "Di qué ha pasado, o coge más." : `Llevas ${mano.size} cosas.`}`
      : `«${p.nombre}», fuera de la mano.`,
  );
};

/* All of it goes to a pile at once, and comes back at once. `donde` is the
   place of the page where it is said. */
let acabadas = [];
const echar = (monton, cosas = enLaMano(), donde = "mano") => {
  const dichos = [];
  const n = C.juntar(() => {
    for (const [p, cuanto] of cosas)
      dichos.push(
        monton === "compra"
          ? B.apuntar(p.id)
          : monton === "casa"
            ? B.guardar(p.id, cuanto)
            : B.usar(p.id, cuanto),
      );
  });
  const dicho = dichos.filter(Boolean);
  const cuales = juntas(cosas.map(([p]) => p.nombre.toLowerCase()));
  const texto =
    dicho.length < 2
      ? (dicho[0] ?? "No queda nada de eso en casa.")
      : {
          compra: `Están en la lista: ${cuales}.`,
          casa: `Has guardado en casa: ${cuales}.`,
          gastado: `Has usado: ${cuales}.`,
        }[monton];
  acabadas =
    monton === "gastado"
      ? cosas
          .map(([p]) => B.producto(p.id))
          .filter((p) => p.stock <= 0 && !C.enLista(p.id))
      : [];
  if (donde === "mano") mano.clear();
  C.anotar({
    id: donde,
    que: "lote",
    n,
    queda: () =>
      `${cuales[0].toUpperCase()}${cuales.slice(1)}: como ${cosas.length === 1 ? "estaba" : "estaban"}.`,
    texto,
    guardo: donde === "carro" ? cosas.map(([p]) => p.id) : [],
  });
  pintar();
  B.decir(texto);
};
/* It has just been said, or let go: the answers stay where they were. */
const dicho = () =>
  !mano.size && C.aqui && C.ultimo?.id === "mano" ? C.nota("mano") : "";

/* The one thing that is most done with it, in a tap. */
const verbo = (p) => {
  const ya = C.tocadas.has(p.id);
  if (p.stock > 0) {
    const cuanto = B.cantidad(p, base(p));
    return `<button type="button" class="boton" data-hacer="usar" data-id="${p.id}" aria-label="He usado ${cuanto} de «${P.seguro(p.nombre)}»"><span>He usado <span>${cuanto}</span></span></button>`;
  }
  if (C.enLista(p.id) && !ya)
    return `<p class="estado bien">Ya en la lista</p>`;
  return ya
    ? `<button type="button" class="boton" data-hacer="usar" data-id="${p.id}" disabled>${C.enLista(p.id) ? "En la lista" : "Gastado"}</button>`
    : P.boton("Hace falta", {
        hacer: "apuntar",
        id: p.id,
        dicho: `Hace falta «${p.nombre}»`,
      });
};
/* A thing: to pick it up, to open it, and what is most done with it. */
const coge = (p, { lugar = true } = {}) => {
  const hay =
    p.minimo !== null && p.stock < p.minimo
      ? `${B.num(p.stock)} de ${B.cantidad(p, p.minimo)}`
      : B.cantidad(p);
  const yaVa = p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 0;
  const datos = `${lugar ? P.lugar(p.lugar) : ""}${B.situacion(p) === "bien" ? "" : P.deStock(p)}${p.stock > 0 && p.caducaEn !== null && p.caducaEn < 60 ? P.deCaducidad(p) : ""}`;
  const si = mano.has(p.id);
  return `<li class="coge ${yaVa ? "dorso" : ""}" ${p.id === "detergente" ? 'data-fin="detergente"' : ""} ${modo === "tres" ? `draggable="true" data-coge-id="${p.id}"` : ""}><label class="toma"><input type="checkbox" data-coge data-id="${p.id}" ${si ? "checked" : ""} aria-label="Coger «${P.seguro(p.nombre)}»"><span aria-hidden="true">Coger</span></label><a class="abre" href="${C.a(`producto/${p.id}`)}"><b>${P.seguro(p.nombre)}</b>${P.oido(". ")}<span>${hay}</span></a><div class="verbo">${verbo(p)}</div>${datos ? `<div class="datos">${datos}</div>` : ""}${si ? `<a class="boton salto" href="#/" data-salto="${modo === "uno" && bajo ? "#linea button" : "#mano .pregunta [tabindex]"}">Decir qué ha pasado</a>` : ""}${C.nota(p.id)}</li>`;
};
const cogidas = (productos, o) => productos.map((p) => coge(p, o));

/* ---- The piles, open --------------------------------------------------------------- */

const ayuda =
  '<p class="ayuda">¿Varias a la vez? Cógelas y di abajo qué ha pasado.</p>';
const urgentes = (n) =>
  `<h${n}>Para gastar primero</h${n}>${C.ul(cogidas(C.fijos("urgentes", B.urgentes())), 'data-fin="comer"') || P.vacio("No hay nada a punto de caducar.")}`;
const PILAS = {
  casa: (n) =>
    modo === "tres"
      ? `${ayuda}${urgentes(n)}<h${n}>Todo, en su sitio</h${n}><div class="tapete">${B.lugares
          .filter((l) => !l.padre)
          .map((l) => sitio(l.id || "sin", n + 1))
          .join("")}</div>`
      : `${ayuda}${urgentes(n)}<h${n}>La casa, sitio por sitio</h${n}>${C.lugares()}<p class="tras botones">${C.ir("productos", "Todos los productos", { dibujo: "lista" })}${C.ir("camara", "Cámara", { dibujo: "foto" })}</p>`,
  compra: (n) => {
    const carro = enElCarro();
    const hecho = C.aqui && C.ultimo?.id === "carro" && C.ultimo.n;
    const guardar = hecho
      ? "Guardado en casa"
      : `Guardar ${carro.length === 1 ? "lo marcado" : `las ${carro.length} marcadas`}`;
    return `${C.compra()}<h${n}>Al llegar a casa</h${n}><p>El ticket lo guarda todo de una vez. Sin ticket, guarda lo que has ido marcando.</p><div class="tras botones">${C.ir("camara", "Foto del ticket", { clase: "lleno", dibujo: "foto" })}<button type="button" class="boton" data-mio="carro" ${carro.length && !hecho ? "" : "disabled"}>${P.icono("casa")}${carro.length || hecho ? guardar : "Nada marcado"}</button>${C.nota("carro")}</div><p class="tras">${C.ir("precios", "Mirar precios")}</p>`;
  },
  gastado: (n) => {
    const casi = C.fijos(
      "casi",
      B.faltan().filter((p) => p.stock > 0),
    );
    const sin = C.fijos(
      "sin",
      B.productos().filter(
        (p) => p.stock <= 0 && !casi.some((c) => c.id === p.id),
      ),
      { crece: true },
    );
    const hechas = B.ultimos().filter((h) => h.que === "usar");
    return `<h${n}>No queda nada</h${n}>${C.ul(cogidas(sin)) || P.vacio("De todo queda algo.")}<h${n}>Queda poco</h${n}>${C.ul(cogidas(casi)) || P.vacio("De lo demás hay de sobra.")}<h${n}>Hoy has usado</h${n}>${
      hechas.length
        ? C.ul(hechas.map((h) => `<li class="hecha">${P.seguro(h.texto)}</li>`))
        : "<p>Todavía nada.</p>"
    }`;
  },
};
const sitio = (id, n) =>
  C.lugar(id, { nivel: n, hacerFila: (p) => coge(p, { lugar: false }) });
const PAGINAS = {
  producto: (n, id) => C.producto(id, n),
  lugar: (n, id) => sitio(id, n),
  camara: (n) =>
    `<h${n}>Cámara</h${n}>${C.foto(n + 1)}${C.codigo(n + 1, (p) => coge(p))}`,
  revisar: (n) => C.revisar(n),
  precios: (n) => C.precios(n),
  productos: (n) =>
    `<h${n}>Todos los productos</h${n}>${C.ul(cogidas(B.productos()))}`,
  ajustes: (n) => C.ajustes(n),
};
const titulo = (ruta) =>
  MONTONES[ruta]?.nombre ??
  (ruta === "camara" ? "Cámara" : C.titulo(ruta.split("/")) || "En casa");

/* ---- Under the thumb: find, or what is in the hand ------------------------------------ */

let buscado = "";
/* What was written has just gone to the list: its button stays, and says so. */
let apuntado = false;
/* Shut by its button: it stays there to open it, and nothing comes under the
   finger. */
let recogido = false;
/* What covers something: a correction is open in its line. */
const capa = () => (C.capa in CAPAS ? C.capa : "");
const buscador = () => {
  C.seccion = "hallado";
  const escrito = buscado.trim();
  const filas = B.buscar(buscado);
  const abierto = ["buscar", "mano"].includes(capa());
  const nota = C.aqui && C.ultimo?.que === "apuntar" && apuntado;
  const titulo = `<h${nivel()} tabindex="-1">${
    !escrito
      ? nota
        ? "En la lista"
        : mano.size
          ? `${C.cosas(mano.size)} en la mano`
          : "Buscar o apuntar"
      : filas.length
        ? `${filas.length} ${filas.length === 1 ? "resultado" : "resultados"}`
        : "No está en casa"
  }</h${nivel()}>`;
  const hallado = !abierto
    ? ""
    : nota
      ? C.nota(C.ultimo.id)
      : !escrito
        ? "<p>Un producto, una marca o un sitio.</p>"
        : C.ul(cogidas(filas)) ||
          `<p>No hay nada que se llame «${P.seguro(escrito)}». Si hace falta, apúntalo tal cual.</p>`;
  /* Just over the field, and there whether it is open or shut. */
  const mandos = `${mano.size && abierto ? '<button type="button" class="boton llano" data-mio="decir">Qué ha pasado</button>' : bajo ? "" : `<button type="button" class="boton llano" data-mio="${abierto ? "cerrar" : "ver"}">${abierto ? "Cerrar" : "Abrir"}</button>`}`;
  const barra =
    (abierto || escrito || recogido) && mandos
      ? `<div class="pregunta">${sola() ? "" : titulo}${mandos}</div>`
      : "";
  const lista = hallado
    ? `<div class="hallado" data-m="hallado">${sola() ? titulo : ""}${hallado}</div>`
    : "";
  const campo = `${barra}<form class="busco" data-mio="buscar" role="search" novalidate>${P.campo("Buscar o apuntar", { name: "q", value: buscado, dibujo: "lupa", atributos: 'type="search" autocomplete="off" enterkeyhint="search"' })}${
    escrito || apuntado
      ? `<button type="button" class="boton" data-mio="apuntar" ${escrito ? `aria-label="Apuntar en la lista «${P.seguro(escrito)}»"` : "disabled"}>${P.icono("lapiz")}${escrito ? "Apuntar" : "Apuntado"}</button>`
      : C.ir("camara", "Cámara", { dibujo: "foto" })
  }</form>`;
  /* Under the thumb it grows upwards; in the column beside the page, down. */
  return echada ? campo + lista : lista + campo;
};
/* Where it takes the place of the page, its heading is the page's. */
const sola = () =>
  capa() === "buscar"
    ? buscado.trim() && (bajo || (modo === "dos" && tumbado))
    : capa() && bajo;
const nivel = () => (sola() ? 1 : 2);
const contar = (p, n) =>
  `<li><span>${P.seguro(p.nombre)}</span><div class="paso" role="group" aria-label="Cuánto de «${P.seguro(p.nombre)}»"><button type="button" data-mio="menos" data-id="${p.id}" aria-label="Menos" ${n <= base(p) ? "disabled" : ""}>${P.icono("menos")}</button><span class="cuanta">${B.num(n)} <small>${n === 1 ? p.unidad : p.unidades}</small></span><button type="button" data-mio="mas" data-id="${p.id}" aria-label="Más">${P.icono("mas")}</button></div></li>`;
/* Each answer over the pile it goes to, with the same drawing. */
const respuestas = (quietas) =>
  `<div class="respuestas">${ORDEN.map((m) => {
    const { dibujo, verbo: que, nombre } = MONTONES[m];
    const nada = m === "gastado" && enLaMano().every(([p]) => p.stock <= 0);
    return `<button type="button" class="boton lleno" data-mio="echar" data-id="${m}" ${quietas || nada ? "disabled" : ""}>${P.icono(dibujo)}<span>${que}</span>${modo === "tres" ? "" : P.oido(`, va a: ${nombre.toLowerCase()}`)}</button>`;
  }).join("")}</div>`;
const puno = () => {
  const cosas = enLaMano();
  return `<div class="puno"><div class="pregunta"><h${nivel()} tabindex="-1">${cosas.length === 1 ? "¿Qué ha pasado?" : `¿Qué ha pasado con estas ${cosas.length} cosas?`}</h${nivel()}><button type="button" class="boton llano" data-mio="mas-cosas">Buscar</button><button type="button" class="boton llano" data-mio="soltar">${cosas.length === 1 ? "Soltarla" : "Soltarlas"}</button></div>${C.ul(cosas.map((c) => contar(...c)))}${respuestas()}</div>`;
};
const hecho = () => {
  const falta = acabadas.filter((p) => !C.enLista(p.id));
  return `<div class="puno hecho">${bajo ? '<h1 class="oculto">En la mano</h1>' : ""}${dicho().replace(/<\/div>$/, `${falta.length && C.ultimo.n ? '<button type="button" class="boton llano" data-mio="falta">Apuntar lo gastado</button>' : ""}${bajo ? "" : '<button type="button" class="boton llano" data-mio="vale">Vale</button>'}</div>`)}${respuestas(true)}</div>`;
};
const ir = (m) => {
  const { nombre, dibujo, hay, asoma = hay } = MONTONES[m];
  const aqui = pagina() === m ? "page" : pila() === m ? "true" : "";
  return `<a class="monton" href="#/${m === "casa" ? "" : m}" ${aqui ? `aria-current="${aqui}"` : ""}>${P.icono(dibujo)}<b>${nombre}</b>${P.oido(". ")}<small>${C.cosas(hay().length)}</small><span class="asoma" aria-hidden="true">${asoma()
    .slice(0, 3)
    .map((x) => `<i>${P.seguro(x.nombre)}</i>`)
    .join("")}</span></a>`;
};
/* With large letters, or the phone on its side with them: one line, and each
   part opens whole from it. */
const linea = () =>
  [
    mano.size || capa() === "mano"
      ? ["mano", `Mano: ${mano.size}`]
      : ["buscar", "Buscar"],
    ["montones", "Montones"],
  ]
    .map(
      ([id, texto]) =>
        `<button type="button" class="boton ${id === "mano" && capa() !== id ? "lleno" : ""}" data-mio="abrir" data-id="${id}" ${id === "mano" && capa() !== id ? `aria-label="${texto}. Decir qué ha pasado"` : ""}>${capa() === id ? "Cerrar" : texto}</button>`,
    )
    .join("");

/* ---- Where one is ------------------------------------------------------------------------ */

let modo = "";
let bajo = false;
let tumbado = false;
let echada = false;
/* From the pile to the page in sight. It goes in the history, so that «Atrás»
   also gives back the pile one was in. */
let camino = ["casa"];
const pila = () => camino[0];
const pagina = () => camino.at(-1);
const leer = (estado) => {
  const r = C.ruta().filter(Boolean).join("/") || "casa";
  const ya = camino.indexOf(r);
  camino =
    estado?.camino ??
    (r in MONTONES ? [r] : ya >= 0 ? camino.slice(0, ya + 1) : [...camino, r]);
  buscado = estado?.buscado ?? "";
  recogido = false;
  apuntado = false;
  alto = 0;
  return { camino, buscado };
};

const mesa = document.querySelector("#mesa");
const renglon = document.querySelector("#linea");
const cajon = document.querySelector("#mano");
const montones = document.querySelector("#montones");

/* On a desk, the column one is in. */
const suya = () =>
  modo === "tres" && pagina() in MONTONES ? pagina() : "casa";
const saltos = (m) =>
  C.saltos(
    modo === "tres"
      ? [
          ...ORDEN.filter((x) => x !== m).map((x) => [
            `#mesa [data-m="${x}"]`,
            `Ir a: ${MONTONES[x].nombre.toLowerCase()}`,
          ]),
          [
            mano.size ? "#mano .pregunta [tabindex]" : "#mano [name=q]",
            mano.size ? "Decir qué ha pasado" : "Buscar o apuntar",
          ],
        ]
      : bajo
        ? [
            [
              "#linea button",
              mano.size
                ? "Decir qué ha pasado"
                : "Ir a buscar y a los montones",
            ],
          ]
        : [
            [
              mano.size ? "#mano .pregunta [tabindex]" : "#mano [name=q]",
              mano.size ? "Decir qué ha pasado" : "Buscar o apuntar",
            ],
            ["#montones a", "Ir a los montones"],
          ],
  );
const cabeza = (m, n) => {
  if (modo === "tres" && m !== "casa")
    return `${saltos(m)}<h${n}>${MONTONES[m].nombre}</h${n}>`;
  const r = modo === "tres" && pagina() in MONTONES ? "casa" : pagina();
  const ajustes =
    r === "ajustes"
      ? ""
      : '<a class="boton llano" href="#/ajustes">Ajustes</a>';
  if (r in MONTONES)
    return `${saltos(m)}<h${n}>${MONTONES[r].nombre}</h${n}>${ajustes}`;
  const antes = camino.at(-2) ?? "casa";
  return `${saltos(m)}<a class="volver" href="#/${antes === "casa" ? "" : antes}">${P.icono("izquierda")}<span>${P.oido("Volver a: ")}${P.seguro(titulo(antes))}</span></a>${ajustes}`;
};
const cuerpo = (m, n) => {
  if (modo === "tres" && m !== "casa") return PILAS[m](n + 1);
  const [que, id] = pagina().split("/");
  if (que in PAGINAS) return PAGINAS[que](n, id);
  return PILAS[modo === "tres" ? "casa" : que in PILAS ? que : "casa"](n + 1);
};
const CAPAS = {
  buscar: "Buscar o apuntar",
  mano: "En la mano",
  montones: "Montones",
};

function pintar() {
  const vistas = modo === "tres" ? ORDEN : ["casa"];
  const clave = vistas.join(" ");
  if (mesa.dataset.vistas !== clave) {
    mesa.dataset.vistas = clave;
    mesa.innerHTML = vistas
      .map(
        (m) =>
          `<div class="pila" role="group" data-m="${m}" tabindex="-1"><div class="cabeza"></div><div class="cuerpo"></div></div>`,
      )
      .join("");
  }
  for (const m of vistas) {
    const s = mesa.querySelector(`[data-m="${m}"]`);
    const n = m === suya() ? 1 : 2;
    C.seccion = m;
    s.setAttribute(
      "aria-label",
      modo === "tres" && m !== "casa"
        ? MONTONES[m].nombre
        : titulo(modo === "tres" && pagina() in MONTONES ? "casa" : pagina()),
    );
    P.poner(s.querySelector(".cabeza"), cabeza(m, n));
    P.poner(
      s.querySelector(".cuerpo"),
      (m === suya() ? C.aviso() : "") + cuerpo(m, n),
    );
  }
  const html = document.documentElement;
  html.dataset.mano = mano.size || dicho() ? "llena" : "vacia";
  html.dataset.capa = capa();
  html.dataset.sola = sola() ? "si" : "";
  C.seccion = null;
  P.poner(renglon, linea());
  P.poner(
    cajon,
    capa() === "buscar"
      ? buscador()
      : mano.size
        ? puno()
        : dicho()
          ? hecho()
          : buscador(),
  );
  cajon.style.minHeight = capa() || !alto ? "" : `${alto}px`;
  montones.hidden = modo === "tres";
  for (const [el, suyo] of [
    [cajon, "region"],
    [montones, "navigation"],
  ])
    el.role =
      sola() && (capa() === "montones") === (el === montones) ? "main" : suyo;
  P.poner(
    montones,
    modo === "tres"
      ? ""
      : `${bajo ? `<div class="pregunta"><h1 tabindex="-1">Montones</h1></div>` : ""}${ORDEN.map(ir).join("")}`,
  );
  document.title = `${capa() ? `${CAPAS[capa()]}, ` : ""}${titulo(pagina())}, Stoky`;
  C.sujetar();
}

/* ---- Hands --------------------------------------------------------------------------------- */

const enfocar = (...cuales) => {
  for (const c of cuales) {
    const el = [...document.querySelectorAll(c)].find((x) =>
      x.checkVisibility(),
    );
    if (el) return el.focus();
  }
};
const HACER = {
  abrir: (id) => {
    if (capa() === id) return HACER.cerrar();
    C.abrir(id);
    pintar();
    enfocar(id === "buscar" ? "#mano [name=q]" : `#${id} .pregunta [tabindex]`);
  },
  cerrar: () => {
    const era = capa();
    recogido = era === "buscar";
    alto = 0;
    C.cerrar();
    C.alCerrar(era);
  },
  ver: () => HACER.abrir("buscar"),
  "mas-cosas": () => HACER.abrir("buscar"),
  decir: () => {
    buscado = "";
    if (bajo) C.abrir("mano");
    else if (capa()) C.cerrar();
    pintar();
    enfocar("#mano .pregunta [tabindex]");
  },
  soltar: () => {
    const era = [...mano];
    mano.clear();
    acabadas = [];
    C.anotar({
      id: "mano",
      texto:
        era.length === 1
          ? `Has soltado «${B.producto(era[0][0]).nombre}».`
          : `Has soltado ${era.length} cosas.`,
      volver: () => {
        for (const [id, n] of era) mano.set(id, n);
      },
      queda: () => "Lo tienes otra vez en la mano.",
    });
    B.decir(C.ultimo.texto);
    pintar();
  },
  menos: (id) => {
    mano.set(id, mano.get(id) - 1);
    pintar();
  },
  mas: (id) => {
    mano.set(id, Math.floor(mano.get(id)) + 1);
    pintar();
  },
  echar: (id) => echar(id),
  apuntar: () => {
    const que = buscado;
    buscado = "";
    apuntado = true;
    C.guardarEstado({ buscado });
    cajon.querySelector("[name=q]").value = "";
    C.abrir("buscar");
    const dijo = C.apuntar(que);
    /* It was there already: nothing has changed, and it is said all the same. */
    if (dijo.includes("ya estaba"))
      C.anotar({ id: "escrito", que: "apuntar", n: 0, texto: dijo });
    pintar();
    enfocar("#mano [name=q]");
  },
  falta: () =>
    echar(
      "compra",
      acabadas.map((p) => [p, 1]),
    ),
  carro: () => {
    const suyas = enElCarro();
    for (const i of suyas) C.guardadas.add(i.id);
    echar(
      "casa",
      suyas.map((i) => [B.producto(i.id), C.cuantos(i)]),
      "carro",
    );
  },
};
/* The foot changes whole from one thing to the next: a second tap in the same
   point, that soon, is the first one and not another button. */
let toque = null;
/* And with less to say it keeps its room, until something else is touched. */
let alto = 0;
const cual = (el) => {
  const de = el.closest("a, button, label, input, summary");
  const m = de?.control ?? de;
  return m && [m.dataset.mio, m.dataset.hacer, m.dataset.id, m.hash].join();
};
addEventListener(
  "click",
  (e) => {
    if (!e.detail) return;
    const { clientX: x, clientY: y, timeStamp: t } = e;
    const otro =
      toque &&
      t - toque.t < 600 &&
      Math.hypot(x - toque.x, y - toque.y) < 24 &&
      cual(e.target) !== toque.que;
    toque = { x, y, t, que: otro ? toque.que : cual(e.target) };
    if (!otro) alto = cajon.contains(e.target) ? cajon.offsetHeight : 0;
    if (!otro) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true,
);
document.addEventListener("click", (e) => {
  const el = e.target.closest("button[data-mio]");
  if (el) return HACER[el.dataset.mio]?.(el.dataset.id);
  /* What the camera reads goes to the hand. */
  const leido = e.target.closest('[data-hacer="leer"]');
  if (leido) {
    coger(leido.dataset.id);
    pintar();
  }
  /* Shut with «Atrás» and touched again: it opens again. */
  if (e.target.name === "q" && buscado.trim() && !capa()) {
    C.abrir("buscar");
    pintar();
    enfocar("#mano [name=q]");
  }
});
document.addEventListener("change", ({ target }) => {
  if (!("coge" in target.dataset)) return;
  coger(target.dataset.id, target.checked);
  pintar();
});
/* «Intro» looks, and does not choose for anybody. */
document.addEventListener("submit", (e) => {
  if (e.target.dataset.mio !== "buscar") return;
  e.preventDefault();
  if (!buscado.trim()) return;
  if (!B.buscar(buscado).length) return HACER.apuntar();
  C.abrir("buscar");
  pintar();
  enfocar("#mano :is(h1, h2)");
});
document.addEventListener("input", (e) => {
  if (e.target.name !== "q") return;
  buscado = e.target.value;
  apuntado = false;
  alto = 0;
  if (buscado.trim()) C.abrir("buscar");
  else if (!mano.size && !bajo && capa()) C.cerrar();
  C.guardarEstado({ buscado });
  const { selectionStart } = e.target;
  pintar();
  const q = cajon.querySelector("[name=q]");
  q.focus();
  q.setSelectionRange(selectionStart, selectionStart);
  C.contarHallados(buscado);
});

/* On a desk a card can also be dragged to its pile. The answers do the same. */
const sobre = (e) => e.target.closest?.(".pila");
document.addEventListener("dragstart", (e) => {
  const id = e.target.closest?.("[data-coge-id]")?.dataset.cogeId;
  if (!id) return;
  e.dataTransfer.setData("text/plain", id);
  e.dataTransfer.effectAllowed = "move";
  setTimeout(() => {
    if (!mano.has(id)) coger(id);
    pintar();
  });
});
document.addEventListener("dragover", (e) => {
  if (sobre(e)) e.preventDefault();
});
document.addEventListener("drop", (e) => {
  const s = sobre(e);
  if (!s || !mano.size) return;
  e.preventDefault();
  echar(s.dataset.m);
});

C.alLlegar = () => mesa.querySelector(`[data-m="${suya()}"]`);
C.alCerrar = (era) => {
  apuntado = false;
  C.guardarEstado({ buscado });
  pintar();
  enfocar(
    `#linea [data-id="${era}"]`,
    "#linea button",
    "#mano [name=q]",
    "#mano .pregunta [tabindex]",
  );
};
C.navegar({
  leer,
  pintar,
  hoja: () => {
    const s = C.alLlegar();
    return modo === "uno" && bajo ? s : s.querySelector(".cuerpo");
  },
});
C.atender(pintar);
C.sitio((ancho, alto) => {
  modo = ancho < 45 ? "uno" : ancho < 75 ? "dos" : "tres";
  bajo = modo === "uno" && alto < 30;
  tumbado = alto < 30;
  echada = modo === "dos" && ancho > alto;
  const html = document.documentElement;
  html.dataset.modo = modo;
  html.dataset.alto = alto < 30 ? "bajo" : "alto";
  html.dataset.forma = ancho > alto ? "tumbada" : "de-pie";
  mesa.classList.toggle("de-lejos", modo === "dos" && alto >= 45);
  pintar();
});
