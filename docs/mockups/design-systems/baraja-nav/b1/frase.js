/* La frase: where you are is a sentence, "Usar [algo] de [toda la casa]", and
   you get anywhere by changing one of its words. The others stay. */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const C = window.COMUN;
  const $ = (s) => document.querySelector(s);

  /* `une`: the small word before the place. `verbo`: what each thing offers. */
  const VERBOS = {
    usar: {
      texto: "Usar",
      dibujo: "olla",
      une: "de",
      verbo: "usar",
      donde: "casa",
    },
    guardar: {
      texto: "Guardar",
      dibujo: "balda",
      une: "en",
      verbo: "guardar",
      donde: "casa",
    },
    apuntar: {
      texto: "Apuntar",
      dibujo: "lapiz",
      une: "que falta en",
      verbo: "apuntar",
      donde: "casa",
    },
    comprar: { texto: "Comprar", dibujo: "cesta", une: "en", donde: "tienda" },
    ver: { texto: "Ver", dibujo: "carta", une: "de", verbo: "", donde: "casa" },
    revisar: { texto: "Revisar", dibujo: "ticket", donde: "ticket" },
    comparar: {
      texto: "Comparar",
      dibujo: "lista",
      une: "en",
      donde: "tienda",
    },
    ajustar: { texto: "Ajustar", dibujo: "mandos", donde: "ajuste" },
  };
  const AJUSTES = {
    aspecto: "el aspecto",
    cuenta: "la cuenta",
    hogar: "el hogar",
  };
  const TIENDAS = [
    ...new Set([
      ...B.lista().map((i) => i.tienda),
      ...B.productos().map((p) => p.mejor?.tienda),
    ]),
  ]
    .filter(Boolean)
    .sort();

  let talla = "movil";
  let abierta = null; /* "verbo" or "donde": the word being changed. */
  let escrito = "";
  let leido = false;
  let ahora = { verbo: "usar", donde: "todo", cosa: null };

  const dir = (c) => {
    const x = { ...ahora, ...c };
    return `#/${x.verbo}/${encodeURIComponent(x.donde || "sin")}${x.cosa ? `/${x.cosa}` : ""}`;
  };
  const leer = () => {
    const [verbo, donde = "todo", cosa = null] = decodeURIComponent(
      location.hash.slice(2),
    ).split("/");
    return VERBOS[verbo]
      ? { verbo, donde: donde === "sin" ? "" : donde, cosa }
      : { verbo: "usar", donde: "todo", cosa: null };
  };
  const v = () => VERBOS[ahora.verbo];
  /* The same word is kept if the new verb has use for it. */
  const dondeDe = (verbo) => {
    const tipo = VERBOS[verbo].donde;
    if (tipo === v().donde) return ahora.donde;
    return tipo === "ajuste" ? "aspecto" : "todo";
  };
  const nombreDonde = () => {
    const d = ahora.donde;
    if (v().donde === "ajuste") return AJUSTES[d] ?? AJUSTES.aspecto;
    if (v().donde === "ticket") return `el ticket de ${B.ticket.tienda}`;
    if (v().donde === "tienda") return d === "todo" ? "cualquier tienda" : d;
    return d === "todo" ? "toda la casa" : B.lugar(d).nombre;
  };

  /* ---- The sentence, and the words each slot takes ---- */

  const verbos = () =>
    Object.entries(VERBOS)
      .map(([id, x]) => {
        const cosa = x.donde === "casa" ? ahora.cosa : null;
        return `<li><a class="palabra" href="${dir({ verbo: id, donde: dondeDe(id), cosa })}" data-verbo="${id}" ${id === ahora.verbo ? 'aria-current="page"' : ""}>${P.icono(x.dibujo)}${x.texto}</a></li>`;
      })
      .join("");
  const sitios = () => {
    const aqui = (d) => (ahora.donde === d ? 'aria-current="true"' : "");
    const tipo = v().donde;
    if (tipo === "ajuste" || tipo === "tienda") {
      const todas =
        tipo === "ajuste"
          ? Object.entries(AJUSTES)
          : [["todo", "cualquier tienda"], ...TIENDAS.map((t) => [t, t])];
      return todas
        .map(
          ([id, n]) =>
            `<li><a class="palabra" href="${dir({ donde: id })}" ${aqui(id)}>${n}</a></li>`,
        )
        .join("");
    }
    /* A place inside another goes right after it, a step in. */
    const orden = B.lugares
      .filter((l) => !l.padre)
      .flatMap((l) => [
        l,
        ...B.lugares.filter((h) => l.id && h.padre === l.id),
      ]);
    return `<li class="toda"><a class="palabra" href="${dir({ donde: "todo", cosa: null })}" ${aqui("todo")}>${P.icono("casa")}toda la casa</a></li>${orden
      .map(
        (l) =>
          `<li class="${l.padre ? "metido" : ""}">${P.carta(l.id, { es: "a", nota: l.padre ? `Dentro de: ${B.lugar(l.padre).nombre.toLowerCase()}` : C.cosas(B.deLugar(l.id).length), atributos: `href="${dir({ donde: l.id, cosa: null })}" data-lugar="${l.id || "sin"}" ${aqui(l.id)}` })}</li>`,
      )
      .join("")}`;
  };
  /* A phone on its side has room under the sentence: the verbs are there already. */
  const abre = () => abierta ?? (talla === "tumbado" ? "verbo" : null);
  const conCampo = () => v().donde === "casa";
  const frase = () => {
    const x = v();
    const fijo = talla === "mesa" || talla === "tablet";
    const hueco = (que, texto, dibujo, linea = "") =>
      fijo
        ? `<p class="dicho">${dibujo}${texto}${linea}</p>`
        : `<button type="button" class="dicho" data-hacer="cambiar" data-id="${que}" aria-expanded="${abre() === que}" aria-controls="op-${que}">${P.oido(que === "verbo" ? "Qué haces: " : "Dónde: ")}${dibujo}<span>${texto}</span>${P.icono(abre() === que ? "abajo" : "arriba")}${linea}</button>`;
    const lugar = x.donde === "casa" && ahora.donde !== "todo";
    return `<div class="linea-frase">
        <div class="h-verbo">${hueco("verbo", x.texto, "")}</div>
        ${conCampo() ? `<form class="h-cosa" role="search" novalidate><input class="entrada" type="search" name="cosa" value="${P.seguro(ahora.cosa ? B.producto(ahora.cosa).nombre : escrito)}" placeholder="algo" autocomplete="off" aria-label="${x.texto} qué cosa">${ahora.verbo === "apuntar" ? P.boton("Apuntar", { clase: "lleno", atributos: "data-mandar" }) : P.boton("Código", { hacer: "codigo", dibujo: "codigo", dicho: "Leer un código de barras" })}</form>` : ""}
        <div class="h-donde" ${lugar ? `data-palo="${B.lugar(ahora.donde).palo}"` : ""}>${x.une ? `<span class="une">${x.une}</span>` : ""}${x.donde === "ticket" ? `<p class="dicho">${nombreDonde()}</p>` : hueco("donde", nombreDonde(), lugar ? P.simbolo(ahora.donde) : "", lugar ? P.pinta(ahora.donde) : "")}</div>
      </div>
      <ul id="op-verbo" class="opciones" aria-label="Qué haces" ${fijo || abre() === "verbo" ? "" : "hidden"}>${verbos()}</ul>
      <ul id="op-donde" class="opciones ${x.donde}" aria-label="Dónde" ${x.donde !== "ticket" && (fijo || abre() === "donde") ? "" : "hidden"}>${sitios()}</ul>`;
  };

  /* ---- The things ---- */

  const urge = (p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7;
  const fila = (p, verbo = v().verbo) => {
    const html = P.fila(p, {
      verbo,
      lugar: ahora.donde === "todo" || p.lugar !== ahora.donde,
    });
    return html
      .replace(
        /<h3>(.*?)<\/h3>/,
        `<h3><a href="${dir({ cosa: p.id })}">$1</a></h3>`,
      )
      .replace(
        "<li ",
        `<li data-fin="${p.id}${/espinacas|pollo/.test(p.id) ? " comer" : ""}" `,
      );
  };
  const grupo = (titulo, cosas, pinta = fila) =>
    cosas.length
      ? `<section><h2 class="titulo">${titulo}</h2><ul>${cosas.map((p) => pinta(p)).join("")}</ul></section>`
      : "";
  const porLugar = (cosas) =>
    B.lugares
      .map((l) =>
        grupo(
          l.camino,
          cosas.filter((p) => p.lugar === l.id),
        ),
      )
      .join("");
  const suyas = () => {
    const hay =
      escrito && !ahora.cosa && ahora.verbo !== "apuntar"
        ? B.buscar(escrito)
        : B.productos();
    if (ahora.donde === "todo") return hay;
    const dentro = new Set(B.deLugar(ahora.donde).map((p) => p.id));
    return hay.filter((p) => dentro.has(p.id));
  };
  const nada = () =>
    `<div>${P.vacio(escrito ? `No hay «${escrito}» en: ${nombreDonde()}.` : "Aquí no hay nada guardado.")}${escrito ? `<div class="botones">${P.boton(`Apuntar «${escrito}» en la compra`, { hacer: "apuntarEscrito" })}</div>` : ""}</div>`;
  const parte = (cosas, prueba) => [
    cosas.filter(prueba),
    cosas.filter((p) => !prueba(p)),
  ];
  const cafe = () =>
    leido
      ? grupo("El código es de", [B.producto("cafe")], (p) =>
          fila(p, v().verbo || "contar"),
        )
      : "";

  const HOJAS = {
    usar: () => {
      const [antes, resto] = parte(suyas(), urge);
      antes.sort((a, b) => a.caducaEn - b.caducaEn);
      const [hay, agotadas] = parte(resto, (p) => p.stock > 0);
      return (
        cafe() +
        grupo("Antes de que se pase", antes) +
        grupo(antes.length ? "Lo demás" : "Lo que hay", hay) +
        grupo("Ya no queda", agotadas)
      );
    },
    guardar: () => {
      const carro = escrito || ahora.donde !== "todo" ? [] : C.delCarro();
      const [faltan, resto] = parte(
        suyas().filter((p) => !carro.some((c) => c.id === p.id)),
        (p) => B.situacion(p) !== "bien",
      );
      const ticket =
        escrito || ahora.donde !== "todo"
          ? ""
          : `<section data-fin="ticket"><h2 class="titulo">Todo de una vez, con el ticket</h2><div class="botones">${P.boton("Hacer una foto", { hacer: "foto", clase: "lleno", dibujo: "foto" })}${P.boton("Elegir un archivo", { hacer: "foto", id: "archivo" })}</div></section>`;
      return (
        ticket +
        cafe() +
        grupo("Lo que has cogido en la tienda", carro) +
        grupo("Lo que faltaba", faltan) +
        grupo("Lo demás", resto)
      );
    },
    apuntar: () => {
      const [faltan, resto] = parte(suyas(), (p) => B.situacion(p) !== "bien");
      return grupo("Queda poco o nada", faltan) + grupo("De esto hay", resto);
    },
    ver: () => cafe() + porLugar(suyas()),
    comprar: () => {
      const todo = B.lista();
      const aqui = todo.filter(
        (i) => ahora.donde === "todo" || !i.tienda || i.tienda === ahora.donde,
      );
      const fuera = todo.length - aqui.length;
      return `<section data-fin="compra"><div class="titulo"><h2>La lista</h2><p class="suave">${aqui.filter((i) => !i.marcado).length} por coger</p></div><ul>${aqui.map(P.filaCompra).join("")}</ul>${fuera ? `<p class="suave hueco">${C.cosas(fuera)} más, de otras tiendas.</p>` : ""}</section>`;
    },
    revisar: () => C.ticket(2),
    comparar: () => {
      const con = B.productos().filter(
        (p) =>
          p.mejor && (ahora.donde === "todo" || p.mejor.tienda === ahora.donde),
      );
      return `<section><h2 class="titulo">${ahora.donde === "todo" ? "Dónde está más barato" : `Más barato en ${ahora.donde}`}</h2>${con.length ? `<dl class="pares hueco">${con.map((p) => `<dt>${P.seguro(p.nombre)}</dt><dd>${p.mejor.precio} en ${p.mejor.tienda}</dd>`).join("")}</dl>` : P.vacio("De esta tienda no hay precios.")}</section><section><h2 class="titulo">La leche, mes a mes</h2>${P.precios()}</section>`;
    },
    ajustar: () =>
      ahora.donde === "cuenta"
        ? `<dl class="pares"><dt>Nombre</dt><dd>${B.persona.nombre}</dd></dl><div class="botones">${P.boton("Cambiar la contraseña", { hacer: "nada" })}${P.boton("Cerrar sesión", { hacer: "nada", clase: "llano" })}</div>`
        : ahora.donde === "hogar"
          ? `<dl class="pares"><dt>Hogar</dt><dd>${B.hogar}</dd><dt>Sitios</dt><dd>${B.lugares.length - 1}</dd></dl><div class="botones">${P.boton("Invitar a alguien", { hacer: "nada" })}${P.boton("Añadir un sitio", { hacer: "nada" })}</div>`
          : P.apariencia(),
  };

  const titulo = () => {
    const x = v();
    return [
      x.texto,
      conCampo() ? (ahora.cosa ? B.producto(ahora.cosa).nombre : "algo") : "",
      x.une ?? "",
      nombreDonde(),
    ]
      .filter(Boolean)
      .join(" ");
  };
  const hoja = () => {
    const una = conCampo() && ahora.cosa && B.producto(ahora.cosa);
    const dentro = una
      ? `<section data-fin="${una.id}"><a class="boton" href="${dir({ cosa: null })}">${P.icono("izquierda")}Ver las demás cosas</a>${P.ficha(una)}${una.id === "leche" ? P.precios() : ""}</section>`
      : HOJAS[ahora.verbo]() || nada();
    const fin = ahora.donde === "bano" && !una ? 'data-fin="bano"' : "";
    return `<h1 class="oculto">${P.seguro(titulo())}</h1><div class="dentro ${talla === "tablet" && ahora.verbo === "usar" ? "de-lejos" : ""}" ${fin}>${dentro}</div>`;
  };

  /* ---- In the page ---- */

  const pintar = ({ frase: tambien = true } = {}) => {
    document.body.dataset.verbo = ahora.verbo;
    if (tambien) P.poner($("#frase"), frase());
    P.poner($("#hoja"), hoja());
    document.title = `${titulo()}, Stoky`;
  };
  const avisar = (texto) => {
    $("#aviso").hidden = !texto;
    P.poner($("#aviso"), C.aviso(texto));
  };
  const sobre = () => {
    const campo = $("#frase input");
    campo.focus();
    campo.select();
  };

  addEventListener("hashchange", () => {
    if (location.hash && !location.hash.startsWith("#/")) return;
    const antes = ahora;
    ahora = leer();
    abierta = null;
    if (antes.cosa !== ahora.cosa || antes.verbo !== ahora.verbo) leido = false;
    if (!conCampo() || ahora.verbo === "apuntar" || ahora.cosa) escrito = "";
    avisar("");
    pintar();
    /* A word changed on a desk is a filter: the hand stays on the words. */
    if ($("#frase").contains(document.activeElement) && talla === "mesa")
      B.decir(titulo());
    else if (ahora.verbo === "apuntar" && antes.verbo !== "apuntar") sobre();
    else C.enfocar($("h1"));
    $("#hoja").scrollTop = 0;
    if (talla === "minima") $("#hoja").scrollIntoView();
  });

  const HACER = {
    cambiar: (que) => {
      abierta = abre() === que ? (talla === "tumbado" ? "nada" : null) : que;
      pintar();
    },
    codigo: () => {
      leido = true;
      escrito = "";
      if (ahora.cosa) history.pushState(null, "", dir({ cosa: null }));
      ahora.cosa = null;
      pintar();
      $("#hoja").scrollTop = 0;
      B.decir("Leído: café molido. En esta maqueta siempre es el café.");
    },
    foto: () => {
      location.hash = "#/revisar/todo";
      setTimeout(() => B.decir("Ticket leído. Revisa las líneas."), 50);
    },
    apuntarEscrito: () => {
      const texto = escrito;
      escrito = "";
      B.apuntar(texto);
      P.poner($("#frase"), frase());
    },
    nada: () => B.decir("En esta maqueta no hace nada."),
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button[data-hacer]");
    HACER[el?.dataset.hacer]?.(el.dataset.id);
  });
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !/verbo|donde/.test(abierta)) return;
    const que = abierta;
    HACER.cambiar(que);
    $(`[data-hacer="cambiar"][data-id="${que}"]`)?.focus();
  });
  let espera = 0;
  $("#frase").addEventListener("input", (e) => {
    if (ahora.verbo === "apuntar") return;
    escrito = e.target.value.trim();
    if (ahora.cosa) {
      ahora.cosa = null;
      history.replaceState(null, "", dir({}));
    }
    leido = false;
    pintar({ frase: false });
    $("#hoja").scrollTop = 0;
    clearTimeout(espera);
    espera = setTimeout(
      () => B.decir(escrito ? C.cosas(suyas().length) : ""),
      500,
    );
  });
  $("#frase").addEventListener("submit", (e) => {
    e.preventDefault();
    const campo = e.target.elements.cosa;
    if (ahora.verbo !== "apuntar") {
      const mandos = $("#hoja").querySelectorAll(".verbo button, .fila h3 a");
      if (escrito && mandos.length) mandos[0].focus();
      return;
    }
    const texto = B.apuntar(campo.value);
    avisar(texto || "Escribe qué quieres apuntar.");
    if (!texto) return campo.focus();
    /* What was open is still open, and the sentence goes back to it. */
    campo.value = ahora.cosa ? B.producto(ahora.cosa).nombre : "";
    campo.select();
  });
  $(".salto").addEventListener("click", (e) => {
    e.preventDefault();
    C.enfocar($("h1"));
  });

  P.atender();
  B.alCambiar(({ que, texto }) => {
    pintar({ frase: false });
    avisar(que === "deshacer" ? "" : texto);
  });
  ahora = leer();
  C.alMedir((t) => {
    talla = t;
    pintar();
  });
})();
