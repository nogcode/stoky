/* Las jugadas: dices qué estás haciendo, la app reparte solo eso y, cuando
   terminas, te cuenta lo hecho y propone lo que suele venir. */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const C = window.COMUN;
  const s = P.seguro;
  const $ = (q) => document.querySelector(q);
  const dato = new URLSearchParams(location.search);
  /* Como P.poner, y además: un precio no se separa de su € y, si la página se
     rehace mientras se escribe, el cursor sigue donde estaba. */
  const poner = (el, html) => {
    const f = document.activeElement;
    const cursor =
      f.type === "text" && el.contains(f)
        ? [f.id, f.selectionStart, f.selectionEnd]
        : null;
    P.poner(el, html.replace(/(\d) €/g, "$1\u00a0€"));
    if (cursor)
      document
        .getElementById(cursor[0])
        ?.setSelectionRange(cursor[1], cursor[2]);
  };

  /* ---- Lo hecho ------------------------------------------------------------
     Cada cambio, con la jugada en la que se hizo. Se deshace del último hacia
     atrás, y un gesto que cambia varias cosas se deshace entero. */
  const registro = [];
  let existencias = B.estado().casa;
  let lote = 0;
  let enLote = false;
  const vivos = (jugada) =>
    registro.filter((r) => r.en === jugada && !r.cerrado);

  /* ---- Dónde se está ------------------------------------------------------- */
  const ruta = () => {
    const [que = "", sub = "", id = ""] = decodeURIComponent(
      location.hash.slice(1),
    ).split("/");
    return { que, sub, id };
  };
  /* Lo que cada página recuerda mientras no se sale de ella hacia adelante. */
  const paginas = new Map();
  const nueva = () => ({
    orden: {},
    alturas: new Map(),
    y: 0,
    foco: "",
    previo: registro.at(-1) ?? null,
  });
  let aqui = location.hash;
  let pagina = nueva();
  paginas.set(aqui, pagina);
  let indice = history.state?.i ?? 0;
  history.replaceState({ i: indice }, "");

  let capa = null; // "buscar" | "apuntar": lo abierto al pie
  let abrio = null; // qué botón la abrió, para devolverle el foco
  let corrigiendo = null; // la línea del ticket que se está corrigiendo
  const borrador = { apuntar: "", buscar: "" };
  let apuntado = []; // lo apuntado desde que se abrió el campo
  let loteCarro = 0;
  let ultimoToque = null; // el último toque con el dedo o el ratón
  let escudo = null; // el que ha cambiado de página
  let busca = "";
  let grande = null;

  /* ---- La hora ------------------------------------------------------------- */
  const HORA = Number(dato.get("hora") ?? B.hoy.hora.split(":")[0]);
  const [MOMENTO, LA_DE_AHORA] =
    HORA >= 5 && HORA < 11
      ? ["hora de desayunar", "gastado"]
      : HORA >= 11 && HORA < 16
        ? ["hora de comer", "cocinar"]
        : HORA >= 16 && HORA < 19
          ? ["buena hora para la compra", "compra"]
          : ["hora de cenar", "cocinar"];
  const FECHA = `${B.hoy.diaSemana[0].toUpperCase()}${B.hoy.diaSemana.slice(1)} ${B.hoy.dia} de ${B.hoy.mes}, ${dato.has("hora") ? `${HORA}:00` : B.hoy.hora}`;

  /* ---- Las jugadas --------------------------------------------------------- */
  const minusculas = (ps) => ps.map((p) => p.nombre.toLowerCase()).join(", ");
  const porComprar = () => B.lista().filter((i) => !i.marcado);
  /* En el carro y todavía sin guardar en casa. */
  const enCarro = () =>
    B.lista().filter(
      (i) =>
        i.marcado &&
        B.producto(i.id) &&
        !registro.some((r) => r.que === "guardar" && r.id === i.id),
    );
  const caducados = () =>
    B.productos().filter(
      (p) => p.stock > 0 && p.caducaEn !== null && p.caducaEn < 0,
    );
  const cosas = (n) => `${n} ${n === 1 ? "cosa" : "cosas"}`;
  const aMedias = (jugada) => {
    const n = vivos(jugada).length;
    return n ? `A medias: ${cosas(n)} sin terminar` : "";
  };
  const lineas = (filas) =>
    filas.length
      ? `<ul class="mirada">${filas.map(([a, b]) => `<li><span>${s(a)}</span><span>${s(b)}</span></li>`).join("")}</ul>`
      : "";

  /* id, dibujo, la frase, la cifra de la esquina, lo que se dice debajo, lo que
     se ve en la carta cuando hay sitio, lo que está a medias. */
  const JUGADAS = [
    {
      id: "cocinar",
      dibujo: "olla",
      frase: "Voy a cocinar",
      cifra: () => B.urgentes().length,
      nota: () => `Gasta antes: ${minusculas(B.urgentes().slice(0, 3))}`,
      vista: () =>
        lineas(
          B.urgentes()
            .slice(0, 6)
            .map((p) => [p.nombre, B.caducidad(p)]),
        ),
      medias: () => aMedias("cocinar"),
    },
    {
      id: "gastado",
      dibujo: "menos",
      frase: "He gastado algo",
      cifra: () => "",
      nota: () => "Descontarlo con un toque",
      vista: () =>
        lineas(
          B.urgentes()
            .slice(0, 6)
            .map((p) => [p.nombre, B.cantidad(p)]),
        ),
      medias: () => aMedias("gastado"),
    },
    {
      id: "compra",
      dibujo: "cesta",
      frase: "Estoy comprando",
      cifra: () => porComprar().length,
      nota: () => `${cosas(porComprar().length)} por comprar`,
      vista: () =>
        lineas(
          porComprar()
            .slice(0, 6)
            .map((i) => [i.nombre, i.cantidad]),
        ),
      medias: () =>
        enCarro().length
          ? `A medias: ${cosas(enCarro().length)} en el carro`
          : "",
    },
    {
      id: "traigo",
      dibujo: "mas",
      frase: "Traigo la compra",
      cifra: () => enCarro().length || "",
      nota: () => "Con ticket o sin él",
      vista: () =>
        lineas(
          enCarro()
            .slice(0, 5)
            .map((i) => [i.nombre, i.cantidad]),
        ),
      medias: () =>
        B.ticket.guardado
          ? aMedias("traigo")
          : B.ticket.pendientes
            ? `A medias: el ticket, ${B.ticket.pendientes} líneas por revisar`
            : "A medias: el ticket, sin guardar",
    },
    {
      id: "apuntar",
      dibujo: "lapiz",
      frase: "Apuntar para comprar",
      cifra: () => B.faltan().length,
      nota: () => `${cosas(B.faltan().length)} se están acabando`,
      vista: () =>
        lineas(
          B.faltan()
            .slice(0, 6)
            .map((p) => [p.nombre, B.cantidad(p)]),
        ),
      medias: () => "",
    },
    {
      id: "busco",
      dibujo: "lupa",
      frase: "Busco algo",
      cifra: () => B.lugares.length + C.deMas().length,
      nota: () => "Por nombre, por sitio o por precio",
      vista: () =>
        `<ul class="sitios-mini">${B.lugares.map((l) => `<li data-palo="${l.palo}">${P.pinta(l.id)}<span>${l.nombre}</span></li>`).join("")}</ul>${C.deMas().length ? `<p class="mas">Y ${C.deMas().length} sitios más.</p>` : ""}`,
      medias: () => "",
    },
    ...(dato.has("ocho")
      ? [
          {
            id: "tirar",
            dibujo: "equis",
            frase: "Tiro algo a la basura",
            cifra: () => caducados().length,
            nota: () => "Lo que ya ha caducado",
            vista: () =>
              lineas(caducados().map((p) => [p.nombre, B.caducidad(p)])),
            medias: () => aMedias("tirar"),
          },
        ]
      : []),
    {
      id: "casa",
      dibujo: "persona",
      frase: "Mi casa y mi cuenta",
      cifra: () => "",
      nota: () => "Aspecto, quién vive aquí, contraseña",
      vista: () =>
        lineas([
          ["Noel", "administra"],
          ["Marta", "puede todo"],
          ["Leo", "ver y apuntar"],
        ]),
      medias: () => "",
    },
  ];
  const jugadaDe = (id) => JUGADAS.find((j) => j.id === id);

  /* Las cartas: en el móvil una lista, en ancho la mano extendida sobre la mesa.
     La carta entera se toca; lo que se oye de su enlace es la frase. */
  const cartas = (actual, { amplia = false } = {}) =>
    `<ul class="jugadas ${amplia ? "mano" : ""}">${JUGADAS.map((j) => {
      const urge =
        j.id === "cocinar" && B.urgentes().some((p) => p.caducaEn <= 0);
      const ahora = j.id === LA_DE_AHORA;
      const medias = j.medias();
      const cifra = j.cifra();
      const pie = [
        ["nota", j.nota()],
        ["medias", medias],
      ].filter(([, t]) => t);
      return `<li class="jugada ${urge ? "dorso" : ""} ${ahora ? "ahora" : ""}" data-carta="${j.id}" ${j.id === "cocinar" ? 'data-fin="comer"' : ""}><div class="marco-j">${cifra !== "" ? `<span class="cifra" aria-hidden="true">${cifra}</span>` : ""}<a href="#${j.id}" aria-describedby="n-${j.id}" ${actual === j.id ? 'aria-current="page"' : ""}>${P.icono(j.dibujo)}<b>${j.frase}</b></a><p id="n-${j.id}">${ahora ? `<strong>A esta hora.</strong> ` : ""}${pie.map(([c, t]) => `<span class="${c}">${s(t)}.</span>`).join(" ")}</p>${amplia ? j.vista() : ""}</div></li>`;
    }).join("")}</ul>`;

  /* ---- Lo que toda fila sabe decir ----------------------------------------- */
  const ultimo = () => registro.at(-1);
  const botonDeshacer = (de) =>
    `<button type="button" class="boton llano" data-deshacer data-id="${de}" aria-label="Deshacer: ${s(ultimo().texto)}">${P.icono("deshacer")}Deshacer</button>`;

  /* «Hecho», en la propia fila: lo que esta mano ha cambiado de este producto. */
  const hecho = (id, clave = id) => {
    const mios = vivos(ruta().que).filter(
      (r) => r.id === id && r.que !== "marcar",
    );
    if (!mios.length) return "";
    const p = B.producto(id);
    const suma = (signo) =>
      Math.round(
        mios
          .filter((r) => Math.sign(r.delta) === signo)
          .reduce((n, r) => n + Math.abs(r.delta), 0) * 100,
      ) / 100;
    const frases = [
      suma(-1) && p ? `gastado ${B.cantidad(p, suma(-1))}` : "",
      suma(1) && p ? `guardado ${B.cantidad(p, suma(1))}` : "",
      mios.some((r) => r.que === "apuntar") ? "apuntado en la lista" : "",
      mios.some((r) => r.que === "mover") ? "cambiado de sitio" : "",
    ].filter(Boolean);
    return `<div class="hecho">${P.icono("hecho")}<p>Hecho: ${frases.join(", ")}.</p>${mios.includes(ultimo()) ? botonDeshacer(clave) : ""}</div>`;
  };

  const deshacerSi = (prueba, clave) =>
    ultimo() && prueba(ultimo())
      ? `<div class="vuelta">${botonDeshacer(clave)}</div>`
      : "";

  const apuntada = (p) => B.lista().some((i) => i.id === p.id && !i.marcado);
  const aLaLista = (p) =>
    apuntada(p)
      ? '<p class="estado bien">Ya en la lista</p>'
      : `<button type="button" class="boton" data-hacer="apuntar" data-id="${p.id}" aria-label="A la lista: «${s(p.nombre)}»">A la lista</button>`;

  const verbo = (p, que, texto) => {
    const usar = que === "usar";
    const no = usar && p.stock <= 0;
    const n = B.cantidad(p, usar ? Math.min(1, p.stock || 1) : 1);
    return `<button type="button" class="boton" data-hacer="${que}" ${no ? 'aria-disabled="true"' : ""} data-id="${p.id}" aria-label="${texto} ${n} de «${s(p.nombre)}»">${texto} ${n}</button>`;
  };

  const marcaFin = (p) =>
    p.id === "detergente" ? 'data-fin="detergente"' : "";
  /* La fila con el nombre, sus datos y los botones que le ponga cada jugada. */
  const fila = (p, botones, { conLugar = true, clave = p.id, mas = "" } = {}) =>
    `<li class="fila ${p.caducaEn !== null && p.caducaEn <= 0 && p.stock > 0 ? "dorso" : ""}" data-k="${clave}" ${marcaFin(p)}><div class="quien" data-alto="q-${clave}"><h3><a class="nombre" href="#busco/p/${p.id}">${s(p.nombre)}</a></h3><p class="suave">${[p.marca, B.cantidad(p)].filter(Boolean).map(s).join(". ")}</p><div class="datos">${conLugar ? P.lugar(p.lugar) : ""}${B.situacion(p) === "bien" ? "" : P.deStock(p)}${p.stock > 0 && p.caducaEn !== null ? P.deCaducidad(p) : ""}</div></div><div class="verbo">${botones}</div>${mas}${hecho(p.id, clave)}</li>`;
  const filaDoble = (p, opciones) =>
    fila(p, verbo(p, "usar", "Gasté") + verbo(p, "guardar", "Traje"), opciones);

  /* La fila que es un botón: un toque, una unidad. Lo que pase después se dice
     debajo; bajo el dedo sigue estando lo mismo. */
  const toque = (p, que) => {
    const usar = que === "usar";
    const no = usar && p.stock <= 0;
    const vacia = no && !vivos(ruta().que).some((r) => r.id === p.id);
    const cuanto = B.cantidad(p, usar ? Math.min(1, p.stock || 1) : 1);
    const texto = no ? "No queda" : `${usar ? "Gasté" : "Traje"} ${cuanto}`;
    const cara = `<span><b>${s(p.nombre)}</b>${P.oido(". ")}<small>${B.cantidad(p)}</small></span><span class="cuanto">${texto}</span>`;
    const boton = vacia
      ? `<div class="toque">${cara}</div>`
      : `<button type="button" class="toque ${p.caducaEn !== null && p.caducaEn <= 0 && p.stock > 0 ? "dorso" : ""}" data-alto="t-${p.id}" data-${usar ? "usa" : "trae"}="${p.id}" data-hacer="${que}" ${no ? 'aria-disabled="true"' : ""} data-id="${p.id}">${cara}</button>`;
    return `<li data-k="${p.id}" ${marcaFin(p)}>${boton}${no ? `<div class="falta">${aLaLista(p)}</div>` : ""}${hecho(p.id)}</li>`;
  };

  /* El orden se decide al entrar: nada cambia de sitio bajo el dedo. Lo que
     llega después va al final, y lo que se deshace desaparece. */
  const fijo = (nombre, ids) => {
    const orden = (pagina.orden[nombre] ??= ids);
    return orden;
  };
  const productos = (nombre, ids) =>
    fijo(nombre, ids)
      .map((id) => B.producto(id))
      .filter(Boolean);
  const idsDe = (ps) => ps.map((p) => p.id);

  /* ---- Lo que reparte cada jugada ------------------------------------------ */
  const cocinar = () => {
    const { ancho, alto } = C.medidas();
    /* De lejos de entrada solo en una tableta: ancha, alta y sin ser escritorio. */
    const lejos = grande ?? (ancho >= 46 && ancho < 80 && alto >= 34);
    const u = productos("urgentes", idsDe(B.urgentes()));
    return `<div class="botones cabo"><button type="button" class="boton" data-lejos data-id="lejos" aria-pressed="${lejos}">${lejos ? "Letra normal" : "Letra para leer de lejos"}</button></div><section class="${lejos ? "de-lejos" : ""}" aria-labelledby="h-antes"><h2 class="titulo" id="h-antes">Gasta esto antes</h2>${
      u.length
        ? `<ul class="columnas">${u.map((p) => fila(p, verbo(p, "usar", "Gasté"), { mas: p.stock <= 0 ? `<div class="falta">${aLaLista(p)}</div>` : "" })).join("")}</ul>`
        : P.vacio("No hay nada a punto de caducar.")
    }</section>`;
  };

  const gastado = () => {
    const antes = productos("probable", [
      ...new Set([
        ...B.ultimos()
          .filter((h) => h.que === "usar")
          .map((h) => h.id),
        ...idsDe(B.urgentes()),
      ]),
    ]);
    const resto = productos(
      "resto",
      idsDe(B.productos()).filter((id) => !antes.some((p) => p.id === id)),
    );
    return `<div class="reparto"><section><h2 class="titulo">Lo más probable</h2><ul class="toques">${antes.map((p) => toque(p, "usar")).join("")}</ul></section><section><h2 class="titulo">Todo lo demás, de la A a la Z</h2><ul class="toques">${resto.map((p) => toque(p, "usar")).join("")}</ul></section></div>`;
  };

  const compra = () => {
    const lista = B.lista();
    const falta = fijo(
      "falta",
      lista.filter((i) => !i.marcado).map((i) => i.id),
    );
    const carro = fijo(
      "carro",
      lista.filter((i) => i.marcado).map((i) => i.id),
    );
    for (const i of lista)
      if (!falta.includes(i.id) && !carro.includes(i.id)) falta.push(i.id);
    const filas = (ids) =>
      ids
        .map((id) => lista.find((i) => i.id === id))
        .filter(Boolean)
        .map((i) =>
          P.filaCompra(i).replace(
            '<li class="compra">',
            `<li class="compra" data-k="c-${i.id}">`,
          ),
        )
        .join("");
    const hay = lista.filter((i) => i.marcado).length;
    return `<div class="reparto" data-fin="compra"><section><h2 class="titulo">Por comprar <small>${lista.length - hay} sin coger</small></h2>${falta.length ? `<ul>${filas(falta)}</ul>` : P.vacio("No falta nada.")}</section><section><h2 class="titulo">Ya en el carro <small>${hay} en total</small></h2>${carro.length ? `<ul>${filas(carro)}</ul>` : P.vacio("Lo que vayas cogiendo se queda marcado donde está.")}</section></div>`;
  };

  const traigo = (sub) => {
    if (sub === "ticket") return C.ticket(deshacerSi);
    if (sub === "codigo")
      return C.escaner((p) => fila(p, verbo(p, "guardar", "Traje")));
    const carro = productos(
      "carro",
      enCarro().map((i) => i.id),
    );
    const lista = productos(
      "lista",
      idsDe(
        porComprar()
          .map((i) => B.producto(i.id))
          .filter(Boolean),
      ),
    );
    const resto = productos(
      "resto",
      idsDe(B.productos()).filter((id) => !B.lista().some((i) => i.id === id)),
    );
    const t = B.ticket;
    const pendientes = enCarro().length;
    const delCarro = carro.length
      ? `<h2 class="titulo">Lo que cogiste en la tienda</h2><div class="todo" data-k="todo"><button type="button" class="boton lleno" ${pendientes ? "data-carro" : 'aria-disabled="true"'} data-id="todo">${pendientes ? `Guardar las ${pendientes} cosas del carro` : `${P.icono("hecho")}El carro está guardado`}</button>${deshacerSi((r) => r.lote === loteCarro, "todo")}</div><ul class="toques">${carro.map((p) => toque(p, "guardar")).join("")}</ul>`
      : "";
    return `<div class="captura" data-fin="ticket"><div class="dos"><a class="boton lleno" href="#traigo/ticket">${P.icono("foto")}Foto del ticket</a><a class="boton" href="#traigo/codigo">${P.icono("codigo")}Escanear códigos</a></div>${t.guardado ? "" : `<p><a class="boton llano" href="#traigo/ticket">El ticket de ${t.tienda} está a medias</a></p>`}</div><div class="reparto"><section>${delCarro}<h2 class="titulo">Sin ticket: lo de la lista</h2><ul class="toques">${lista.map((p) => toque(p, "guardar")).join("")}</ul></section><section><h2 class="titulo">Otras cosas</h2><ul class="toques">${resto.map((p) => toque(p, "guardar")).join("")}</ul></section></div>`;
  };

  const apuntar = () => {
    const f = productos("faltan", idsDe(B.faltan()));
    return `<div class="reparto"><section><form class="escribir cabo" data-escribir data-hacer="nota" novalidate><div class="campo"><label for="nuevo">Qué hay que comprar</label><input class="entrada" id="nuevo" name="nota" type="text" autocomplete="off" enterkeyhint="done"></div>${P.boton("Apuntar", { clase: "lleno" })}</form>${apuntados()}<div class="cierre"><a class="boton" href="#compra">Ver la lista entera</a></div></section><section><h2 class="titulo">Se está acabando</h2><ul>${f.map((p) => fila(p, aLaLista(p))).join("")}</ul></section></div>`;
  };

  const tirar = () => {
    const ps = productos("caducados", idsDe(caducados()));
    return `<section><h2 class="titulo">Ya ha caducado</h2>${ps.length ? `<ul class="columnas">${ps.map((p) => fila(p, `<button type="button" class="boton" data-tira="${p.id}" data-id="${p.id}" ${p.stock > 0 ? "" : 'aria-disabled="true"'}>${p.stock > 0 ? "Lo he tirado" : "Tirado"}</button>`)).join("")}</ul>` : P.vacio("No hay nada caducado.")}</section>`;
  };

  /* Lo buscado, y siempre la salida de apuntarlo tal como se escribió. */
  const loApuntado = (a) =>
    a.r ? a.r.corto : `«${a.nombre}» ya estaba en la lista.`;
  const tal = (t) => {
    const dicho = t.trim();
    const a = apuntado.findLast((x) => x.dicho === dicho);
    return `<div class="tal"><button type="button" class="boton" data-tal="${s(dicho)}" data-id="tal" ${a ? 'aria-disabled="true"' : ""}>${P.icono(a ? "hecho" : "lapiz")}${a ? s(loApuntado(a)) : `Apuntar «${s(dicho)}» tal cual`}</button>${a ? deshacerSi((r) => r === a.r, "tal") : ""}</div>`;
  };
  const resultados = () => {
    if (!busca.trim()) return "";
    const r = B.buscar(busca);
    return `${tal(busca)}<h2 class="titulo">Encontrado <small>${r.length}</small></h2>${r.length ? `<ul class="columnas">${r.map((p) => filaDoble(p)).join("")}</ul>` : P.vacio(`No hay ningún producto con «${busca.trim()}».`)}`;
  };

  const DEMO = /^demo-(\d+)$/;
  const nombreSitio = (id) => {
    const demo = DEMO.exec(id);
    return demo ? C.deMas()[demo[1]] : B.lugar(id === "sin" ? "" : id).nombre;
  };
  const sitios = () =>
    `<div class="cartas">${B.lugares
      .map((l) => {
        const n = B.deLugar(l.id).length;
        return P.carta(l.id, {
          es: "a",
          nota: l.padre
            ? `En la ${B.lugar(l.padre).nombre.toLowerCase()}`
            : cosas(n),
          atributos: `href="#busco/lugar/${l.id || "sin"}"`,
        });
      })
      .join("")}${C.deMas()
      .map(
        (n, i) =>
          `<a class="carta" data-palo="comodin" href="#busco/lugar/demo-${i}"><span class="pinta" aria-hidden="true"><i></i></span><span class="cara"><span class="demo">${n}<small>Ninguna cosa</small></span></span></a>`,
      )
      .join("")}</div>`;

  const ficha = (id) => {
    const p = B.producto(id);
    if (!p) return P.vacio("Ese producto ya no está.");
    const pares = [
      ["Marca", p.marca ?? "Sin marca"],
      ["Categoría", p.categoria],
      ["Mínimo", p.minimo === null ? "Sin mínimo" : B.cantidad(p, p.minimo)],
      [
        "Mejor precio",
        p.mejor ? `${p.mejor.precio} en ${p.mejor.tienda}` : "Sin precios",
      ],
    ];
    return `<div class="reparto" ${p.id === "queso" ? 'data-fin="queso"' : ""} ${marcaFin(p)}><section class="producto" data-k="${p.id}"><p class="cuanta">${B.cantidad(p)}</p><div class="datos" data-alto="d-${p.id}">${P.deStock(p)}${P.deCaducidad(p)}</div>${P.lugar(p.lugar)}<div class="botones">${verbo(p, "usar", "Gasté")}${verbo(p, "guardar", "Traje")}</div>${hecho(p.id)}<div class="falta">${aLaLista(p)}</div></section><section><dl class="pares">${pares.map(([q, c]) => `<dt>${q}</dt><dd>${s(c)}</dd>`).join("")}</dl><form class="mudar" novalidate data-hacer="mover" data-id="${p.id}">${P.campoLugar(p.lugar)}<div class="botones">${P.boton("Guardar lugar")}</div></form>${p.id === "leche" ? P.precios() : ""}</section></div>`;
  };

  const busco = (sub, id) => {
    if (sub === "lugar") {
      const ps = DEMO.test(id)
        ? []
        : productos("sitio", idsDe(B.deLugar(id === "sin" ? "" : id)));
      return `<section ${id === "bano" ? 'data-fin="bano"' : ""}><h2 class="titulo">Lo que hay <small>${cosas(ps.length)}</small></h2>${ps.length ? `<ul class="columnas">${ps.map((p) => filaDoble(p, { conLugar: p.lugar !== id })).join("")}</ul>` : P.vacio("Aquí no hay nada.")}</section>`;
    }
    if (sub === "p") return ficha(id);
    if (sub === "precios") return C.catalogo((p) => filaDoble(p));
    return `<div class="campo cabo"><label for="que">Qué buscas</label><input class="entrada" id="que" name="que" type="text" autocomplete="off" inputmode="search" value="${s(busca)}"></div><div id="resultados">${resultados()}</div><h2 class="titulo">Sitios de la casa</h2>${sitios()}<div class="cierre"><a class="boton" href="#busco/precios">Todos los productos y precios</a></div>`;
  };

  /* ---- Ya está ------------------------------------------------------------- */
  /* Lo que suele venir después de cada jugada, y por qué. */
  const despues = (de) => {
    const cortos = B.faltan().filter(
      (p) =>
        vivos(de).some((r) => r.id === p.id && r.delta < 0) && !apuntada(p),
    );
    if (cortos.length)
      return ["apuntar", `Se ha quedado corto: ${minusculas(cortos)}`];
    if (de === "compra" && enCarro().length)
      return [
        "traigo",
        `Al llegar a casa, guardar ${cosas(enCarro().length)} del carro`,
      ];
    if (de === "traigo" && !B.ticket.guardado)
      return ["traigo/ticket", "El ticket está a medias"];
    if (de === "traigo") return ["cocinar", "Ya está todo en casa"];
    if (de === "apuntar")
      return ["compra", `${cosas(porComprar().length)} en la lista`];
    if (de === "cocinar") return ["gastado", "Por si has abierto algo más"];
    if (de === "gastado") return ["apuntar", "Por si falta algo más"];
    return null;
  };
  const ya = (de) => {
    const j = jugadaDe(de);
    if (!j) return "";
    const hechos = vivos(de).toReversed();
    const sigue = despues(de);
    const otra = sigue && jugadaDe(sigue[0].split("/")[0]);
    return `<div class="reparto fin"><section><p class="estabas">Estabas en «${j.frase}».</p><h2 class="titulo">Lo que has hecho</h2><div data-k="hechos">${
      hechos.length
        ? `<ul class="hechos">${hechos.map((r) => `<li>${P.icono("hecho")}<p>${s(r.corto)}</p>${r === ultimo() ? botonDeshacer("ya") : ""}</li>`).join("")}</ul>`
        : P.vacio("Lo has deshecho todo.")
    }</div></section><section>${
      otra
        ? `<h2 class="titulo">Lo que suele venir ahora</h2><ul class="jugadas una"><li class="jugada"><div class="marco-j"><a href="#${sigue[0]}" data-cierra="${de}" aria-describedby="sigue">${P.icono(otra.dibujo)}<b>${sigue[0] === "traigo/ticket" ? "Revisar el ticket" : otra.frase}</b></a><p id="sigue">${s(sigue[1])}.</p>${C.medidas().ancho >= 46 ? otra.vista() : ""}</div></li></ul>`
        : ""
    }<div class="cierre"><a class="boton ${otra ? "" : "lleno"}" href="#" data-cierra="${de}">Volver al principio</a><a class="boton llano" href="#${de}">Seguir en «${j.frase}»</a></div></section></div>`;
  };

  /* ---- Al pie: mirar y apuntar sin irse ------------------------------------ */
  const apuntados = () =>
    apuntado.length
      ? `<ul class="hechos">${apuntado
          .toReversed()
          .map(
            (x) =>
              `<li>${P.icono("hecho")}<p>${s(loApuntado(x))}</p>${x.r && x.r === ultimo() ? botonDeshacer("apunte") : ""}</li>`,
          )
          .join("")}</ul>`
      : "";
  const mirado = () => {
    const t = borrador.buscar;
    if (!t.trim()) return "";
    const r = B.buscar(t);
    return `${
      r.length
        ? `<ul class="miradas">${r.map((p) => `<li ${marcaFin(p)}><a href="#busco/p/${p.id}"><b>${s(p.nombre)}</b>${P.oido(". ")}<span>${B.cantidad(p)}, ${B.lugar(p.lugar).camino.toLowerCase()}</span></a></li>`).join("")}</ul>`
        : P.vacio(`No hay ningún producto con «${t.trim()}».`)
    }${tal(t)}`;
  };
  const panel = () => {
    if (!capa) return "";
    const apunta = capa === "apuntar";
    return `<h2 class="oculto">${apunta ? "Apuntar en la lista" : "Buscar en casa"}</h2><div id="mirado">${apunta ? apuntados() : mirado()}</div><form class="escribir" data-escribir data-hacer="${capa}" novalidate><div class="campo"><label for="al-pie">${apunta ? "Apuntar en la lista" : "¿Hay en casa?"}</label><input class="entrada" id="al-pie" name="${capa}" type="text" autocomplete="off" inputmode="${apunta ? "text" : "search"}" enterkeyhint="${apunta ? "done" : "search"}" value="${s(borrador[capa])}"></div><div class="botones">${apunta ? P.boton("Apuntar", { clase: "lleno" }) : ""}<button type="button" class="boton" data-cerrar data-id="cerrar">Cerrar</button></div></form>`;
  };

  /* ---- Pintar -------------------------------------------------------------- */
  const escrito = new Map();
  const clave = (el) =>
    [el.form.dataset.hacer, el.form.dataset.id, el.name].join("|");
  const titulo = ({ que, sub, id }) => {
    if (!que) return "¿Qué vas a hacer?";
    if (que === "ya") return "Ya está";
    if (que === "traigo" && sub === "ticket")
      return `El ticket de ${B.ticket.tienda}`;
    if (que === "traigo" && sub === "codigo") return "Escanear códigos";
    if (que === "busco" && sub === "lugar") return nombreSitio(id);
    if (que === "busco" && sub === "p")
      return B.producto(id)?.nombre ?? "Producto";
    if (que === "busco" && sub === "precios") return "Productos y precios";
    return jugadaDe(que)?.frase ?? "¿Qué vas a hacer?";
  };
  const fijos = () =>
    document.querySelectorAll("#sitio :is([data-k], [data-alto])");
  const claveAlto = (el) => el.dataset.alto ?? el.dataset.k;
  const DONDE_VOLVER = { busco: "buscar", traigo: "la compra que traigo" };

  const pintar = () => {
    const { ancho, alto, letra } = C.medidas();
    /* Con la letra muy grande o el móvil estrecho y bajo, nada queda fijo. */
    const columnas = ancho >= 46;
    const forma = columnas
      ? "dos"
      : letra >= 24 || alto < 34
        ? "suelta"
        : "pila";
    document.documentElement.dataset.forma = forma;
    const r = ruta();
    const { que, sub, id } = r;

    const foco = document.activeElement;
    const filaAntes = foco?.closest?.("#sitio [data-k]");
    const filaFoco = filaAntes?.dataset.k;
    const filaArriba = filaAntes?.getBoundingClientRect().top;
    const focoArriba = foco?.getBoundingClientRect().top;
    const firma = (el) =>
      [
        el?.tagName,
        el?.dataset?.hacer,
        el?.dataset?.id,
        el?.getAttribute?.("href"),
      ].join("|");
    const antes = firma(foco);
    /* Lo que se ha hecho no encoge: así nada sube bajo el dedo. */
    for (const el of fijos())
      pagina.alturas.set(
        claveAlto(el),
        Math.max(pagina.alturas.get(claveAlto(el)) ?? 0, el.offsetHeight),
      );

    const h1 = titulo(r);
    $("#donde").textContent = h1;
    document.title = `${capa === "buscar" ? "Buscar · " : capa === "apuntar" ? "Apuntar · " : ""}${h1}${que === "ya" ? `: ${jugadaDe(sub)?.frase}` : ""} · Stoky`;
    $("#marca").hidden = Boolean(que);
    $("#cuando").hidden = Boolean(que);
    $("#cuando").innerHTML =
      `<span class="fecha">${FECHA}. </span>${MOMENTO[0].toUpperCase()}${MOMENTO.slice(1)}.`;

    const dentro = Boolean(jugadaDe(que));
    const terminar = dentro && vivos(que).length;
    poner(
      $("#vuelve"),
      terminar
        ? `<a class="boton lleno vuelve" href="#ya/${que}">${P.icono("hecho")}Ya está</a>`
        : !columnas && que && que !== "ya"
          ? `<a class="boton vuelve" href="#">${P.icono("izquierda")}Otra cosa</a>`
          : "",
    );
    poner(
      $("#mandos"),
      dentro
        ? `<button type="button" class="boton" data-abre="buscar" data-id="buscar" aria-expanded="${capa === "buscar"}">${P.icono("lupa")}Buscar</button><button type="button" class="boton" data-abre="apuntar" data-id="apuntar" data-apuntar aria-expanded="${capa === "apuntar"}">${P.icono("lapiz")}Apuntar</button>`
        : "",
    );
    poner($("#apunte"), panel());
    $("[data-salto]").hidden = !dentro;

    const nav = $("#jugadas");
    nav.hidden = !columnas || !que;
    poner(nav, nav.hidden ? "" : cartas(que));
    document.documentElement.toggleAttribute("data-portada", !que);

    const cuerpo = {
      "": () => cartas("", { amplia: columnas && alto >= 34 }),
      cocinar,
      gastado,
      compra,
      traigo: () => traigo(sub),
      apuntar,
      tirar,
      busco: () => busco(sub, id),
      casa: C.ajustes,
      ya: () => ya(sub),
    }[que];
    const atras =
      sub && DONDE_VOLVER[que]
        ? `<div class="botones cabo"><a class="boton" href="#${que}">${P.icono("izquierda")}Volver a ${DONDE_VOLVER[que]}</a></div>`
        : "";
    /* Lo último de antes de llegar aquí, dicho en la página, con su Deshacer. */
    const previo =
      pagina.previo && que !== "ya"
        ? `<div class="previo" data-k="previo"><p>${!registro.includes(pagina.previo) ? "Deshecho." : `${pagina.previo === ultimo() ? "Lo último" : "Antes"}: ${s(pagina.previo.corto)}`}</p>${pagina.previo === ultimo() ? botonDeshacer("previo") : ""}</div>`
        : "";
    poner(
      $("#sitio"),
      `${previo}${atras}${cuerpo ? cuerpo() : P.vacio("Aquí no hay nada.")}`,
    );
    /* Lo escrito en un formulario sigue ahí al volver. */
    for (const el of document.querySelectorAll(
      "#sitio form :is(input:not([type=radio]), select)",
    ))
      if (escrito.has(clave(el))) el.value = escrito.get(clave(el));

    for (const el of fijos()) {
      const h = pagina.alturas.get(claveAlto(el));
      el.style.minHeight = h ? `${h}px` : "";
    }
    /* Si algo crece por encima, el botón que se está tocando no se mueve. */
    const filaDespues = filaFoco && $(`#sitio [data-k="${filaFoco}"]`);
    if (filaDespues) {
      const salto =
        firma(document.activeElement) === antes
          ? document.activeElement.getBoundingClientRect().top - focoArriba
          : filaDespues.getBoundingClientRect().top - filaArriba;
      if (forma === "suelta") scrollBy(0, salto);
      else $("#sitio").scrollTop += salto;
    }

    /* El foco nunca se va al cuerpo ni salta a la acción de otra fila. */
    if (filaFoco && firma(document.activeElement) !== antes) {
      const li = $(`#sitio [data-k="${filaFoco}"]`);
      const mando = li?.querySelector("button.toque, .verbo button, .verbo a");
      if (mando) mando.focus({ preventScroll: true });
      else if (li) {
        li.tabIndex = -1;
        li.focus({ preventScroll: true });
      }
    }
    if (
      foco &&
      foco !== document.body &&
      document.activeElement === document.body
    )
      $("#donde").focus({ preventScroll: true });
  };

  /* ---- Moverse ------------------------------------------------------------- */
  const desplazado = () =>
    document.documentElement.dataset.forma === "suelta"
      ? scrollY
      : $("#sitio").scrollTop;
  const desplaza = (y) => {
    $("#sitio").scrollTop = y;
    scrollTo(0, document.documentElement.dataset.forma === "suelta" ? y : 0);
  };
  const cerrarMano = (jugada) => {
    for (const r of vivos(jugada)) r.cerrado = true;
    for (const h of paginas.keys())
      if (h.startsWith(`#${jugada}`)) paginas.delete(h);
  };

  addEventListener("hashchange", () => {
    pagina.y = desplazado();
    escudo =
      ultimoToque && performance.now() - ultimoToque.t < 600
        ? ultimoToque
        : null;
    const estado = history.state;
    const atras = estado?.i !== undefined && estado.i < indice;
    indice = estado?.i ?? indice + 1;
    if (!estado) history.replaceState({ i: indice }, "");
    aqui = location.hash;
    /* Atrás devuelve la página como estaba; ir hacia adelante la reparte. */
    const guardada = atras ? paginas.get(aqui) : null;
    if (!guardada && (aqui === "#busco" || aqui === "#traigo/codigo"))
      busca = "";
    pagina = guardada ?? nueva();
    paginas.set(aqui, pagina);
    corrigiendo = null;
    apuntado = [];
    pintar();
    $("#sitio").firstElementChild?.classList.add("recien");
    desplaza(pagina.y);
    const dejado = atras && pagina.foco && $(`.app a[href="${pagina.foco}"]`);
    (dejado || $("#donde")).focus({ preventScroll: true });
  });

  /* Lo abierto se cierra con Escape o con Atrás antes de salir de la página. */
  const abre = (cual) => {
    if (capa) history.replaceState({ i: indice, capa: cual }, "");
    else history.pushState({ i: ++indice, capa: cual }, "");
    capa = cual;
    abrio = cual;
    apuntado = [];
    pintar();
    $("#al-pie").focus();
  };
  const cierra = () => {
    if (history.state?.capa) history.back();
    else {
      capa = null;
      pintar();
    }
  };
  addEventListener("popstate", (e) => {
    const cual = e.state?.capa ?? null;
    if (location.hash !== aqui) {
      /* El cambio de página lo pinta «hashchange», que llega después. */
      capa = cual === "corregir" ? null : cual;
      return;
    }
    indice = e.state?.i ?? indice;
    if (cual !== "corregir" && corrigiendo !== null) {
      const d = $(
        `#sitio form[data-hacer="corregir"][data-id="${corrigiendo}"]`,
      )?.closest("details");
      corrigiendo = null;
      if (d?.open) {
        d.open = false;
        d.querySelector("summary").focus();
      }
    }
    const era = capa;
    capa = cual === "corregir" ? null : cual;
    if (era !== capa) {
      apuntado = [];
      pintar();
      if (!capa) $(`[data-abre="${abrio}"]`)?.focus({ preventScroll: true });
      else $("#al-pie")?.focus({ preventScroll: true });
    }
  });
  document.addEventListener(
    "toggle",
    (e) => {
      const d = e.target;
      if (!d.matches?.("details.corregir")) return;
      const linea = d.querySelector("form").dataset.id;
      if (d.open && corrigiendo !== linea) {
        if (corrigiendo === null)
          history.pushState({ i: ++indice, capa: "corregir" }, "");
        corrigiendo = linea;
      } else if (!d.open && corrigiendo === linea) {
        corrigiendo = null;
        pagina.alturas.delete(`l${linea}`);
        d.closest("li").style.minHeight = "";
        if (history.state?.capa === "corregir") history.back();
      }
    },
    true,
  );
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !history.state?.capa) return;
    e.preventDefault();
    history.back();
  });

  /* ---- Manos --------------------------------------------------------------- */
  const enUnGesto = (hacer) => {
    lote++;
    enLote = true;
    hacer();
    enLote = false;
  };
  const apunta = (escrito) => {
    const dicho = escrito.trim();
    if (!dicho) return;
    /* Con mayúscula no es el nombre interno de nada: «sal» es sal. */
    const nombre = dicho[0].toLocaleUpperCase("es") + dicho.slice(1);
    const antes = registro.length;
    B.apuntar(nombre);
    const r = registro.length > antes ? ultimo() : null;
    apuntado = apuntado.filter((a) => a.r || a.nombre !== nombre);
    apuntado.push({ dicho, nombre, r });
    pintar();
  };

  document.addEventListener("click", (e) => {
    const enlace = e.target.closest("a[href^='#']");
    if (enlace) {
      if ("salto" in enlace.dataset) {
        e.preventDefault();
        $("[data-abre]")?.focus();
        return;
      }
      pagina.foco = enlace.getAttribute("href");
      if (enlace.dataset.cierra) cerrarMano(enlace.dataset.cierra);
      return;
    }
    const el = e.target.closest("button");
    if (!el) return;
    const d = el.dataset;
    if (d.abre) {
      if (capa === d.abre) cierra();
      else abre(d.abre);
    } else if ("cerrar" in d) cierra();
    else if ("lejos" in d) {
      grande = el.getAttribute("aria-pressed") !== "true";
      pagina.alturas.clear();
      pintar();
    } else if ("deshacer" in d) {
      const de = d.id;
      const gesto = ultimo()?.lote;
      enUnGesto(() => {
        while (ultimo()?.lote === gesto) B.deshacer();
      });
      apuntado = apuntado.filter((a) => !a.r || registro.includes(a.r));
      B.decir("Deshecho.");
      pintar();
      if (de === "ya")
        ($("[data-deshacer]") ?? $("#donde")).focus({ preventScroll: true });
      else if (de === "apunte")
        ($("#al-pie") ?? $("#nuevo"))?.focus({ preventScroll: true });
      else if (de === "previo") $("#donde").focus({ preventScroll: true });
      else if (de === "tal") $("[data-tal]")?.focus({ preventScroll: true });
      else {
        const li = $(`#sitio [data-k="${de}"]`);
        (
          li?.querySelector("button.toque, .verbo button, button") ??
          $("#donde")
        ).focus({ preventScroll: true });
      }
    } else if ("carro" in d) {
      enUnGesto(() => {
        for (const i of enCarro())
          B.guardar(i.id, parseFloat(i.cantidad.replace(",", ".")) || 1);
      });
      loteCarro = lote;
      B.decir("Guardado lo del carro.");
      pintar();
    } else if ("tal" in d) {
      apunta(d.tal);
    } else if ("tira" in d && el.getAttribute("aria-disabled") !== "true") {
      B.usar(d.tira, B.producto(d.tira).stock);
    }
  });
  document.addEventListener("submit", (e) => {
    if (!("escribir" in e.target.dataset)) return;
    e.preventDefault();
    const campo = e.target.querySelector("input");
    if (e.target.dataset.hacer === "buscar") return;
    const t = campo.value;
    campo.value = "";
    borrador.apuntar = "";
    apunta(t);
    /* Sigue abierto y con el foco: la siguiente cosa se escribe sin más. */
    ($("#al-pie") ?? $("#nuevo"))?.focus({ preventScroll: true });
  });
  document.addEventListener(
    "submit",
    (e) => {
      for (const el of e.target.elements)
        if (el.name) escrito.delete(clave(el));
    },
    true,
  );
  document.addEventListener("input", (e) => {
    const { id, value, form, type } = e.target;
    if (form?.closest("#sitio") && type !== "radio" && type !== "file")
      escrito.set(clave(e.target), value);
    if (id === "que") {
      busca = value;
      poner($("#resultados"), resultados());
      C.oirBusqueda(busca, B.buscar(busca));
    } else if (id === "al-pie" && capa === "buscar") {
      borrador.buscar = value;
      poner($("#mirado"), mirado());
      C.oirBusqueda(value, B.buscar(value));
    } else if (id === "al-pie") borrador.apuntar = value;
  });
  let anchoVisto = innerWidth;
  addEventListener("resize", () => {
    /* El teclado del móvil solo quita alto: nada se mueve mientras se escribe. */
    if (innerWidth === anchoVisto && document.activeElement.type === "text")
      return;
    anchoVisto = innerWidth;
    pagina.alturas.clear();
    for (const el of fijos()) el.style.minHeight = "";
    pintar();
  });

  /* Un segundo toque con prisa, en el sitio del que acaba de cambiar de página,
     no hace nada. Y el botón tocado tiene el foco también donde el navegador no
     se lo da solo. */
  document.addEventListener(
    "click",
    (e) => {
      if (e.detail) {
        if (
          escudo &&
          e.timeStamp - escudo.t < 600 &&
          Math.hypot(e.clientX - escudo.x, e.clientY - escudo.y) < 40
        ) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
        ultimoToque = { t: e.timeStamp, x: e.clientX, y: e.clientY };
      }
      e.target.closest("button")?.focus({ preventScroll: true });
    },
    true,
  );

  /* Lo que las piezas dan por apagado sigue teniendo el foco y no hace nada. */
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest('[aria-disabled="true"]'))
        e.stopImmediatePropagation();
    },
    true,
  );
  /* Antes que nadie: cada cambio queda registrado con su jugada. */
  B.alCambiar(({ que, id, texto }) => {
    const ahora = B.estado().casa;
    if (que === "deshacer") registro.pop();
    else {
      if (!enLote) lote++;
      registro.push({
        en: ruta().que,
        que,
        id,
        texto,
        corto: texto.replace(/ Ahora hay[^.]*(\.\d+)?[^.]*\.$/, ""),
        delta:
          Math.round(((ahora[id] ?? 0) - (existencias[id] ?? 0)) * 100) / 100,
        lote,
      });
    }
    existencias = ahora;
    if (!enLote) pintar();
  });
  P.atender();
  C.atender(pintar, () =>
    poner(
      $("#catalogo"),
      C.catalogados((p) => filaDoble(p)),
    ),
  );
  pintar();
})();
