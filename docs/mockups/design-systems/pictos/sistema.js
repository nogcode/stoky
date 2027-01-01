/** #sistema: the specimen sheet. Everything it states about colour is measured. */
(() => {
  const P = window.Pictos;
  const { categoria: simbolo, icono, iconos } = window.Simbolos;
  const S = window.STOKY;

  /* ---- Measuring -------------------------------------------------------- */
  const pincel = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  /** Any CSS colour, as the hex the browser paints. */
  function hex(color) {
    pincel.fillStyle = color;
    pincel.fillRect(0, 0, 1, 1);
    const [r, g, b] = pincel.getImageData(0, 0, 1, 1).data;
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }
  const luz = (h) =>
    [1, 3, 5]
      .map((i) => Number.parseInt(h.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((suma, v, i) => suma + v * [0.2126, 0.7152, 0.0722][i], 0);
  function contraste(a, b) {
    const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
    // Cut, not rounded: 6,96 is not 7.
    const r = Math.floor(((x + 0.05) / (y + 0.05)) * 10) / 10;
    return r.toFixed(1).replace(".", ",");
  }
  const crudo = (nombre) =>
    getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
  const token = (nombre) => hex(crudo(nombre));

  const banda = (nombre, fondo, letra) => {
    const [f, t] = [token(fondo), token(letra)];
    return `<div class="banda" style="background:var(${fondo});color:var(${letra})"><b>${nombre}</b><span>${f}</span><span>texto ${t}</span><span>${contraste(f, t)} a 1</span></div>`;
  };
  const colores = () => `
    ${banda("Símbolo sobre el fondo", "--campo", "--tinta")}
    ${banda("Símbolo cuando queda poco", "--suelo-pronto", "--dibujo-pronto")}
    ${banda("Símbolo cuando corre prisa", "--suelo-ya", "--dibujo-ya")}
    ${banda("Placa cuando queda poco", "--pronto", "--en-placa")}
    ${banda("Placa cuando corre prisa", "--ya", "--en-placa")}
    ${banda("Hoja de trabajo", "--papel", "--tinta")}
    ${banda("Texto secundario", "--papel", "--tinta-2")}
    ${banda("Botón tranquilo", "--hueco", "--tinta")}
    ${banda("Botón principal y avisos", "--tinta", "--papel")}
    <div class="banda banda-borde"><b>Borde de un campo</b><span>${token("--borde")}</span><span>sobre ${token("--papel")}</span><span>${contraste(token("--papel"), token("--borde"))} a 1</span></div>`;

  /* ---- The wheel ---------------------------------------------------------- */
  const ESQUEMA = {
    anden:
      "Complementario partido: los dos tonos que hay a cada lado del opuesto.",
    ambulatorio: "Tríada: tres tonos a la misma distancia.",
    parque: "Análogo: un solo arco, a pasos iguales.",
    jacaranda:
      "Complementario: un tono y su opuesto, que se llena según corre prisa.",
  };
  /* Each job has one of the three shapes, so the wheel is read without colour. */
  const OFICIO = [
    ["--campo", "El fondo, que manda", "M-7 0A7 7 0 1 0 7 0A7 7 0 1 0 -7 0Z"],
    ["--pronto", "Queda poco", "M-6 7V-7A14 14 0 0 1 8 7Z"],
    ["--ya", "Corre prisa", "M-7 -5H7V5H-7Z"],
  ];
  const punto = (h, radio) =>
    [Math.cos, (a) => -Math.sin(a)]
      .map((f) => (f((h * Math.PI) / 180) * radio).toFixed(1))
      .join(" ");
  const grados = (n) => `${Math.round(n)}°`;
  function rueda() {
    const puntos = OFICIO.map(([nombre, oficio, d]) => {
      const [l, c, h] = crudo(nombre)
        .match(/[\d.]+/g)
        .map(Number);
      return { nombre, oficio, d, l, c, h };
    });
    // The fullest colour reaches the edge; the others, in proportion.
    const tope = Math.max(...puntos.map((p) => p.c));
    const en = ({ c, h }) => punto(h, (c / tope) * 62);
    const [{ h: manda }] = puntos;
    const lejos = ({ h }) => {
      const a = Math.abs(h - manda) % 360;
      return Math.min(a, 360 - a);
    };
    const aro = Array.from({ length: 72 }, (_, i) => {
      const [a, b] = [i * 5, i * 5 + 5.4];
      return `<path fill="oklch(${puntos[1].l} 0.054 ${a + 2.5})" d="M${punto(a, 82)}L${punto(a, 98)}L${punto(b, 98)}L${punto(b, 82)}Z"/>`;
    }).join("");
    const marca = (d) =>
      `<svg class="rueda-marca" viewBox="-9 -9 18 18" aria-hidden="true"><path d="${d}"/></svg>`;
    return `<svg class="rueda" viewBox="-100 -100 200 200" aria-hidden="true">${aro}
      <circle class="rueda-guia" r="72"/><circle class="rueda-guia" r="36"/>
      <path class="rueda-radio" d="${puntos.map((p) => `M0 0L${en(p)}`).join("")}"/>
      ${puntos.map((p) => `<path class="rueda-punto" transform="translate(${en(p)})" style="fill:var(${p.nombre})" d="${p.d}"/>`).join("")}</svg>
      <div class="prosa"><p><b>${ESQUEMA[window.Ajustes.estado.paleta]}</b></p>
      <ul class="rueda-lista">${puntos
        .map(
          (p, i) =>
            `<li style="--suelo:var(${p.nombre})">${marca(p.d)}<span><b>${p.oficio}</b><br />Tono ${grados(p.h)}${i ? `, a ${grados(lejos(p))} del que manda` : ""}. Luz ${Math.round(p.l * 100)}, color ${String(p.c).replace(".", ",")}.</span></li>`,
        )
        .join("")}</ul>
      <p>El ángulo es el tono y la distancia al centro, cuánto color tiene. Los puntos salen de los colores que se están usando.</p></div>`;
  }

  /* ---- Prices ------------------------------------------------------------ */
  const MESES = { oct: "Octubre", nov: "Noviembre", dic: "Diciembre" };
  const euros = (n) => `${n.toFixed(2).replace(".", ",")} €`;
  P.grafica = () => {
    const barato = Math.min(...S.precioLeche.map((p) => p.precio));
    const tope = Math.max(...S.precioLeche.map((p) => p.precio));
    return `<figure class="grafica"><figcaption>Precio del litro de leche entera</figcaption><ul>${S.precioLeche
      .map(
        (p) =>
          `<li class="${p.precio === barato ? "barato" : ""}"><span class="grafica-de">${MESES[p.mes]}, ${p.tienda}</span><span class="grafica-barra" style="width:${(p.precio / tope) * 100}%"></span><span class="grafica-precio">${euros(p.precio)}${p.precio === barato ? ", el más barato" : ""}</span></li>`,
      )
      .join("")}</ul></figure>`;
  };

  /* ---- The sheet --------------------------------------------------------- */
  const seccion = (id, titulo, cuerpo) =>
    `<section class="muestrario" aria-labelledby="m-${id}"><h2 id="m-${id}">${titulo}</h2>${cuerpo}</section>`;
  const TRES = [
    ["ok", "Hay bastante"],
    ["poco", "Queda poco"],
    ["nada", "Sin stock"],
  ];
  const DIBUJO = { ok: "Entero", poco: "Medio", nada: "Solo el contorno" };
  /** The word beside every drawing, here too. */
  const ICONO = {
    inicio: "Inicio",
    compra: "Compra",
    inventario: "Inventario",
    tickets: "Tickets",
    cocina: "Cocina",
    cuenta: "Tu cuenta",
    configuracion: "Configuración",
    mas: "Añadir",
    menos: "Usar uno",
    tick: "Hecho",
    cerrar: "Cerrar",
    consumo: "Consumo",
    buscar: "Buscar",
    escanear: "Escanear",
    subir: "Subir",
    foto: "Foto",
    corregir: "Corregir",
    deshacer: "Deshacer",
    abajo: "Desplegar",
    volver: "Volver",
    lista: "Lista",
    todo: "Todo",
    duda: "Sin saber cuál",
    aviso: "Atención",
  };
  const conEstados = (nombre, que = "") =>
    `<tr><th scope="row">${nombre}</th>${TRES.map(([e]) => `<td>${simbolo(que ? "" : nombre, e, que)}<span class="oculto">${DIBUJO[e]}</span></td>`).join("")}</tr>`;
  const tamano = (nombre, variable, peso) =>
    `<li><span class="muestra-letra" style="font-size:var(${variable});font-weight:var(${peso})">${nombre}</span><span class="ayuda">${Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(variable)) * Number.parseFloat(getComputedStyle(document.documentElement).fontSize)} px</span></li>`;
  const REJILLA = `<svg class="rejilla" viewBox="-1 -1 66 66" role="img" aria-label="Una botella sobre la rejilla de 64 unidades, con el círculo, el cuarto de círculo y la barra con que se construye">
    <path class="rejilla-lineas" d="M0 0H64V64H0ZM16 0V64M32 0V64M48 0V64M0 16H64M0 32H64M0 48H64"/>
    <g class="rejilla-forma"><path d="M21 2H43V10H21ZM23 13H41V19A12 12 0 0 0 53 31V36H11V31A12 12 0 0 0 23 19ZM11 39H53V55A7 7 0 0 1 46 62H18A7 7 0 0 1 11 55Z"/></g></svg>`;

  P.PANTALLAS.sistema = () => ({
    // It may break there and nowhere else when the letters are very large.
    titulo: "Configu\u00adración",
    cabecera: `<p class="cabecera-texto">Cómo se ve Stoky, y la muestra de todo lo que hay en el sistema Pictos.</p>`,
    despues: () => medir(),
    hoja: `
      <section class="muestrario" aria-labelledby="m-apariencia"><h2 id="m-apariencia">Apariencia</h2>${P.apariencia()}</section>
      ${seccion(
        "idea",
        "Primero se reconoce, luego se lee",
        `<div class="prosa"><p>Cada cosa tiene un símbolo macizo que se encuentra antes de leer su nombre, a un metro y con prisa. La palabra está siempre al lado.</p>
        <p>El mismo dibujo dice cuánto queda: entero si hay bastante, a medias si queda poco y solo su contorno si no hay. El color dice cuánta prisa corre, y la placa de al lado lo dice con palabras.</p></div>`,
      )}
      ${seccion(
        "giro",
        "El símbolo gira por piezas",
        `<div class="giro" data-producto-muestra>
          <div class="giro-simbolos">${simbolo("Lácteos", "ok")}${simbolo("", "ok", "Queso")}${simbolo("Mascotas", "ok")}</div>
          ${P.interruptor("Cuánto queda", TRES, "ok")}
          <p class="ayuda">Cada pieza da un cuarto de vuelta sobre una esquina de su caja y sale de ella: 360 ms, frenando al final, sin rebote. Un botón cede en 160 ms. Con el movimiento reducido el cambio es inmediato.</p>
        </div>`,
      )}
      ${seccion(
        "simbolos",
        "Los símbolos",
        `<table class="estados"><thead><tr><th scope="col"><span class="oculto">Símbolo</span></th>${TRES.map(([, t]) => `<th scope="col">${t}</th>`).join("")}</tr></thead>
        <tbody>${["Lácteos", "Frescos", "Congelados", "Despensa", "Desayuno", "Hogar"].map((c) => conEstados(c)).join("")}
        ${["Yogur", "Huevos", "Espinacas", "Pollo", "Queso", "Guisantes", "Merluza", "Arroz", "Aceite", "Tomate", "Galletas", "Papel higiénico", "Servilletas", "Detergente", "Bombillas"].map((c) => conEstados(c, c)).join("")}
        ${conEstados("Mascotas")}</tbody></table>
        <p class="ayuda prosa">Un producto conocido lleva su dibujo; si no lo tiene, el de su categoría; y una categoría que alguien inventa, como Mascotas, lleva su inicial en un disco.</p>`,
      )}
      ${seccion(
        "iconos",
        "Lugares y acciones",
        `<ul class="iconos">${iconos.map((i) => `<li>${icono(i)}<span>${ICONO[i]}</span></li>`).join("")}</ul>`,
      )}
      ${seccion(
        "forma",
        "Círculo, cuarto y barra",
        `<div class="forma">${REJILLA}<div class="prosa"><p>Todo se dibuja en 64 unidades. Las piezas se separan 3 y el contorno mide 4,5.</p><ul class="esquinas"><li><i class="e-circulo"></i><span><b>Círculo, 24 px.</b> Lo que se pulsa o se rellena: la mitad de los 48 que mide un botón.</span></li><li><i class="e-cuarto"></i><span><b>Cuarto, 40 px.</b> Una superficie, en la única esquina que da a la página. Son los 24 de un control más los 16 que lo separan, así que comparten centro.</span></li><li><i class="e-barra"></i><span><b>Barra, recta.</b> Lo que solo dice algo, y todo borde que toca a otro.</span></li></ul><p>Los espacios van de 4 en 4 px. No hay líneas, sombras ni marcos de adorno.</p></div></div>`,
      )}
      ${seccion("color", "Colores y contraste", `<div class="forma" id="rueda"></div><div class="bandas" id="bandas"></div>`)}
      ${seccion("letra", "Letra", `<ul class="letras" id="letras"></ul>`)}
      ${seccion(
        "botones",
        "Botones",
        `<div class="surtido" inert>
          <span class="boton">Añadir stock</span>
          <span class="boton suave">${icono("consumo")}Apuntar consumo</span>
          <span class="boton suave forzar-foco">Con el foco</span>
          <span class="boton forzar-pulsado">Pulsado</span>
          <span class="boton" aria-disabled="true">No disponible</span>
          <span class="boton suave" aria-busy="true">Guardando…</span></div>
          <div class="surtido">
          <button type="button" class="boton suave" data-hacer="abrir-consumo">Abrir un diálogo</button>
          <button type="button" class="boton suave" data-hacer="muestra-aviso">Ver un aviso</button></div>`,
      )}
      ${seccion(
        "campos",
        "Campos",
        `<div class="campos" inert>
          <div class="campo-control"><label for="m-1">Cantidad</label><input id="m-1" value="2" aria-describedby="m-1a" /><p class="ayuda" id="m-1a">En litros. Ahora quedan 2 litros.</p></div>
          <div class="campo-control"><label for="m-2">Cantidad usada</label><input id="m-2" value="0" aria-invalid="true" aria-describedby="m-2a" /><p class="ayuda error" id="m-2a">${icono("aviso")}<span>Tiene que ser más que cero. Escribe un número, como 2.</span></p></div>
          ${P.seleccion(
            "m-3",
            "Ubicación",
            S.ubicaciones.map((u) => [u, u]),
            "Nevera",
          )}</div>`,
      )}
      ${seccion(
        "piezas",
        "Piezas de una lista",
        `<p class="surtido"><span class="placa ya">Sin stock</span> <span class="placa pronto">Queda poco</span> <span>Correcto</span></p>
        <ul class="lista">${P.filaExistencias(P.porId("leche"))}</ul>`,
      )}
      ${seccion(
        "vacio",
        "Cuando no hay nada, y mientras llega",
        `<div class="vacio">${simbolo("Despensa", "nada")}<p><b>No hay nada apuntado</b></p><p>Cuando algo baje del mínimo aparecerá aquí.</p></div>
        <div class="cargando" inert>${"<i></i>".repeat(3)}<p>Cargando…</p></div>`,
      )}
      ${seccion("precio", "Precios", P.grafica())}
      ${seccion("marca", "Icono de la aplicación", `<div class="surtido"><span class="app">${P.MARCA}</span><span class="app app-chica">${P.MARCA}</span></div>`)}`,
  });

  function medir() {
    if (!P.$("#bandas")) return;
    P.$("#rueda").innerHTML = rueda();
    P.$("#bandas").innerHTML = colores();
    P.$("#letras").innerHTML =
      tamano("Inventario", "--letra-titulo", "--peso-titulo") +
      tamano("Se está acabando", "--letra-seccion", "--peso-titulo") +
      tamano(
        "Aceite de oliva virgen extra",
        "--letra-nombre",
        "--peso-fuerte",
      ) +
      tamano(
        "Mejor precio: 0,85 € el litro en Lidl",
        "--letra-texto",
        "--peso-texto",
      ) +
      tamano("Caduca en 3 meses", "--letra-aviso", "--peso-texto");
  }
  document.addEventListener("ajustes", medir);

  const alternar = P.HACER.alternar;
  P.HACER.alternar = (b) => {
    alternar(b);
    for (const s of document.querySelectorAll(".giro-simbolos .simbolo"))
      s.dataset.estado = b.dataset.id;
    P.$(".giro-simbolos").dataset.tono = P.TONO[b.dataset.id];
  };
  P.HACER["muestra-aviso"] = () =>
    P.avisa(
      "Has usado 1 litro de «Leche entera». Queda 1 litro, menos del mínimo.",
      () => "Deshecho. Quedan 2 litros de «Leche entera».",
      () => P.$('[data-hacer="muestra-aviso"]'),
    );
})();
