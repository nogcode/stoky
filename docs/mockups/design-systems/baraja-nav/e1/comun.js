/* Las pantallas de dentro, iguales en las tres ideas. No dicen cómo se llega. */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const s = P.seguro;

  let foto = false;
  let leido = false;
  let filtro = "";

  const vuelta = (p) => p.caducaEn !== null && p.caducaEn <= 0 && p.stock > 0;
  const marca = (p) => (p.id === "detergente" ? 'data-fin="detergente"' : "");

  /* Una fila propia: el nombre lleva a la ficha y cada idea pone sus verbos. */
  const fila = (
    p,
    verbos = "",
    { href = `#producto/${p.id}`, mas = "" } = {},
  ) =>
    `<li class="fila ${vuelta(p) ? "dorso" : ""}" ${marca(p)}><div><h3><a class="nombre" href="${href}">${s(p.nombre)}</a></h3><p class="suave">${[p.marca, B.cantidad(p)].filter(Boolean).map(s).join(". ")}</p></div><div class="datos">${P.lugar(p.lugar)}${B.situacion(p) === "bien" ? "" : P.deStock(p)}${p.stock > 0 && p.caducaEn !== null ? P.deCaducidad(p) : ""}${mas}</div>${verbos ? `<div class="verbo botones">${verbos}</div>` : ""}</li>`;

  const filas = (ps, verbos, vacio = "Aquí no hay nada.") =>
    ps.length
      ? `<ul>${ps.map((p) => fila(p, verbos?.(p) ?? "")).join("")}</ul>`
      : P.vacio(vacio);

  const compra = (verbos = "") => {
    const l = B.lista();
    const falta = l.filter((i) => !i.marcado);
    const carro = l.filter((i) => i.marcado);
    return `<div data-fin="compra"><h2 class="titulo">Por comprar <small>${falta.length}</small></h2>${falta.length ? `<ul>${falta.map(P.filaCompra).join("")}</ul>` : P.vacio("No falta nada.")}<h2 class="titulo">En el carro <small>${carro.length}</small></h2>${carro.length ? `<ul>${carro.map(P.filaCompra).join("")}</ul>` : P.vacio("Todavía no has cogido nada.")}${carro.length ? verbos : ""}</div>`;
  };

  const ticket = () => {
    const t = B.ticket;
    const lineas = [...t.lineas].sort(
      (a, b) =>
        ["elegir", "nuevo"].includes(b.estado) -
        ["elegir", "nuevo"].includes(a.estado),
    );
    return `<div class="captura" data-fin="ticket"><h2>Foto del ticket</h2><p class="suave">Pon el ticket plano y que se lea entero.</p><div class="botones"><button type="button" class="boton lleno" data-com="foto">${P.icono("foto")}Hacer la foto</button><label class="boton">${P.icono("ticket")}Elegir un archivo<input type="file" accept="image/*,application/pdf" class="oculto" data-com="archivo"></label></div>${foto ? `<figure class="recien"><figcaption>Foto recibida. Leyendo… ya está.</figcaption><pre>${t.lineas.map((l) => s(l.leido)).join("\n")}</pre></figure>` : ""}</div><h2 class="titulo">Ticket de ${t.tienda} <small>${t.guardado ? "Guardado" : `${t.pendientes} por revisar`}</small></h2>${P.resumenTicket()}<ul>${lineas.map((l) => P.lineaTicket(l)).join("")}</ul><div class="cierre">${t.guardado ? '<p class="estado bien">Todo guardado en casa.</p>' : `<button type="button" class="boton lleno" data-hacer="guardarTicket" data-id="" ${t.pendientes ? "disabled" : ""}>Guardar todo en casa</button>${t.pendientes ? `<p class="suave">Antes, revisa ${t.pendientes === 1 ? "la línea pendiente" : `las ${t.pendientes} líneas pendientes`}.</p>` : ""}`}</div>`;
  };

  const escaner = (verbos) =>
    `<div class="captura"><h2>Escanear un código</h2><div class="visor" aria-hidden="true">${P.icono("codigo")}</div><p class="suave">Acerca el código de barras a la cámara.</p><div class="botones"><button type="button" class="boton lleno" data-com="leer">Leer un código de prueba</button></div></div>${leido ? `<h2 class="titulo">Encontrado</h2><ul>${fila(B.producto("leche"), verbos?.(B.producto("leche")) ?? "")}</ul>` : ""}`;

  const resultados = (texto, verbos) => {
    const r = B.buscar(texto);
    if (!texto.trim()) return "";
    return r.length
      ? `<ul>${r.map((p) => fila(p, verbos?.(p) ?? "")).join("")}</ul>`
      : P.vacio("No hay ningún producto con ese nombre.");
  };

  const catalogo = (verbos) => {
    const ps = filtro.trim() ? B.buscar(filtro) : B.productos();
    return `<div class="campo"><label for="filtro">Buscar en el catálogo</label><input class="entrada" id="filtro" type="text" inputmode="search" autocomplete="off" value="${s(filtro)}" data-com="filtro"></div><h2 class="titulo">Productos <small>${ps.length}</small></h2><div id="catalogo">${filas(ps, verbos, "No hay ninguno con ese nombre.")}</div><h2 class="titulo">Precios</h2>${P.precios()}`;
  };

  const ajustes = () =>
    `<h2 class="titulo">Aspecto</h2>${P.apariencia()}<h2 class="titulo">La casa</h2><p class="suave">${s(B.hogar)}. Aquí viven tres personas.</p><ul class="lineas"><li>Noel, administra</li><li>Marta, puede todo</li><li>Leo, puede ver y apuntar</li></ul><div class="botones"><button type="button" class="boton" data-com="nada">Invitar a alguien</button></div><h2 class="titulo">Tu cuenta</h2><p class="suave">Has entrado como ${s(B.persona.nombre)}.</p><div class="botones"><button type="button" class="boton" data-com="nada">Cambiar contraseña</button><button type="button" class="boton" data-com="nada">Dispositivos abiertos</button><button type="button" class="boton" data-com="nada">Cerrar sesión</button></div>`;

  const cocina = () => {
    const u = B.urgentes();
    return `<div class="de-lejos" data-fin="comer"><ul>${u.map((p) => P.fila(p, { verbo: "usar" })).join("")}</ul></div>`;
  };

  /* Más sitios de mentira, para ver qué pasa con veinte: ?veinte */
  const DEMAS = [
    "Alacena",
    "Bodega",
    "Zapatero",
    "Armario del pasillo",
    "Caseta",
    "Mueble del salón",
    "Coche",
    "Cuarto de plancha",
    "Altillo",
  ];
  const deMas = () => (/[?&]veinte/.test(location.search) ? DEMAS : []);

  /* Lo que las tres hacen igual. `repintar` lo pone cada una. */
  const atender = (repintar) => {
    document.addEventListener("click", (e) => {
      const que = e.target.closest("[data-com]")?.dataset.com;
      if (que === "foto") {
        foto = true;
        B.decir("Foto del ticket recibida.");
        repintar();
      }
      if (que === "leer") {
        leido = true;
        B.decir("Código leído: leche entera.");
        repintar();
      }
      if (que === "nada") B.decir("En el prototipo, este botón no hace nada.");
    });
    document.addEventListener("change", (e) => {
      if (e.target.dataset.com === "archivo") {
        foto = true;
        repintar();
      }
    });
    document.addEventListener("input", (e) => {
      if (e.target.dataset.com !== "filtro") return;
      filtro = e.target.value;
      repintar();
    });
  };

  /* Cuánto sitio hay, medido en letras del tamaño que ha elegido quien lee. */
  const medidas = () => {
    const letra = parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );
    return { ancho: innerWidth / letra, alto: innerHeight / letra };
  };

  window.COMUN = {
    medidas,
    fila,
    filas,
    vuelta,
    compra,
    ticket,
    escaner,
    resultados,
    catalogo,
    ajustes,
    cocina,
    deMas,
    atender,
  };
})();
