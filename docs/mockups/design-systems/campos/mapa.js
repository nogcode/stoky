/**
 * Draws the land under the text. The text is ordinary HTML in ordinary flow,
 * so it wraps, grows and is read like any other; this measures where each
 * `.campo` landed and paints an irregular field there, sharing its edges with
 * its neighbours. Fields keep their key between paints, so a boundary slides to
 * its new place and a change of state spreads from the finger that caused it.
 */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const INCLINA = [5, -4, 6, -6, 3, -5, 4];
  const LADEO = [8, -7, 5, -9, 7, -5];
  const suelo = document.querySelector(".suelo");
  const capa = document.querySelector("#parcelas");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const vivas = new Map();
  let vuelo = 0;

  const camino = (puntos) =>
    `M${puntos.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
  const serpentea = (y) => 5 * Math.sin(y / 120);

  /** The outline of every field, by key, in the pixels of the map. */
  function medir() {
    const mapa = suelo.parentElement.getBoundingClientRect();
    const parcelas = new Map();
    const lugares = [...document.querySelectorAll("#tierra .campos")];
    let linea = 0;
    lugares.forEach((ul, n) => {
      const u = ul.getBoundingClientRect();
      const izq = u.left - mapa.left;
      const siguiente = lugares[n + 1];
      const debajo =
        siguiente &&
        Math.abs(siguiente.getBoundingClientRect().left - u.left) < 2;
      const alza = (inclina) => (x) => {
        const t = (x - izq) / u.width;
        return inclina * (2 * t - 1) + 1.6 * Math.sin(t * 7);
      };
      const filas = [];
      for (const li of ul.children) {
        const r = li.getBoundingClientRect();
        const fila = filas.at(-1);
        if (fila && Math.abs(fila[0].r.top - r.top) < 4) fila.push({ li, r });
        else filas.push([{ li, r }]);
      }
      const titulo = ul.previousElementSibling;
      const propia = INCLINA[n % INCLINA.length];
      const giro = (Math.atan((2 * propia) / u.width) * 180) / Math.PI;
      titulo?.style.setProperty("--giro", `${giro.toFixed(2)}deg`);
      filas.forEach((fila, f) => {
        const arriba = alza(f === 0 ? propia : INCLINA[(linea + 3) % 7]);
        linea += 1;
        const ultima = f === filas.length - 1;
        const abajo = ultima
          ? debajo
            ? alza(INCLINA[(n + 1) % INCLINA.length])
            : () => (mapa.bottom - u.bottom < 30 ? 30 : 0)
          : alza(INCLINA[(linea + 3) % 7]);
        const top = fila[0].r.top - mapa.top;
        const bottom = Math.max(...fila.map((c) => c.r.bottom)) - mapa.top;
        fila.forEach(({ li, r }, c) => {
          const lado = (x, indice, borde, fuera) => (t) => {
            const y = top + (bottom - top) * t;
            if (indice !== null)
              return x + LADEO[(linea * 2 + indice) % 6] * (1 - 2 * t);
            return Math.abs(borde) < 2 ? x + fuera : x + serpentea(y);
          };
          const l = lado(
            r.left - mapa.left,
            c === 0 ? null : c,
            r.left - mapa.left,
            -12,
          );
          const d = lado(
            r.right - mapa.left,
            c === fila.length - 1 ? null : c + 1,
            mapa.right - r.right,
            12,
          );
          const puntos = [];
          const p = (x, y) => puntos.push([x, y]);
          for (let i = 0; i <= 6; i++) {
            const x = l(0) + ((d(0) - l(0)) * i) / 6;
            p(x, top + arriba(x));
          }
          for (const t of [0.33, 0.66]) p(d(t), top + (bottom - top) * t);
          for (let i = 6; i >= 0; i--) {
            const x = l(1) + ((d(1) - l(1)) * i) / 6;
            p(x, bottom + abajo(x));
          }
          for (const t of [0.66, 0.33]) p(l(t), top + (bottom - top) * t);
          parcelas.set(li.dataset.k, {
            puntos,
            estado: li.dataset.estado,
            elegida: li.hasAttribute("data-elegida"),
          });
        });
      });
    });
    return parcelas;
  }

  function sembrar(clave, estado) {
    const g = document.createElementNS(NS, "g");
    // Three greens and three directions, always the same for the same product.
    const suma = [...clave].reduce((s, c) => s + c.charCodeAt(0), 0);
    g.setAttribute("class", `parcela ${estado} tono-${suma % 3}`);
    g.append(
      document.createElementNS(NS, "path"),
      document.createElementNS(NS, "path"),
    );
    return g;
  }
  const trazar = (g, puntos) => {
    const d = camino(puntos);
    for (const path of g.children) path.setAttribute("d", d);
  };

  function dentro(puntos, desde, caja) {
    if (!desde) return null;
    const [x, y] = [desde[0] - caja.left, desde[1] - caja.top];
    const xs = puntos.map((p) => p[0]);
    const ys = puntos.map((p) => p[1]);
    const cae =
      x > Math.min(...xs) &&
      x < Math.max(...xs) &&
      y > Math.min(...ys) &&
      y < Math.max(...ys);
    return cae ? [x, y] : null;
  }

  /** `desde`: where the finger was, in the pixels of the window. */
  function pintar({ animado = false, desde = null } = {}) {
    cancelAnimationFrame(vuelo);
    const mueve = animado && !quieto.matches;
    const caja = suelo.getBoundingClientRect();
    const nuevas = medir();
    for (const [clave, v] of vivas)
      if (!nuevas.has(clave)) {
        v.g.remove();
        vivas.delete(clave);
      }
    const mudanzas = [];
    for (const [clave, n] of nuevas) {
      let v = vivas.get(clave);
      if (!v || v.estado !== n.estado) {
        const vieja = v?.g;
        const g = sembrar(clave, n.estado);
        capa.append(g);
        if (vieja && mueve) {
          // Under the finger, or where the name starts if the finger is on
          // the dock and not on the field that changes.
          const [x, y] = dentro(n.puntos, desde, caja) ?? [
            n.puntos[17][0] + 24,
            n.puntos[17][1],
          ];
          g.animate(
            [
              { clipPath: `circle(0px at ${x}px ${y}px)` },
              { clipPath: `circle(520px at ${x}px ${y}px)` },
            ],
            { duration: 620, easing: "cubic-bezier(.3,0,.2,1)" },
          ).finished.finally(() => vieja.remove());
        } else vieja?.remove();
        v = { g, estado: n.estado, puntos: v?.puntos ?? n.puntos };
        vivas.set(clave, v);
      }
      v.g.classList.toggle("elegida", n.elegida);
      if (n.elegida) capa.append(v.g);
      if (mueve) mudanzas.push({ v, de: v.puntos, a: n.puntos });
      else trazar(v.g, n.puntos);
      v.puntos = n.puntos;
    }
    if (!mueve) return;
    const inicio = performance.now();
    const paso = (ahora) => {
      const t = Math.min(1, Math.max(0, (ahora - inicio) / 280));
      const e = 1 - (1 - t) ** 4;
      for (const { v, de, a } of mudanzas)
        trazar(
          v.g,
          a.map(([x, y], i) => [
            de[i][0] + (x - de[i][0]) * e,
            de[i][1] + (y - de[i][1]) * e,
          ]),
        );
      if (t < 1) vuelo = requestAnimationFrame(paso);
    };
    paso(inicio);
  }

  new ResizeObserver(() => pintar()).observe(suelo.parentElement);
  document.fonts.ready.then(() => pintar());
  document.addEventListener("ajustes", () =>
    document.fonts.ready.then(() => pintar()),
  );
  window.Mapa = { pintar };
})();
