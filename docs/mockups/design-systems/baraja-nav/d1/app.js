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
const porCoger = () => B.lista().filter((i) => !i.marcado);
/* What was put away since, so that it is not offered twice. */
const guardadas = new Set();
const porGuardar = () =>
  B.lista().filter((i) => i.marcado && !guardadas.has(i.id));
const yaMismo = () => B.urgentes().filter((p) => p.caducaEn <= 0);

const MOMENTOS = {
  casa: {
    nombre: "En casa",
    estado: () =>
      yaMismo().length
        ? `${yaMismo().length} por comer ya`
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
        : "Nada por guardar",
    asoma: () => nombres(porGuardar()),
  },
  ajustes: { nombre: "Ajustes" },
};

/* What is kept at hand in each moment, also while another is open. */
const A_MANO = {
  casa: () => enlace("casa/buscar", "Buscar", "lupa"),
  tienda: () =>
    `<button type="button" class="boton" data-mio="apuntar" aria-expanded="${apuntando}">${P.icono("lapiz")}Apuntar</button>`,
  vuelta: () =>
    enlace("vuelta/foto", "Ticket", "foto") +
    enlace("vuelta/codigo", "Código", "codigo"),
};
const enlace = (ruta, texto, dibujo) =>
  `<a class="boton" href="#/${ruta}">${P.icono(dibujo)}${texto}</a>`;
let apuntando = false;
const libreta = () =>
  `<form class="libreta" data-mio="apuntar" novalidate>${P.campo("Apuntar en la lista", { name: "que", atributos: 'autocomplete="off" enterkeyhint="done"' })}${P.boton("Apuntar", { clase: "lleno" })}<button type="button" class="boton" data-mio="apuntar">Cerrar</button></form>`;

/* ---- The three moments ------------------------------------------------------ */

/* As many as the list asked for: "Guardar 2 latas". */
const filaGuardar = (p, nivel) => {
  const i = B.lista().find((x) => x.id === p.id);
  const n = Number(i?.cantidad.match(/^[\d,]+/)?.[0].replace(",", ".") ?? 1);
  const texto = `Guardar ${B.cantidad(p, n)}`;
  return C.fila(p, { nivel }).replace(
    /<\/li>$/,
    `<div class="verbo"><button type="button" class="boton" data-mio="guardar" data-hacer="" data-id="${p.id}" data-n="${n}" aria-label="${texto} de «${P.seguro(p.nombre)}»">${texto}</button></div></li>`,
  );
};
const conProducto = (lista) => lista.map((i) => B.producto(i.id)).filter(Boolean);

const PORTADAS = {
  casa: (n) => {
    const apuntadas = B.lista().map((i) => i.id);
    const sinApuntar = B.faltan().filter((p) => !apuntadas.includes(p.id));
    return `<h${n}>Para gastar primero</h${n}>${
      C.ul(
        B.urgentes().map((p) => C.fila(p, { verbo: "usar", nivel: n + 1 })),
        'data-fin="comer"',
      ) || P.vacio("No hay nada a punto de caducar.")
    }<h${n}>La casa, sitio por sitio</h${n}>${C.lugares()}<p class="tras">${C.ir("productos", "Todos los productos", { dibujo: "lista" })}</p>${
      sinApuntar.length
        ? `<h${n}>Se acaba y no está apuntado</h${n}>${C.ul(sinApuntar.map((p) => C.fila(p, { verbo: "apuntar", nivel: n + 1 })))}`
        : ""
    }`;
  },
  tienda: () =>
    `${C.compra()}<div class="tras botones">${C.ir("precios", "Mirar precios")}${C.ir("codigo", "Mirar un código", { dibujo: "codigo" })}</div><div class="tras final"><p>¿Ya has pagado?</p><a class="boton lleno" href="#/vuelta">Sí, vuelvo a casa</a></div>`,
  vuelta: (n) => {
    const traidas = porGuardar();
    const sueltas = traidas.filter((i) => !B.producto(i.id));
    const otras = conProducto(porCoger());
    return `<div class="botones entrada-casa">${C.ir("foto", "Ticket", { clase: "lleno", dibujo: "foto", dicho: "Ticket, hacer la foto" })}${C.ir("codigo", "Código", { dibujo: "codigo", dicho: "Código de barras" })}</div>${C.pendiente()}<h${n}>Del carro a su sitio</h${n}>${
      C.ul([
        ...conProducto(traidas).map((p) => filaGuardar(p, n + 1)),
        ...sueltas.map(
          (i) =>
            `<li class="fila"><div><h${n + 1}>${P.seguro(i.nombre)}</h${n + 1}><p class="suave">Lo apuntaste a mano: no está entre tus productos.</p></div></li>`,
        ),
      ]) || P.vacio("Todo lo del carro está ya en su sitio.")
    }<h${n}>¿Has traído algo más?</h${n}>${C.ul(otras.map((p) => filaGuardar(p, n + 1)))}<p class="tras">${C.ir("buscar", "Buscar otra cosa", { dibujo: "lupa" })}</p>`;
  },
};

/* ---- Find ---------------------------------------------------------------------- */

let buscado = "";
const buscar = (n) =>
  `<h${n}>Buscar</h${n}>${P.campo("Un producto, una marca o un sitio", { name: "q", value: buscado, dibujo: "lupa", atributos: 'type="search" autocomplete="off" data-mio="buscar"' })}<div class="hallado">${hallado(n)}</div>`;
const hallado = (n) => {
  const filas = B.buscar(buscado);
  if (filas.length)
    return C.ul(filas.map((p) => C.fila(p, { verbo: "contar", nivel: n + 1 })));
  return buscado.trim()
    ? `${P.vacio(`No hay nada en casa que se llame «${buscado.trim()}».`)}${P.boton("Apuntarlo en la lista", { hacer: "apuntar", id: buscado.trim() })}`
    : `<h${n + 1}>O abre el sitio</h${n + 1}>${C.lugares()}`;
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
const camino = { casa: [], tienda: [], vuelta: [], ajustes: [] };
const alturas = {};
let modo = "";

const leer = () => {
  const [m, ...resto] = C.ruta();
  momento = m in MOMENTOS ? m : recordado();
  const pagina = resto.filter(Boolean).join("/");
  const ya = camino[momento].indexOf(pagina);
  if (!pagina) camino[momento] = [];
  else if (ya >= 0) camino[momento].length = ya + 1;
  else camino[momento].push(pagina);
  recordar(momento);
};

/* ---- Drawing -------------------------------------------------------------------------- */

const mesa = document.querySelector("#mesa");
const ronda = document.querySelector("#ronda");

const cabeza = (m, n) => {
  const pagina = camino[m].at(-1);
  const ajustes =
    modo === "tres" || m === "ajustes"
      ? ""
      : `<a class="boton llano" href="#/ajustes">Ajustes</a>`;
  if (m === "ajustes")
    return modo === "tres"
      ? `<a class="volver" href="#/casa">${P.icono("izquierda")}<span>Volver a la casa</span></a>`
      : "";
  if (pagina) {
    const antes = camino[m].at(-2);
    const texto = antes ? C.titulo(antes.split("/")) : MOMENTOS[m].nombre;
    return `<a class="volver" href="#/${m}${antes ? `/${antes}` : ""}">${P.icono("izquierda")}<span>${P.oido("Volver a: ")}${P.seguro(texto)}</span></a>${modo === "tres" ? A_MANO[m]() : ajustes}`;
  }
  return `<h${n}>${MOMENTOS[m].nombre}</h${n}>${m === "vuelta" ? "" : A_MANO[m]()}${ajustes}`;
};
const cuerpo = (m, n) => {
  if (m === "ajustes") return C.ajustes(n);
  const [que, id] = (camino[m].at(-1) ?? "").split("/");
  return PAGINAS[que]?.(n, id) ?? PORTADAS[m](n + 1);
};

/* The edge of a card that is under the one in sight: where it goes, how it is,
   and what is done there without going. */
const canto = (m) => {
  const { nombre, estado, asoma } = MOMENTOS[m];
  const abierta = m === "tienda" && apuntando;
  return `<div class="canto ${abierta ? "abierto" : ""}" data-m="${m}"><a class="ir" href="#/${m}"><b>${nombre}</b>${P.oido(". ")}<span>${estado()}</span><span class="asoma" aria-hidden="true">${asoma()
    .slice(0, 5)
    .map((x) => `<i>${P.seguro(x)}</i>`)
    .join("")}</span></a><div class="rapidas">${A_MANO[m]()}</div>${abierta ? libreta() : ""}</div>`;
};

const pintar = () => {
  const todas = modo === "tres" && momento !== "ajustes";
  const vistas = todas ? ORDEN : [momento];
  const clave = vistas.join(" ");
  if (mesa.dataset.vistas !== clave) {
    mesa.dataset.vistas = clave;
    mesa.innerHTML = `<div class="titular"></div><div class="naipes">${vistas
      .map(
        (m) =>
          `<section class="momento" data-m="${m}" aria-label="${MOMENTOS[m].nombre}"><header class="cabeza"></header><div class="apunte"></div><div class="cuerpo"></div></section>`,
      )
      .join("")}</div><div class="hecho"></div>`;
  }
  const n = todas ? 2 : 1;
  P.poner(
    mesa.querySelector(".titular"),
    todas
      ? `${P.marca()}<h1>${B.hogar}</h1><a class="boton" href="#/ajustes">${P.icono("mandos")}Ajustes</a>`
      : "",
  );
  for (const m of vistas) {
    const s = mesa.querySelector(`[data-m="${m}"]`);
    C.base = `${m}/`;
    P.poner(s.querySelector(".cabeza"), cabeza(m, n));
    P.poner(
      s.querySelector(".apunte"),
      m === "tienda" && apuntando ? libreta() : "",
    );
    P.poner(s.querySelector(".cuerpo"), cuerpo(m, n));
  }
  P.poner(mesa.querySelector(".hecho"), C.aviso());
  ronda.hidden = todas;
  P.poner(
    ronda,
    todas ? "" : ORDEN.filter((m) => m !== momento).map(canto).join(""),
  );
  const pagina = camino[momento].at(-1);
  document.title = `${pagina ? `${C.titulo(pagina.split("/"))}, ` : ""}${MOMENTOS[momento].nombre}, Stoky`;
};

const caja = () => mesa.querySelector(`[data-m="${momento}"] .cuerpo`);
const donde = () => `${momento}/${camino[momento].at(-1) ?? ""}`;
let estaba = "";
const llegar = () => {
  if (caja()) alturas[estaba] = caja().scrollTop;
  apuntando = false;
  C.callar();
  leer();
  const vuelvo = alturas[donde()] ?? 0;
  pintar();
  estaba = donde();
  const s = mesa.querySelector(`[data-m="${momento}"]`);
  s.querySelector(".cuerpo").scrollTop = vuelvo;
  s.scrollTop = 0;
  s.classList.remove("recien");
  void s.offsetWidth;
  s.classList.add("recien");
  const campo = s.querySelector("[name=q]");
  const titulo = s.querySelector("h1, h2");
  if (titulo) titulo.tabIndex = -1;
  (campo ?? titulo)?.focus({ preventScroll: true });
  scrollTo(0, 0);
};

/* ---- Hands ------------------------------------------------------------------------------- */

document.addEventListener("click", (e) => {
  const el = e.target.closest("button[data-mio]");
  if (el?.dataset.mio === "apuntar") {
    apuntando = !apuntando;
    pintar();
    document
      .querySelector(apuntando ? ".libreta input" : '[data-mio="apuntar"]')
      .focus();
  }
  if (el?.dataset.mio === "guardar") {
    guardadas.add(el.dataset.id);
    B.guardar(el.dataset.id, Number(el.dataset.n));
  }
});
document.addEventListener("submit", (e) => {
  if (e.target.dataset.mio !== "apuntar") return;
  e.preventDefault();
  const { que } = e.target.elements;
  const falta = !que.value.trim();
  P.fallo(que, falta ? "Escribe qué hace falta, por ejemplo: pilas." : "");
  if (falta) return que.focus();
  const texto = que.value;
  que.value = "";
  B.apuntar(texto);
});
document.addEventListener("input", (e) => {
  if (e.target.dataset.mio !== "buscar") return;
  buscado = e.target.value;
  const s = e.target.closest("[data-m]");
  C.base = `${s.dataset.m}/`;
  const hay = s.querySelector(".hallado");
  P.poner(hay, hallado(modo === "tres" ? 2 : 1));
  const n = B.buscar(buscado).length;
  if (buscado.trim()) B.decir(n === 1 ? "1 resultado" : `${n} resultados`);
});

B.alCambiar(({ que, id }) => {
  if (que === "deshacer" || que === "marcar") guardadas.delete(id);
});
leer();
C.atender(pintar);
C.sitio((ancho, alto) => {
  modo = ancho < 45 ? "uno" : ancho < 75 ? "dos" : "tres";
  const html = document.documentElement;
  html.dataset.modo = modo;
  html.dataset.alto = alto < 30 ? "bajo" : "alto";
  html.dataset.forma = ancho > alto ? "tumbada" : "de-pie";
  mesa.classList.toggle("de-lejos", modo === "dos" && alto >= 45);
  pintar();
});
estaba = donde();
addEventListener("hashchange", llegar);
