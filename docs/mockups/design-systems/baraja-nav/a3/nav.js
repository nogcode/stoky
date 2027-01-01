/**
 * En la mano: what is touched stays in the hand, at the thumb, with all that
 * can be done to it, and goes along wherever one goes. The application has two
 * faces, the house and the shopping, and a phone shows one at a time.
 */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const V = window.VISTAS;
  const $ = (s) => document.querySelector(s);
  const nav = $("#caras");
  const hoja = $("#hoja");
  const otra = $("#otra");
  const mano = $("#mano");

  /* The product held, or nothing. */
  let tengo = null;
  /* Where the house was left: turning back to it is coming back to that. */
  let enCasa = [];
  /* Room to lay both faces on the table. */
  const mesa = () => V.ancho() >= 64 && innerHeight >= 480;

  /* A product to be picked up: the whole row is the key. `P.fila` with what
     a button may hold.
     shortcut: rewrites the HTML of `P.fila`; should it change, a piece of its
     own in `piezas.js`. */
  const coge = (p, { lugar = true, fin = false } = {}) => {
    const mia = tengo === p.id;
    const dentro = P.fila(p, { lugar })
      .replace(/^<li class="fila (\w*)">/, "")
      .replace(/<\/li>$/, "")
      .replace(
        "<div>",
        `<span class="que">${P.oido(mia ? "En la mano: " : "Coger: ")}`,
      )
      .replace(/<h3>(.*?)<\/h3>/, `<b>$1</b>${P.oido(". ")}`)
      .replace('<p class="suave">', '<span class="suave">')
      .replace("</p>", `</span>${P.oido(". ")}`)
      .replace('<div class="datos">', '<span class="datos">')
      .replaceAll("</div>", "</span>")
      /* The handle: what touching the row does, or that it is done. */
      .replace(
        '<span class="datos">',
        `<span class="asa" aria-hidden="true">${mia ? "En la mano" : "Coger"}</span><span class="datos">`,
      );
    const vuelta = P.fila(p).startsWith('<li class="fila dorso');
    return `<li class="fila ${vuelta ? "dorso" : ""}" ${fin ? `data-fin="${p.id}"` : ""}><button type="button" class="coge" data-v="coger" data-id="${p.id}" aria-pressed="${mia}">${dentro}</button></li>`;
  };
  const o = {
    fila: coge,
    al: (id) => `#/casa/lugar/${V.enRuta(id)}`,
  };

  /* ---- The house ---------------------------------------------------------------- */

  const enCarro = () =>
    B.lista()
      .filter((i) => i.marcado && B.producto(i.id))
      .map((i) => B.producto(i.id));
  const DENTRO = {
    lugar: (id) => ["", V.lugar(V.deRuta(id ?? ""), o, { nivel: 1 })],
    producto: (id) => ["", V.producto(id, { nivel: 1, al: o.al })],
    productos: () => ["", V.catalogo(o, { nivel: 1 })],
    precios: () => ["Precios", V.precios()],
    cocina: () => ["En la cocina", V.cocina(o)],
    escanear: () => ["Escanear", V.escaner((id) => `#/casa/producto/${id}`)],
    cuenta: () => ["Cuenta", V.cuenta()],
    ticket: () => [
      "Guardar la compra",
      V.ticket() +
        V.seccion(
          "Sin ticket",
          enCarro().length
            ? `<p class="suave como">Toca cada cosa que traes y pulsa el más.</p>${V.ul(enCarro().map((p) => coge(p)))}`
            : P.vacio(
                "No hay nada en el carro. Busca lo que traes y pulsa el más.",
              ),
        ),
    ],
  };
  /* Back from the shop: things ticked in the trolley, or a receipt waiting. */
  const deVuelta = () => enCarro().length > 0 || B.ticket.pendientes > 0;
  const aGuardar = () =>
    V.va("#/casa/ticket", "Guardar la compra", {
      nota: [
        enCarro().length ? `${enCarro().length} en el carro` : "",
        B.ticket.guardado ? "" : V.notaTicket(),
      ]
        .filter(Boolean)
        .join(". "),
      dibujo: "ticket",
    });
  const raiz = () =>
    V.estado.q.trim()
      ? V.encontrados(o)
      : (deVuelta() ? `<div>${aGuardar()}</div>` : "") +
        V.urgentes(o) +
        V.faltan(o) +
        V.seccion("Lugares", V.lugares(o)) +
        V.seccion(
          "También",
          (deVuelta() ? "" : aGuardar()) +
            V.va("#/casa/productos", "Todos los productos", {
              nota: `${B.productos().length}, de la A a la Z`,
              dibujo: "balda",
            }) +
            V.va("#/casa/precios", "Precios", {
              nota: "Dónde sale mejor cada cosa",
              dibujo: "reloj",
            }) +
            V.va("#/casa/cocina", "En la cocina", {
              nota: "Para verlo de lejos",
              dibujo: "olla",
            }) +
            V.va("#/casa/escanear", "Escanear un código", {
              dibujo: "codigo",
            }),
        );
  const casa = ([que, id]) => {
    if (!(que in DENTRO))
      return `<div class="cab"><h1>En casa</h1><a class="suelto" href="#/casa/cuenta">${P.icono("persona")}Cuenta</a></div>${V.buscador()}<div class="juntas" data-resultados>${raiz()}</div>`;
    const [titulo, html] = DENTRO[que](id);
    return `<div class="cab">${V.atras("#/casa", "En casa")}</div>${titulo ? `<h1>${titulo}</h1>` : ""}${html}`;
  };
  const compra = (nivel) =>
    `<div class="cab"><h${nivel}>La compra</h${nivel}></div>${V.compra({ nivel: nivel + 1 })}${V.va("#/casa/ticket", "Ya estoy en casa: guardar la compra", { nota: "Con ticket o sin él", dibujo: "ticket" })}`;

  /* ---- The hand -------------------------------------------------------------------- */

  const enMano = () => {
    const p = tengo && B.producto(tengo);
    if (!p) return "";
    const enLista = B.lista().some((i) => i.id === p.id && !i.marcado);
    return `<div data-palo="${B.lugar(p.lugar).palo}">${P.pinta(p.lugar)}</div><div class="tenida" data-fin="${p.id}"><div class="arriba"><h2 id="mano-t" tabindex="-1"><span>En la mano: </span>${P.seguro(p.nombre)}</h2>${P.lugar(p.lugar)}<button type="button" class="boton llano" data-v="soltar">${P.icono("equis")}Soltar</button></div><div class="abajo">${P.paso(p)}${enLista ? '<p class="estado bien">Ya en la lista</p>' : P.boton("A la lista", { hacer: "apuntar", id: p.id, dicho: `Añadir a la lista: «${p.nombre}»` })}<a class="suelto" href="#/casa/producto/${p.id}">Ver ficha</a></div></div>`;
  };

  const pintarNav = (cara) => {
    const gastar = B.urgentes().length;
    const coger = B.lista().filter((i) => !i.marcado).length;
    const media = (id, href, dibujo, nombre, nota) =>
      `<li><a href="${href}" ${cara === id ? 'aria-current="true"' : ""}>${P.icono(dibujo)}<span>${nombre}${P.oido(". ")}<small>${nota}</small></span></a></li>`;
    P.poner(
      nav,
      `<ul>${media("casa", cara === "casa" ? "#/casa" : `#/${["casa", ...enCasa].join("/")}`, "casa", "En casa", `${gastar} por gastar`)}${media("compra", "#/compra", "cesta", "La compra", `${coger} por coger`)}</ul>`,
    );
  };

  let pintada = null;
  const pintar = () => {
    const s = V.ruta();
    const cara = s[0] === "compra" ? "compra" : "casa";
    if (cara === "casa") enCasa = s.slice(1);
    document.body.classList.toggle("mesa", mesa());
    if (mesa()) {
      P.poner(hoja, casa(enCasa));
      P.poner(otra, compra(2));
    } else {
      P.poner(hoja, cara === "casa" ? casa(enCasa) : compra(1));
      P.poner(otra, "");
    }
    otra.hidden = !mesa();
    pintarNav(cara);
    P.poner(mano, enMano());
    mano.hidden = !tengo;
    const llega = mesa() && cara === "compra" ? otra : hoja;
    const titulo = llega.querySelector("h1, h2");
    document.title = `${titulo?.textContent ?? "Stoky"}. Stoky`;
    if (pintada !== null && pintada !== location.hash) V.llegar(llega, titulo);
    pintada = location.hash;
  };

  const soltar = () => {
    const p = B.producto(tengo);
    tengo = null;
    pintar();
    B.decir(`Has soltado «${p.nombre}».`);
    /* Back to where it was picked up, if that is still in sight. */
    const fila = [
      ...document.querySelectorAll(`.coge[data-id="${p.id}"]`),
    ].find((x) => x.checkVisibility());
    if (fila) fila.focus();
    else V.llegar(hoja, hoja.querySelector("h1"));
  };
  document.addEventListener("click", (e) => {
    const fila = e.target.closest('[data-v="coger"]');
    if (fila) {
      if (tengo === fila.dataset.id) return soltar();
      tengo = fila.dataset.id;
      pintar();
      /* The hand is where the next thing happens: the keyboard and the screen
         reader go there, and hear what is in it. */
      $("#mano-t").focus();
    }
    if (e.target.closest('[data-v="soltar"]')) soltar();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && tengo && mano.contains(e.target)) soltar();
  });
  document.addEventListener("busca", () => {
    const caja = hoja.querySelector("[data-resultados]");
    if (!caja) return;
    P.poner(caja, raiz());
    const n = B.buscar(V.estado.q).length;
    if (V.estado.q.trim())
      B.decir(
        n
          ? V.varios(n, "producto encontrado", "productos encontrados")
          : "No se ha encontrado nada.",
      );
  });

  V.atender(pintar);
  B.alCambiar(pintar);
  addEventListener("hashchange", pintar);
  pintar();
})();
