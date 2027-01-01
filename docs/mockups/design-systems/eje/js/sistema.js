/* The specimen sheet, the look controls and the price axis. */
(() => {
  const { S, num, pinta, lectura } = window.Eje;

  /* Prices use the axis too: the line is the average, and each coin a cent. */
  const MESES = { oct: "octubre", nov: "noviembre", dic: "diciembre" };
  const eur = (n) =>
    n.toLocaleString("es-ES", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const media =
    S.precioLeche.reduce((t, p) => t + p.precio, 0) / S.precioLeche.length;
  window.preciosHtml = (nivel) => {
    const { cabeza, cuerpo } = window.partes;
    return `<div class="precios">${cabeza("precio", `<p>Precio medio: ${eur(media)} € por litro</p>`)}<ul class="filas">${S.precioLeche
      .map(
        (p) =>
          `<li class="fila corta">${cuerpo(`${p.tienda}, ${MESES[p.mes]}`, nivel)}</li>`,
      )
      .join("")}</ul></div>`;
  };
  window.preciosMonta = (en) =>
    en.querySelectorAll(".precios .fila").forEach((f, i) => {
      const { precio } = S.precioLeche[i];
      const n = Math.round((media - precio) * 100);
      const c = Math.abs(n);
      pinta(f, {
        n,
        pieza: "centimo",
        dicho: `${eur(precio)} €, ${n ? `${c} ${c === 1 ? "céntimo" : "céntimos"} ${n < 0 ? "más" : "menos"}` : "en la media"}`,
      });
    });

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
    ["tinta", "Tinta", "Texto, la línea y la acción"],
    ["tinta2", "Tinta suave", "Lo que acompaña"],
    ["falta", "Falta", "Piezas huecas"],
    ["faltat", "Falta, escrita", "Palabras y errores"],
    ["sobra", "Sobra", "Piezas llenas"],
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
      {
        id: "huevos",
        stock: 24,
        minimo: 12,
        unidad: "unidad",
        unidades: "unidades",
      },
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
        `<p>Lo que importa no es cuánto hay, sino cuánto falta o sobra para tener bastante. Una línea baja por el centro de la pantalla, y esa línea es el mínimo.</p>
        <p>A su izquierda cuelga lo que falta y a su derecha lo que sobra, pieza a pieza. Las palabras ocupan el lado que queda libre, y así la lista entera se inclina hacia donde está la casa.</p>`,
      )}
      ${seccion(
        "Las piezas",
        `<p>Una pieza es una unidad: un litro, una lata, un huevo, un día o un céntimo. Hueca es que no está; llena, que está de más. Lo que va al peso se corta por donde llega.</p>
        <div class="suelta">${cabeza("stock")}<ul class="filas" id="casos">${CASOS.map(([n]) => `<li class="fila corta">${cuerpo(n, "h3")}</li>`).join("")}</ul></div>
        <p>Van de seis en seis, como los huevos. Con más de doce nadie cuenta: se dibujan cinco y tres puntos, y la frase dice cuántas son. Si no hay mínimo, la línea se vuelve discontinua: no hay con qué comparar.</p>
        <ul class="iconos todas">${PIEZAS.map((p) => `<li>${pieza(p)}<span>${{ dia: "día", centimo: "céntimo" }[p] ?? p}</span></li>`).join("")}</ul>`,
      )}
      ${seccion(
        "Movimiento",
        `<p>Lo que llega sale de la línea, pieza a pieza, en 300 milésimas de segundo. Al ordenar o cambiar lo que se cuenta, las filas se deslizan hasta su sitio. El aviso entra en 200. Con movimiento reducido el cambio es inmediato y la frase se marca un momento.</p>
        <div class="suelta">${cabeza("stock")}<ul class="filas"><li class="fila corta" id="prueba">${cuerpo("Leche entera", "h3")}</li></ul></div>
        <div class="mandos">${boton("Gastar 5 litros", { clase: "b b2", extra: 'data-prueba="-5"' })}${boton("Reponer 5 litros", { extra: 'data-prueba="5"' })}</div>`,
      )}
      ${seccion(
        "Color",
        `<div class="ancha" role="region" aria-label="Colores medidos" tabindex="0"><table><thead><tr><th scope="col">Color</th><th scope="col">Uso</th><th scope="col">Valor</th><th scope="col">Sobre suelo</th><th scope="col">Sobre campo</th></tr></thead><tbody id="colores"></tbody></table></div>
        <p>En texto, 7 o más. En piezas y bordes, 3 o más. Son tres tintas, cada una con un trabajo: una para lo que falta, otra para lo que sobra y otra para todo lo demás. Falta y sobra se distinguen también en gris: una va hueca y la otra llena.</p>`,
        "doble",
      )}
      ${seccion(
        "Tipografía",
        `<p class="t1">Inventario</p><p>Título</p><p class="t3">Aceite de oliva virgen extra</p><p>Cómo se llama cada cosa: lo único que va en negrita</p>
        <p class="t4">Hay 1, falta 1 litro</p><p>Cómo está, en una frase</p><p class="t4">0123456789 1,85 € 0,6 kilos</p><p>Cifras, del tamaño de las palabras</p>`,
        "letras",
      )}
      ${seccion(
        "Botones",
        `${muestra(`<div class="mandos">${boton("Añadir existencias", { icono: "mas" })}${boton("Apuntar consumo", { clase: "b b2" })}${boton("Corregir", { clase: "b b3", icono: "editar" })}${boton("Eliminar lista", { clase: "b peligro" })}${boton("Sin existencias", { extra: "disabled" })}${boton("Añadiendo…", { extra: 'aria-busy="true"' })}</div>`)}
        <p>La acción es la línea ensanchada: la misma tinta, y en la línea se apoya. Una sola esquina para todo lo que se toca. Son redondas la cuenta, que es una persona, y las opciones de las que se elige una.</p>`,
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
          "Qué se cuenta, muestra",
          [
            ["stock", "Cantidad"],
            ["dias", "Caducidad"],
          ],
          "stock",
        )}
        <div class="pasos"><button type="button" class="paso" aria-label="Quitar, muestra">${icono("menos")}</button><button type="button" class="paso" aria-label="Añadir, muestra">${icono("mas")}</button><button type="button" class="paso" aria-label="Quitar, desactivado" disabled>${icono("menos")}</button></div>`)}
        <p>Menos está siempre a la izquierda y más a la derecha, hacia donde se mueven las piezas.</p>`,
      )}
      ${seccion(
        "Aviso, diálogo, vacío y carga",
        `<div class="mandos">${boton("Mostrar un aviso", { clase: "b b2", extra: 'data-muestra="aviso"' })}${boton("Abrir un diálogo", { clase: "b b2", accion: "consumir" })}</div>
        <div class="suelta">${cabeza("stock", `<h3>No falta nada</h3><p>Todo está en su mínimo o por encima.</p>`)}
        <div class="fila cargando" data-lado="sin" aria-busy="true"><div class="dice"><p class="nombre">Cargando existencias…</p></div></div></div>`,
      )}
      ${seccion("Precio de la leche", `<div class="suelta">${window.preciosHtml("h3")}</div><p>La línea es la media y cada moneda, un céntimo: huecas las que se pagan de más, llenas las que se ahorran.</p>`)}
      ${seccion(
        "Iconos y marca",
        `<ul class="iconos">${ICONOS.map((i) => `<li>${icono(i)}</li>`).join("")}</ul>
        <div class="marcas">${marca}<div class="grande">${marca}</div></div><p>Cuadrícula de 24, trazo de 2, extremos redondos. La marca es la línea, con un hueco a un lado y una pieza al otro.</p>`,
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
    window.preciosMonta(en);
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
