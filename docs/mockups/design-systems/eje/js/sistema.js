/* The specimen sheet, the look controls and the price axis. */
(() => {
  const { S, num, escala, pinta, lectura } = window.Eje;

  /* Prices use the axis too: the line is the average, dearer falls short of it
     and cheaper is to spare. A third is fifteen cents. */
  const CENTIMOS = 0.15;
  const MESES = { oct: "octubre", nov: "noviembre", dic: "diciembre" };
  window.preciosHtml = (nivel) => {
    const { cabeza } = window.partes;
    const media =
      S.precioLeche.reduce((t, p) => t + p.precio, 0) / S.precioLeche.length;
    const eur = (n) =>
      n.toLocaleString("es-ES", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    return `${cabeza("Media", `<p class="junto">${eur(media)} € por litro</p>`)}<ul class="filas">${S.precioLeche
      .map((p) => {
        const e = escala((media - p.precio) / CENTIMOS);
        const c = Math.round(Math.abs(media - p.precio) * 100);
        return `<li class="fila corta" data-lado="${e.d < 0 ? "falta" : "sobra"}" style="--d:${e.d}">
          <${nivel} class="nombre">${p.tienda}, ${MESES[p.mes]}</${nivel}><p class="cifra"><b>${eur(p.precio)}</b> <span>€</span></p>
          <span class="barra" aria-hidden="true"></span>
          <p class="dicho">${c === 0 ? "En la media" : `${c} ${c === 1 ? "céntimo" : "céntimos"} ${e.d < 0 ? "más" : "menos"}`}</p></li>`;
      })
      .join("")}</ul>`;
  };

  /* Appearance -------------------------------------------------------------- */

  const TEMAS = [
    ["sistema", "El del dispositivo"],
    ["light", "Claro"],
    ["dark", "Oscuro"],
  ];
  window.aparienciaHtml = (donde) => {
    const grupo = (que, texto, opciones) =>
      `<fieldset class="opciones"><legend>${texto}</legend>${opciones
        .map(
          ([id, nombre, adorno = "", estilo = ""]) =>
            `<label ${estilo}><input type="radio" name="${donde}-${que}" value="${id}" data-ajuste="${que}" /><span class="punto" aria-hidden="true"></span><span>${nombre}</span>${adorno}</label>`,
        )
        .join("")}</fieldset>`;
    const { paletas, tipografias } = Ajustes.sistema;
    return `<div class="apariencia">${grupo("tema", "Tema", TEMAS)}${grupo(
      "paleta",
      "Paleta",
      paletas.map((p) => [
        p.id,
        p.nombre,
        `<span class="muestra" aria-hidden="true">${p.muestra.map((c) => `<i style="background:${c}"></i>`).join("")}</span>`,
      ]),
    )}${grupo(
      "tipografia",
      "Tipografía",
      tipografias.map((t) => [
        t.id,
        t.nombre,
        "",
        `style="font-family:var(--f-${t.id})"`,
      ]),
    )}</div>`;
  };
  window.aparienciaMonta = (en) => {
    for (const r of en.querySelectorAll("[data-ajuste]")) {
      r.checked = Ajustes.estado[r.dataset.ajuste] === r.value;
      r.addEventListener("change", () =>
        Ajustes.aplicar({ [r.dataset.ajuste]: r.value }),
      );
    }
  };
  document.addEventListener("ajustes", () => {
    for (const r of document.querySelectorAll("[data-ajuste]"))
      r.checked = Ajustes.estado[r.dataset.ajuste] === r.value;
    colores();
  });

  /* Colours, measured on what is on screen ------------------------------------ */

  const COLORES = [
    ["suelo", "Suelo", "El fondo de todo"],
    ["campo", "Campo", "Lo que se puede tocar"],
    ["tinta", "Tinta", "Texto, la línea y lo elegido"],
    ["tinta2", "Tinta suave", "Lo que acompaña"],
    ["falta", "Falta", "Barras a la izquierda"],
    ["faltat", "Falta, escrita", "Palabras y errores"],
    ["sobra", "Sobra", "Barras a la derecha"],
    ["sobrat", "Sobra, escrita", "Palabras"],
    ["boton", "Botón", "La acción de la pantalla"],
    ["borde", "Borde", "El canto de cada control"],
  ];
  const luz = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const razon = (a, b) => {
    const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  function colores() {
    const en = document.querySelector("#colores");
    if (!en) return;
    const css = getComputedStyle(document.documentElement);
    const de = (id) => css.getPropertyValue(`--${id}`).trim();
    const r = (a, b) =>
      a === b ? "" : num(Math.floor(razon(de(a), de(b)) * 10) / 10);
    en.innerHTML = COLORES.map(
      ([id, nombre, uso]) =>
        `<tr><th scope="row"><i style="background:var(--${id})"></i>${nombre}</th><td>${uso}</td><td>${de(id)}</td><td>${r(id, "suelo")}</td><td>${r(id, "campo")}</td></tr>`,
    ).join("");
  }

  /* The sheet ------------------------------------------------------------------- */

  const CASOS = [
    [
      "Leche entera",
      { stock: 2, minimo: 6, unidad: "litro", unidades: "litros" },
    ],
    [
      "Huevos frescos",
      { stock: 24, minimo: 12, unidad: "unidad", unidades: "unidades" },
    ],
    [
      "Yogur natural",
      { stock: 4, minimo: 4, unidad: "unidad", unidades: "unidades" },
    ],
    [
      "Café molido natural",
      { stock: 0, minimo: 2, unidad: "paquete", unidades: "paquetes" },
    ],
    [
      "Papel higiénico",
      { stock: 5, minimo: 1, unidad: "paquete", unidades: "paquetes" },
    ],
    [
      "Espinacas",
      { stock: 1, minimo: null, unidad: "bolsa", unidades: "bolsas" },
    ],
  ];

  window.sistemaHtml = () => {
    const { boton, vistas, cabeza, cuerpo, campo, elige } = window.partes;
    // What only shows a state is out of the keyboard's way, as it is drawn.
    const muestra = (html) => `<div class="hoja" inert>${html}</div>`;
    const seccion = (titulo, html, clase = "") =>
      `<section class="hoja ${clase}"><h2>${titulo}</h2>${html}</section>`;
    return `<div class="alto"><div class="titulo"><h1 tabindex="-1">Sistema de diseño</h1></div></div>
    <div class="hojas">
      ${seccion("Apariencia", window.aparienciaHtml("hoja"))}
      ${seccion(
        "La idea",
        `<p>Lo que importa no es cuánto hay, sino cuánto falta o sobra para tener bastante. Toda la aplicación se dibuja sobre una línea, siempre en el mismo sitio de la pantalla, y esa línea es el mínimo.</p>
        <p>Lo que falta crece a su izquierda y lo que sobra, a su derecha. La cifra y el estado van siempre escritos; el nombre cuelga de la línea para poder recorrerlo con la vista.</p>`,
      )}
      ${seccion(
        "La escala",
        `<p>Cada producto se mide con su propio mínimo. La línea está a un tercio: el borde izquierdo es no tener nada y el derecho, tres veces el mínimo. En caducidad la línea es hoy y un tercio es una semana.</p>
        <div class="suelta">${cabeza("Mínimo", "")}<ul class="filas" id="casos">${CASOS.map(([n]) => `<li class="fila corta">${cuerpo(n, "h3")}</li>`).join("")}</ul></div>
        <p>Si se sale de la escala, la barra se corta. Si no hay mínimo, la línea se vuelve discontinua: no hay con qué comparar.</p>`,
      )}
      ${seccion(
        "Movimiento",
        `<p>La barra cruza la línea en 380 milésimas de segundo, sin rebote, y se puede interrumpir. Al ordenar o cambiar de medida, las filas se deslizan con la misma curva. El aviso entra en 200 milésimas. Con movimiento reducido el cambio es inmediato y la cifra se marca un momento.</p>
        <div class="suelta">${cabeza("Mínimo", "")}<ul class="filas"><li class="fila corta" id="prueba">${cuerpo("Leche entera", "h3")}</li></ul></div>
        <div class="mandos">${boton("Gastar 5 litros", { clase: "b b2", extra: 'data-prueba="-5"' })}${boton("Reponer 5 litros", { extra: 'data-prueba="5"' })}</div>`,
      )}
      ${seccion(
        "Color",
        `<div class="ancha" role="region" aria-label="Colores medidos" tabindex="0"><table><thead><tr><th scope="col">Color</th><th scope="col">Uso</th><th scope="col">Valor</th><th scope="col">Sobre suelo</th><th scope="col">Sobre campo</th></tr></thead><tbody id="colores"></tbody></table></div>
        <p>En texto, 7 o más. En barras y bordes, 3 o más. Falta es siempre más clara que sobra de día y más oscura de noche, para distinguirlas también en gris.</p>`,
        "doble",
      )}
      ${seccion(
        "Tipografía",
        `<p class="t1">Inventario</p><p>Título, ancha</p><p class="cifra t2"><b>24</b> <b>0,6</b> <b>1,85</b></p><p>Cifras tabulares, algo anchas</p>
        <p class="t3">Aceite de oliva virgen extra</p><p>Nombre, ancho normal</p><p class="t4">Nevera, caduca en 5 días</p><p>Lo que acompaña, estrecha</p>`,
        "letras",
      )}
      ${seccion(
        "Botones",
        `${muestra(`<div class="mandos">${boton("Añadir existencias", { icono: "mas" })}${boton("Apuntar consumo", { clase: "b b2" })}${boton("Corregir", { clase: "b b3", icono: "editar" })}${boton("Eliminar lista", { clase: "b peligro" })}${boton("Sin existencias", { extra: "disabled" })}${boton("Añadiendo…", { extra: 'aria-busy="true"' })}</div>`)}
        <p>Cantos rectos en todo lo que se toca, como las barras. Son redondas la cuenta, que es una persona, y las opciones de las que se elige una.</p>`,
      )}
      ${seccion(
        "Campos",
        muestra(
          campo(
            "m-buena",
            "Cantidad",
            '<input class="campo" id="m-buena" value="2" aria-describedby="m-buena-pista" />',
            "En la unidad del producto. Por ejemplo: 2.",
          ) +
            campo(
              "m-mala",
              "Cantidad usada",
              `<input class="campo" id="m-mala" value="0" aria-invalid="true" /><p class="fallo">${icono("aviso")}<span>Escribe la cantidad con cifras y mayor que cero. Por ejemplo: 2.</span></p>`,
            ) +
            campo(
              "m-lugar",
              "Ubicación",
              elige(
                "m-lugar",
                S.ubicaciones.map((u) => `<option>${u}</option>`).join(""),
              ),
            ) +
            `<label class="casilla"><input type="checkbox" checked /><span class="caja" aria-hidden="true">${icono("hecho")}</span>Solo lo que se está acabando</label>`,
        ),
      )}
      ${seccion(
        "Conmutador y pasos",
        `${muestra(`${vistas(
          "muestra",
          "Qué miden las barras, muestra",
          [
            ["stock", "Cantidad"],
            ["dias", "Caducidad"],
          ],
          "stock",
        )}
        <div class="pasos"><button type="button" class="paso" aria-label="Quitar, muestra">${icono("menos")}</button><button type="button" class="paso" aria-label="Añadir, muestra">${icono("mas")}</button><button type="button" class="paso" aria-label="Quitar, desactivado" disabled>${icono("menos")}</button></div>`)}
        <p>Menos está siempre a la izquierda y más a la derecha, hacia donde se mueve la barra.</p>`,
      )}
      ${seccion(
        "Aviso, diálogo, vacío y carga",
        `<div class="mandos">${boton("Mostrar un aviso", { clase: "b b2", extra: 'data-muestra="aviso"' })}${boton("Abrir un diálogo", { clase: "b b2", accion: "consumir" })}</div>
        <div class="suelta">${cabeza("Mínimo", `<h3>No falta nada</h3><p>Todo está en su mínimo o por encima.</p>`)}
        <div class="fila cargando" data-lado="sin" aria-busy="true"><p class="nombre">Cargando existencias…</p></div></div>`,
      )}
      ${seccion("Precio de la leche", `<div class="suelta">${window.preciosHtml("h3")}</div><p>La línea es la media: lo caro se queda corto y lo barato sobra. Un tercio son quince céntimos.</p>`)}
      ${seccion(
        "Iconos y marca",
        `<ul class="iconos">${ICONOS.map((i) => `<li>${icono(i)}</li>`).join("")}</ul>
        <div class="marcas">${marca}<div class="grande">${marca}</div></div><p>Cuadrícula de 24, trazo de 2,25, extremos rectos. La marca son tres filas y su línea.</p>`,
      )}
    </div>`;
  };

  window.sistemaMonta = (en) => {
    window.aparienciaMonta(en);
    colores();
    const filas = [...en.querySelectorAll("#casos .fila")];
    filas.forEach((f, i) =>
      pinta(f, lectura({ ...CASOS[i][1], caducaEn: null }, "stock")),
    );
    const p = {
      stock: 2,
      minimo: 6,
      unidad: "litro",
      unidades: "litros",
      caducaEn: null,
    };
    const prueba = en.querySelector("#prueba");
    pinta(prueba, lectura(p, "stock"));
    en.addEventListener("click", (e) => {
      const b = e.target.closest("[data-prueba]");
      if (b) {
        p.stock = Math.max(0, Math.min(18, p.stock + Number(b.dataset.prueba)));
        pinta(prueba, lectura(p, "stock"));
      }
      if (e.target.closest("[data-muestra]"))
        window.partes.avisa("Has usado 1 litro de «Leche entera».", () => {});
    });
  };
})();
