/**
 * La ronda: one says which moment of the day it is, and the moment brings its
 * own things and its own verb. At home things are used, in the shop they are
 * picked up, on the way back they are put away.
 *
 * The address is `#/moment/page/id`, so a page opened while putting things away
 * goes back to putting things away.
 */
const B = window.BARAJA;
const P = window.PIEZAS;
const C = window.COMUN;

const ORDEN = ["casa", "tienda", "vuelta"];
const nombres = (lista) => lista.map((x) => x.nombre);
const quedan = (marcado) =>
  B.lista().filter((i) => i.marcado === marcado && !C.guardadas.has(i.id));
const porCoger = () => quedan(false);
const porGuardar = () => quedan(true);
const yaMismo = () => B.urgentes().filter((p) => p.caducaEn <= 0);

const MOMENTOS = {
  casa: {
    nombre: "En casa",
    estado: () =>
      yaMismo().length === 1
        ? "1 urgente"
        : yaMismo().length
          ? `${yaMismo().length} urgentes`
          : "Nada urgente",
    asoma: () => nombres(yaMismo()),
  },
  tienda: {
    nombre: "En la tienda",
    estado: () =>
      porCoger().length ? `${porCoger().length} por coger` : "Está todo",
    asoma: () => nombres(porCoger()),
  },
  vuelta: {
    nombre: "De vuelta",
    estado: () =>
      porGuardar().length
        ? `${porGuardar().length} por guardar`
        : "Todo guardado",
    asoma: () => nombres(porGuardar()),
  },
  ajustes: { nombre: "Ajustes" },
};

/* What is done most often in each moment, from any other. */
const enlace = (ruta, texto, dibujo) =>
  `<a class="boton" href="#/${ruta}">${P.icono(dibujo)}${texto}</a>`;
const A_MANO = {
  casa: () => enlace("casa/buscar", "Buscar", "lupa"),
  tienda: () =>
    `<button type="button" class="boton" data-mio="apuntar">${C.capa === "apuntar" ? "Cerrar" : `${P.icono("lapiz")}Apuntar`}</button>`,
  vuelta: () =>
    enlace("vuelta/foto", "Ticket", "foto") +
    enlace("vuelta/codigo", "Código", "codigo"),
};

/* ---- To note something down, with what one was looking at in front ------------ */

let borrador = "";
let apuntado = "";
const libreta = () =>
  C.capa !== "apuntar"
    ? ""
    : `${bajo ? '<h1 class="oculto">Apuntar en la lista</h1>' : ""}<form class="libreta" data-mio="apuntar" novalidate>${P.campo("Apuntar en la lista", { name: "que", value: borrador, atributos: 'autocomplete="off" enterkeyhint="done"' })}${P.boton("Apuntar", { clase: "lleno" })}</form>${apuntado && !borrador ? C.nota(apuntado) : ""}`;
/* What has just been noted is the last thing done. */
const noto = (texto) => {
  const dijo = C.apuntar(texto);
  if (dijo.includes("ya estaba"))
    C.anotar({ id: "escrito", que: "apuntar", n: 0, texto: dijo });
  return C.ultimo.id;
};

/* ---- The three moments ------------------------------------------------------ */

/* The row with the moment's own button. Done, the button stays and says so. */
const conBoton = (p, nivel, boton) =>
  C.fila(p, { nivel }).replace(
    /<\/p><\/a>|<\/p><\/div>/,
    (fin) => `${fin}<div class="verbo">${boton}</div>`,
  );
const quieto = (p, texto) =>
  `<button type="button" class="boton" data-hacer="usar" data-id="${p.id}" disabled>${texto}</button>`;
const filaUsar = (p, nivel) => {
  const cuanto = B.cantidad(p, Math.min(1, p.stock));
  return conBoton(
    p,
    nivel,
    p.stock <= 0
      ? quieto(p, C.enLista(p.id) ? "En la lista" : "Gastado")
      : P.boton(`He usado ${cuanto}`, {
          hacer: "usar",
          id: p.id,
          dicho: `He usado ${cuanto} de «${p.nombre}»`,
        }),
  );
};
const filaFalta = (p, nivel) =>
  conBoton(
    p,
    nivel,
    C.enLista(p.id)
      ? quieto(p, "En la lista")
      : P.boton("Añadir a la lista", {
          hacer: "apuntar",
          id: p.id,
          dicho: `Añadir a la lista: «${p.nombre}»`,
        }),
  );
/* As many as the list asked for: "Guardar 2 latas". */
const filaGuardar = (i, nivel) => {
  const p = B.producto(i.id);
  const n = C.cuantos(i);
  const texto = `Guardar ${B.cantidad(p, n)}`;
  return conBoton(
    p,
    nivel,
    C.guardadas.has(p.id)
      ? quieto(p, "Guardado")
      : `<button type="button" class="boton" data-mio="guardar" data-id="${p.id}" data-n="${n}" aria-label="${texto} de «${P.seguro(p.nombre)}»">${texto}</button>`,
  );
};
/* The list as it was on arriving, with what has come to it since. */
const delCarro = (marcado) => {
  const lista = B.lista();
  return C.fijo(
    `marcado ${marcado}`,
    quedan(marcado).map((i) => i.id),
    {
      crece: true,
    },
  )
    .map((id) => lista.find((i) => i.id === id))
    .filter((i) => i?.marcado === marcado);
};

const PORTADAS = {
  casa: (n) => {
    const apuntadas = B.lista().map((i) => i.id);
    const faltan = C.fijos(
      "faltan",
      B.faltan().filter((p) => !apuntadas.includes(p.id)),
    );
    return `<h${n}>Para gastar primero</h${n}>${
      C.ul(
        C.fijos("urgentes", B.urgentes()).map((p) => filaUsar(p, n + 1)),
        'data-fin="comer"',
      ) || P.vacio("No hay nada a punto de caducar.")
    }<h${n}>La casa, sitio por sitio</h${n}>${C.lugares()}<p class="tras">${C.ir("productos", "Todos los productos", { dibujo: "lista" })}</p>${
      faltan.length
        ? `<h${n}>Se acaba y no está apuntado</h${n}>${C.ul(faltan.map((p) => filaFalta(p, n + 1)))}`
        : ""
    }`;
  },
  tienda: () =>
    `${C.compra()}<div class="tras botones">${C.ir("precios", "Mirar precios")}${C.ir("codigo", "Mirar un código", { dibujo: "codigo" })}</div><div class="tras final"><p>¿Ya has pagado?</p><a class="boton lleno" href="#/vuelta">Sí, vuelvo a casa</a></div>`,
  vuelta: (n) => {
    const traidas = delCarro(true);
    const otras = delCarro(false).filter((i) => B.producto(i.id));
    return `<div class="botones">${C.ir("foto", "Foto del ticket", { clase: "lleno", dibujo: "foto" })}${modo === "tres" ? C.ir("codigo", "Código", { dibujo: "codigo", dicho: "Código de barras" }) : ""}</div>${C.pendiente()}<h${n}>Del carro a su sitio</h${n}>${
      C.ul(
        traidas.map((i) =>
          B.producto(i.id)
            ? filaGuardar(i, n + 1)
            : `<li class="fila"><div><h${n + 1}>${P.seguro(i.nombre)}</h${n + 1}><p class="suave">Lo apuntaste a mano: no está entre tus productos.</p></div></li>`,
        ),
      ) || P.vacio("Todo lo del carro está ya en su sitio.")
    }${otras.length ? `<h${n}>¿Has traído algo más?</h${n}>${C.ul(otras.map((i) => filaGuardar(i, n + 1)))}` : ""}<p class="tras">${C.ir("buscar", "Buscar otra cosa", { dibujo: "lupa" })}</p>`;
  },
};

/* ---- Find ---------------------------------------------------------------------- */

let buscado = "";
const buscar = (n) =>
  `<h${n}>Buscar</h${n}>${P.campo("Un producto, una marca o un sitio", { name: "q", value: buscado, dibujo: "lupa", atributos: 'type="search" autocomplete="off" data-mio="buscar"' })}<div class="hallado">${hallado(n)}</div>`;
/* What was written can always go to the list as it is: «sal» is salt. */
const hallado = (n) => {
  const escrito = buscado.trim();
  if (!escrito) return `<h${n + 1}>O abre el sitio</h${n + 1}>${C.lugares()}`;
  const filas = B.buscar(buscado);
  const hecho = apuntado && C.aqui && C.ultimo?.id === apuntado;
  return `<h${n + 1}>${filas.length ? `${filas.length} ${filas.length === 1 ? "resultado" : "resultados"}` : "No está en casa"}</h${n + 1}>${C.ul(filas.map((p) => C.fila(p, { verbo: "contar", nivel: n + 2 })))}<div class="tras"><p>${filas.length ? "¿No es nada de esto?" : "Si hace falta, apúntalo tal cual."}</p><button type="button" class="boton" data-mio="tal-cual" ${hecho && C.ultimo.n ? "disabled" : ""}>${P.icono("lapiz")}Apuntar «${P.seguro(escrito)}»</button>${hecho ? C.nota(apuntado) : ""}</div>`;
};

const PAGINAS = {
  producto: (n, id) => C.producto(id, n),
  lugar: (n, id) => C.lugar(id, { nivel: n }),
  buscar,
  foto: (n) => C.foto(n),
  revisar: (n) => C.revisar(n),
  codigo: (n) => C.codigo(n),
  precios: (n) => C.precios(n),
  productos: (n) => C.productos(n),
};

/* ---- Where one is ------------------------------------------------------------------ */

const LEMA = "stoky-d1-momento";
const TRES_HORAS = 3 * 3600e3;
/* It opens where it was left, for as long as a shopping trip lasts. */
const recordado = () => {
  try {
    const { m, t } = JSON.parse(localStorage.getItem(LEMA)) ?? {};
    return ORDEN.includes(m) && Date.now() - t < TRES_HORAS ? m : "casa";
  } catch {
    return "casa";
  }
};
const recordar = (m) => {
  try {
    localStorage.setItem(LEMA, JSON.stringify({ m, t: Date.now() }));
  } catch {}
};

let momento = "casa";
/* The pages opened in each moment, the last one in sight. */
let camino = { casa: [], tienda: [], vuelta: [], ajustes: [] };
let modo = "";
let bajo = false;

const leer = (estado) => {
  const [m, ...resto] = C.ruta();
  momento = m in MOMENTOS ? m : recordado();
  const pagina = resto.filter(Boolean).join("/");
  const suyas = camino[momento];
  const ya = suyas.indexOf(pagina);
  camino = estado?.camino ?? {
    ...camino,
    [momento]: !pagina
      ? []
      : ya >= 0
        ? suyas.slice(0, ya + 1)
        : [...suyas, pagina],
  };
  buscado = estado?.buscado ?? "";
  apuntado = "";
  recordar(momento);
  return { camino, buscado };
};

/* ---- Drawing -------------------------------------------------------------------------- */

const mesa = document.querySelector("#mesa");
const renglon = document.querySelector("#linea");
const apunte = document.querySelector("#apunte");
const ronda = document.querySelector("#ronda");

const saltos = (m, todas) =>
  C.saltos(
    todas
      ? ORDEN.filter((x) => x !== m).map((x) => [
          `#mesa [data-m="${x}"]`,
          `Ir a: ${MOMENTOS[x].nombre.toLowerCase()}`,
        ])
      : bajo
        ? [["#linea button", "Ir a apuntar y a los momentos"]]
        : [["#ronda a", "Ir a los momentos, buscar y apuntar"]],
  );
const cabeza = (m, n, todas) => {
  const pagina = camino[m].at(-1);
  const ajustes = todas
    ? ""
    : '<a class="boton llano" href="#/ajustes">Ajustes</a>';
  const mano = todas && m !== "vuelta" ? A_MANO[m]() : "";
  if (m === "ajustes")
    return `${saltos(m)}<a class="volver" href="#/casa">${P.icono("izquierda")}<span>${P.oido("Volver a: ")}En casa</span></a>`;
  if (pagina) {
    const antes = camino[m].at(-2);
    const texto = antes ? C.titulo(antes.split("/")) : MOMENTOS[m].nombre;
    return `${saltos(m, todas)}<a class="volver" href="#/${m}${antes ? `/${antes}` : ""}">${P.icono("izquierda")}<span>${P.oido("Volver a: ")}${P.seguro(texto)}</span></a>${todas ? A_MANO[m]() : ajustes}`;
  }
  return `${saltos(m, todas)}<h${n}>${MOMENTOS[m].nombre}</h${n}>${mano}${ajustes}`;
};
const cuerpo = (m, n) => {
  if (m === "ajustes") return C.ajustes(n);
  const [que, id] = (camino[m].at(-1) ?? "").split("/");
  return PAGINAS[que]?.(n, id) ?? PORTADAS[m](n + 1);
};
const tituloDe = (m) => {
  const pagina = camino[m].at(-1);
  return pagina ? C.titulo(pagina.split("/")) : MOMENTOS[m].nombre;
};

/* The edge of a card. Each in its place, whichever is open: where it goes, how
   it is, and what is done there without going. */
const canto = (m) => {
  const { nombre, estado, asoma } = MOMENTOS[m];
  const aqui = m !== momento ? "" : camino[m].length ? "true" : "page";
  return `<div class="canto" data-m="${m}"><a class="ir" href="#/${m}" ${aqui ? `aria-current="${aqui}"` : ""}><b>${nombre}</b>${P.oido(". ")}<span>${estado()}</span><span class="asoma" aria-hidden="true">${asoma()
    .slice(0, 3)
    .map((x) => `<i>${P.seguro(x)}</i>`)
    .join("")}</span></a><div class="rapidas">${A_MANO[m]()}</div></div>`;
};
const CAPAS = { apuntar: "Apuntar en la lista", momentos: "Momentos" };

const pintar = () => {
  const todas = modo === "tres" && momento !== "ajustes";
  const vistas = todas ? ORDEN : [momento];
  const clave = vistas.join(" ");
  if (mesa.dataset.vistas !== clave) {
    mesa.dataset.vistas = clave;
    mesa.innerHTML = `<div class="titular"></div><div class="naipes">${vistas
      .map(
        (m) =>
          `<div class="momento" role="group" data-m="${m}" tabindex="-1"><div class="cabeza"></div><div class="apunte"></div><div class="cuerpo"></div></div>`,
      )
      .join("")}</div>`;
  }
  P.poner(
    mesa.querySelector(".titular"),
    todas
      ? `${P.marca()}<p>${B.hogar}</p><a class="boton" href="#/ajustes">${P.icono("mandos")}Ajustes</a>`
      : "",
  );
  for (const m of vistas) {
    const s = mesa.querySelector(`[data-m="${m}"]`);
    const n = m === momento ? 1 : 2;
    C.base = `${m}/`;
    C.seccion = todas ? m : null;
    s.setAttribute("aria-label", tituloDe(m));
    P.poner(s.querySelector(".cabeza"), cabeza(m, n, todas));
    P.poner(
      s.querySelector(".apunte"),
      todas && m === "tienda" ? libreta() : "",
    );
    P.poner(
      s.querySelector(".cuerpo"),
      (m === momento ? C.aviso() : "") + cuerpo(m, n),
    );
  }
  C.seccion = null;
  /* A correction is open in its line, and covers nothing. */
  const capa = C.capa in CAPAS ? C.capa : "";
  document.documentElement.dataset.capa = capa;
  apunte.hidden = todas || C.capa !== "apuntar";
  P.poner(apunte, todas ? "" : libreta());
  P.poner(
    renglon,
    ["apuntar", "momentos"]
      .map(
        (x) =>
          `<button type="button" class="boton" data-mio="${x}">${capa === x ? "Cerrar" : x === "apuntar" ? "Apuntar" : "Momentos"}</button>`,
      )
      .join(""),
  );
  ronda.hidden = todas;
  /* Where they take the place of the page, they are the page. */
  apunte.role = bajo && capa ? "main" : "region";
  ronda.role = bajo && capa === "momentos" ? "main" : "navigation";
  P.poner(
    ronda,
    todas
      ? ""
      : `${bajo ? '<h1 tabindex="-1">Momentos</h1>' : ""}${ORDEN.map(canto).join("")}`,
  );
  const pagina = camino[momento].length ? `${tituloDe(momento)}, ` : "";
  document.title = `${capa ? `${CAPAS[capa]}, ` : ""}${pagina}${MOMENTOS[momento].nombre}, Stoky`;
  C.sujetar();
};

/* ---- Hands ------------------------------------------------------------------------------- */

const enfocar = (...cuales) => {
  for (const c of cuales) {
    const el = [...document.querySelectorAll(c)].find((x) =>
      x.checkVisibility(),
    );
    if (el) return el.focus();
  }
};
const abrir = (que, foco) => {
  C.abrir(que);
  pintar();
  enfocar(foco);
};
const cerrar = () => {
  const era = C.capa;
  C.cerrar();
  C.alCerrar(era);
};
const HACER = {
  apuntar: () =>
    C.capa === "apuntar" ? cerrar() : abrir("apuntar", ".libreta input"),
  momentos: () =>
    C.capa === "momentos" ? cerrar() : abrir("momentos", "#ronda h1"),
  guardar: ({ id, n }) => {
    C.guardadas.add(id);
    B.guardar(id, Number(n));
  },
  "tal-cual": () => {
    apuntado = noto(buscado);
    pintar();
  },
};
document.addEventListener("click", (e) => {
  const el = e.target.closest("button[data-mio]");
  if (el) HACER[el.dataset.mio]?.(el.dataset);
});
document.addEventListener("submit", (e) => {
  if (e.target.dataset.mio !== "apuntar") return;
  e.preventDefault();
  const { que } = e.target.elements;
  if (!que.value.trim()) {
    /* Once more on the same button, after noting: nothing else to say. */
    if (!apuntado) P.fallo(que, "Escribe qué hace falta, por ejemplo: pilas.");
    return que.focus();
  }
  borrador = "";
  const texto = que.value;
  que.value = "";
  apuntado = noto(texto);
  pintar();
  enfocar(".libreta input");
});
document.addEventListener("input", (e) => {
  if (e.target.name === "que") {
    borrador = e.target.value;
    if (borrador) P.fallo(e.target, "");
  }
  if (e.target.dataset.mio !== "buscar") return;
  buscado = e.target.value;
  apuntado = "";
  C.guardarEstado({ buscado });
  const s = e.target.closest("[data-m]");
  C.base = `${s.dataset.m}/`;
  P.poner(
    s.querySelector(".hallado"),
    hallado(s.dataset.m === momento ? 1 : 2),
  );
  C.contarHallados(buscado);
});

const suya = () => mesa.querySelector(`[data-m="${momento}"]`);
C.alLlegar = () => {
  const s = suya();
  s.classList.remove("recien");
  void s.offsetWidth;
  s.classList.add("recien");
  return s.querySelector("[name=q]") ?? s;
};
C.alCerrar = (era) => {
  apuntado = "";
  pintar();
  enfocar(`#linea [data-mio="${era}"]`, `[data-mio="${era}"]`, "#linea button");
};
C.navegar({
  leer,
  pintar,
  hoja: () => (bajo ? suya() : suya().querySelector(".cuerpo")),
});
C.atender(pintar);
C.sitio((ancho, alto) => {
  modo = ancho < 45 ? "uno" : ancho < 75 ? "dos" : "tres";
  bajo = modo === "uno" && alto < 30;
  const html = document.documentElement;
  html.dataset.modo = modo;
  html.dataset.alto = alto < 30 ? "bajo" : "alto";
  html.dataset.forma = ancho > alto ? "tumbada" : "de-pie";
  mesa.classList.toggle("de-lejos", modo === "dos" && alto >= 45);
  pintar();
});
