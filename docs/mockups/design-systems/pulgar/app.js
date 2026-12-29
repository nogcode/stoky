/**
 * One contract on every screen: what you read is above, what you touch is
 * below, and pressing a key changes what is read. A screen is a function that
 * answers with three pieces of HTML: { lectura, teclas, mandos }.
 */
(() => {
  const D = window.STOKY;
  const { esc, num, uds, cant, paso, icono, caduca, estado, urgeFecha } =
    Piezas;
  const { palabras, PAUSA } = Piezas;
  const { tecla, teclaProducto, grupo, teclado, mando, curva, corta, arco } =
    Piezas;
  const $ = (id) => document.getElementById(id);

  // The list keeps its amounts as text ("6 L"): split once, so they can change.
  let datos = structuredClone({
    productos: D.productos,
    items: D.lista.items.map((i) => {
      const [n, ...resto] = i.cantidad.split(" ");
      return {
        ...i,
        n: Number(n),
        unidad: resto.join(" "),
        casa: palabras(i.casa),
        mejor: i.mejor && { ...i.mejor, precio: palabras(i.mejor.precio) },
      };
    }),
    lineas: D.ticket.lineas,
    guardado: false,
  });

  const S = {
    pantalla: "",
    modo: null,
    q: "",
    hecho: null,
    fallos: {},
    borrador: null,
    sel: {
      hoy: "espinacas",
      inventario: "leche",
      cocina: "espinacas",
      compra: "leche",
      ticket: 2,
      cuenta: "yo",
    },
    mano: "derecha",
    muestra: 2,
    muestraTecla: "leche",
  };
  try {
    if (localStorage.getItem("pulgar-mano") === "izquierda")
      S.mano = "izquierda";
  } catch {}

  const producto = (id) => datos.productos.find((p) => p.id === id);
  const enLista = (id) => datos.items.find((i) => i.id === id && !i.comprado);
  const porComprar = () => datos.items.filter((i) => !i.comprado);
  const pendiente = (l) => l.estado === "elegir" || l.estado === "nuevo";
  const pendientes = () => datos.lineas.filter(pendiente).length;
  const uds2 = (i) =>
    uds(
      producto(i.id) ?? {
        unidad: i.unidad.replace(/es$/, ""),
        unidades: i.unidad,
      },
      i.n,
    );

  /**
   * Changes the data, says what was done and keeps the way back. It stays until
   * something else is touched; `queda` is for what no other button undoes, and
   * stays until the next change or until it is closed.
   */
  function hacer(texto, cambio, queda = false) {
    const antes = structuredClone(datos);
    const sel = { ...S.sel };
    cambio();
    S.hecho = { texto, antes, sel, queda };
  }
  const olvida = () => {
    if (!S.hecho?.queda) S.hecho = null;
  };

  // ---------------------------------------------------------------- reading
  function lectura({
    donde,
    titulo,
    estado: e,
    pide,
    detalle = [],
    cifra,
    lado,
    extra = "",
  }) {
    return `<div class="dice"><h1 tabindex="-1" data-f="h1">${donde}</h1>
      <h2 class="titulo">${esc(titulo)}</h2>
      ${e ? `<p class="estado${pide ? " pide" : ""}">${pide ? icono("aviso") : ""}${esc(e)}</p>` : ""}
      ${detalle.map((d) => `<p>${esc(d)}</p>`).join("")}</div>
      ${cifra === undefined ? "" : `<p class="cifra"><b>${cifra}</b> <span>${lado}</span></p>`}
      ${extra ? `<div class="aparte">${extra}</div>` : ""}`;
  }

  const SITIOS = {
    Nevera: "En la nevera",
    Congelador: "En el congelador",
    Despensa: "En la despensa",
    Trastero: "En el trastero",
  };

  const partesDe = (p) =>
    p.minimo ? { partes: p.minimo, llenas: p.stock } : {};

  const MESES = { oct: "octubre", nov: "noviembre", dic: "diciembre" };
  const mejorDe = (p) => {
    const mejor = D.lista.items.find((i) => i.id === p.id)?.mejor;
    return mejor && { ...mejor, precio: palabras(mejor.precio) };
  };
  const mesesDe = (p) => (p.id === "leche" ? D.precioLeche : []);
  function precios(p) {
    const mejor = mejorDe(p);
    const serie = mesesDe(p);
    if (!serie.length)
      return `<p>${mejor ? `Mejor precio: ${esc(mejor.precio)} en ${esc(mejor.tienda)}.` : "Todavía no hay precios de este producto. Llegan con los tickets."}</p>`;
    const menor = Math.min(...serie.map((s) => s.precio));
    return `<table><caption>Precio por litro</caption><thead><tr><th scope="col">Mes</th><th scope="col">Tienda</th><th scope="col">Euros</th></tr></thead><tbody>${serie
      .map(
        (s) =>
          `<tr${s.precio === menor ? ' class="menor"' : ""}><td>${MESES[s.mes]}</td><td>${s.tienda}${s.precio === menor ? ", el más barato" : ""}</td><td>${s.precio.toFixed(2).replace(".", ",")}</td></tr>`,
      )
      .join("")}</tbody></table>`;
  }

  function ficha(p) {
    return `<div class="ficha"><dl>
      <div><dt>Marca</dt><dd>${esc(p.marca ?? "Sin marca")}</dd></div>
      <div><dt>Categoría</dt><dd>${esc(p.categoria)}</dd></div></dl>${precios(p)}</div>`;
  }

  function leerProducto(p, donde, conFicha) {
    const fecha = urgeFecha(p);
    const e = estado(p);
    const falta = e === "nada" ? "No queda" : e === "poco" ? "Queda poco" : "";
    return lectura({
      donde,
      titulo: p.nombre,
      estado: fecha ? caduca(p.caducaEn) : falta || "Hay suficiente",
      pide: fecha || falta !== "",
      detalle: [
        [
          SITIOS[p.ubicacion],
          fecha ? falta : p.stock > 0 ? caduca(p.caducaEn) : "",
        ]
          .filter(Boolean)
          .join(". "),
      ],
      cifra: num(p.stock),
      lado: `${uds(p, p.stock)}${PAUSA}<small>${p.minimo === null ? "sin mínimo" : `mínimo ${num(p.minimo)}`}</small>`,
      extra: conFicha ? ficha(p) : "",
    });
  }

  // --------------------------------------------------------------- controls
  function botonLista(p, clase = "") {
    return enLista(p.id)
      ? mando(`lista:${p.id}`, "En la lista", {
          icon: "si",
          clase,
          nombre: `En la lista: ${p.nombre}. Quitar`,
        })
      : mando(`lista:${p.id}`, "A la lista", {
          clase,
          nombre: `A la lista: ${p.nombre}`,
        });
  }
  const botonUsar = (p) =>
    mando(`usar:${p.id}`, `Usado ${cant(p, Math.min(paso(p), p.stock))}`, {
      clase: "fuerte",
      nombre: `Usado ${cant(p, Math.min(paso(p), p.stock))} de ${p.nombre}`,
    });
  const botonMas = (p) =>
    mando(`mas:${p.id}`, cant(p, paso(p)), {
      icon: "mas",
      clase: "fuerte",
      nombre: `Añadir ${cant(p, paso(p))} de ${p.nombre}`,
    });
  const botonMenos = (p) =>
    mando(`usar:${p.id}`, cant(p, paso(p)), {
      icon: "menos",
      clase: "fuerte",
      nombre: `Usado ${cant(p, paso(p))} de ${p.nombre}`,
    });
  /** The first control is the one the thumb should find without looking. */
  const mandos = (...botones) =>
    (S.mano === "derecha" ? botones.toReversed() : botones).join("");

  const fallo = (k) =>
    S.fallos[k]
      ? `<span class="fallo" id="fallo-${k}">${icono("aviso")}${S.fallos[k]}</span>`
      : "";
  const invalido = (k) =>
    S.fallos[k] ? ` aria-invalid="true" aria-describedby="fallo-${k}"` : "";
  const campo = (etiqueta, accion) =>
    `<div class="campo"><label for="campo">${etiqueta}</label>${fallo("campo")}<input id="campo"${invalido("campo")} type="${accion ? "text" : "search"}" autocomplete="off" value="${esc(S.q)}"></div>${accion ? mando("anadir", accion, { clase: "fuerte" }) : ""}${mando("cerrar", "Cerrar")}`;

  const buscados = (prefijo = "ver") => {
    const llano = (s) =>
      s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const hay = datos.productos.filter((p) =>
      llano(`${p.nombre} ${p.marca ?? ""}`).includes(llano(S.q.trim())),
    );
    if (!hay.length)
      return grupo(
        "Nada con ese nombre",
        "",
        "<p>Prueba con menos letras.</p>",
        "recto",
      );
    return grupo(
      "Resultados",
      hay.length,
      teclado(
        hay.map((p) =>
          prefijo === "ver"
            ? teclaProducto(p, false)
            : tecla({
                f: `${prefijo}:${p.id}`,
                titulo: p.nombre,
                bajo: p.ubicacion,
                lee: false,
              }),
        ),
      ),
    );
  };

  /** What has been typed is kept: a turn of the phone draws the page again. */
  function formulario(l) {
    const v = S.borrador ?? {
      nombre: l.nombre,
      precio: l.precio.replace(" €", ""),
    };
    return `<form id="correccion" class="formulario" novalidate><div><label for="c-nombre">Nombre</label>${fallo("nombre")}<input id="c-nombre" name="nombre" autocomplete="off" aria-required="true"${invalido("nombre")} value="${esc(v.nombre)}"></div><div><label for="c-precio">Precio en euros, por ejemplo 1,85</label>${fallo("precio")}<input id="c-precio" name="precio" autocomplete="off" inputmode="decimal" aria-required="true"${invalido("precio")} value="${esc(v.precio)}"></div></form>`;
  }

  // ---------------------------------------------------------------- screens
  const PANTALLAS = {
    hoy() {
      const p = producto(S.sel.hoy);
      const teclas = (lista) =>
        teclado(lista.map((x) => teclaProducto(x, x.id === p.id)));
      const fecha = datos.productos
        .filter(urgeFecha)
        .toSorted((a, b) => a.caducaEn - b.caducaEn);
      const falta = datos.productos
        .filter((x) => !urgeFecha(x) && estado(x) !== "ok")
        .toSorted((a, b) => a.stock - b.stock);
      const n = porComprar().length;
      return {
        lectura: leerProducto(
          p,
          `Hoy, ${D.hoy.diaSemana} ${D.hoy.dia} de ${D.hoy.mes}`,
          true,
        ),
        ...partesDe(p),
        teclas:
          (fecha.length
            ? grupo("Cómetelo ya", fecha.length, teclas(fecha))
            : "") +
          (falta.length ? grupo("Se acaba", falta.length, teclas(falta)) : "") +
          grupo(
            "A medias",
            "",
            teclado([
              tecla({
                f: "ir:compra",
                titulo: D.lista.nombre,
                bajo: n ? `Quedan ${n} por comprar` : "Todo comprado",
                lee: false,
              }),
              tecla({
                f: "ir:ticket",
                titulo: `Ticket de ${D.ticket.tienda}`,
                bajo: pendientes()
                  ? `${pendientes()} líneas por aclarar`
                  : "Listo",
                lee: false,
              }),
            ]),
          ),
        mandos: urgeFecha(p)
          ? mandos(botonUsar(p), botonLista(p))
          : mandos(botonLista(p, "fuerte"), botonMas(p).replace(" fuerte", "")),
      };
    },

    cocina() {
      const p = producto(S.sel.cocina);
      const con = datos.productos
        .filter((x) => x.stock > 0 && x.caducaEn !== null && x.caducaEn <= 21)
        .toSorted((a, b) => a.caducaEn - b.caducaEn);
      const teclas = (l) =>
        teclado(
          l.map((x) =>
            tecla({
              f: `ver:${x.id}`,
              titulo: x.nombre,
              bajo: `<b>${caduca(x.caducaEn)}</b>`,
              clase: urgeFecha(x) ? "pide" : "",
              puesta: x.id === p.id,
            }),
          ),
        );
      const ya = con.filter(urgeFecha);
      const luego = con.filter((x) => !urgeFecha(x));
      return {
        lectura: leerProducto(p, `Cocina, ${D.hoy.hora}`),
        ...partesDe(p),
        teclas:
          (ya.length ? grupo("Cómetelo ya", "", teclas(ya)) : "") +
          (luego.length ? grupo("Puede esperar", "", teclas(luego)) : ""),
        mandos:
          p.stock > 0
            ? mandos(botonUsar(p), botonLista(p))
            : mandos(botonLista(p, "fuerte")),
      };
    },

    inventario() {
      const p = producto(S.sel.inventario);
      const donde = `Inventario, ${datos.productos.length} productos`;
      const base = {
        lectura: leerProducto(p, donde, S.modo !== "precios"),
        ...partesDe(p),
      };
      const vuelve = mandos(
        mando("cerrar", "Volver a los productos", { icon: "volver" }),
      );
      if (S.modo === "buscar")
        return {
          ...base,
          teclas: buscados(),
          mandos: campo("Buscar producto"),
        };
      if (S.modo === "mas")
        return {
          ...base,
          teclas: grupo(
            "Qué más hacer",
            "",
            teclado([
              tecla({
                f: `lista:${p.id}`,
                titulo: enLista(p.id) ? "En la lista" : "A la lista",
                bajo: enLista(p.id) ? "Púlsala para quitarlo" : D.lista.nombre,
                lee: false,
              }),
              tecla({
                f: "modo:precios",
                titulo: "Ver precios",
                bajo: "Dónde está más barato",
                lee: false,
              }),
              tecla({
                f: "modo:minimo",
                titulo: "Cambiar el mínimo",
                bajo:
                  p.minimo === null
                    ? "Sin mínimo"
                    : `Ahora, ${cant(p, p.minimo)}`,
                lee: false,
              }),
              tecla({
                f: "modo:sitio",
                titulo: "Cambiar de sitio",
                bajo: `Ahora, ${p.ubicacion}`,
                lee: false,
              }),
            ]),
          ),
          mandos: vuelve,
        };
      if (S.modo === "sitio")
        return {
          ...base,
          teclas: grupo(
            "Dónde se guarda",
            "",
            teclado(
              D.ubicaciones.map((u) =>
                tecla({
                  f: `sitio:${u}`,
                  titulo: u,
                  puesta: u === p.ubicacion,
                }),
              ),
            ),
          ),
          mandos: vuelve,
        };
      if (S.modo === "minimo")
        return {
          ...base,
          teclas: grupo(
            "Cuánto debería haber",
            "",
            `<p class="grande">${p.minimo === null ? "Sin mínimo" : `Al menos ${cant(p, p.minimo)}`}</p>`,
            "recto",
          ),
          mandos: mandos(
            mando("minimo:1", "Uno más", { clase: "fuerte" }),
            mando("minimo:-1", "Uno menos", { clase: "fuerte" }),
            mando("cerrar", "Hecho"),
          ),
        };
      if (S.modo === "precios") {
        const mejor = mejorDe(p);
        base.lectura = lectura({
          donde,
          titulo: p.nombre,
          estado: mejor && `Más barato en ${mejor.tienda}, ${mejor.precio}`,
          detalle: [
            `Marca: ${p.marca ?? "sin marca"}. Categoría: ${p.categoria}.`,
          ],
          extra: mejor && !mesesDe(p).length ? "" : precios(p),
        });
        base.partes = 0;
      }
      return {
        ...base,
        teclas: D.ubicaciones
          .map((u) => {
            const aqui = datos.productos.filter((x) => x.ubicacion === u);
            return aqui.length
              ? grupo(
                  u,
                  aqui.length,
                  teclado(aqui.map((x) => teclaProducto(x, x.id === p.id))),
                )
              : "";
          })
          .join(""),
        mandos:
          S.modo === "precios"
            ? vuelve
            : `${S.mano === "izquierda" ? mando("modo:mas", "Más", { nombre: `Más sobre ${p.nombre}` }) : mando("modo:buscar", "", { icon: "buscar", nombre: "Buscar producto" })}${botonMenos(p)}${botonMas(p)}${S.mano === "izquierda" ? mando("modo:buscar", "", { icon: "buscar", nombre: "Buscar producto" }) : mando("modo:mas", "Más", { nombre: `Más sobre ${p.nombre}` })}`,
      };
    },

    compra() {
      const i = datos.items.find((x) => x.id === S.sel.compra);
      const quedan = porComprar();
      const carro = datos.items.filter((x) => x.comprado);
      const donde = `${D.lista.nombre}, ${quedan.length ? `quedan ${quedan.length}` : "todo en el carro"}`;
      const fila = (x) => {
        const ver = tecla({
          f: `ver:${x.id}`,
          titulo: x.nombre,
          bajo: `${num(x.n)} ${esc(uds2(x))}${x.tienda ? `, ${x.tienda}` : ""}`,
          clase: x.comprado ? "vacia" : "",
          puesta: x.id === i?.id,
        });
        const marca = `<button type="button" class="marca" data-f="carro:${esc(x.id)}" aria-pressed="${x.comprado}" aria-label="En el carro: ${esc(x.nombre)}">${icono("si")}</button>`;
        return `<li>${S.mano === "derecha" ? ver + marca : marca + ver}</li>`;
      };
      const filas = (l) => `<ul class="filas">${l.map(fila).join("")}</ul>`;
      const leido = i
        ? lectura({
            donde,
            titulo: i.nombre,
            estado: i.comprado
              ? "Ya está en el carro"
              : i.tienda
                ? `En ${i.tienda}`
                : "En cualquier tienda",
            detalle: [
              i.mejor
                ? i.mejor.tienda === i.tienda
                  ? `Allí tiene el mejor precio, ${i.mejor.precio}.`
                  : `Mejor precio, ${i.mejor.precio} en ${i.mejor.tienda}.`
                : "Aún no hay precios.",
            ],
            cifra: num(i.n),
            lado: `${esc(uds2(i))}${PAUSA}<small>${esc(i.casa)}</small>`,
            extra: producto(i.id) ? ficha(producto(i.id)) : "",
          })
        : lectura({
            donde,
            titulo: quedan.length ? "Elige qué coger" : "No falta nada",
            estado: `${carro.length} en el carro`,
            detalle: ["Al guardar la compra, lo del carro pasa al inventario."],
          });
      return {
        lectura: leido,
        partes: datos.items.length,
        llenas: carro.length,
        teclas:
          (quedan.length
            ? grupo("Por comprar", quedan.length, filas(quedan))
            : "") +
          (carro.length
            ? grupo("En el carro", carro.length, filas(carro))
            : "") +
          grupo(
            "Algo más",
            "",
            teclado([
              tecla({
                f: "modo:anadir",
                titulo: "Añadir a la lista",
                bajo: "Escríbelo",
                lee: false,
              }),
              // With something left to buy the bar is taken, and people go home
              // without the last thing all the time.
              ...(i && carro.length
                ? [
                    tecla({
                      f: "guardarcompra",
                      titulo: "Guardar la compra",
                      bajo: "Lo del carro, al inventario",
                      lee: false,
                    }),
                  ]
                : []),
            ]),
          ),
        mandos:
          S.modo === "anadir"
            ? campo("Qué falta", "Añadir")
            : !i
              ? mandos(
                  mando("guardarcompra", "Guardar la compra", {
                    clase: "fuerte",
                  }),
                )
              : i.comprado
                ? mandos(
                    mando(`carro:${i.id}`, "Sacar del carro", {
                      clase: "fuerte",
                    }),
                  )
                : mandos(
                    mando(`carro:${i.id}`, "Al carro", {
                      clase: "fuerte",
                      icon: "si",
                      nombre: `Al carro: ${i.nombre}`,
                    }),
                    mando(`pide:1`, "", {
                      icon: "mas",
                      nombre: `Pedir más: ${i.nombre}`,
                    }),
                    mando(`pide:-1`, "", {
                      icon: "menos",
                      nombre: `Pedir menos: ${i.nombre}`,
                    }),
                  ),
      };
    },

    ticket() {
      const n = S.sel.ticket;
      const l = datos.lineas[n];
      const T = D.ticket;
      const faltan = pendientes();
      const DICE = {
        confirmado: () => [`Es ${l.producto}`, false],
        auto: () => [`Creemos que es ${l.producto}`, false],
        elegir: () => ["¿Cuál de los dos es?", true],
        nuevo: () => ["No lo tenemos todavía", true],
        creado: () => [`Nuevo en casa: ${l.producto}`, false],
        fuera: () => ["No entra en el inventario", false],
      };
      const [dice, pide] = DICE[l.estado]();
      const foto = `<div class="foto" role="img" aria-label="Foto del ticket: ${esc(T.lineas.map((x) => `${x.leido}, ${x.precio}`).join("; "))}. Total, ${T.total}"><b>${T.tienda.toUpperCase()}</b>${T.lineas.map((x, k) => `<span class="${k === n ? "esta" : ""}"><i>${x.leido}</i><i>${x.precio}</i></span>`).join("")}<span><b>TOTAL</b><b>${T.total}</b></span></div>`;
      const donde = `Ticket de ${T.tienda}, ${T.fecha}`;
      const leido = datos.guardado
        ? lectura({
            donde,
            titulo: "Guardado en el inventario",
            estado: `${datos.lineas.filter((x) => x.estado !== "fuera").length} productos más en casa`,
            detalle: [`Total del ticket, ${T.total}.`],
          })
        : S.modo === "foto"
          ? lectura({ donde, titulo: "La foto", extra: foto })
          : lectura({
              donde,
              titulo: l.nombre,
              estado: dice,
              pide,
              detalle: [
                `Línea ${n + 1} de ${datos.lineas.length}, ${l.precio}`,
                `En el ticket pone «${l.leido}»`,
              ],
              extra: `<div class="ficha">${foto}</div>`,
            });
      const ya = (x) =>
        pendiente(x) ? "" : x.estado === "fuera" ? "Fuera" : esc(x.producto);
      const lineas = grupo(
        "Las líneas",
        faltan ? `faltan ${faltan}` : "listas",
        teclado(
          datos.lineas.map((x, k) =>
            tecla({
              f: `linea:${k}`,
              titulo: x.nombre,
              bajo: `${x.precio}${PAUSA}${pendiente(x) ? `<b>${x.estado === "elegir" ? "Por elegir" : "Por crear"}</b>` : `<span>${ya(x)}</span>`}`,
              clase: pendiente(x) ? "pide" : "",
              puesta: k === n,
            }),
          ),
        ),
      );
      const opciones = {
        confirmado: [
          ["otro", "Es otro producto"],
          ["fuera", "No guardarla"],
        ],
        creado: [
          ["otro", "Es otro producto"],
          ["fuera", "No guardarla"],
        ],
        fuera: [["otro", "Es un producto"]],
        auto: [
          ["es:" + l.producto, `Sí, ${l.producto}`],
          ["otro", "Es otro producto"],
        ],
        elegir: [
          ...(l.candidatos ?? []).map((c) => ["es:" + c, c]),
          ["otro", "Es otro"],
          ["fuera", "No guardarla"],
        ],
        nuevo: [
          ["crear", `Crear ${l.nombre}`],
          ["otro", "Ya lo tenemos"],
          ["fuera", "No guardarla"],
        ],
      }[l.estado].map(([f, t]) =>
        tecla({
          f: f === "otro" ? "modo:otro" : f,
          titulo: t,
          lee: false,
          clase: pendiente(l) && f !== "otro" && f !== "fuera" ? "pide" : "",
        }),
      );
      const foto2 = mando("modo:foto", "Foto", {
        nombre: "Ver la foto del ticket",
      });
      const base = {
        lectura: leido,
        partes: datos.lineas.length,
        llenas: datos.lineas.length - faltan,
      };
      if (datos.guardado)
        return {
          ...base,
          teclas: grupo(
            "Lo que ha entrado",
            "",
            teclado(
              datos.lineas
                .filter((x) => x.estado !== "fuera")
                .map((x) =>
                  datos.productos.find((p) => p.nombre === x.producto),
                )
                .map((p) =>
                  tecla({
                    f: `abre:${p.id}`,
                    titulo: p.nombre,
                    bajo: `Ahora hay ${cant(p)}`,
                    lee: false,
                  }),
                ),
            ),
          ),
          mandos: mandos(
            mando("ir:inventario", "Ver el inventario", { clase: "fuerte" }),
          ),
        };
      if (S.modo === "otro")
        return {
          ...base,
          teclas: buscados("es"),
          mandos: campo("Qué producto es"),
        };
      if (S.modo === "corregir")
        return {
          ...base,
          teclas: grupo("Corregir la línea", "", formulario(l), "recto"),
          mandos: mandos(
            '<button class="mando fuerte" type="submit" form="correccion" data-f="guardarlinea"><span>Guardar</span></button>',
            mando("cerrar", "Cancelar"),
          ),
        };
      return {
        ...base,
        teclas:
          grupo(
            pendiente(l) ? "Qué es" : "Si no es así",
            "",
            teclado(opciones),
          ) + lineas,
        mandos: mandos(
          faltan
            ? mando("siguiente", "Siguiente", {
                clase: "fuerte",
                nombre: `Ir a la siguiente línea por aclarar, faltan ${faltan}`,
              })
            : mando("guardarticket", "Guardar todo", { clase: "fuerte" }),
          mando("modo:corregir", "Corregir", {
            nombre: `Corregir la línea ${l.nombre}`,
          }),
          S.modo === "foto" ? mando("cerrar", "Quitar foto") : foto2,
        ),
      };
    },

    cuenta() {
      const A = Ajustes;
      const AJUSTES = {
        yo: [
          D.persona.nombre,
          D.hogar,
          "Aquí eliges cómo se ve la app y con qué mano la llevas.",
        ],
        hogar: [
          "Hogar y personas",
          "Quién vive aquí",
          "Invitar, quitar a alguien, sitios de la casa y moneda.",
        ],
        avisos: [
          "Avisos",
          "Cuándo te decimos algo",
          "Lo que caduca, lo que se acaba y a qué hora.",
        ],
        seguridad: [
          "Seguridad",
          "Cómo entras",
          "Contraseña, llaves de acceso y dispositivos abiertos.",
        ],
        datos: [
          "Tus datos",
          "Son de esta casa",
          "Descargar todo el inventario o borrar la cuenta.",
        ],
      };
      const [titulo, e, d] = AJUSTES[S.sel.cuenta];
      const opcion = (que, id, t, extra = "") =>
        tecla({
          f: `pon:${que}:${id}`,
          titulo: t,
          bajo: extra,
          puesta: (que === "mano" ? S.mano : A.estado[que]) === id,
        });
      return {
        lectura: lectura({ donde: "Cuenta", titulo, estado: e, detalle: [d] }),
        teclas:
          grupo(
            "Ir a",
            "",
            teclado([
              tecla({
                f: "ir:cocina",
                titulo: "Cocina",
                bajo: "Para leer de lejos",
                lee: false,
              }),
              tecla({
                f: "ir:sistema",
                titulo: "Muestrario",
                bajo: "Cómo está hecho Pulgar",
                lee: false,
              }),
            ]),
          ) +
          grupo(
            "Mano",
            "",
            teclado([
              opcion("mano", "izquierda", "Izquierda"),
              opcion("mano", "derecha", "Derecha"),
            ]),
          ) +
          grupo(
            "Luz",
            "",
            teclado([
              opcion("tema", "light", "Clara"),
              opcion("tema", "dark", "Oscura"),
              opcion("tema", "sistema", "Como el móvil"),
            ]),
          ) +
          grupo(
            "Colores",
            "",
            teclado(
              A.sistema.paletas.map((p) =>
                opcion(
                  "paleta",
                  p.id,
                  p.nombre.split(" (")[0],
                  `<span class="mini" data-theme="${document.documentElement.dataset.theme}" data-paleta="${p.id}"></span>`,
                ),
              ),
            ),
          ) +
          grupo(
            "Letra",
            "",
            teclado(
              A.sistema.tipografias.map((t) =>
                opcion(
                  "tipografia",
                  t.id,
                  t.nombre,
                  `<span class="letra" data-tipografia="${t.id}">Leche, 2 litros</span>`,
                ),
              ),
            ),
          ) +
          grupo(
            "Ajustes",
            "",
            teclado(
              ["hogar", "avisos", "seguridad", "datos"].map((k) =>
                tecla({
                  f: `ver:${k}`,
                  titulo: AJUSTES[k][0],
                  bajo: AJUSTES[k][1],
                  puesta: S.sel.cuenta === k,
                }),
              ),
            ),
          ),
        mandos: "",
      };
    },

    sistema: () => ({
      lectura: lectura({
        donde: "Muestrario de Pulgar",
        titulo: "Arriba se lee, abajo se toca",
        cifra: S.muestra,
        lado: `de 6 litros${PAUSA}<small>${S.muestra < 6 ? `faltan ${6 - S.muestra}` : "está completo"}</small>`,
      }),
      partes: 6,
      llenas: S.muestra,
      teclas: Muestrario(S.muestraTecla),
      mandos: mandos(
        mando("muestra:1", "1 litro", {
          icon: "mas",
          clase: "fuerte",
          nombre: "Añadir 1 litro a la muestra",
        }),
        mando("muestra:-1", "1 litro", {
          icon: "menos",
          clase: "fuerte",
          nombre: "Quitar 1 litro a la muestra",
        }),
        mando("barrer", "Ver barrido"),
      ),
    }),
  };

  const NAV = [
    ["hoy", "Hoy", "inicio"],
    ["inventario", "Inventario"],
    ["compra", "Compra"],
    ["ticket", "Tickets"],
    ["cocina", "Cocina"],
    ["cuenta", "Cuenta"],
  ];

  // ---------------------------------------------------------------- actions
  function siguienteLinea() {
    const k = datos.lineas.findIndex(pendiente);
    if (k >= 0) S.sel.ticket = k;
  }
  function resuelve(texto, cambios) {
    hacer(texto, () => {
      Object.assign(datos.lineas[S.sel.ticket], cambios);
      siguienteLinea();
    });
    S.modo = null;
  }
  const ponEnLista = (nombre, extra) =>
    datos.items.push({
      id: `n${datos.items.length}`,
      nombre,
      n: 1,
      unidad: "unidades",
      tienda: null,
      casa: "No está en el inventario",
      mejor: null,
      comprado: false,
      ...extra,
    });

  let leido = "";
  let vista;

  const ACCIONES = {
    muestra: (d) =>
      (S.muestra = Math.max(0, Math.min(6, S.muestra + Number(d)))),
    prueba: (t) => (S.muestraTecla = t),
    barrer: () => (leido = "otra vez"),
    ver(id) {
      S.sel[S.pantalla] = id;
      S.modo = null;
      olvida();
    },
    linea(k) {
      S.sel.ticket = Number(k);
      S.modo = null;
      olvida();
    },
    abre(id) {
      S.sel.inventario = id;
      location.hash = "inventario";
    },
    ir: (a) => void (location.hash = a),
    modo(m) {
      // Where to go back to: the first way in, however far it went from there.
      if (!S.modo) [S.abridor, S.altura] = [`modo:${m}`, scrollY];
      S.modo = m;
      S.q = "";
      S.borrador = null;
      olvida();
    },
    cerrar: () => (S.modo = null),
    callar: () => (S.hecho = null),
    deshacer() {
      datos = S.hecho.antes;
      S.sel = S.hecho.sel;
      S.hecho = null;
      return "Deshecho";
    },
    usar(id) {
      const p = producto(id);
      const n = Math.min(paso(p), p.stock);
      if (n <= 0) return void (S.hecho = { texto: `No queda ${p.nombre}` });
      hacer(
        `Usado ${cant(p, n)} de ${p.nombre}`,
        () => (p.stock = Math.round((p.stock - n) * 100) / 100),
      );
    },
    mas(id) {
      const p = producto(id);
      hacer(
        `Añadido ${cant(p, paso(p))} de ${p.nombre}`,
        () => (p.stock = Math.round((p.stock + paso(p)) * 100) / 100),
      );
    },
    lista(id) {
      const p = producto(id);
      const ya = enLista(id);
      hacer(
        ya ? `${p.nombre}, fuera de la lista` : `${p.nombre}, en la lista`,
        () => {
          datos.items = datos.items.filter((i) => i.id !== id);
          if (!ya)
            ponEnLista(p.nombre, {
              id,
              n: Math.max(1, Math.ceil((p.minimo ?? 1) - p.stock)),
              unidad: p.unidades,
              casa: `En casa: ${cant(p)}`,
            });
        },
      );
    },
    carro(id) {
      const i = datos.items.find((x) => x.id === id);
      hacer(
        i.comprado
          ? `${i.nombre}, otra vez por comprar`
          : `${i.nombre}, al carro`,
        () => {
          i.comprado = !i.comprado;
          S.sel.compra = i.comprado ? (porComprar()[0]?.id ?? null) : id;
        },
      );
    },
    pide(d) {
      const i = datos.items.find((x) => x.id === S.sel.compra);
      const n = Math.max(1, i.n + Number(d));
      const igual = n === i.n;
      i.n = n;
      S.hecho = null;
      return `${igual ? "Menos no se puede. " : ""}${num(n)} ${uds2(i)}`;
    },
    guardarcompra: () =>
      hacer(
        "Compra guardada en el inventario",
        () => {
          for (const i of datos.items)
            if (i.comprado && producto(i.id)) producto(i.id).stock += i.n;
          datos.items = porComprar();
          S.modo = null;
          S.sel.compra = datos.items.some((i) => i.id === S.sel.compra)
            ? S.sel.compra
            : (datos.items[0]?.id ?? null);
        },
        true,
      ),
    anadir() {
      const nombre = S.q.trim();
      if (!nombre)
        return void (S.fallos.campo = "Escribe qué falta. Por ejemplo, pan.");
      hacer(`${nombre}, en la lista`, () => ponEnLista(nombre));
      S.modo = null;
    },
    es: (v) => {
      const nombre = producto(v)?.nombre ?? v;
      resuelve(`Es ${nombre}`, { estado: "confirmado", producto: nombre });
    },
    crear: () =>
      resuelve(`${datos.lineas[S.sel.ticket].nombre}, creado`, {
        estado: "creado",
        producto: datos.lineas[S.sel.ticket].nombre,
      }),
    fuera: () =>
      resuelve(`${datos.lineas[S.sel.ticket].nombre}, fuera`, {
        estado: "fuera",
        producto: undefined,
      }),
    siguiente() {
      S.modo = null;
      olvida();
      const n = datos.lineas.length;
      for (let k = 1; k <= n; k++)
        if (pendiente(datos.lineas[(S.sel.ticket + k) % n]))
          return void (S.sel.ticket = (S.sel.ticket + k) % n);
    },
    guardarticket() {
      S.modo = null;
      hacer(
        "Ticket guardado",
        () => {
          for (const l of datos.lineas) {
            if (l.estado === "fuera") continue;
            let p = datos.productos.find((x) => x.nombre === l.producto);
            if (!p) {
              p = {
                id: `t${datos.productos.length}`,
                nombre: l.producto,
                marca: null,
                categoria: "Sin categoría",
                ubicacion: "Despensa",
                stock: 0,
                minimo: null,
                unidad: "unidad",
                unidades: "unidades",
                caducaEn: null,
              };
              datos.productos.push(p);
            }
            // "12U" on the receipt is how many of them one line brings; "100U"
            // of something new is what the packet holds.
            p.stock +=
              l.estado === "creado"
                ? 1
                : Number(/(\d+)U$/.exec(l.leido)?.[1] ?? 1);
          }
          datos.guardado = true;
        },
        true,
      );
    },
    sitio(u) {
      const p = producto(S.sel.inventario);
      hacer(`${p.nombre}, ahora en ${u}`, () => (p.ubicacion = u));
      S.modo = null;
    },
    minimo(d) {
      const p = producto(S.sel.inventario);
      p.minimo = Math.max(0, (p.minimo ?? 0) + Number(d)) || null;
      S.hecho = null;
      return p.minimo ? `Al menos ${cant(p, p.minimo)}` : "Sin mínimo";
    },
    pon(v) {
      const [que, id] = v.split(":");
      if (que !== "mano") return Ajustes.aplicar({ [que]: id });
      S.mano = id;
      try {
        localStorage.setItem("pulgar-mano", id);
      } catch {}
    },
  };

  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const ancho = matchMedia("(min-width: 45rem)");

  /** Lays the arc and cuts every key by it: all of them share one curve. */
  function traza() {
    const {
      dataset,
      style: raiz,
      clientWidth: ancho,
    } = document.documentElement;
    const alto = innerHeight;
    const fondo = Math.min(ancho * 0.165, 120, alto * 0.16);
    const y = curva(ancho, fondo, S.mano);
    raiz.setProperty("--arco", `${fondo}px`);
    // What stays put is measured, never counted: with large letters, a phone on
    // its side or a zoom it would leave nothing to press. First the reading lets
    // go and leaves its line beside the actions, then the sections, then all.
    const mandos = $("mandos");
    const nota = mandos.querySelector(".hecho")?.offsetHeight ?? 0;
    delete dataset.corta;
    if (
      $("leer").offsetHeight + fondo + $("puente").offsetHeight - nota >
      alto * 0.66
    ) {
      dataset.corta = "lectura";
      if ($("puente").offsetHeight > alto * 0.36) dataset.corta = "secciones";
      if (mandos.offsetHeight > alto * 0.5 || alto < 320)
        dataset.corta = "todo";
    }
    arco($("arco"), y, {
      ancho,
      fondo,
      partes: vista.partes,
      llenas: vista.llenas,
    });
    // As wide as a tablet, but not with letters this big: one column.
    const rem = Number.parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );
    dataset.letra = ancho >= 720 && ancho < 45 * rem ? "grande" : "";
    // Rows of the same length, so that one key is never left as a whole row.
    for (const t of $("teclas").querySelectorAll(".teclado, .filas")) {
      const minimo =
        Number.parseFloat(getComputedStyle(t).getPropertyValue("--minimo")) *
        rem;
      const caben = Math.max(1, Math.floor(ancho / minimo));
      const n = t.querySelectorAll(":scope > :not(.saltar)").length;
      t.style.setProperty("--columnas", Math.ceil(n / Math.ceil(n / caben)));
    }
    // A heading long enough to meet the arc goes under it.
    for (const h of $("teclas").querySelectorAll(".grupo:not(.muestra) > h2")) {
      const letras = document.createRange();
      letras.selectNodeContents(h);
      const { left, right } = letras.getBoundingClientRect();
      h.style.paddingTop = `${Math.max(y(left), y(right)) + 10}px`;
    }
    const teclas = [...$("teclas").querySelectorAll(".tecla, .marca")];
    const cortes = teclas.map((t) => corta(t, y, ancho));
    teclas.forEach((t, i) => {
      const { corte, raya, ...caja } = cortes[i];
      Object.assign(t.style, caja);
      t.style.setProperty("--raya", raya);
      t.style.setProperty("--corte", corte);
    });
    // What the keyboard focuses must not end up under what stays put.
    const abajo = { todo: 0, secciones: mandos.offsetHeight };
    raiz.scrollPaddingTop = dataset.corta
      ? "1rem"
      : `${$("leer").offsetHeight + fondo}px`;
    raiz.setProperty(
      "--pie",
      `${(abajo[dataset.corta] ?? $("puente").offsetHeight) + 16}px`,
    );
  }

  /** The new reading opens from the thumb's corner, over the old one. */
  function barrido(viejo) {
    if (quieto.matches || !viejo) return;
    const caja = $("lectura");
    const fantasma = document.createElement("div");
    fantasma.className = "lectura fantasma";
    fantasma.setAttribute("aria-hidden", "true");
    fantasma.innerHTML = viejo;
    caja.before(fantasma);
    const x = S.mano === "derecha" ? "100%" : "0%";
    const giro = caja.animate(
      { clipPath: [`circle(0% at ${x} 110%)`, `circle(160% at ${x} 110%)`] },
      { duration: 340, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
    giro.onfinish = giro.oncancel = () => fantasma.remove();
  }

  let abierto = null;
  const zonaDe = (el) => el?.closest?.("#lectura, #teclas, #mandos, #nav");
  const hermanas = (el) => [
    ...zonaDe(el).querySelectorAll(
      el.matches(".marca") ? ".marca" : "[data-f]",
    ),
  ];

  /** Everything is drawn again: this puts the focus back, or on what follows. */
  function enfoca(f, zona, puesto) {
    const teclas = $("teclas");
    const abre = S.modo && S.modo !== abierto;
    const cierra = !S.modo && abierto;
    const primera = teclas.querySelector(".tecla");
    const fuerte = $("mandos").querySelector(".mandos .fuerte");
    const mismo = (id, donde) =>
      (donde ?? document).querySelector(`[data-f="${CSS.escape(id)}"]`);
    // A line that is ticked leaves its place: the next one has taken it.
    const marcada = f.startsWith("carro:") && zona === teclas;
    const nuevo =
      document.querySelector("[aria-invalid]") ??
      (abre
        ? ($("campo") ??
          teclas.querySelector("input") ??
          (["mas", "sitio"].includes(S.modo) ? primera : null))
        : null) ??
      (marcada ? teclas.querySelectorAll(".marca")[puesto] : null) ??
      mismo(f, zona) ??
      (cierra ? mismo(S.abridor) : null) ??
      (S.pantalla === "ticket" && pendientes() ? primera : null) ??
      (S.modo === "minimo" ? fuerte : mismo("cerrar", $("mandos"))) ??
      fuerte ??
      primera;
    nuevo?.focus();
  }

  function pinta(tocado) {
    const activo = tocado?.isConnected ? tocado : document.activeElement;
    const [foco, zona] = [activo?.dataset?.f, zonaDe(activo)];
    const puesto = foco ? hermanas(activo).indexOf(activo) : 0;
    const raiz = document.documentElement;
    raiz.dataset.pantalla = S.pantalla;
    raiz.dataset.mano = S.mano;
    vista = PANTALLAS[S.pantalla]();
    const clave = [
      S.pantalla,
      S.sel[S.pantalla],
      S.modo === "foto" || S.modo === "precios",
    ].join();
    const viejo = leido && leido !== clave ? $("lectura").innerHTML : "";
    leido = clave;
    for (const f of document.querySelectorAll(".fantasma")) f.remove();
    $("lectura").innerHTML = vista.lectura;
    $("teclas").innerHTML = vista.teclas;
    // After the chosen key, a way straight to what it is for.
    const puesta = $("teclas").querySelector(
      '.tecla[data-f^="ver:"][aria-pressed="true"], .tecla[data-f^="linea:"][aria-pressed="true"]',
    );
    if (puesta && vista.mandos)
      puesta.insertAdjacentHTML(
        "afterend",
        '<a class="saltar" href="#mandos" data-salta="mandos">Ir a las acciones</a>',
      );
    const h = S.hecho;
    const dice = $("lectura");
    const cifra = dice.querySelector(".cifra");
    $("mandos").innerHTML =
      (h
        ? `<p class="hecho"><span>${esc(h.texto)}</span>${h.antes ? mando("deshacer", "Deshacer") : ""}${h.queda ? mando("callar", "Cerrar", { nombre: "Cerrar el aviso" }) : ""}</p>`
        : S.modo
          ? ""
          : // Only seen when the reading has let go; who hears has the reading.
            `<p class="breve" aria-hidden="true"><span><b>${dice.querySelector(".titulo").innerHTML}</b>${cifra ? `, ${cifra.querySelector("b").textContent} ${cifra.querySelector("span").firstChild.textContent}` : ""}</span></p>`) +
      (vista.mandos ? `<div class="mandos">${vista.mandos}</div>` : "");
    $("mandos").hidden = !h && !vista.mandos;
    // On a phone the kitchen and this sheet are reached from the account.
    const seccion =
      S.pantalla === "sistema" || (S.pantalla === "cocina" && !ancho.matches)
        ? "cuenta"
        : S.pantalla;
    $("nav").innerHTML = NAV.map(
      ([id, t, a = id]) =>
        `<a href="#${a}" class="nav-${id}" data-f="nav:${id}"${id === seccion ? ' aria-current="page"' : ""}>${icono(id)}<span>${t}</span></a>`,
    ).join("");
    $("mandos").setAttribute(
      "aria-label",
      S.pantalla === "sistema"
        ? "Qué puedes hacer"
        : `Qué puedes hacer con ${dice.querySelector(".titulo").textContent}`,
    );
    document.title = `${$("lectura").querySelector("h1").textContent} · Pulgar`;
    traza();
    barrido(viejo);

    if (S.modo !== abierto) scrollTo(0, S.modo ? 0 : S.altura);
    if (foco) enfoca(foco, zona && $(zona.id), puesto);
    abierto = S.modo;
  }

  /** Said by the live region. Emptied first, or the same words twice are one. */
  let espera;
  function di(texto, tarda = 50) {
    clearTimeout(espera);
    $("voz").textContent = "";
    espera = setTimeout(() => ($("voz").textContent = texto), tarda);
  }
  /** The reading, as heard: name, state, how much there is and the rest. */
  const oida = (cambio = "") => {
    const titulo = $("lectura").querySelector(".titulo").textContent;
    // What was done already names it: once is enough.
    const partes = [
      cambio.includes(titulo) ? "" : ".titulo",
      ".estado",
      ".cifra",
      ".dice p:not(.estado)",
    ]
      .filter(Boolean)
      .flatMap((s) => [...$("lectura").querySelectorAll(s)])
      .map((x) => x.textContent.trim().replace(/\.$/, ""));
    return [cambio, ...partes].filter(Boolean).join(". ");
  };

  document.addEventListener("click", (e) => {
    const f = e.target.closest("button[data-f]")?.dataset.f;
    if (!f || f === "guardarlinea") return;
    const [que, ...resto] = f.split(":");
    const [modo, hecho] = [S.modo, S.hecho];
    S.fallos = {};
    const dicho = ACCIONES[que](resto.join(":"));
    pinta(e.target.closest("button"));
    // A field with a mistake is heard when the focus lands on it.
    if (Object.keys(S.fallos).length) return;
    // Another screen, or a field, is heard when the focus lands on it.
    if (["pon", "callar", "ir", "abre"].includes(que)) return;
    if (S.modo !== modo && $("campo")) return;
    if (que === "pide" || que === "minimo") return di(dicho);
    if (S.modo && S.modo !== modo && !["foto", "precios"].includes(S.modo))
      return di($("teclas").querySelector("h2").textContent);
    const cambio = S.hecho && S.hecho !== hecho ? S.hecho.texto : "";
    di(oida(que === "deshacer" ? dicho : cambio));
  });
  document.addEventListener("click", (e) => {
    const salta = e.target.closest("[data-salta]");
    if (!salta) return;
    // The address says which screen this is, so it is not touched.
    e.preventDefault();
    const zona = $(salta.dataset.salta);
    (
      zona.querySelector(".mandos .fuerte") ??
      zona.querySelector("button, a") ??
      $("nav").querySelector("a")
    ).focus();
  });
  document.addEventListener("input", (e) => {
    if (e.target.form?.id === "correccion")
      S.borrador = Object.fromEntries(new FormData(e.target.form));
    if (e.target.id !== "campo") return;
    S.q = e.target.value;
    if (S.modo === "anadir") return;
    $("teclas").innerHTML = PANTALLAS[S.pantalla]().teclas;
    traza();
    di(
      $("teclas").querySelector(".grupo").textContent.startsWith("Nada")
        ? "Nada con ese nombre. Prueba con menos letras."
        : $("teclas").querySelector("h2").textContent,
      500,
    );
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && S.modo)
      $("mandos").querySelector('[data-f="cerrar"]')?.click();
    if (e.key === "Enter" && e.target.id === "campo") {
      // Or the same Enter goes on to press what gets the focus.
      e.preventDefault();
      $("mandos").querySelector('[data-f="anadir"]')?.click();
    }
  });
  document.addEventListener("submit", (e) => {
    e.preventDefault();
    const c = Object.fromEntries(new FormData(e.target));
    const nombre = c.nombre.trim();
    const precio = /^(\d{1,5})(?:[.,](\d{1,2}))?\s*€?$/.exec(c.precio.trim());
    S.borrador = c;
    S.fallos = {
      ...(nombre
        ? {}
        : { nombre: "Falta el nombre. Escribe qué producto es." }),
      ...(precio
        ? {}
        : {
            precio: "Falta un precio que se entienda. Solo números, como 1,85.",
          }),
    };
    const boton = $("mandos").querySelector(".fuerte");
    if (Object.keys(S.fallos).length) return pinta(boton);
    hacer("Línea corregida", () =>
      Object.assign(datos.lineas[S.sel.ticket], {
        nombre,
        precio: `${precio[1]},${(precio[2] ?? "").padEnd(2, "0")} €`,
      }),
    );
    S.modo = null;
    pinta(boton);
    di(oida(S.hecho.texto));
  });

  function llega() {
    const id = location.hash.slice(1) || "inicio";
    const primera = !S.pantalla;
    S.pantalla = id === "inicio" || !PANTALLAS[id] ? "hoy" : id;
    S.modo = null;
    olvida();
    pinta();
    scrollTo(0, 0);
    if (primera) return;
    // Another screen is read from its title, not from the foot of the last one.
    const titulo = $("lectura").querySelector("h1");
    titulo.focus({ preventScroll: true });
  }
  addEventListener("hashchange", llega);
  addEventListener("resize", () => traza());
  ancho.addEventListener("change", () => pinta());
  document.addEventListener("ajustes", () => S.pantalla && pinta());
  llega();
  // Another typeface arrives after it is chosen, and the keys are cut to fit it.
  document.fonts.addEventListener("loadingdone", () => traza());
})();
