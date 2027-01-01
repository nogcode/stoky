/* Lo que hay dentro de las jugadas y no decide cómo se llega. */
(() => {
  "use strict";
  const B = window.BARAJA;
  const P = window.PIEZAS;
  const s = P.seguro;

  let foto = false;
  let leido = false;
  let filtro = "";

  /* Las líneas no cambian de orden: lo revisado se queda donde estaba. */
  const ticket = (deshacerSi) => {
    const t = B.ticket;
    const lineas = t.lineas
      .map((l) =>
        P.lineaTicket(l)
          .replace('<li class="linea">', `<li class="linea" data-k="l${l.id}">`)
          .replace(
            '<details class="corregir">',
            `${deshacerSi((r) => (r.que === "resolver" || r.que === "corregir") && String(r.id) === String(l.id), `l${l.id}`)}<details class="corregir">`,
          ),
      )
      .join("");
    const falta =
      t.pendientes === 1
        ? "la línea pendiente"
        : `las ${t.pendientes} líneas pendientes`;
    return `<div class="reparto"><section><div class="captura" data-fin="ticket"><h2>Foto del ticket</h2><p class="suave">Pon el ticket plano y que se lea entero.</p><div class="botones"><button type="button" class="boton lleno" data-com="foto" data-id="foto">${P.icono("foto")}Hacer la foto</button><label class="boton">${P.icono("ticket")}Elegir un archivo<input type="file" accept="image/*,application/pdf" class="oculto" data-com="archivo"></label></div>${foto ? `<figure class="recien"><figcaption>Foto recibida y leída.</figcaption><pre>${t.lineas.map((l) => s(l.leido)).join("\n")}</pre></figure>` : ""}</div>${P.resumenTicket()}</section><section><h2 class="titulo">Lo que se ha leído <small>${t.guardado ? "Guardado" : `${t.pendientes} por revisar`}</small></h2><ul>${lineas}</ul><div class="cierre" data-k="cierre">${t.guardado ? `<p class="estado bien">Todo guardado en casa.</p>${deshacerSi((r) => r.que === "ticket", "cierre")}` : `<button type="button" class="boton lleno" data-hacer="guardarTicket" data-id="" ${t.pendientes ? 'aria-disabled="true"' : ""}>Guardar todo en casa</button>${t.pendientes ? `<p class="suave">Antes, revisa ${falta}.</p>` : ""}`}</div></section></div>`;
  };

  const escaner = (filaDe) =>
    `<div class="reparto"><section><div class="captura"><div class="visor" aria-hidden="true">${P.icono("codigo")}</div><p class="suave">Acerca el código de barras a la cámara.</p><div class="botones"><button type="button" class="boton lleno" data-com="leer" data-id="leer">Leer un código de prueba</button></div></div></section><section>${leido ? `<h2 class="titulo">Encontrado</h2><ul>${filaDe(B.producto("leche"))}</ul>` : ""}</section></div>`;

  const filtrados = () => (filtro.trim() ? B.buscar(filtro) : B.productos());
  const catalogados = (filaDe) => {
    const ps = filtrados();
    return `<h2 class="titulo">Productos <small>${ps.length}</small></h2>${ps.length ? `<ul>${ps.map(filaDe).join("")}</ul>` : P.vacio("No hay ningún producto con ese nombre.")}`;
  };
  const catalogo = (filaDe) => {
    return `<div class="reparto"><section><div class="campo cabo"><label for="filtro">Buscar en el catálogo</label><input class="entrada" id="filtro" name="filtro" type="text" inputmode="search" autocomplete="off" value="${s(filtro)}" data-com="filtro"></div><div id="catalogo">${catalogados(filaDe)}</div></section><section><h2 class="titulo">Precios</h2>${P.precios()}</section></div>`;
  };

  const ajustes = () =>
    `<div class="reparto"><section><h2 class="titulo">Aspecto</h2>${P.apariencia()}</section><section><h2 class="titulo">La casa</h2><p class="suave">${s(B.hogar)}. Aquí viven tres personas.</p><ul class="lineas"><li>Noel, administra</li><li>Marta, puede todo</li><li>Leo, puede ver y apuntar</li></ul><div class="botones"><button type="button" class="boton" data-com="nada" data-id="1">Invitar a alguien</button></div><h2 class="titulo">Tu cuenta</h2><p class="suave">Has entrado como ${s(B.persona.nombre)}.</p><div class="botones"><button type="button" class="boton" data-com="nada" data-id="2">Cambiar contraseña</button><button type="button" class="boton" data-com="nada" data-id="3">Dispositivos abiertos</button><button type="button" class="boton" data-com="nada" data-id="4">Cerrar sesión</button></div></section></div>`;

  /* Más sitios de mentira, para ver qué pasa con veinte: ?veinte=1 */
  const DEMAS = [
    "Alacena",
    "Bodega",
    "Zapatero",
    "Armario del pasillo",
    "Caseta del jardín",
    "Mueble del salón",
    "Coche",
    "Cuarto de la plancha",
    "Altillo",
  ];
  const deMas = () => (/[?&]veinte/.test(location.search) ? DEMAS : []);

  /* Lo que se oye al buscar: cuántos hay, o que no hay ninguno. */
  const oirBusqueda = (texto, ps) => {
    if (!texto.trim()) return;
    B.decir(
      ps.length
        ? `${ps.length} ${ps.length === 1 ? "producto" : "productos"}: ${ps
            .slice(0, 3)
            .map((p) => p.nombre)
            .join(", ")}${ps.length > 3 ? " y más" : ""}.`
        : `No hay ningún producto con «${texto.trim()}».`,
    );
  };

  const atender = (repintar, alFiltrar) => {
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
      alFiltrar();
      oirBusqueda(filtro, filtrados());
    });
  };

  /* Cuánto sitio hay, medido en letras del tamaño que ha elegido quien lee. */
  const medidas = () => {
    const letra = parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );
    return { ancho: innerWidth / letra, alto: innerHeight / letra, letra };
  };

  window.COMUN = {
    ticket,
    escaner,
    catalogo,
    catalogados,
    ajustes,
    deMas,
    oirBusqueda,
    atender,
    medidas,
  };
})();
