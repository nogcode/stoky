/* Coger y dejar: three piles on the table. With empty hands you go to them;
   with something in the hand, you leave it there. */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const C = window.COMUN;
  const $ = (s) => document.querySelector(s);

  let talla = "movil";
  let ahora = { ruta: "comer", de: null };
  /* What is held: `{ id, nombre, n }`, without `id` if the house has none of it. */
  let mano = [];
  let escrito = "";
  let recien = null; /* what has just come to the hand */
  /* How many changes the last thing laid down was, for its undo. */
  let juntas = 1;
  let dejando = false;

  const PAPELES = {
    ticket: ["Tickets", "ticket"],
    precios: ["Precios", "lista"],
    productos: ["Todos los productos", "balda"],
    cuenta: ["Cuenta y hogar", "persona"],
    aspecto: ["Aspecto", "mandos"],
  };
  const leer = () => {
    const [ruta, de = null] = decodeURIComponent(location.hash.slice(2)).split(
      "/",
    );
    if (!ruta) return { ruta: "comer", de: null };
    return { ruta, de: de === "sin" ? "" : de };
  };
  const pila = () =>
    /^(comer|compra)$/.test(ahora.ruta) ? ahora.ruta : "casa";

  /* ---- The hand ---- */

  const tiene = (id) => mano.some((m) => m.id === id);
  const juntar = (nombres) =>
    new Intl.ListFormat("es", { type: "conjunction" }).format(nombres);
  const cuanto = (m, n = m.n) => B.cantidad(B.producto(m.id), n);
  const decirMano = () =>
    B.decir(
      mano.length
        ? `En la mano: ${juntar(mano.map((m) => m.nombre))}`
        : "No tienes nada en la mano",
    );
  const coger = (que, n) => {
    const p = B.producto(que);
    mano = mano.filter((m) => m.id !== que || !p);
    mano.push(
      p
        ? {
            id: p.id,
            nombre: p.nombre,
            n: n ?? (p.stock > 0 ? Math.min(1, p.stock) : 1),
          }
        : { id: null, nombre: que, n: 1 },
    );
    escrito = "";
    recien = mano.at(-1).nombre;
  };
  const contador = (m) =>
    `<div class="paso" role="group" aria-label="Cuánto de «${P.seguro(m.nombre)}»"><button type="button" data-hacer="quita" data-id="${m.id}" aria-label="Uno menos de «${P.seguro(m.nombre)}»" ${m.n <= 1 ? "disabled" : ""}>${P.icono("menos")}</button><span class="cuanta">${B.num(m.n)} <small>${m.n === 1 ? B.producto(m.id).unidad : B.producto(m.id).unidades}</small></span><button type="button" data-hacer="pon" data-id="${m.id}" aria-label="Uno más de «${P.seguro(m.nombre)}»">${P.icono("mas")}</button></div>`;
  const tengo = () =>
    `<ul class="tengo" aria-label="En la mano">${mano
      .map(
        (m, i) =>
          `<li class="${recien === m.nombre ? "recien" : ""}" data-palo="${m.id ? B.lugar(B.producto(m.id).lugar).palo : "blanca"}">${P.pinta(m.id ? B.producto(m.id).lugar : "")}<div>${m.id ? `<a href="#/cosa/${m.id}">${P.seguro(m.nombre)}</a>${contador(m)}` : `<b>${P.seguro(m.nombre)}</b>`}<button type="button" class="suelta" data-hacer="soltar" data-id="${i}" aria-label="Soltar «${P.seguro(m.nombre)}»">Soltar</button></div></li>`,
      )
      .join("")}</ul>`;

  /* Empty hands: a link that goes. Something held: a button that leaves it. */
  const PILAS = [
    {
      id: "comer",
      dibujo: "olla",
      va: "Comer",
      hay: () => `${B.urgentes().length} con prisa`,
      deja: "He usado",
      sabe: (m) => m.id && B.producto(m.id).stock > 0,
      hacer: (m) => B.usar(m.id, m.n),
      dice: (m) => cuanto(m, Math.min(m.n, B.producto(m.id).stock)),
      vacia: "aquí, lo que gastas",
      varias: "Has usado",
    },
    {
      id: "compra",
      dibujo: "cesta",
      va: "La compra",
      hay: () => `${B.lista().filter((i) => !i.marcado).length} por coger`,
      deja: "Apuntar",
      sabe: () => true,
      hacer: (m) => B.apuntar(m.id ?? m.nombre),
      dice: () => "en la compra",
      vacia: "aquí, lo que hay que comprar",
      varias: "Has apuntado",
    },
    {
      id: "casa",
      dibujo: "casa",
      va: "La casa",
      hay: () => `${B.lugares.length - 1} sitios`,
      deja: "Guardar",
      sabe: (m) => m.id,
      hacer: (m) => B.guardar(m.id, m.n),
      dice: (m) => `${cuanto(m)} más`,
      vacia: "aquí, lo que traes",
      varias: "Has guardado",
    },
  ];
  const montones = () =>
    `<${mano.length || talla === "mesa" ? 'div role="group"' : "nav"} class="montones" aria-label="${mano.length || talla === "mesa" ? "Dónde lo dejas" : "A dónde vas"}">${PILAS.map(
      (x) => {
        const cara = (a, b) =>
          `${P.icono(x.dibujo)}<span><b>${a}</b>${P.oido(" ")}<small>${b}</small></span>`;
        if (!mano.length && talla === "mesa")
          return `<p>${cara(x.deja, x.vacia)}</p>`;
        if (!mano.length)
          return `<a href="#/${x.id}" data-pila="${x.id}" ${pila() === x.id && talla !== "mesa" ? 'aria-current="page"' : ""}>${cara(x.va, x.hay())}</a>`;
        const suyas = mano.filter(x.sabe);
        const que =
          suyas.length === 1
            ? x.dice(suyas[0])
            : suyas.length
              ? `las ${suyas.length} cosas`
              : x.id === "casa"
                ? "aún no es de casa"
                : "no queda";
        return `<button type="button" data-hacer="dejar" data-id="${x.id}" ${suyas.length ? "" : "disabled"}>${cara(x.deja, que)}</button>`;
      },
    ).join("")}</${mano.length || talla === "mesa" ? "div" : "nav"}>`;

  const empieza = (nombre) => {
    const llano = (s) =>
      s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    return llano(nombre).startsWith(llano(escrito));
  };
  const hallado = () => {
    if (!escrito) return "";
    const hay = B.buscar(escrito).slice(0, 3);
    return `<ul class="hallado" aria-label="Lo que se parece a «${P.seguro(escrito)}»">${hay
      .map(
        (p) =>
          `<li data-fin="${p.id}"><span><b>${P.seguro(p.nombre)}</b> <small>${B.situacion(p) === "nada" ? "No queda" : B.cantidad(p)}</small></span>${P.lugar(p.lugar)}${P.boton("Coger", { hacer: "coger", id: p.id, dicho: `Coger «${p.nombre}»` })}</li>`,
      )
      .join(
        "",
      )}<li><span>${hay.length ? "Otra cosa" : "En casa no hay"}: <b>${P.seguro(escrito)}</b></span>${P.boton("Coger", { hacer: "cogerEscrito", dicho: `Coger «${escrito}», tal como está escrito` })}</li></ul>`;
  };
  const laMano = () =>
    `<div class="arriba">${hallado()}<form class="coger" role="search" novalidate><input class="entrada" type="search" value="${P.seguro(escrito)}" placeholder="¿Qué coges?" aria-label="Qué coges: busca una cosa o escríbela" autocomplete="off"><button type="button" class="boton apilado" data-hacer="codigo" data-id="">${P.icono("codigo")}Código</button><a class="boton apilado" href="#/ticket">${P.icono("foto")}Ticket</a></form>${mano.length ? tengo() : ""}</div>${montones()}`;

  /* ---- The table ---- */

  const fila = (p, { lugar = true, nivel = 3 } = {}) => {
    const si = tiene(p.id);
    const verbo = P.boton(si ? "Soltar" : "Coger", {
      hacer: si ? "devolver" : "coger",
      id: p.id,
      clase: si ? "lleno" : "",
      dicho: `${si ? "Soltar" : "Coger"} «${p.nombre}»`,
    });
    return P.fila(p, { lugar, nivel })
      .replace(
        /<(h\d)>(.*?)<\/h\d>/,
        `<$1><a href="#/cosa/${p.id}">$2</a></$1>`,
      )
      .replace(
        '<li class="fila ',
        `<li data-fin="${/espinacas|pollo/.test(p.id) ? "comer" : ""}" data-coge="${p.id}" class="fila ${si ? "tomada " : ""}`,
      )
      .replace(/<\/li>$/, `<div class="verbo">${verbo}</div></li>`);
  };
  const ul = (filas) => `<ul>${filas.join("")}</ul>`;
  const cabeza = (id, texto, mas = "") =>
    `<div class="cabeza"><h2 id="t-${id}">${texto}</h2>${mas}</div>`;

  const comer = () => {
    const pronto = B.urgentes();
    const faltan = B.faltan().filter((p) => !pronto.some((x) => x.id === p.id));
    return `${cabeza("comer", "Comer primero")}${pronto.length ? ul(pronto.map((p) => fila(p))) : P.vacio("No hay nada a punto de caducar.")}<h3 class="titulo">Queda poco o nada</h3>${faltan.length ? ul(faltan.map((p) => fila(p, { nivel: 4 }))) : P.vacio("No falta nada.")}`;
  };
  const compra = () => {
    const lista = B.lista();
    const carro = C.delCarro();
    return `<div data-fin="compra">${cabeza("compra", "La compra", `<p class="suave">${lista.filter((i) => !i.marcado).length} por coger</p>`)}<ul>${lista.map(P.filaCompra).join("")}</ul>${carro.length ? `<div class="alcasa"><p>Al llegar a casa, coge de una vez lo que has marcado y déjalo guardado.</p>${P.boton(`Coger lo marcado, ${C.cosas(carro.length)}`, { hacer: "delCarro" })}</div>` : ""}</div>`;
  };

  const sueltos = () => B.lugares.filter((l) => !l.padre);
  const hijos = (id) => B.lugares.filter((l) => id && l.padre === id);
  const ir = (l) =>
    P.carta(l.id, {
      es: "a",
      nota: C.cosas(B.deLugar(l.id).length),
      atributos: `href="#/casa/${l.id || "sin"}" data-lugar="${l.id || "sin"}"`,
    });
  const volver = (a = "#/casa", texto = "La casa") =>
    `<a class="vuelta" href="${a}">${P.icono("izquierda")}${texto}</a>`;
  const plano = () =>
    `${cabeza("casa", B.hogar, P.marca())}<ul class="sitios">${sueltos()
      .map(
        (l) =>
          `<li>${ir(l)}${hijos(l.id)
            .map(
              (h) =>
                `<a class="metido" data-palo="${h.palo}" data-lugar="${h.id}" href="#/casa/${h.id}">${P.pinta(h.id)}${h.nombre}${P.oido(`, en: ${l.nombre}`)}</a>`,
            )
            .join("")}</li>`,
      )
      .join(
        "",
      )}</ul><h3 class="titulo">Papeles</h3><ul class="papeles">${Object.entries(
      PAPELES,
    )
      .map(([id, [n, d]]) => `<li><a href="#/${id}">${P.icono(d)}${n}</a></li>`)
      .join("")}</ul>`;
  const sitio = (id) => {
    const de = (x, nivel) => {
      const suyas = B.productos().filter((p) => p.lugar === x);
      return suyas.length
        ? ul(suyas.map((p) => fila(p, { lugar: false, nivel })))
        : P.vacio("Aquí no hay nada guardado.");
    };
    const mudar = mano.filter((m) => m.id && B.producto(m.id).lugar !== id);
    const aqui = mudar.length
      ? `<div class="alcasa"><p>${juntar(mudar.map((m) => m.nombre))}: ${mudar.length === 1 ? "se guarda en otro sitio" : "se guardan en otros sitios"}.</p>${P.boton("Cambiar a este sitio", { hacer: "mudar", id, dibujo: "balda" })}</div>`
      : "";
    return `${volver()}<h2 id="t-casa" class="oculto">${B.lugar(id).camino}</h2>${aqui}<div ${id === "bano" ? 'data-fin="bano"' : ""}>${P.marco(
      id,
      de(id, 4) +
        hijos(id)
          .map((h) => P.sitio(h.id, de(h.id, 5), { nivel: 4 }))
          .join(""),
      { nivel: 3, nota: C.cosas(B.deLugar(id).length) },
    )}</div>`;
  };
  const cosa = (id) => {
    const p = B.producto(id);
    if (!p) return plano();
    const si = tiene(id);
    return `${volver(`#/casa/${p.lugar || "sin"}`, B.lugar(p.lugar).nombre)}<div data-fin="${id}">${P.ficha(
      p,
      { nivel: 2 },
    )
      .replace(/id="p\d+">/, 'id="t-casa">')
      .replace(
        /aria-labelledby="p\d+"/,
        'aria-labelledby="t-casa"',
      )}<div class="alcasa">${P.boton(si ? "Soltar" : "Coger", { hacer: si ? "devolver" : "coger", id, clase: si ? "" : "lleno", dicho: `${si ? "Soltar" : "Coger"} «${p.nombre}»` })}</div>${id === "leche" ? P.precios() : ""}</div>`;
  };
  const HOJAS = {
    cosa,
    casa: (id) => (id === null ? plano() : sitio(id)),
    ticket: () =>
      `${volver()}${cabeza("casa", "Tickets")}<div class="botones" data-fin="ticket">${P.boton("Hacer una foto", { hacer: "foto", clase: "lleno", dibujo: "foto" })}${P.boton("Elegir un archivo", { hacer: "foto", id: "archivo" })}</div><h3 class="titulo" id="ultimo">El último ticket</h3>${C.ticket(4)}`,
    precios: () =>
      `${volver()}${cabeza("casa", "Precios")}${P.precios()}<h3 class="titulo">Dónde está más barato</h3><dl class="pares">${B.productos()
        .filter((p) => p.mejor)
        .map(
          (p) =>
            `<dt>${P.seguro(p.nombre)}</dt><dd>${p.mejor.precio} en ${p.mejor.tienda}</dd>`,
        )
        .join("")}</dl>`,
    productos: () =>
      `${volver()}${cabeza("casa", "Todos los productos")}${ul(B.productos().map((p) => fila(p)))}`,
    cuenta: () =>
      `${volver()}${cabeza("casa", "Cuenta y hogar")}<dl class="pares"><dt>Nombre</dt><dd>${B.persona.nombre}</dd><dt>Hogar</dt><dd>${B.hogar}</dd></dl><div class="botones">${P.boton("Invitar a alguien", { hacer: "nada" })}${P.boton("Cambiar la contraseña", { hacer: "nada" })}${P.boton("Cerrar sesión", { hacer: "nada", clase: "llano" })}</div>`,
    aspecto: () => `${volver()}${cabeza("casa", "Aspecto")}${P.apariencia()}`,
  };

  /* ---- In the page ---- */

  const pintar = () => {
    document.body.dataset.pila = pila();
    document.body.dataset.llena = mano.length ? "si" : "no";
    P.poner($("#mano"), laMano());
    P.poner($("#comer"), comer());
    P.poner($("#compra"), compra());
    P.poner($("#casa"), (HOJAS[ahora.ruta] ?? HOJAS.casa)(ahora.de));
    /* Alone on a phone a sheet is the page, and is measured as such. */
    for (const s of document.querySelectorAll("#mesa > section"))
      s.classList.toggle("recinto", !/movil|minima/.test(talla));
    $("#comer").classList.toggle("de-lejos", talla === "tablet");
    const de = $(`#t-${pila()}`);
    document.title = `${de?.textContent ?? "Stoky"}, Stoky`;
  };
  const pintarMano = () => P.poner($("#mano"), laMano());
  const avisar = (texto, deshacer = true) => {
    $("#aviso").hidden = !texto;
    P.poner($("#aviso"), P.aviso(texto, { deshacer }));
  };
  addEventListener("hashchange", () => {
    if (location.hash && !location.hash.startsWith("#/")) return;
    ahora = leer();
    escrito = "";
    avisar("");
    pintar();
    const s = $(`#${pila()}`);
    s.scrollTop = 0;
    C.enfocar($(`#t-${pila()}`));
    if (talla === "minima") s.scrollIntoView();
  });

  const cambiarMano = () => {
    avisar("");
    pintar();
    recien = null;
    decirMano();
  };
  const dejar = (hacer) => {
    const antes = B.ultimos().length;
    dejando = true;
    hacer();
    dejando = false;
    juntas = B.ultimos().length - antes;
  };
  const HACER = {
    coger: (id) => {
      const escribia = Boolean(escrito);
      coger(id);
      cambiarMano();
      if (escribia) alMonton();
    },
    cogerEscrito: () => {
      coger(escrito);
      cambiarMano();
      alMonton();
    },
    devolver: (id) => {
      mano = mano.filter((m) => m.id !== id);
      cambiarMano();
    },
    soltar: (i) => {
      mano.splice(Number(i), 1);
      cambiarMano();
    },
    pon: (id) => {
      const m = mano.find((x) => x.id === id);
      m.n = Math.floor(m.n) + 1;
      pintarMano();
      B.decir(cuanto(m));
    },
    quita: (id) => {
      const m = mano.find((x) => x.id === id);
      m.n = Math.max(1, Math.ceil(m.n) - 1);
      pintarMano();
      B.decir(cuanto(m));
    },
    delCarro: () => {
      for (const p of C.delCarro()) coger(p.id, p.trae);
      cambiarMano();
      alMonton();
    },
    dejar: (id) => {
      const x = PILAS.find((y) => y.id === id);
      const suyas = mano.filter(x.sabe);
      mano = [];
      let texto = "";
      dejar(() => {
        for (const m of suyas) texto = x.hacer(m);
      });
      if (suyas.length > 1) {
        texto = `${x.varias} ${suyas.length} cosas: ${juntar(suyas.map((m) => m.nombre))}.`;
        B.decir(texto);
      }
      pintar();
      avisar(texto, juntas > 0);
      $(`[data-pila="${id}"]`)?.focus({ preventScroll: true });
    },
    mudar: (id) => {
      const suyas = mano.filter((m) => m.id);
      mano = [];
      let textos = [];
      dejar(() => {
        textos = suyas.map((m) => B.mover(m.id, id)).filter(Boolean);
      });
      pintar();
      avisar(
        textos.length === 1
          ? textos[0]
          : `${textos.length} cosas se guardan ahora aquí.`,
      );
      C.enfocar($("#t-casa"));
    },
    codigo: () => {
      coger("cafe");
      cambiarMano();
      B.decir(
        "Leído: café molido. En esta maqueta siempre es el café. Lo tienes en la mano.",
      );
    },
    foto: () => {
      B.decir("Ticket leído. Revisa las líneas.");
      $("#ultimo").scrollIntoView();
      C.enfocar($("#ultimo"));
    },
    /* The base has undone one; what was laid down together comes back together. */
    deshacer: () => {
      for (let i = 1; i < juntas; i++) B.deshacer();
      juntas = 1;
    },
    nada: () => B.decir("En esta maqueta no hace nada."),
  };
  /* On what is held and not on a pile: a second Enter must not leave it anywhere. */
  const alMonton = () => C.enfocar($(".tengo"));

  P.atender();
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button[data-hacer]");
    if (el) return HACER[el.dataset.hacer]?.(el.dataset.id);
    /* The whole row is easier to hit than its button, and does the same. */
    const f =
      !e.target.closest("a, button, input, label") &&
      e.target.closest("[data-coge]");
    if (f && !String(getSelection()))
      HACER[tiene(f.dataset.coge) ? "devolver" : "coger"](f.dataset.coge);
  });
  let espera = 0;
  $("#mano").addEventListener("input", (e) => {
    escrito = e.target.value.trim();
    const { selectionStart: a } = e.target;
    pintarMano();
    const campo = $("#mano input");
    campo.value = e.target.value;
    campo.focus();
    campo.setSelectionRange(a, a);
    clearTimeout(espera);
    espera = setTimeout(
      () => escrito && B.decir(`${C.cosas(B.buscar(escrito).length)} de casa`),
      500,
    );
  });
  $("#mano").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!escrito) return;
    const mejor = B.buscar(escrito)[0];
    if (mejor && empieza(mejor.nombre)) HACER.coger(mejor.id);
    else HACER.cogerEscrito();
  });
  $(".salto").addEventListener("click", (e) => {
    e.preventDefault();
    C.enfocar($(`#t-${pila()}`));
  });
  B.alCambiar(({ que, texto }) => {
    if (dejando) return;
    if (que !== "deshacer") juntas = 1;
    pintar();
    avisar(que === "deshacer" ? "" : texto);
  });
  ahora = leer();
  C.alMedir((t) => {
    talla = t;
    pintar();
  });
})();
