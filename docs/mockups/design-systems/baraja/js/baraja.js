/* Baraja: draws `../fixture.js` and nothing else. Classic script, `file://`. */
(() => {
  "use strict";
  const D = window.STOKY;
  const $ = (sel, raiz = document) => raiz.querySelector(sel);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

  /* ---- Places ------------------------------------------------------------ */

  /* Which there are, and the card of each: `lugares.js`. */
  const L = window.LUGARES;
  const simbolo = ({ dibujo }) =>
    `<svg class="simbolo" viewBox="0 0 32 32" aria-hidden="true">${dibujo}</svg>`;
  const pinta = ({ palo }, clase = "") =>
    `<span class="pinta ${clase}" aria-hidden="true">${"<i></i>".repeat(L.PALOS[palo].roturas + 1)}</span>`;
  const deLugar = (id) => {
    const l = L.de(id);
    return `<span class="lugar" data-palo="${l.palo}">${pinta(l)}<span class="nombre-l">${simbolo(l)}<span>${oido("Lugar: ")}${seguro(L.camino(id))}</span></span></span>`;
  };
  const marco = (l, cuenta, dentro, nivel = 2) =>
    `<section class="marco" data-palo="${l.palo}" data-lugar="${l.id}" aria-label="${seguro(l.nombre)}">
      ${pinta(l)}
      <div class="dentro"><header>${simbolo(l)}<h${nivel}>${seguro(l.nombre)}</h${nivel}><p>${cuenta}</p></header>${dentro}</div>
      ${pinta(l, "pie")}
    </section>`;
  const opcionesDeLugar = (elegido) =>
    L.todos
      .map(
        (id) =>
          `<option value="${id}" ${id === elegido ? "selected" : ""}>${seguro(L.camino(id))}</option>`,
      )
      .join("");

  /* ---- Icons: 24 grid, 2px, mitred --------------------------------------- */

  const ICONOS = {
    inicio: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6",
    compra: "M2 9h20l-2.5 11h-15zM7 9l4-6M17 9l-4-6M9 13v3M15 13v3",
    inventario: "M4 3v18M20 3v18M4 10h16M4 18h16M7 10V5h5v5M14 18v-4h3v4",
    tickets: "M5 3h14v18l-3.5-2.5L12 21l-3.5-2.5L5 21zM9 8h6M9 12h6",
    cocina: "M4 9h16v11H4zM1 12h3M20 12h3M8 9V6h8v3M12 6V3",
    mas: "M12 4v16M4 12h16",
    menos: "M4 12h16",
    buscar: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21",
    escanear:
      "M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 8v8M11 8v8M14 8v8M17 8v8",
    hecho: "m4 12 6 6L20 6",
    abajo: "m5 9 7 7 7-7",
    atras: "m14 5-7 7 7 7M7 12h14",
    foto: "M3 7h5l2-3h4l2 3h5v13H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
    corregir: "M4 20v-4L16 4l4 4L8 20zM13 7l4 4",
    ajustes: "M3 7h10M17 7h4M3 17h4M11 17h10M13 4h4v6h-4zM7 14h4v6H7z",
    aviso: "M12 3 22 21H2zM12 10v5M12 17v2",
    cargando: "M12 3a9 9 0 1 0 9 9",
    cerrar: "m5 5 14 14M19 5 5 19",
    mazo: "M3 8h12v13H3zM7 8V5.5h11.5V18H15M11 5.5V3h10v12.5h-2.5",
  };
  const icono = (n, clase = "") =>
    `<svg class="ico ${clase}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONOS[n]}"/></svg>`;

  /* The code itself is the mark: whole, one break, two, three. */
  const marca = (clase = "") => {
    const tintas = ["amarillo", "bermellon", "azul", "verde"];
    const lineas = tintas.map((tinta, n) => {
      const largo = (36 - n * 5) / (n + 1);
      const y = 13 + n * 10.5;
      return Array.from(
        { length: n + 1 },
        (_, i) =>
          `<rect x="${(14 + i * (largo + 5)).toFixed(2)}" y="${y}" width="${largo.toFixed(2)}" height="6.5" fill="var(--${tinta})"/>`,
      ).join("");
    });
    return `<svg class="${clase}" viewBox="0 0 64 64" aria-hidden="true"><rect x="1" y="1" width="62" height="62" rx="9" fill="var(--dorso)" stroke="var(--sobre-dorso)" stroke-width="2"/><rect x="7" y="7" width="50" height="50" fill="none" stroke="var(--sobre-dorso)" stroke-width="1.5"/>${lineas.join("")}</svg>`;
  };

  /* ---- Words ------------------------------------------------------------- */

  /* Units in full: "2 L" is not a word to somebody who hears it. */
  const ENTERAS = { L: ["litro", "litros"], kg: ["kilo", "kilos"] };
  const enPalabras = (s) =>
    s
      .replace(/€\/(\p{L}+)/gu, (_, u) => `€ por ${ENTERAS[u]?.[0] ?? u}`)
      .replace(
        /([\d,]+) (L|kg)(?!\p{L})/gu,
        (_, n, u) => `${n} ${ENTERAS[u][n === "1" ? 0 : 1]}`,
      );
  for (const p of D.productos)
    [p.unidad, p.unidades] = ENTERAS[p.unidad] ?? [p.unidad, p.unidades];
  for (const i of D.lista.items) {
    i.cantidad = enPalabras(i.cantidad);
    i.casa = enPalabras(i.casa);
    if (i.mejor) i.mejor.precio = enPalabras(i.mejor.precio);
  }
  /* Heard and not seen: the pause between two things drawn side by side. */
  const oido = (texto) => `<span class="oculto">${texto}</span>`;

  const num = (n) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
  const unidad = (p, n) => (n === 1 ? p.unidad : p.unidades);
  const cantidad = (p, n = p.stock) => `${num(n)} ${unidad(p, n)}`;
  const productos = (n) =>
    n === 0 ? "Ningún producto" : `${n} ${n === 1 ? "producto" : "productos"}`;
  const caducidad = (d) => {
    if (d === null) return "No caduca";
    if (d < -1) return `Caducó hace ${-d} días`;
    if (d === -1) return "Caducó ayer";
    if (d === 0) return "Caduca hoy";
    if (d === 1) return "Caduca mañana";
    if (d < 60) return `Caduca en ${d} días`;
    return `Caduca en ${Math.round(d / 30)} meses`;
  };
  const estado = (texto, tono) =>
    `<span class="estado ${tono}">${texto}</span>${oido(". ")}`;
  const deCaducidad = (p) =>
    estado(
      caducidad(p.caducaEn),
      p.caducaEn === null || p.caducaEn > 3
        ? "bien"
        : p.caducaEn <= 0
          ? "ya"
          : "pronto",
    );
  const situacion = (p) =>
    p.stock <= 0
      ? "nada"
      : p.minimo !== null && p.stock < p.minimo
        ? "poco"
        : "ok";
  /* What cannot wait turns over and shows the back of the card. */
  const vuelta = (p) => p.caducaEn !== null && p.caducaEn <= 0 && p.stock > 0;
  /* What has gone off is never "Correcto", however much of it there is. */
  const deStock = (p) =>
    ({
      nada: estado("Sin stock", "ya"),
      poco: estado("Queda poco", "pronto"),
      ok: vuelta(p) ? "" : estado("Correcto", "bien"),
    })[situacion(p)];
  const minimo = (p) =>
    p.minimo === null ? "sin mínimo" : `mínimo ${num(p.minimo)}`;
  const seguro = (s) => {
    const caja = document.createElement("i");
    caja.textContent = s;
    return caja.innerHTML.replaceAll('"', "&quot;");
  };

  /* ---- State ------------------------------------------------------------- */

  const producto = (id) => D.productos.find((p) => p.id === id);
  const vista = { inventario: 0, compra: 0 };
  let busqueda = "";
  let orden = "az";
  const lineas = D.ticket.lineas.map((l, i) => ({ ...l, i, editando: false }));
  let anadido = false;

  const porAgotar = () =>
    D.productos
      .filter((p) => p.minimo !== null && situacion(p) !== "ok")
      .sort((a, b) => a.stock / a.minimo - b.stock / b.minimo);
  const caducan = (desde, hasta) =>
    D.productos
      .filter(
        (p) =>
          p.stock > 0 &&
          p.caducaEn !== null &&
          p.caducaEn > desde &&
          p.caducaEn <= hasta,
      )
      .sort((a, b) => a.caducaEn - b.caducaEn);

  /* ---- The last change, and its undo --------------------------------------- */

  /* It stays until it is closed or something else changes: an undo on a timer
     is gone before somebody slow, or listening, gets to it. */
  let deshacer = null;
  /* Where the hand was, as a selector, because a redraw replaces the control. */
  let origen = "";
  const reanimar = (el, clase) => {
    el.classList.remove(clase);
    void el.offsetWidth;
    el.classList.add(clase);
  };
  /* `ahora` is how things are left: true until it is undone, not after. */
  const avisar = (texto, alDeshacer = null, ahora = "") => {
    deshacer = alDeshacer && { hacer: alDeshacer, texto, origen };
    $("#aviso p").textContent = `${texto} ${ahora}`.trim();
    $("#aviso [data-hacer=deshacer]").hidden = !alDeshacer;
    $("#aviso [data-hacer=cerrar-aviso]").hidden = !texto;
    if (texto) reanimar($("#aviso"), "llega");
    medir();
    /* In a short window it lands on the control just pressed. */
    $("main :focus-visible")?.scrollIntoView({ block: "nearest" });
  };
  const minuscula = (s) => s[0].toLowerCase() + s.slice(1);
  const enfocar = (el) => {
    if (/^H\d$/.test(el.tagName)) el.tabIndex = -1;
    el.focus();
  };
  const volverAlOrigen = (cual) => {
    const el =
      cual &&
      $$(cual).find(
        (b) => !b.disabled && b.checkVisibility({ visibilityProperty: true }),
      );
    enfocar(el || $(".pantalla:not([hidden]) h1"));
  };

  const mover = (p, delta) => {
    const antes = p.stock;
    p.stock = Math.max(0, Math.round((p.stock + delta) * 100) / 100);
    const cuanto = Math.round(Math.abs(p.stock - antes) * 100) / 100;
    pintar();
    for (const o of $$(`[data-de="${p.id}"]`))
      o.dataset.cambio = String(Math.sign(delta));
    avisar(
      `Has ${delta > 0 ? "añadido" : "apuntado"} ${cantidad(p, cuanto)} de «${p.nombre}».`,
      () => {
        p.stock = antes;
        pintar();
      },
      p.stock === 0 ? "No queda nada." : `Ahora hay ${cantidad(p)}.`,
    );
  };

  /* ---- Pieces -------------------------------------------------------------- */

  const paso = (p) =>
    `<div class="paso" role="group" aria-label="Cantidad de «${p.nombre}»">
      <button type="button" data-hacer="usar" data-id="${p.id}" aria-label="Usar ${cantidad(p, Math.min(1, p.stock || 1))} de «${p.nombre}»" ${p.stock <= 0 ? "disabled" : ""}>${icono("menos")}</button>
      <span class="cuanta" data-de="${p.id}">${num(p.stock)} <small>${unidad(p, p.stock)}</small></span>
      <button type="button" data-hacer="sumar" data-id="${p.id}" aria-label="Añadir 1 ${p.unidad} de «${p.nombre}»">${icono("mas")}</button>
    </div>`;

  /* A product with no place asks for one where it is missed. */
  const sinLugar = (p) =>
    p.lugar
      ? ""
      : `<button type="button" class="boton llano" data-hacer="ficha" data-id="${p.id}" aria-label="Elegir lugar para «${p.nombre}»">Elegir lugar</button>`;
  const filaMovil = (p, nivel = 3) =>
    `<li class="producto">
      <div><h${nivel}>${p.nombre}</h${nivel}>${p.marca ? `<p>${p.marca}</p>` : ""}</div>
      ${paso(p)}
      <div class="datos">${deStock(p)}${deCaducidad(p)}${sinLugar(p)}<span>${minimo(p)}</span></div>
    </li>`;

  const tabla = (lista, primera) =>
    `<table><caption class="oculto">Productos en ${seguro(L.camino(lista[0].lugar))}</caption>
      <colgroup><col><col class="c-est"><col class="c-min"><col class="c-casa"></colgroup>
      <thead class="${primera ? "" : "oculto"}"><tr><th scope="col">Producto</th><th scope="col">Estado y caducidad</th><th scope="col">Mínimo</th><th scope="col">En casa</th></tr></thead>
      <tbody>${lista
        .map(
          (p) =>
            `<tr><th scope="row"><b>${p.nombre}</b>${p.marca ? `<span>${p.marca}</span>` : ""}</th><td><div class="juicio">${deStock(p)}${deCaducidad(p)}${sinLugar(p)}</div></td><td>${p.minimo === null ? '<span class="suave">Sin mínimo</span>' : cantidad(p, p.minimo)}</td><td>${paso(p)}</td></tr>`,
        )
        .join("")}</tbody></table>`;

  /* The width in letters, as the stylesheet counts it: somebody with text at
     200% has half the screen, and gets the layout of half the screen. */
  const anchura = () => {
    const raiz = document.documentElement;
    return (
      raiz.clientWidth / Number.parseFloat(getComputedStyle(raiz).fontSize)
    );
  };
  const esAncha = () => anchura() >= 43.75;
  /* The same words as in the stylesheet. */
  const CORTA =
    "(max-height: 30em), (min-width: 43.75em) and (max-width: 63.99em) and (max-height: 40em)";
  const ORDEN = {
    az: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
    za: (a, b) => b.nombre.localeCompare(a.nombre, "es"),
    menos: (a, b) => a.stock - b.stock,
    mas: (a, b) => b.stock - a.stock,
  };
  const llano = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

  /* Written again it would be said again, though nothing changed. */
  const decir = (el, texto) => {
    if (el.textContent !== texto) el.textContent = texto;
  };

  /* ---- Screens --------------------------------------------------------------- */

  let cuantosHay = () => 0;
  const existencias = () => {
    const lista = D.productos
      .filter((p) =>
        llano(`${p.nombre} ${p.marca ?? ""}`).includes(llano(busqueda)),
      )
      .sort(ORDEN[orden]);
    for (const c of $$(".cuantos")) decir(c, productos(lista.length));
    cuantosHay = (id) => lista.filter((p) => L.raiz(p.lugar) === id).length;
    for (const b of $$(".abanico [data-id]")) {
      const n = cuantosHay(b.dataset.id);
      b.disabled = n === 0;
      $("small", b).innerHTML =
        `${n}${oido(n === 1 ? " producto" : " productos")}`;
    }
    const llenos = L.raices.filter(cuantosHay);
    $("#lugares").innerHTML = llenos.length
      ? llenos
          .map((id, i) =>
            marco(
              L.de(id),
              productos(cuantosHay(id)),
              L.arbol(id)
                .map((sitio) => {
                  const suyos = lista.filter((p) => p.lugar === sitio);
                  if (!suyos.length) return "";
                  const abierto = esAncha()
                    ? tabla(suyos, i === 0 && sitio === id)
                    : `<ul>${suyos.map((p) => filaMovil(p, sitio === id ? 3 : 4)).join("")}</ul>`;
                  /* A place inside another: the same line, thinner. */
                  return sitio === id
                    ? abierto
                    : `<div class="sitio">${pinta(L.de(sitio))}<h3>${seguro(L.dentro(sitio))}</h3>${abierto}</div>`;
                })
                .join(""),
            ),
          )
          .join("")
      : `<div class="vacio"><p>Ningún producto coincide con «${seguro(busqueda)}». Prueba con otras palabras.</p><button type="button" class="boton" data-hacer="quitar-busqueda">Quitar la búsqueda</button></div>`;
    marcarLugar();
  };

  const catalogo = () => {
    $("#catalogo").innerHTML = [...D.productos]
      .sort(ORDEN.az)
      .map(
        (p) =>
          `<li class="fila">${deLugar(p.lugar)}<div><h3>${p.nombre}</h3><p class="suave">${p.marca ?? "Sin marca"}</p></div><p class="detalle"><button type="button" class="boton" data-hacer="ficha" data-id="${p.id}" aria-label="Ver la ficha de «${p.nombre}»">Ver ficha</button></p></li>`,
      )
      .join("");
  };

  const usarUno = (p) =>
    `<button type="button" class="boton" data-hacer="gastar" data-id="${p.id}" aria-label="He usado ${cantidad(p, Math.min(1, p.stock))} de «${p.nombre}»">He usado ${cantidad(p, Math.min(1, p.stock))}</button>`;
  const aLaLista = (p) =>
    D.lista.items.some((i) => i.id === p.id && !i.comprado)
      ? '<p class="estado bien">Ya en la lista</p>'
      : `<button type="button" class="boton" data-hacer="a-la-lista" data-id="${p.id}" aria-label="Añadir a la lista: «${p.nombre}»">Añadir a la lista</button>`;

  /* What is going off is settled at the place, so it is framed by place, the
     one that cannot wait first. What is missing is settled at the shop, so it
     is one list, and each row says its place. Frames stop at two: a house of
     ten places must not open with ten. */
  const MARCOS = 2;
  const inicio = () => {
    const caduca = caducan(-Infinity, 7);
    const falta = porAgotar().filter((p) => !caduca.includes(p));
    const lugares = [...new Set(caduca.map((p) => L.raiz(p.lugar)))];
    const conMarco = lugares.slice(0, MARCOS);
    const aparte = caduca.filter((p) => !conMarco.includes(L.raiz(p.lugar)));
    const fila = (p, suelta) => {
      const pocos = p.minimo !== null && situacion(p) !== "ok";
      const dentro = suelta ? "" : L.dentro(p.lugar);
      return `<li class="mirar ${vuelta(p) ? "vuelta dorso" : ""}"><div><h3>${p.nombre}</h3><p class="suave">${
        pocos ? `${num(p.stock)} de ${cantidad(p, p.minimo)}` : cantidad(p)
      }${dentro ? `. ${seguro(dentro)}` : ""}</p></div><div class="datos">${suelta ? deLugar(p.lugar) : ""}${pocos ? deStock(p) : ""}${
        p.stock > 0 && p.caducaEn !== null && p.caducaEn <= 7
          ? deCaducidad(p)
          : ""
      }</div>${pocos ? aLaLista(p) : usarUno(p)}</li>`;
    };
    const lista = (titulo, suyos) =>
      suyos.length
        ? `<section class="bloque"><div class="titulo"><h2>${titulo}</h2></div><ul>${suyos.map((p) => fila(p, true)).join("")}</ul></section>`
        : "";
    const marcos = conMarco
      .map((id) => {
        const suyos = caduca.filter((p) => L.raiz(p.lugar) === id);
        return marco(
          L.de(id),
          `${suyos.length} por gastar`,
          `<ul>${suyos.map((p) => fila(p, false)).join("")}</ul>`,
        );
      })
      .join("");
    const mirar = new Set([...caduca, ...falta].map((p) => L.raiz(p.lugar)));
    const bien = L.raices.filter((id) => id && !mirar.has(id)).length;
    const nota =
      bien > 0 && mirar.size > 0
        ? `<p class="suave">${bien === 1 ? "En el otro lugar" : `En los otros ${bien} lugares`} de la casa no hay nada que mirar.</p>`
        : "";
    const columnas = [
      marcos + lista("Caduca pronto en otros lugares", aparte),
      lista("Se está acabando", falta) + nota,
    ].filter(Boolean);
    $("#casa").innerHTML = mirar.size
      ? columnas.map((c) => `<div>${c}</div>`).join("")
      : '<div class="vacio"><p>No falta nada y no hay nada a punto de caducar.</p></div>';
  };

  /* Ticking does not move the line: the next one would slide under the finger,
     and the keyboard would land on another product. They go to the cart when
     asked to, or when the screen is opened again. */
  const recoger = () => {
    for (const i of D.lista.items) i.carro = i.comprado;
  };
  const compra = () => {
    const items = D.lista.items;
    const fila = (i) =>
      `<li class="${i.comprado ? "hecho" : ""}"><label>
        <input type="checkbox" data-hacer="marcar" data-id="${i.id}" ${i.comprado ? "checked" : ""} aria-labelledby="q-${i.id} n-${i.id}" aria-describedby="${i.carro ? `l-${i.id}` : `h-${i.id} t-${i.id} m-${i.id}`}">
        <span class="que"><b id="q-${i.id}">${i.nombre}</b>${i.carro ? "" : `<span id="h-${i.id}">${i.casa}${oido(". ")}</span>`}</span>
        <span class="cuanto"><b id="n-${i.id}">${i.cantidad}</b>${i.carro ? "" : `<span id="t-${i.id}">${i.tienda ?? "En cualquier sitio"}${oido(". ")}</span>`}</span>
        ${i.carro ? (producto(i.id) ? `<span class="donde" id="l-${i.id}"><span class="suave">Se guarda en</span>${deLugar(producto(i.id).lugar)}</span>` : "") : `<span class="mejor" id="m-${i.id}">${i.mejor ? `Mejor precio: ${i.mejor.precio} en ${i.mejor.tienda}` : "No hay precios registrados"}</span>`}
      </label></li>`;
    $("#progreso").textContent =
      `${items.filter((i) => i.comprado).length} de ${items.length} comprados`;
    $("#por-comprar").innerHTML =
      items
        .filter((i) => !i.carro)
        .map(fila)
        .join("") ||
      '<li class="vacio"><p>No queda nada por comprar en esta lista.</p></li>';
    $("#en-carro").innerHTML =
      items
        .filter((i) => i.carro)
        .map(fila)
        .join("") ||
      '<li class="vacio"><p>Marca cada producto cuando lo eches al carro.</p></li>';
    $("#recoger").hidden = !items.some((i) => i.comprado && !i.carro);
    $("#precios").innerHTML = items
      .filter((i) => i.mejor)
      .map(
        (i) =>
          `<li class="fila">${deLugar(producto(i.id).lugar)}<div><h3>${i.nombre}</h3></div><p class="detalle"><b>${i.mejor.precio}</b> en ${i.mejor.tienda}</p></li>`,
      )
      .join("");
  };

  /* What is being written in one line outlives a change in another. */
  const escrito = new Map();
  const valor = (campo, inicial) => seguro(escrito.get(campo) ?? inicial);
  const SIN_IMPORTE = "Sin importe";
  const olvidar = (id) => {
    escrito.delete(`ln-${id}`);
    escrito.delete(`lp-${id}`);
  };
  /* Where each thing goes, to put the shopping away with the receipt in hand. */
  const dondeVa = (l) => {
    const lugar =
      l.lugar ?? D.productos.find((p) => p.nombre === l.producto)?.lugar;
    return lugar === undefined
      ? ""
      : `<p class="donde"><span class="suave">Se guarda en</span>${deLugar(lugar)}</p>`;
  };
  const pendiente = (l) => l.estado === "elegir" || l.estado === "nuevo";
  const linea = (l) => {
    const cab = `<div class="cab"><h3>${seguro(l.nombre)}</h3><b>${seguro(l.precio)}</b></div>`;
    if (l.editando)
      return `<li class="linea"><form novalidate data-hacer="guardar-linea" data-id="${l.i}">
        <div class="campo"><label for="ln-${l.i}">Producto</label><input class="entrada" id="ln-${l.i}" name="nombre" required value="${valor(`ln-${l.i}`, l.nombre)}"></div>
        <div class="campo"><label for="lp-${l.i}">Importe</label><input class="entrada" id="lp-${l.i}" name="precio" inputmode="decimal" value="${valor(`lp-${l.i}`, l.precio === SIN_IMPORTE ? "" : l.precio)}" aria-describedby="lh-${l.i}"><small id="lh-${l.i}">Lo que costó la línea entera, no cada unidad. Déjalo vacío si no se lee.</small></div>
        <div class="botones"><button class="boton principal">Guardar corrección</button><button type="button" class="boton" data-hacer="corregir" data-id="${l.i}">Cancelar</button></div>
      </form></li>`;
    const corregir = `<button type="button" class="boton llano" data-hacer="corregir" data-id="${l.i}" aria-label="Corregir la línea «${seguro(l.nombre)}»">${icono("corregir")}Corregir</button>`;
    if (l.estado === "elegir")
      return `<li class="linea">${cab}<form class="resolver" novalidate data-hacer="elegir" data-id="${l.i}"><fieldset><legend>¿Cuál de estos productos es?</legend>${l.candidatos
        .map(
          (c) =>
            `<label class="opcion-marca"><input type="radio" name="c${l.i}" value="${c}" ${c === (escrito.get(`c${l.i}`) ?? l.candidatos[0]) ? "checked" : ""}>${c}</label>`,
        )
        .join(
          "",
        )}</fieldset><div class="botones"><button class="boton">Confirmar</button>${corregir}</div></form></li>`;
    if (l.estado === "nuevo")
      return `<li class="linea">${cab}<form class="resolver" novalidate data-hacer="crear" data-id="${l.i}"><div class="campo"><label for="nuevo-${l.i}">Nombre del producto</label><input class="entrada" id="nuevo-${l.i}" name="nombre" required value="${valor(`nuevo-${l.i}`, l.nombre)}" aria-describedby="nh-${l.i}"><small id="nh-${l.i}">Cómo lo llamáis en casa. Se creará en tu catálogo con este nombre.</small></div><div class="campo"><label for="lugar-${l.i}">Se guarda en</label><div class="elige"><select class="entrada" id="lugar-${l.i}" name="lugar">${opcionesDeLugar(escrito.get(`lugar-${l.i}`) ?? "")}</select>${icono("abajo")}</div></div><div class="botones"><button class="boton">Crear producto</button>${corregir}</div></form></li>`;
    return `<li class="linea">${cab}<div class="pie-l"><p class="suave">${l.estado === "auto" ? "Reconocido automáticamente" : "Confirmado"}: ${seguro(l.producto)}</p>${corregir}</div>${dondeVa(l)}</li>`;
  };
  const ticket = () => {
    const faltan = lineas.filter(pendiente);
    const texto =
      faltan.length === 0
        ? "Todo revisado: ya puedes añadirlo al inventario."
        : faltan.length === 1
          ? "1 producto pendiente de revisión"
          : `${faltan.length} productos pendientes de revisión`;
    decir(
      $("#faltan"),
      anadido ? "Este ticket ya está en el inventario" : texto,
    );
    $("#anadir-ticket").disabled = faltan.length > 0 || anadido;
    $("#bloque-pendientes").hidden = faltan.length === 0;
    $("#pendientes").innerHTML = faltan.map(linea).join("");
    $("#resueltas").innerHTML = lineas
      .filter((l) => !pendiente(l))
      .map(linea)
      .join("");
  };

  /* The kitchen asks what to eat: not the medicine, nor the bulbs. */
  const NO_ES_COMIDA = new Set(["Hogar", "Salud"]);
  const seCome = (p) => !NO_ES_COMIDA.has(p.categoria);
  const cocina = () => {
    const usar = (p) =>
      `<li class="fila ${vuelta(p) ? "vuelta dorso" : ""}">${deLugar(p.lugar)}<div><h3>${p.nombre}</h3><p class="detalle">${deCaducidad(p)}<span>${p.stock === 1 ? "Queda" : "Quedan"} ${cantidad(p)}</span></p></div>${usarUno(p)}</li>`;
    $("#usar-ya").innerHTML =
      caducan(-Infinity, 3).filter(seCome).map(usar).join("") ||
      '<li class="vacio"><p>No hay nada a punto de caducar. Todo lo que hay en casa aguanta más de tres días.</p></li>';
    $("#semana").innerHTML =
      caducan(3, 7).filter(seCome).map(usar).join("") ||
      '<li class="vacio"><p>Nada más caduca esta semana.</p></li>';
    $("#acabando").innerHTML = porAgotar()
      .filter(seCome)
      .map(
        (p) =>
          `<li class="fila">${deLugar(p.lugar)}<div><h3>${p.nombre}</h3><p class="detalle">${deStock(p)}<span>${num(p.stock)} de ${cantidad(p, p.minimo)}</span></p></div>${aLaLista(p)}</li>`,
      )
      .join("");
  };

  /* A redraw must not lose the keyboard's place: the same control, or the one
     that took its place in the list, or the title of a list left empty. */
  const MANDOS = "[data-hacer][data-id]:not(:disabled)";
  const mandos = (sitio) =>
    $$(MANDOS, sitio).filter((b) => b.checkVisibility());
  const pintar = () => {
    const foco = document.activeElement?.closest("[data-hacer][data-id]");
    const sitio = foco?.closest(".bloque ul[id], .pantalla");
    const lugar = sitio && mandos(sitio).indexOf(foco);
    inicio();
    existencias();
    catalogo();
    compra();
    ticket();
    cocina();
    if (!sitio || document.activeElement?.closest(".pantalla")) return;
    const quedan = mandos(sitio);
    enfocar(
      quedan.find(
        (b) =>
          b.dataset.hacer === foco.dataset.hacer &&
          b.dataset.id === foco.dataset.id,
      ) ??
        quedan[Math.min(lugar, quedan.length - 1)] ??
        $("h1, h2", sitio.closest(".bloque") ?? sitio),
    );
  };

  /* ---- Specimen sheet ---------------------------------------------------------- */

  const leer = (token) => {
    const caja = document.createElement("i");
    caja.style.color = `var(--${token})`;
    document.body.append(caja);
    const rgb = getComputedStyle(caja)
      .color.match(/[\d.]+/g)
      .slice(0, 3)
      .map(Number);
    caja.remove();
    return rgb;
  };
  const luz = (rgb) =>
    rgb
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const razon = (a, b) => {
    const [x, y] = [luz(leer(a)), luz(leer(b))].sort((m, n) => n - m);
    return `${((x + 0.05) / (y + 0.05)).toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}:1`;
  };
  const TINTAS = [
    [
      "cartulina",
      "Cartulina",
      ["tinta", "Tinta encima"],
      ["tinta-suave", "Tinta suave encima"],
    ],
    [
      "velo",
      "Velo",
      ["tinta", "Tinta encima"],
      ["tinta-suave", "Tinta suave encima"],
    ],
    [
      "tinta",
      "Tinta",
      ["cartulina", "Sobre cartulina"],
      ["velo", "Sobre velo"],
    ],
    [
      "tinta-suave",
      "Tinta suave",
      ["cartulina", "Sobre cartulina"],
      ["velo", "Sobre velo"],
    ],
    [
      "borde",
      "Borde de control",
      ["cartulina", "Sobre cartulina"],
      ["velo", "Sobre velo"],
    ],
    [
      "dorso",
      "Dorso",
      ["sobre-dorso", "Blanco encima"],
      ["cartulina", "Junto a cartulina"],
    ],
    [
      "celosia",
      "Celosía",
      ["sobre-dorso", "Blanco encima"],
      ["dorso", "Sobre el dorso"],
    ],
    [
      "lleno",
      "Lleno",
      ["sobre-lleno", "Texto encima"],
      ["cartulina", "Sobre cartulina"],
    ],
    [
      "amarillo",
      "Amarillo",
      ["tinta", "Con su línea"],
      ["cartulina", "Sobre cartulina"],
    ],
    [
      "bermellon",
      "Bermellón",
      ["tinta", "Con su línea"],
      ["cartulina", "Sobre cartulina"],
    ],
    [
      "azul",
      "Azul",
      ["tinta", "Con su línea"],
      ["cartulina", "Sobre cartulina"],
    ],
    [
      "verde",
      "Verde",
      ["tinta", "Con su línea"],
      ["cartulina", "Sobre cartulina"],
    ],
  ];
  const paleta = () => {
    $("#tintas").innerHTML = TINTAS.map(
      ([t, nombre, ...pares]) =>
        `<li><i style="background:var(--${t})"></i><b>${nombre}</b><span>#${leer(
          t,
        )
          .map((v) => v.toString(16).padStart(2, "0"))
          .join(
            "",
          )}</span>${pares.map(([otro, papel]) => `<span class="suave">${papel}: ${razon(t, otro)}</span>`).join("")}</li>`,
    ).join("");
  };
  const MESES = { oct: "octubre", nov: "noviembre", dic: "diciembre" };
  const grafica = () => {
    const datos = D.precioLeche;
    const mejor = Math.min(...datos.map((d) => d.precio));
    $("#tabla-leche").innerHTML = datos
      .map((d) => {
        const euros = `${d.precio.toLocaleString("es-ES", { minimumFractionDigits: 2 })} €`;
        const buena = d.precio === mejor;
        return `<tr class="${buena ? "mejor-precio" : ""}"><td>${MESES[d.mes]}</td><td>${d.tienda}</td><td><span class="via" aria-hidden="true"><i style="left:${((d.precio - 0.8) / 0.3) * 100}%"></i></span></td><td class="num">${buena ? `<b>${euros}</b><span class="oculto">, el mejor precio</span>` : euros}</td></tr>`;
      })
      .join("");
  };
  /* The card a name gets by itself, as it is written. */
  const probarNombre = () => {
    const nombre = $("#s-nuevo").value.trim() || "Otro lugar";
    const elegido = $("#s-palo").value || undefined;
    const l = {
      id: "prueba",
      nombre,
      ...L.carta(nombre, elegido, new Set(L.usadas)),
    };
    $("#s-carta").innerHTML = marco(
      l,
      L.PALOS[l.palo].guarda,
      '<p class="suave">Así se verá en toda la aplicación.</p>',
      3,
    );
  };
  const hoja = () => {
    $("#palos").innerHTML = Object.entries(L.PALOS)
      .map(([palo, { nombre, roturas, guarda }]) => {
        const suyos = L.raices.map(L.de).filter((l) => l.palo === palo);
        const linea = {
          comodin: "Línea picada",
          blanca: "Sin línea",
        };
        const cortes =
          linea[palo] ??
          ["Línea entera", "1 corte", "2 cortes", "3 cortes"][roturas];
        return `<section class="marco" data-palo="${palo}" aria-label="${nombre}">${pinta({ palo })}<div class="dentro"><header><h3>${guarda}</h3><p>${nombre}. ${cortes}</p></header><ul>${suyos.map((l) => `<li>${simbolo(l)}${seguro(l.nombre)}</li>`).join("")}</ul></div>${pinta({ palo }, "pie")}</section>`;
      })
      .join("");
    $("#en-linea").innerHTML = ["despensa", "armario", "cajon", "pueblo", ""]
      .map(deLugar)
      .join("");
    probarNombre();
    $("#s-lugar").innerHTML = opcionesDeLugar("cajon");
    $("#iconos").innerHTML = Object.keys(ICONOS)
      .map((n) => `<li>${icono(n)}${NOMBRES[n]}</li>`)
      .join("");
    $("#marca-app").innerHTML = marca("app") + marca("app peq");
    $("#muestra-aviso").innerHTML =
      `<div class="barra-aviso"><p>Has añadido 1 litro de «Leche entera». Ahora hay 3 litros.</p><button type="button">Deshacer</button><button type="button" aria-label="Cerrar el aviso">${icono("cerrar")}</button></div>`;
    $("#muestra-paso").innerHTML = paso(producto("leche"));
    $("#muestra-fila").innerHTML = filaMovil(producto("espinacas"));
    grafica();
    paleta();
  };
  const NOMBRES = {
    inicio: "Inicio",
    compra: "Compra",
    inventario: "Inventario",
    tickets: "Tickets",
    cocina: "Cocina",
    mas: "Añadir",
    menos: "Usar",
    buscar: "Buscar",
    escanear: "Escanear",
    hecho: "Hecho",
    abajo: "Desplegar",
    atras: "Volver",
    foto: "Foto",
    corregir: "Corregir",
    ajustes: "Configuración",
    aviso: "Error",
    cargando: "Cargando",
    cerrar: "Cerrar",
    mazo: "Otros lugares",
  };

  /* ---- Appearance ----------------------------------------------------------- */

  const { sistema: S } = Ajustes;
  const apariencia = (donde) => {
    const opcion = (que, id, texto, extra = "", letra = "") =>
      `<label class="opcion-marca" ${letra}><input type="radio" name="${donde}-${que}" data-ajuste="${que}" value="${id}">${texto}${extra}</label>`;
    const grupo = (que, titulo, dentro) =>
      `<fieldset class="${que}"><legend class="rotulo">${titulo}</legend>${dentro}</fieldset>`;
    return (
      grupo(
        "tema",
        "Tema",
        `<div class="temas">${opcion("tema", "sistema", "Dispositivo")}${opcion("tema", "light", "Claro")}${opcion("tema", "dark", "Oscuro")}</div>`,
      ) +
      grupo(
        "paleta",
        "Paleta",
        S.paletas
          .map((p) =>
            opcion(
              "paleta",
              p.id,
              p.nombre,
              `<span class="muestras" aria-hidden="true">${p.muestra.map((c) => `<i style="background:${c}"></i>`).join("")}</span>`,
            ),
          )
          .join(""),
      ) +
      grupo(
        "tipografia",
        "Tipografía",
        S.tipografias
          .map((t) =>
            opcion(
              "tipografia",
              t.id,
              `<span class="en-su-letra">${t.nombre}</span>`,
              "",
              `data-tipografia="${t.id}"`,
            ),
          )
          .join(""),
      )
    );
  };
  const medirLetra = () => {
    for (const li of $$(".escala li")) {
      const { fontSize, fontWeight } = getComputedStyle(li.firstElementChild);
      const nota = li.lastElementChild;
      nota.dataset.papel ??= nota.textContent.trim();
      nota.textContent = `${nota.dataset.papel}, ${Math.round(Number.parseFloat(fontSize))} px, peso ${fontWeight}`;
    }
  };
  const alAjustar = () => {
    medirLetra();
    for (const r of $$("[data-ajuste]"))
      r.checked = Ajustes.estado[r.dataset.ajuste] === r.value;
    paleta();
  };

  /* ---- Navigation ----------------------------------------------------------------- */

  const TITULOS = {
    inicio: "Inicio",
    inventario: "Inventario",
    compra: "Compra",
    ticket: "Revisar ticket",
    cocina: "Cocina",
    sistema: "Baraja",
  };
  const ir = (mueveFoco) => {
    const hash = location.hash.slice(1);
    const cual = hash in TITULOS ? hash : "inicio";
    for (const s of $$(".pantalla")) s.hidden = s.id !== `p-${cual}`;
    if (cual === "compra") {
      recoger();
      compra();
    }
    /* The one primary action of the screen, always in the same place. */
    const accion = $(".accion");
    const antes = accion.firstElementChild;
    if (antes) $(`#p-${antes.dataset.pantalla} .muelle`).append(antes);
    const suya = $(`#p-${cual} .muelle .principal`);
    if (suya) {
      suya.dataset.pantalla = cual;
      accion.append(suya);
    }
    for (const a of $$(".navegacion a, #menu-cuenta a"))
      if (a.hash === `#${cual}`) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    document.title = `${TITULOS[cual]} | Stoky`;
    $("#menu-cuenta").hidePopover();
    scrollTo(0, 0);
    if (mueveFoco) $(`#p-${cual} h1`).focus({ preventScroll: true });
    marcarLugar();
  };

  /* Which place is under the fan while the list scrolls. */
  const marcarLugar = () => {
    const marcos = $$("#lugares .marco");
    const aqui =
      marcos.findLast((m) => m.getBoundingClientRect().top < 200) ?? marcos[0];
    const suya = (b) => b.dataset.id === aqui?.dataset.lugar;
    const guardada = $$(".abanico .de-mas").some(suya);
    for (const b of $$(".abanico button"))
      if (suya(b) || (guardada && b.matches(".los-otros")))
        b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
  };

  const cambiarVista = (seccion, n) => {
    vista[seccion] = n;
    $$(`[data-vistas="${seccion}"] button`).forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === n)),
    );
    $$(`[data-vistas="${seccion}"] button`)[n].classList.add("recien");
    $$(`#p-${seccion} [data-vista]`).forEach((v) => {
      v.hidden = Number(v.dataset.vista) !== n;
    });
  };

  /* ---- Actions ------------------------------------------------------------------------ */

  let sentido = 1;
  const abrirCantidad = (signo) => {
    sentido = signo;
    $("#cantidad-titulo").textContent =
      signo > 0 ? "Añadir stock" : "Apuntar consumo";
    $("#cantidad-enviar").textContent =
      signo > 0 ? "Añadir stock" : "Apuntar consumo";
    $("#c-rotulo").textContent = signo > 0 ? "Cantidad" : "Cantidad usada";
    $("#c-producto").innerHTML = [...D.productos]
      .filter((p) => signo > 0 || p.stock > 0)
      .sort(ORDEN.az)
      .map((p) => `<option value="${p.id}">${p.nombre}</option>`)
      .join("");
    $("#c-cantidad").value = "1";
    fallo($("#c-cantidad"), "");
    pistaCantidad();
    $("#cantidad").showModal();
  };
  const pistaCantidad = () => {
    const p = producto($("#c-producto").value);
    $("#c-pista").textContent =
      `En ${p.unidades}. Ahora mismo hay ${cantidad(p)} en casa.`;
  };
  /* Says which field, what is wrong and what to write, and goes there. */
  const fallo = (campo, texto) => {
    const id = `${campo.id}-error`;
    let nota = document.getElementById(id);
    if (!nota) {
      if (!texto) return;
      nota = document.createElement("p");
      nota.className = "error";
      nota.id = id;
      campo.after(nota);
      const pistas = campo.getAttribute("aria-describedby") ?? "";
      campo.setAttribute("aria-describedby", `${id} ${pistas}`.trim());
    }
    nota.hidden = !texto;
    nota.innerHTML = texto ? `${icono("aviso")}<span>${texto}</span>` : "";
    campo.setAttribute("aria-invalid", String(Boolean(texto)));
  };
  /* Every field at once, and the hand on the first one that is wrong. */
  const revisar = (f, reglas) => {
    for (const [campo, texto] of reglas) fallo(campo, texto);
    const mal = $('[aria-invalid="true"]', f);
    mal?.focus();
    return !mal;
  };
  const sinNombre = (campo) =>
    campo.value.trim()
      ? ""
      : "Falta el nombre. Escribe cómo llamáis a este producto, por ejemplo: Servilletas.";

  const dondeFicha = () => {
    $("#f-carta").innerHTML = deLugar($("#f-lugar").value);
  };

  const HACER = {
    cortar: () => reanimar($("#palos"), "corta"),
    sumar: (id) => mover(producto(id), 1),
    usar: (id) => mover(producto(id), -Math.min(1, producto(id).stock)),
    gastar: (id) => mover(producto(id), -Math.min(1, producto(id).stock)),
    anadir: () => abrirCantidad(1),
    consumir: () => abrirCantidad(-1),
    escanear: () => {
      $("#codigo").value = "";
      fallo($("#codigo"), "");
      $("#escaner").showModal();
    },
    "ver-foto": () => $("#foto").showModal(),
    "cerrar-dialogo": (_, el) => el.closest("dialog").close(),
    configuracion: () => {
      $("#menu-cuenta").hidePopover();
      avisar("Configuración no está en este prototipo.");
    },
    "quitar-busqueda": () => {
      busqueda = "";
      $("#busca").value = "";
      existencias();
      $("#busca").focus();
    },
    "otros-lugares": () => {
      $("#otros-lugares ul").innerHTML = L.raices
        .map(L.de)
        .map((l) => {
          const n = cuantosHay(l.id);
          return `<li><button type="button" data-hacer="lugar" data-id="${l.id}" data-palo="${l.palo}" ${n ? "" : "disabled"}>${pinta(l)}<span class="cara">${simbolo(l)}<span>${seguro(l.nombre)}</span><small>${productos(n)}</small></span></button></li>`;
        })
        .join("");
      $("#otros-lugares").showModal();
    },
    ficha: (id) => {
      const p = producto(id);
      $("#ficha-titulo").textContent = p.nombre;
      $("#ficha dl").innerHTML = [
        ["Marca", p.marca ?? "Sin marca"],
        ["Categoría", p.categoria],
        ["En casa", cantidad(p)],
        ["Mínimo", p.minimo === null ? "Sin mínimo" : cantidad(p, p.minimo)],
        ["Caducidad", caducidad(p.caducaEn)],
      ]
        .map(([que, cual]) => `<dt>${que}</dt><dd>${cual}</dd>`)
        .join("");
      $("#f-lugar").innerHTML = opcionesDeLugar(p.lugar);
      $("#ficha form").dataset.id = id;
      dondeFicha();
      $("#ficha").showModal();
    },
    lugar: (id) => {
      $("#otros-lugares").close();
      const m = $(`#lugares [data-lugar="${id}"]`);
      /* Straight there: the movement worth seeing is the line breaking. */
      m.scrollIntoView();
      reanimar(m, "corta");
      /* And the keyboard goes too, or it would still have every row to cross. */
      const titulo = $("h2", m);
      titulo.tabIndex = -1;
      titulo.focus({ preventScroll: true });
    },
    recoger: () => {
      const van = D.lista.items.filter((i) => i.comprado && !i.carro);
      recoger();
      compra();
      for (const { id } of van)
        $(`#en-carro [data-id="${id}"]`).closest("li").classList.add("recien");
      enfocar($("#p-compra h2"));
    },
    "a-la-lista": (id) => {
      const p = producto(id);
      const antes = D.lista.items.map((i) => ({ ...i }));
      const ya = D.lista.items.find((i) => i.id === id);
      if (ya) ya.comprado = false;
      else
        D.lista.items.push({
          id,
          nombre: p.nombre,
          cantidad: cantidad(p, p.minimo - p.stock),
          tienda: null,
          casa: `En casa: ${num(p.stock)} de ${cantidad(p, p.minimo)}`,
          mejor: null,
          comprado: false,
        });
      pintar();
      avisar(`«${p.nombre}» está en la lista.`, () => {
        D.lista.items = antes;
        pintar();
      });
    },
    corregir: (id) => {
      const l = lineas[id];
      l.editando = !l.editando;
      olvidar(id);
      ticket();
      (l.editando
        ? $(`#ln-${id}`)
        : $(`[data-hacer="corregir"][data-id="${id}"]`)
      ).focus();
    },
    "anadir-ticket": () => {
      anadido = true;
      ticket();
      $("#p-ticket h1").focus();
      avisar("Ticket añadido al inventario.", () => {
        anadido = false;
        ticket();
      });
    },
    deshacer: () => {
      const { hacer, texto, origen: donde } = deshacer;
      hacer();
      avisar(`Deshecho: ${minuscula(texto)}`);
      volverAlOrigen(donde);
    },
    "cerrar-aviso": () => {
      avisar("");
      volverAlOrigen(origen);
    },
  };
  const NO_ES_ORIGEN = /^(deshacer|cerrar-aviso|cerrar-dialogo)$/;
  const recordar = ({ hacer, id }, dentro = "") => {
    if (NO_ES_ORIGEN.test(hacer)) return;
    origen = `[data-hacer="${hacer}"]${id === undefined ? "" : `[data-id="${id}"]`}${dentro}`;
  };
  /* A hand that trembles taps twice, and by then another button may have moved
     under it: the second tap only counts on the same one. */
  let ultimo = { cual: "", a: -Infinity, x: 0, y: 0 };
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const { hacer, id } = b.dataset.hacer
        ? b.dataset
        : (b.form?.dataset ?? b.dataset);
      const toque = {
        cual: `${hacer} ${id}`,
        a: e.timeStamp,
        x: e.clientX,
        y: e.clientY,
      };
      const sitio = Math.hypot(toque.x - ultimo.x, toque.y - ultimo.y);
      if (
        toque.a - ultimo.a < 400 &&
        toque.cual !== ultimo.cual &&
        /* A click of the keyboard has no place: there it is always the same. */
        (e.detail === 0 || sitio < 40)
      ) {
        ultimo.a = toque.a;
        e.preventDefault();
        e.stopPropagation();
      } else ultimo = toque;
    },
    true,
  );
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") ultimo.a = -Infinity;
    /* And a key held down is one press, not one for each egg in the box. */
    if (e.repeat && e.key === "Enter" && e.target.closest("button"))
      e.preventDefault();
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button[data-hacer]");
    if (el) {
      recordar(el.dataset);
      HACER[el.dataset.hacer]?.(el.dataset.id, el);
    }
    const v = e.target.closest("[data-vistas] button");
    if (v)
      cambiarVista(
        v.parentElement.dataset.vistas,
        [...v.parentElement.children].indexOf(v),
      );
  });

  document.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() !== "z" || !(e.ctrlKey || e.metaKey) || e.shiftKey)
      return;
    /* In a field it undoes the writing, as everywhere. */
    if (!deshacer || e.target.closest("dialog, .entrada")) return;
    e.preventDefault();
    HACER.deshacer();
  });

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.hacer === "marcar") {
      const item = D.lista.items.find((i) => i.id === el.dataset.id);
      recordar(el.dataset);
      item.comprado = el.checked;
      pintar();
      avisar(
        item.comprado
          ? `«${item.nombre}» está en el carro.`
          : `«${item.nombre}» vuelve a la lista.`,
        () => {
          item.comprado = !item.comprado;
          pintar();
        },
      );
    }
    if (el.id === "orden") {
      orden = el.value;
      existencias();
    }
    if (el.dataset.ajuste) Ajustes.aplicar({ [el.dataset.ajuste]: el.value });
    if (el.id === "c-producto") pistaCantidad();
    if (el.id === "f-lugar") dondeFicha();
  });
  $("#p-ticket").addEventListener("input", ({ target: c }) =>
    escrito.set(c.type === "radio" ? c.name : c.id, c.value),
  );
  $("#s-nuevo").addEventListener("input", probarNombre);
  $("#s-palo").addEventListener("change", probarNombre);
  $("#busca").addEventListener("input", (e) => {
    busqueda = e.target.value;
    existencias();
  });

  /* Puts a line as it was, whatever was done to it. */
  const cambiarLinea = (l, cambios, texto) => {
    const antes = {
      producto: undefined,
      lugar: undefined,
      ...l,
      editando: false,
    };
    Object.assign(l, cambios);
    ticket();
    avisar(texto, () => {
      Object.assign(l, antes);
      ticket();
    });
  };
  const resolver = (f, l, nombre, lugar) => {
    recordar(f.dataset, " :is(input, button)");
    cambiarLinea(
      l,
      { estado: "confirmado", producto: nombre, lugar },
      `Confirmado: ${nombre}.`,
    );
    /* On to the next one that is waiting, or to the button that ends the job. */
    enfocar($("#pendientes h3") ?? $("#anadir-ticket"));
  };
  document.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const datos = new FormData(f);
    const l = lineas[f.dataset.id];
    if (f.dataset.hacer === "elegir") resolver(f, l, datos.get(`c${l.i}`));
    if (f.dataset.hacer === "crear") {
      const { nombre } = f.elements;
      if (revisar(f, [[nombre, sinNombre(nombre)]]))
        resolver(f, l, nombre.value.trim(), datos.get("lugar"));
    }
    if (f.dataset.hacer === "guardar-linea") {
      const { nombre, precio } = f.elements;
      const importe = /^(\d+)(?:[.,](\d{1,2}))?\s*€?$/.exec(
        precio.value.trim(),
      );
      const bien = revisar(f, [
        [nombre, sinNombre(nombre)],
        [
          precio,
          importe || !precio.value.trim()
            ? ""
            : "Esto no es un importe. Escribe solo números, por ejemplo: 1,30. Si no se lee, déjalo vacío.",
        ],
      ]);
      if (!bien) return;
      const corregir = `[data-hacer="corregir"][data-id="${l.i}"]`;
      origen = corregir;
      olvidar(l.i);
      cambiarLinea(
        l,
        {
          nombre: nombre.value.trim(),
          precio: importe
            ? `${importe[1]},${(importe[2] ?? "").padEnd(2, "0")} €`
            : SIN_IMPORTE,
          editando: false,
        },
        `Línea corregida: ${nombre.value.trim()}.`,
      );
      $(corregir).focus();
    }
    if (f.dataset.hacer === "cantidad") {
      const p = producto($("#c-producto").value);
      const campo = $("#c-cantidad");
      const n = Number(campo.value.replace(",", "."));
      const texto = !(n > 0)
        ? "Escribe una cantidad mayor que cero, por ejemplo: 2 o 0,5."
        : sentido < 0 && n > p.stock
          ? `No hay tanto: quedan ${cantidad(p)}. Escribe esa cantidad o menos.`
          : "";
      if (!revisar(f, [[campo, texto]])) return;
      f.closest("dialog").close();
      mover(p, sentido * n);
    }
    if (f.dataset.hacer === "mudar") {
      const p = producto(f.dataset.id);
      const antes = p.lugar;
      p.lugar = $("#f-lugar").value;
      f.closest("dialog").close();
      if (p.lugar === antes) return;
      pintar();
      avisar(
        `«${p.nombre}» se guarda ahora en: ${minuscula(L.camino(p.lugar))}.`,
        () => {
          p.lugar = antes;
          pintar();
        },
      );
    }
    if (f.dataset.hacer === "codigo") {
      const campo = $("#codigo");
      const codigo = campo.value.replace(/\s/g, "");
      revisar(f, [
        [
          campo,
          !codigo
            ? "Falta el código. Escribe los números que hay debajo de las barras."
            : /\D/.test(codigo)
              ? "Un código de barras solo tiene números. Quita las letras y los signos."
              : "No tenemos ese código en tu casa. Comprueba los números, o cancela y busca el producto por su nombre en Inventario.",
        ],
      ]);
    }
  });

  /* Played once: coming back to a screen must not play it again. */
  document.addEventListener("animationend", (e) => {
    e.target.closest(".corta")?.classList.remove("corta");
    e.target.classList.remove("recien", "llega");
    delete e.target.dataset.cambio;
  });

  addEventListener("hashchange", () => ir(true));
  $(".salto").addEventListener("click", (e) => {
    e.preventDefault();
    $(".pantalla:not([hidden]) h1").focus();
  });

  /* On a desktop, and in a window too short to spare a corner, the account
     belongs to the bar. */
  const corta = matchMedia(CORTA);
  let eraAncha = null;
  /* What stays put is measured, never guessed: large text makes it taller. The
     page ends above it, and what takes the focus stops clear of it. */
  const medir = () => {
    const raiz = document.documentElement;
    const donde = anchura() >= 64 || corta.matches ? ".navegacion" : "aside";
    if (!$(".cuenta").parentElement.matches(donde))
      $(donde).append($(".cuenta"));
    /* A landmark with nothing in it is not announced. */
    const vacio = donde !== "aside";
    $("aside").ariaLabel = vacio ? null : "Tu cuenta";
    $("aside").role = vacio ? "none" : null;
    if (eraAncha !== esAncha()) {
      eraAncha = esAncha();
      existencias();
    }
    const alto = (sel, posicion, cuenta = true) => {
      const el = $(sel);
      return cuenta && getComputedStyle(el).position === posicion
        ? el.offsetHeight
        : 0;
    };
    const medidas = {
      pie: alto(".navegacion", "fixed"),
      mano: alto(".abanico", "fixed"),
      aviso: alto("#aviso", "fixed", Boolean($("#aviso p").textContent)),
      techo:
        anchura() >= 64
          ? alto(".navegacion", "sticky")
          : alto(".abanico", "sticky"),
    };
    for (const [que, px] of Object.entries(medidas))
      raiz.style.setProperty(`--${que}`, `${px}px`);
  };
  const medidor = new ResizeObserver(medir);
  for (const sel of [".navegacion", ".abanico", "#aviso", ".regla"])
    medidor.observe($(sel));
  addEventListener("resize", medir);
  addEventListener("scroll", marcarLugar, { passive: true });
  document.addEventListener("ajustes", alAjustar);

  /* ---- Start ----------------------------------------------------------------------------- */

  for (const el of $$("[data-ico]"))
    el.outerHTML = icono(el.dataset.ico, el.className);
  $(".marca").innerHTML = `${marca()}<span>Stoky</span>`;
  /* In the hand, the ones the household wants there; the rest, one press away.
     A house with four places or fewer holds them all. */
  const caben = L.raices.length <= 4;
  const enMano = (l) => caben || l.aMano;
  const otros = L.raices.map(L.de).filter((l) => !enMano(l)).length;
  $(".abanico").innerHTML =
    L.raices
      .map(L.de)
      .map(
        (l) =>
          `<button type="button" class="${enMano(l) ? "" : "de-mas"}" data-hacer="lugar" data-id="${l.id}" data-palo="${l.palo}">${pinta(l)}<span class="cara">${simbolo(l)}<span>${seguro(l.nombre)}</span><small></small></span></button>`,
      )
      .join("") +
    (otros
      ? `<button type="button" class="los-otros" data-hacer="otros-lugares" aria-haspopup="dialog"><span class="cara">${icono("mazo")}<span>Otros ${otros}<span class="oculto"> lugares</span></span></span></button>`
      : "");
  $("#lineas-foto").innerHTML = D.ticket.lineas
    .map((l) => `<li><span>${l.leido}</span><span>${l.precio}</span></li>`)
    .join("");
  recoger();
  pintar();
  for (const c of $$("[data-apariencia]"))
    c.innerHTML = apariencia(c.dataset.apariencia);
  hoja();
  alAjustar();
  ir(false);
  medir();
})();
