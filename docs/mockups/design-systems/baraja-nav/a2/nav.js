/**
 * El verbo manda: the four things one comes to do are the four places there
 * are, and in each of them every product carries that verb, one tap away.
 */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const V = window.VISTAS;

  /* `verbo`: what a row does here (`P.fila`). */
  const VERBOS = {
    gastar: { nombre: "Gastar", dibujo: "olla", verbo: "usar" },
    guardar: { nombre: "Guardar", dibujo: "balda", verbo: "guardar" },
    comprar: { nombre: "Comprar", dibujo: "cesta", verbo: "apuntar" },
    buscar: { nombre: "Buscar", dibujo: "lupa", verbo: "contar" },
  };
  const nav = document.querySelector("#verbos");
  const hoja = document.querySelector("#hoja");
  /* Where each verb was left: coming back to it is coming back to that. */
  const ultima = {};
  let ultimoVerbo = "gastar";
  /* To be read from a metre away. `null`: as the screen suggests. */
  let lejos = null;
  const deLejos = () =>
    lejos ?? (V.ancho() >= 48 && V.ancho() < 80 && V.alto() >= 40);

  const leer = () => {
    const s = V.ruta();
    const verbo = s[0] in VERBOS || s[0] === "cuenta" ? s[0] : "gastar";
    const i = s.indexOf("producto");
    return {
      verbo,
      padre: i < 0 ? s.slice(1) : s.slice(1, i),
      producto: i < 0 ? null : s[i + 1],
    };
  };
  const camino = (verbo, padre = []) => `#/${[verbo, ...padre].join("/")}`;

  const RAIZ = {
    gastar: (o) =>
      `<div class="botones"><button type="button" class="boton" data-v="lejos" aria-pressed="${deLejos()}">${deLejos() ? P.icono("hecho") : ""}Verlo de lejos</button></div>` +
      (deLejos() ? V.cocina(o) : V.urgentes(o)) +
      V.seccion("El resto, por lugar", V.lugares(o)),
    guardar: (o) => {
      const f = B.faltan();
      return (
        V.seccion(
          "Con el ticket",
          V.foto() +
            (B.ticket.guardado
              ? ""
              : V.va("#/guardar/ticket", `Ticket de ${B.ticket.tienda}`, {
                  nota: V.notaTicket(),
                  dibujo: "ticket",
                })),
        ) +
        V.seccion(
          "Sin ticket",
          V.va("#/guardar/escanear", "Escanear un código de barras", {
            dibujo: "codigo",
          }) +
            (f.length
              ? `<h3 class="sub">Lo que faltaba en casa</h3>${V.ul(f.map((p) => o.fila(p, { nivel: 4 })))}`
              : ""),
        ) +
        V.seccion("Todo, por lugar", V.lugares(o))
      );
    },
    comprar: (o) => V.compra() + V.faltan(o, { fuera: true }),
    buscar: (o) =>
      `${V.buscador()}<div class="juntas" data-resultados>${resultados(o)}</div>`,
  };
  const resultados = (o) =>
    V.estado.q.trim()
      ? V.encontrados(o)
      : V.seccion("Por lugar", V.lugares(o)) +
        V.seccion(
          "Todo junto",
          V.va("#/buscar/todo", "Todos los productos", {
            nota: `${B.productos().length}, de la A a la Z`,
            dibujo: "lista",
          }) +
            V.va("#/buscar/precios", "Precios", {
              nota: "Dónde sale mejor cada cosa",
              dibujo: "ticket",
            }),
        );
  /* What hangs from a verb: `[title, html]`; without a title, it brings its own. */
  const DENTRO = {
    lugar: (o, id) => ["", V.lugar(V.deRuta(id ?? ""), o, { nivel: 1 })],
    ticket: () => ["El ticket", V.revision()],
    escanear: (o, _, a) => ["Escanear", V.escaner(a)],
    todo: (o) => ["", V.catalogo(o, { nivel: 1 })],
    precios: () => ["Precios", V.precios()],
  };

  const aCuenta = () =>
    `<a class="suelto" href="#/cuenta">${P.icono("persona")}Cuenta</a>`;
  /* A verb's own sheet, or one that hangs from it. */
  const pagina = ({ verbo, padre }) => {
    if (verbo === "cuenta")
      return `<div class="cab">${V.atras(ultima[ultimoVerbo] ?? camino(ultimoVerbo), VERBOS[ultimoVerbo].nombre)}</div><h1>Cuenta</h1>${V.cuenta()}`;
    const base = camino(verbo, padre);
    const o = {
      fila: (p, x) =>
        V.fila(p, {
          verbo: VERBOS[verbo].verbo,
          a: `${base}/producto/${p.id}`,
          ...x,
        }),
      al: (id) => `#/${verbo}/lugar/${V.enRuta(id)}`,
    };
    if (!(padre[0] in DENTRO))
      return `<div class="cab"><h1>${VERBOS[verbo].nombre}</h1>${aCuenta()}</div>${RAIZ[verbo](o)}`;
    const [titulo, html] = DENTRO[padre[0]](
      o,
      padre[1],
      (id) => `${base}/producto/${id}`,
    );
    return `<div class="cab">${V.atras(camino(verbo), VERBOS[verbo].nombre)}${aCuenta()}</div>${titulo ? `<h1>${titulo}</h1>` : ""}${html}`;
  };

  const pintarNav = (r) =>
    P.poner(
      nav,
      `<ul>${Object.entries(VERBOS)
        .map(([id, v]) => {
          const aqui = id === r.verbo;
          const enRaiz = aqui && !r.padre.length && !r.producto;
          return `<li><a href="${aqui ? camino(id) : (ultima[id] ?? camino(id))}" ${aqui ? `aria-current="${enRaiz ? "page" : "true"}"` : ""}>${P.icono(v.dibujo)}<span>${v.nombre}</span></a></li>`;
        })
        .join("")}</ul>`,
    );

  let pintada = null;
  const pintar = () => {
    const r = leer();
    if (r.verbo in VERBOS) {
      ultima[r.verbo] = camino(r.verbo, [
        ...r.padre,
        ...(r.producto ? ["producto", r.producto] : []),
      ]);
      ultimoVerbo = r.verbo;
    }
    /* With room, a product opens beside the list it came from. */
    const alLado = r.producto && V.ancho() >= 64;
    const vuelta = camino(r.verbo, r.padre);
    const ficha = r.producto
      ? V.producto(r.producto, {
          nivel: alLado ? 2 : 1,
          al: (id) => `#/${r.verbo}/lugar/${V.enRuta(id)}`,
        })
      : "";
    P.poner(
      hoja,
      !r.producto
        ? pagina(r)
        : alLado
          ? `<div class="al-lado"><div class="juntas recinto">${pagina(r)}</div><div class="juntas recinto ficha-al-lado" data-llega tabindex="-1">${ficha}<a class="suelto" href="${vuelta}">${P.icono("equis")}Cerrar la ficha</a></div></div>`
          : `<div class="cab">${V.atras(vuelta, "Volver")}${aCuenta()}</div>${ficha}`,
    );
    hoja.classList.toggle("ancha", Boolean(alLado));
    pintarNav(r);
    const titulo =
      hoja.querySelector("[data-llega]") ?? hoja.querySelector("h1");
    document.title = `${titulo?.querySelector("h2")?.textContent ?? titulo?.textContent ?? "Stoky"}. Stoky`;
    if (pintada !== null && pintada !== location.hash)
      V.llegar(alLado ? titulo : hoja, titulo);
    pintada = location.hash;
  };

  document.addEventListener("click", (e) => {
    if (e.target.closest('[data-v="lejos"]')) {
      lejos = !deLejos();
      pintar();
    }
    /* The verb one is already in: back to its beginning. */
    const aqui = e.target.closest('#verbos a[aria-current="page"]');
    if (aqui) {
      V.estado.q = "";
      pintar();
      hoja.scrollTop = 0;
    }
  });
  document.addEventListener("busca", () => {
    const r = leer();
    const caja = hoja.querySelector("[data-resultados]");
    if (!caja) return;
    const base = camino(r.verbo, r.padre);
    P.poner(
      caja,
      resultados({
        fila: (p, x) =>
          V.fila(p, { verbo: "contar", a: `${base}/producto/${p.id}`, ...x }),
        al: (id) => `#/buscar/lugar/${V.enRuta(id)}`,
      }),
    );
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
