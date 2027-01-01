/**
 * Por su nombre: one field, where the thumb and the keyboard already are. What
 * is written in it answers: a thing with all that can be done to it, a place,
 * a sheet of the application. Touched and left empty, it lists everything.
 */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const V = window.VISTAS;
  const $ = (s) => document.querySelector(s);

  $("#pie").innerHTML =
    `<a class="inicio" href="#/">${P.icono("casa")}<span>Inicio</span></a>` +
    `<form id="busca" role="search" novalidate><label for="q">¿Qué buscas?</label><div class="busca">${P.icono("lupa")}<input class="entrada" id="q" name="q" type="text" autocomplete="off" enterkeyhint="search" placeholder="Por ejemplo: leche, baño" aria-describedby="q-p"></div><small class="oculto" id="q-p">Escribe el nombre de una cosa, de un lugar o de lo que quieres hacer. Con la flecha abajo, la lista de todo.</small></form>` +
    `<button type="button" class="boton llano" id="cerrar" hidden>${P.icono("equis")}Cerrar</button>`;
  const campo = $("#q");
  const indice = $("#indice");
  const hoja = $("#hoja");
  const respuesta = $("#respuesta");
  const cerrar = $("#cerrar");

  /* The field is in use: what it answers takes the place of the sheet. */
  let buscando = false;
  /* Room at the side for the list of everything: wide, and not a phone on
     its side. */
  const ancha = () => V.ancho() >= 43.75 && innerHeight >= 480;
  const llano = (s) =>
    s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const aqui = () => location.hash || "#/";

  /* Where one can go: `[href, name, drawing, note, other words for it]`. */
  const destinos = () => [
    ["#/", "Inicio", "casa", "Lo que no puede esperar", "principio portada"],
    [
      "#/compra",
      "La compra",
      "cesta",
      `${B.lista().filter((i) => !i.marcado).length} por coger`,
      "lista tienda comprar apuntar",
    ],
    ["#/tickets", "Tickets", "ticket", V.notaTicket(), "foto recibo guardar"],
    ["#/cocina", "En la cocina", "olla", "Para verlo de lejos", "grande comer"],
    [
      "#/productos",
      "Productos",
      "balda",
      `${B.productos().length}, de la A a la Z`,
      "catalogo todo",
    ],
    ["#/precios", "Precios", "reloj", "Dónde sale mejor cada cosa", "barato"],
    ["#/escanear", "Escanear un código", "codigo", "", "barras camara"],
    [
      "#/cuenta",
      "Cuenta y apariencia",
      "persona",
      B.hogar,
      "oscuro claro tema letra paleta hogar ajustes",
    ],
  ];
  const irA = (lista) =>
    V.ul(
      lista.map(
        ([href, nombre, dibujo, nota]) =>
          `<li>${V.va(href, nombre, { nota, dibujo })}</li>`,
      ),
    );
  const o = (verbo = "") => ({
    fila: (p, x) => V.fila(p, { verbo, a: `#/producto/${p.id}`, ...x }),
    al: (id) => `#/lugar/${V.enRuta(id)}`,
  });

  /* What hangs from the field: `[title, html]`; without a title, it brings
     its own. */
  const PAGINAS = {
    "": () => [
      "Inicio",
      `<p class="suave">${B.hogar}, ${B.hoy.diaSemana} ${B.hoy.dia} de ${B.hoy.mes}</p>` +
        /* What is going on outside the house, one tap from the start: the
           shop is where there is one hand and no time. */
        `<div class="solo-estrecha">${irA(destinos().slice(1, B.ticket.guardado ? 2 : 3))}</div>` +
        V.urgentes(o("usar")) +
        V.faltan(o("apuntar")) +
        /* With room, all of this is always at the side instead. */
        `<div class="juntas solo-estrecha">${V.seccion("Lugares", V.lugares(o()))}${V.seccion("Y además", irA(destinos().slice(3)))}</div>`,
    ],
    compra: () => [
      "La compra",
      V.compra() + V.faltan(o("apuntar"), { fuera: true }),
    ],
    tickets: () => ["Tickets", V.ticket()],
    cocina: () => ["En la cocina", V.cocina(o("usar"))],
    productos: () => ["", V.catalogo(o("contar"), { nivel: 1 })],
    precios: () => [
      "Precios",
      V.precios() +
        `<div>${V.va("#/productos", "Todos los productos", { dibujo: "balda" })}</div>`,
    ],
    escanear: () => ["Escanear", V.escaner((id) => `#/producto/${id}`)],
    cuenta: () => ["Cuenta", V.cuenta()],
    lugar: (id) => ["", V.lugar(V.deRuta(id ?? ""), o("contar"), { nivel: 1 })],
    producto: (id) => ["", V.producto(id, { nivel: 1, al: o().al })],
  };

  /* A thing that was named carries all that can be done to it. */
  const conVerbos = (p, x) => {
    const uno = B.cantidad(p, 1);
    const algo = B.cantidad(p, Math.min(1, p.stock));
    const enLista = B.lista().some((i) => i.id === p.id && !i.marcado);
    const de = ` de «${p.nombre}»`;
    return V.fila(p, { a: `#/producto/${p.id}`, ...x }).replace(
      /<\/li>$/,
      `<div class="verbos">${p.stock > 0 ? P.boton(`He usado ${algo}`, { hacer: "usar", id: p.id, dicho: `He usado ${algo}${de}` }) : ""}${P.boton(`Guardar ${uno}`, { hacer: "guardar", id: p.id, dicho: `Guardar ${uno}${de}` })}${enLista ? '<p class="estado bien">Ya en la lista</p>' : P.boton("Añadir a la lista", { hacer: "apuntar", id: p.id, dicho: `Añadir a la lista: «${p.nombre}»` })}</div></li>`,
    );
  };
  const contesta = () => {
    const palabras = llano(V.estado.q).split(/\s+/).filter(Boolean);
    const dice = (texto) => palabras.every((x) => llano(texto).includes(x));
    const sitios = destinos().filter(([, n, , , mas]) => dice(`${n} ${mas}`));
    const lugares = B.lugares.filter((l) => dice(l.camino));
    const tema = ["oscuro", "claro", "tema"].some((t) =>
      palabras.some((x) => x.length > 1 && t.startsWith(x)),
    );
    const otro = window.Ajustes.estado.tema === "dark" ? "light" : "dark";
    return (
      `<div class="cab"><h1 class="pregunta">Has escrito «${P.seguro(V.estado.q.trim())}»</h1></div>` +
      (sitios.length || lugares.length
        ? V.seccion(
            "Ir a",
            (sitios.length ? irA(sitios) : "") +
              (lugares.length
                ? `<ul class="cartas">${lugares.map((l) => `<li>${P.carta(l.id, { es: "a", atributos: `href="#/lugar/${V.enRuta(l.id)}"`, nota: V.notaLugar(l.id) })}</li>`).join("")}</ul>`
                : ""),
          )
        : "") +
      (tema
        ? V.seccion(
            "Apariencia",
            `<div class="botones"><button type="button" class="boton" data-v="tema" value="${otro}">Poner el tema ${otro === "dark" ? "oscuro" : "claro"}</button></div>`,
          )
        : "") +
      V.encontrados({ fila: conVerbos })
    );
  };

  const mostrar = () => {
    const escrito = Boolean(V.estado.q.trim());
    const todo = buscando && !escrito && !ancha();
    indice.hidden = !(ancha() || todo);
    hoja.hidden = todo || (buscando && escrito);
    respuesta.hidden = !(buscando && escrito);
    cerrar.hidden = !buscando;
    document.body.classList.toggle("buscando", buscando);
  };
  const pintarRespuesta = () =>
    P.poner(respuesta, V.estado.q.trim() ? contesta() : "");

  let pintada = null;
  const pintar = () => {
    const [que = "", id] = V.ruta();
    const [titulo, html] = (PAGINAS[que] ?? PAGINAS[""])(id);
    P.poner(
      hoja,
      `${titulo ? `<div class="cab"><h1>${titulo}</h1></div>` : ""}${html}`,
    );
    /* With room the way home is right above, beside the field: not twice. */
    const sitios = `<h2 class="sub">Lugares</h2>${V.lugares(o())}`;
    const lista = irA(destinos().slice(ancha() ? 1 : 0));
    /* On a phone the field is at the foot and its keyboard leaves in sight
       only what is right above it: the places first, and it opens at its end. */
    P.poner(
      indice,
      (ancha()
        ? lista + sitios
        : `<h1 class="pregunta">Ir a</h1>${sitios}<h2 class="sub">Lo demás</h2>${lista}`
      ).replace(
        `href="${aqui()}"`,
        `href="${aqui()}" aria-current="page"`,
      ),
    );
    if (aqui() === "#/") $(".inicio").setAttribute("aria-current", "page");
    else $(".inicio").removeAttribute("aria-current");
    pintarRespuesta();
    mostrar();
    document.title = `${hoja.querySelector("h1")?.textContent ?? "Stoky"}. Stoky`;
    if (pintada !== null && pintada !== aqui()) V.llegar(hoja);
    respuesta.scrollTop = 0;
    pintada = aqui();
  };

  const abrir = () => {
    buscando = true;
    V.estado.q = campo.value;
    pintarRespuesta();
    const abierto = !indice.hidden;
    mostrar();
    if (!ancha() && !abierto) indice.scrollTop = indice.scrollHeight;
  };
  const salir = () => {
    buscando = false;
    V.estado.q = campo.value = "";
    pintarRespuesta();
    mostrar();
  };

  campo.addEventListener("click", abrir);
  campo.addEventListener("input", () => {
    abrir();
    if (!V.estado.q.trim()) return;
    const n = respuesta.querySelectorAll("li.fila, a").length;
    B.decir(n ? `${n} cosas encontradas.` : "No se ha encontrado nada.");
  });
  $("#busca").addEventListener("submit", (e) => {
    e.preventDefault();
    abrir();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && e.target === campo && !buscando) abrir();
    if (e.key !== "Escape" || !buscando) return;
    salir();
    campo.focus();
  });
  cerrar.addEventListener("click", () => {
    salir();
    V.llegar(hoja);
  });
  document.addEventListener("click", (e) => {
    /* Where one already is: there is nowhere to go, only the field to leave. */
    const a = e.target.closest("#indice a, #respuesta a");
    if (a && a.getAttribute("href") === aqui() && buscando) {
      salir();
      V.llegar(hoja);
    }
    const tema = e.target.closest('[data-v="tema"]');
    if (!tema) return;
    window.Ajustes.aplicar({ tema: tema.value });
    salir();
    V.avisar(`El tema es ahora ${tema.value === "dark" ? "oscuro" : "claro"}.`);
    B.decir(`Tema ${tema.value === "dark" ? "oscuro" : "claro"}.`);
    $("#hecho").focus();
  });

  V.atender(pintar);
  /* Said and done: back to where one was, with what was done in sight. */
  B.alCambiar(() => {
    const desdeElCampo = buscando && Boolean(V.estado.q.trim());
    if (desdeElCampo) salir();
    pintar();
    if (desdeElCampo) $("#hecho").focus();
  });
  addEventListener("hashchange", () => {
    buscando = false;
    V.estado.q = campo.value = "";
    pintar();
  });
  pintar();
})();
