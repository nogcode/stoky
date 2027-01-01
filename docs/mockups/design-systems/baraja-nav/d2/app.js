/**
 * Tres montones: everything in a house is still to buy, at home, or used up.
 * One goes to a pile, or carries things to it: what is picked up stays in the
 * hand, and then it is said once, for all of it, what has happened.
 *
 * With an empty hand the piles are links; with something in it, buttons.
 */
const B = window.BARAJA;
const P = window.PIEZAS;
const C = window.COMUN;

const MONTONES = {
  compra: {
    nombre: "La compra",
    dibujo: "cesta",
    verbo: "Hace falta",
    va: "Va a la compra",
    hay: () => B.lista().filter((i) => !i.marcado).length,
    asoma: () => B.lista().filter((i) => !i.marcado),
  },
  casa: {
    nombre: "En casa",
    dibujo: "casa",
    verbo: "He traído",
    va: "Va a casa",
    hay: () => B.productos().filter((p) => p.stock > 0).length,
    asoma: () => B.urgentes(),
  },
  gastado: {
    nombre: "Gastado",
    dibujo: "olla",
    verbo: "He usado",
    va: "Va a gastado",
    hay: () => B.faltan().length,
    asoma: () => B.faltan(),
  },
};
const ORDEN = Object.keys(MONTONES);

/* ---- The hand ------------------------------------------------------------------ */

/* What is in it, and how much of each. */
const mano = new Map();
const base = (p) => (p.stock > 0 ? Math.min(1, p.stock) : 1);
const enLaMano = () => [...mano].map(([id, n]) => [B.producto(id), n]);
const menuda = (p) => p.nombre.toLowerCase();
const juntas = (xs) =>
  xs.length > 1 ? `${xs.slice(0, -1).join(", ")} y ${xs.at(-1)}` : xs[0];

const coger = (id, si = true) => {
  const p = B.producto(id);
  if (si) mano.set(id, base(p));
  else mano.delete(id);
  B.decir(
    si
      ? `«${p.nombre}», en la mano. Di qué ha pasado: ${ORDEN.map((m) => MONTONES[m].verbo.toLowerCase()).join(", ")}.`
      : `«${p.nombre}», fuera de la mano.`,
  );
};

/* All that is in the hand goes to a pile at once, and comes back at once. */
let lote = null;
let echando = false;
const echar = (monton, cosas = enLaMano()) => {
  const HACER = { compra: B.apuntar, casa: B.guardar, gastado: B.usar };
  const antes = B.ultimos().length;
  echando = true;
  const dichos = cosas
    .map(([p, n]) => HACER[monton](p.id, ...(monton === "compra" ? [] : [n])))
    .filter(Boolean);
  echando = false;
  const n = B.ultimos().length - antes;
  const cuales = juntas(cosas.map(([p]) => menuda(p)));
  const texto =
    dichos.length < 2
      ? (dichos[0] ?? "No queda nada de eso en casa.")
      : {
          compra: `Están en la lista: ${cuales}.`,
          casa: `Has guardado en casa: ${cuales}.`,
          gastado: `Has usado: ${cuales}.`,
        }[monton];
  const lista = B.lista().filter((i) => !i.marcado);
  lote = {
    n,
    texto,
    acabadas:
      monton === "gastado"
        ? cosas
            .map(([p]) => B.producto(p.id))
            .filter((p) => p.stock <= 0 && !lista.some((i) => i.id === p.id))
        : [],
  };
  mano.clear();
  C.veces("echar", 1);
  pintar();
  B.decir(texto);
};
const aviso = () => {
  if (!lote) return C.aviso();
  const { n, texto, acabadas } = lote;
  return `<div class="aviso"><p>${P.seguro(texto)}</p>${acabadas.length ? `<button type="button" data-mio="falta">Apuntar en la lista</button>` : ""}${n ? `<button type="button" data-mio="deshacer">Deshacer</button>` : ""}</div>`;
};

/* A thing that can be picked up. The whole row takes it; «Ver» opens it. */
let cuenta = 0;
const coge = (p, { lugar = true } = {}) => {
  const id = `c${++cuenta}`;
  const hay =
    p.minimo !== null && p.stock < p.minimo
      ? `${B.num(p.stock)} de ${B.cantidad(p, p.minimo)}`
      : B.cantidad(p);
  const yaVa = p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 0;
  const datos = `${lugar ? P.lugar(p.lugar) : ""}${B.situacion(p) === "bien" ? "" : P.deStock(p)}${p.stock > 0 && p.caducaEn !== null && p.caducaEn < 60 ? P.deCaducidad(p) : ""}`;
  return `<li class="coge ${yaVa ? "dorso" : ""}" ${p.id === "detergente" ? 'data-fin="detergente"' : ""} ${modo === "tres" ? `draggable="true" data-id="${p.id}"` : ""}><label><input type="checkbox" data-coge data-id="${p.id}" ${mano.has(p.id) ? "checked" : ""} aria-labelledby="${id}-n" aria-describedby="${id}-h ${id}-d"><span class="que"><b id="${id}-n">${P.seguro(p.nombre)}</b> <span id="${id}-h">${hay}${P.oido(". ")}</span></span><span class="datos" id="${id}-d">${datos}</span></label><a class="ver" href="${C.a(`producto/${p.id}`)}" aria-label="Ver «${P.seguro(p.nombre)}»">Ver</a></li>`;
};
const cogidas = (productos, o) => productos.map((p) => coge(p, o));

/* ---- The piles, open --------------------------------------------------------------- */

const ayuda = () =>
  C.veces("echar") > 4
    ? ""
    : '<p class="ayuda">Toca lo que has usado, lo que traes o lo que falta. Luego di qué ha pasado.</p>';
const urgentes = (n) =>
  `<h${n}>Para gastar primero</h${n}>${C.ul(cogidas(B.urgentes()), 'data-fin="comer"') || P.vacio("No hay nada a punto de caducar.")}`;
const PILAS = {
  casa: (n) =>
    modo === "tres"
      ? `${urgentes(n)}<h${n}>Todo lo demás, en su sitio</h${n}><div class="tapete">${B.lugares
          .filter((l) => !l.padre)
          .map((l) => sitio(l.id || "sin", n))
          .join("")}</div>`
      : `${ayuda()}${urgentes(n)}<h${n}>La casa, sitio por sitio</h${n}>${C.lugares()}<p class="tras botones">${C.ir("productos", "Todos los productos", { dibujo: "lista" })}${C.ir("camara", "Cámara", { dibujo: "foto" })}</p>`,
  compra: (n) => {
    const carro = B.lista().filter((i) => i.marcado && B.producto(i.id));
    return `${C.compra()}<h${n}>Al llegar a casa</h${n}><p>${carro.length ? "El ticket lo guarda todo de una vez. Sin ticket, guarda lo que has ido marcando." : "El ticket lo guarda todo de una vez."}</p><div class="tras botones">${C.ir("camara", "Foto del ticket", { clase: "lleno", dibujo: "foto" })}${carro.length ? `<button type="button" class="boton" data-mio="carro">${P.icono("casa")}Guardar ${carro.length === 1 ? "lo marcado" : `las ${carro.length} marcadas`}</button>` : ""}</div><p class="tras">${C.ir("precios", "Mirar precios")}</p>`;
  },
  gastado: (n) => {
    const lista = B.lista();
    const esta = (p) => lista.some((i) => i.id === p.id);
    const faltan = B.faltan();
    const sin = faltan.filter((p) => !esta(p));
    const hechas = B.ultimos().filter((h) => h.que === "usar");
    return `<h${n}>Se acaba y no está apuntado</h${n}>${C.ul(cogidas(sin)) || P.vacio("Todo lo que se acaba está ya en la lista.")}<h${n}>Se acaba y ya está en la lista</h${n}>${C.ul(cogidas(faltan.filter(esta)))}<h${n}>Lo que has usado hoy</h${n}>${
      hechas.length
        ? C.ul(hechas.map((h) => `<li class="hecha">${P.seguro(h.texto)}</li>`))
        : "<p>Todavía nada.</p>"
    }`;
  },
};
const sitio = (id, n) =>
  C.lugar(id, {
    nivel: n,
    hacerFila: (p) => coge(p, { lugar: false }),
  });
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
  (ruta === "camara" ? "Cámara" : C.titulo(ruta.split("/")));

/* ---- Under the thumb: find, or what is in the hand ------------------------------------ */

let buscado = "";
const buscador = () => {
  const escrito = buscado.trim();
  const filas = B.buscar(buscado);
  return `${
    escrito
      ? `<div class="hallado">${C.ul(cogidas(filas)) || `<p>No hay nada en casa que se llame así.</p>`}</div>`
      : ""
  }<form class="busco" data-mio="buscar" role="search" novalidate>${P.campo("Buscar o apuntar", { name: "q", value: buscado, dibujo: "lupa", atributos: 'type="search" autocomplete="off" placeholder="Buscar o apuntar"' })}${
    escrito
      ? `<button type="button" class="boton ${filas.length ? "" : "lleno"}" data-mio="apuntar" aria-label="Apuntar en la lista «${P.seguro(escrito)}»">Apuntar en la lista</button>`
      : C.ir("camara", "Cámara", { dibujo: "foto" })
  }</form>`;
};
const contar = (p, n) =>
  `<li><span>${P.seguro(p.nombre)}</span><div class="paso" role="group" aria-label="Cuánto de «${P.seguro(p.nombre)}»"><button type="button" data-mio="menos" data-id="${p.id}" aria-label="Menos" ${n <= base(p) ? "disabled" : ""}>${P.icono("menos")}</button><span class="cuanta">${B.num(n)} <small>${n === 1 ? p.unidad : p.unidades}</small></span><button type="button" data-mio="mas" data-id="${p.id}" aria-label="Más">${P.icono("mas")}</button></div></li>`;
const puno = () => {
  const cosas = enLaMano();
  const que =
    cosas.length === 1
      ? `¿Qué ha pasado con «${cosas[0][0].nombre}»?`
      : `¿Qué ha pasado con estas ${cosas.length} cosas?`;
  return `<div class="puno"><div class="pregunta"><h2>${P.seguro(que)}</h2><button type="button" class="boton llano" data-mio="soltar">${cosas.length === 1 ? "Soltarla" : "Soltarlas"}</button></div>${C.ul(cosas.map((c) => contar(...c)))}</div>`;
};
const verbos = (m) => {
  const { dibujo, verbo, va } = MONTONES[m];
  const nada = m === "gastado" && enLaMano().every(([p]) => p.stock <= 0);
  return `<button type="button" class="monton" data-mio="echar" data-id="${m}"  ${nada ? "disabled" : ""}>${P.icono(dibujo)}<b>${verbo}</b>${P.oido(". ")}<small>${va}</small></button>`;
};
const ir = (m) => {
  const { nombre, dibujo, hay, asoma } = MONTONES[m];
  const n = hay();
  return `<a class="monton" href="#/${m === "casa" ? "" : m}" ${pila() === m ? 'aria-current="page"' : ""}>${P.icono(dibujo)}<b>${nombre}</b>${P.oido(". ")}<small>${m === "gastado" ? `${n} por reponer` : C.cosas(n)}</small><span class="asoma" aria-hidden="true">${asoma().slice(0, 3).map((x) => `<i>${P.seguro(x.nombre)}</i>`).join("")}</span></a>`;
};

/* ---- Where one is ------------------------------------------------------------------------ */

let modo = "";
/* From the pile to the page in sight. */
let camino = ["casa"];
const alturas = {};
const pila = () => camino[0];
const pagina = () => camino.at(-1);
const leer = () => {
  const r = C.ruta().filter(Boolean).join("/") || "casa";
  const ya = camino.indexOf(r);
  if (r in MONTONES) camino = [r];
  else if (ya >= 0) camino.length = ya + 1;
  else camino.push(r);
};

const mesa = document.querySelector("#mesa");
const cajon = document.querySelector("#mano");
const montones = document.querySelector("#montones");

const cabeza = (m, n) => {
  if (modo === "tres" && m !== "casa")
    return `<h${n}>${MONTONES[m].nombre}</h${n}>`;
  const r = modo === "tres" && pagina() in MONTONES ? "casa" : pagina();
  const ajustes =
    r === "ajustes" ? "" : '<a class="boton llano" href="#/ajustes">Ajustes</a>';
  if (r in MONTONES)
    return `<h${n}>${MONTONES[r].nombre}</h${n}>${ajustes}`;
  const antes = camino.at(-2);
  return `<a class="volver" href="#/${antes === "casa" ? "" : antes}">${P.icono("izquierda")}<span>${P.oido("Volver a: ")}${P.seguro(titulo(antes))}</span></a>${ajustes}`;
};
const cuerpo = (m, n) => {
  if (modo === "tres" && m !== "casa") return PILAS[m](n + 1);
  const [que, id] = pagina().split("/");
  if (que in PAGINAS) return PAGINAS[que](n, id);
  return PILAS[modo === "tres" ? "casa" : que in PILAS ? que : "casa"](n + 1);
};

function pintar() {
  if (echando) return;
  const vistas = modo === "tres" ? ORDEN : ["casa"];
  const clave = vistas.join(" ");
  if (mesa.dataset.vistas !== clave) {
    mesa.dataset.vistas = clave;
    mesa.innerHTML = `${modo === "tres" ? `<h1 class="oculto">${B.hogar}</h1>` : ""}${vistas
      .map(
        (m) =>
          `<section class="pila" data-m="${m}"><header class="cabeza"></header><div class="cuerpo"></div></section>`,
      )
      .join("")}`;
  }
  const n = modo === "tres" ? 2 : 1;
  for (const m of vistas) {
    const s = mesa.querySelector(`[data-m="${m}"]`);
    s.setAttribute(
      "aria-label",
      MONTONES[modo === "tres" ? m : pila()].nombre,
    );
    P.poner(s.querySelector(".cabeza"), cabeza(m, n));
    P.poner(s.querySelector(".cuerpo"), cuerpo(m, n));
  }
  document.documentElement.dataset.mano = mano.size ? "llena" : "vacia";
  P.poner(cajon, aviso() + (mano.size ? puno() : buscador()));
  /* On a desktop the piles are in sight, and what goes to each is said under it. */
  const sobran = modo === "tres" && !mano.size;
  montones.hidden = sobran;
  montones.setAttribute("aria-label", mano.size ? "¿A qué montón va?" : "Montones");
  P.poner(
    montones,
    sobran ? "" : ORDEN.map(mano.size ? verbos : ir).join(""),
  );
  document.title = `${titulo(pagina())}, Stoky`;
}

const caja = () => mesa.querySelector('[data-m="casa"] .cuerpo');
let estaba = "";
const llegar = () => {
  alturas[estaba] = caja().scrollTop;
  C.callar();
  lote = null;
  buscado = "";
  leer();
  pintar();
  estaba = pagina();
  caja().scrollTop = alturas[estaba] ?? 0;
  caja().parentElement.scrollTop = 0;
  const t = caja().parentElement.querySelector("h1, h2");
  if (t) {
    t.tabIndex = -1;
    t.focus({ preventScroll: true });
  }
  scrollTo(0, 0);
};

/* ---- Hands --------------------------------------------------------------------------------- */

const HACER = {
  soltar: () => {
    mano.clear();
    B.decir("Mano vacía.");
  },
  menos: (id) => mano.set(id, mano.get(id) - 1),
  mas: (id) => mano.set(id, Math.floor(mano.get(id)) + 1),
  echar: (id) => echar(id),
  apuntar: () => {
    const que = buscado;
    buscado = "";
    cajon.querySelector("[name=q]").value = "";
    lote = null;
    B.apuntar(que);
  },
  falta: () => echar("compra", lote.acabadas.map((p) => [p, 1])),
  carro: () => {
    const cantidad = (i) =>
      Number(i.cantidad.match(/^[\d,]+/)?.[0].replace(",", ".") ?? 1);
    echar(
      "casa",
      B.lista()
        .filter((i) => i.marcado && B.producto(i.id))
        .map((i) => [B.producto(i.id), cantidad(i)]),
    );
  },
  deshacer: () => {
    const { n } = lote;
    echando = true;
    for (let i = 0; i < n; i++) B.deshacer();
    echando = false;
    lote = { n: 0, texto: "Deshecho: todo vuelve a como estaba.", acabadas: [] };
    B.decir(lote.texto);
  },
};
document.addEventListener("click", (e) => {
  const el = e.target.closest("button[data-mio]");
  if (!el) {
    /* What the camera reads goes to the hand. */
    const leido = e.target.closest('[data-hacer="leer"]');
    if (leido) {
      coger(leido.dataset.id);
      pintar();
    }
    return;
  }
  HACER[el.dataset.mio](el.dataset.id);
  pintar();
  if (el.dataset.mio === "apuntar") cajon.querySelector("[name=q]").focus();
});
document.addEventListener("change", ({ target }) => {
  if (!("coge" in target.dataset)) return;
  lote = null;
  C.callar();
  coger(target.dataset.id, target.checked);
  buscado = "";
  pintar();
});
document.addEventListener("submit", (e) => {
  if (e.target.dataset.mio !== "buscar") return;
  e.preventDefault();
  cajon.querySelector(".hallado input")?.focus();
});
document.addEventListener("input", (e) => {
  if (e.target.name !== "q") return;
  buscado = e.target.value;
  lote = null;
  C.callar();
  const { selectionStart } = e.target;
  pintar();
  const q = cajon.querySelector("[name=q]");
  q.focus();
  q.setSelectionRange(selectionStart, selectionStart);
  const n = B.buscar(buscado).length;
  if (buscado.trim()) B.decir(n === 1 ? "1 resultado" : `${n} resultados`);
});

/* On a desk a card can also be dragged to its pile. The boxes do the same. */
const sobre = (e) => e.target.closest?.(".pila");
document.addEventListener("dragstart", (e) => {
  const li = e.target.closest?.(".coge[data-id]");
  if (!li) return;
  e.dataTransfer.setData("text/plain", li.dataset.id);
  e.dataTransfer.effectAllowed = "move";
  setTimeout(() => {
    if (!mano.has(li.dataset.id)) coger(li.dataset.id);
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

B.alCambiar(() => {
  if (!echando) lote = null;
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
estaba = pagina();
addEventListener("hashchange", llegar);
