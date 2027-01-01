/**
 * The same ruler for every navigation proposal: does its tasks as a finger and
 * as a keyboard, looks at it in every size, and holds it to WCAG AAA.
 *
 *   bash docs/mockups/design-systems/baraja-nav/medir.sh <carpeta> [<carpeta>…] [--rapido]
 *
 * `<carpeta>/tareas.json` says how each task is done; LEEME.md has the format.
 * Pictures, `medidas.json` and `medidas.txt` go to `<carpeta>/fotos/`.
 */
import { chromium, type Page } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const AQUI = import.meta.dir;
const rapido = process.argv.includes("--rapido");
const carpetas = process.argv.slice(2).filter((a) => !a.startsWith("--"));
if (!carpetas.length) throw new Error("usage: medir.sh <carpeta>…");
const AXE = readFileSync(
  join(AQUI, "../../../../node_modules/axe-core/axe.min.js"),
  "utf8",
);

const TAREAS = {
  a: "Acabas de gastar un litro de leche",
  b: "En la tienda coges el café",
  c: "Qué hay que comer ya",
  d: "Llegas a casa con un ticket",
  e: "Dónde está el detergente y cuánto queda",
  f: "Pasar a oscuro",
  g: "Apuntar pilas mientras miras el queso",
  h: "Del queso a la lista de la compra",
  i: "Traes leche y la guardas, sin ticket",
  j: "Qué hay en el baño",
} as const;
type Tarea = keyof typeof TAREAS;
type Estado = {
  casa: Record<string, number>;
  lista: { id?: string; nombre: string; marcado?: boolean }[];
  tema: string;
};

const estado = (p: Page) =>
  p.evaluate(() =>
    (window as unknown as { BARAJA: { estado(): Estado } }).BARAJA.estado(),
  );

/** In sight, and not under anything: what `data-fin` marks has to be readable. */
const aLaVista = (p: Page, fin: string) =>
  p.evaluate((f) => {
    for (const el of document.querySelectorAll(`[data-fin~="${f}"]`)) {
      if (
        !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      )
        continue;
      const r = el.getBoundingClientRect();
      const x = Math.min(
        innerWidth - 2,
        Math.max(1, r.left + Math.min(r.width / 2, 40)),
      );
      const y = r.top + Math.min(r.height / 2, 12);
      if (r.width < 2 || y < 0 || y > innerHeight - 1) continue;
      const encima = document.elementFromPoint(x, y);
      if (encima && (el.contains(encima) || encima.contains(el))) return true;
    }
    return false;
  }, fin);

async function cumple(p: Page, t: Tarea, antes: Estado): Promise<boolean> {
  const e = await estado(p);
  const cafe = (x: Estado) =>
    x.lista.some((l) => /caf/i.test(l.nombre) && l.marcado);
  if (t === "a") return e.casa.leche! < antes.casa.leche!;
  if (t === "b") return !cafe(antes) && cafe(e);
  if (t === "f") return e.tema === "dark";
  if (t === "i") return e.casa.leche! > antes.casa.leche!;
  if (t === "g")
    return (
      e.lista.some((l) => /pilas/i.test(l.nombre)) &&
      (await aLaVista(p, "queso"))
    );
  const fin = {
    c: "comer",
    d: "ticket",
    e: "detergente",
    h: "compra",
    j: "bano",
  }[t];
  return aLaVista(p, fin);
}

const navegador = await chromium.launch();

async function mide(carpeta: string): Promise<string> {
  const DIR = join(AQUI, carpeta);
  const FOTOS = join(DIR, "fotos");
  mkdirSync(FOTOS, { recursive: true });
  const guion = JSON.parse(
    readFileSync(join(DIR, "tareas.json"), "utf8"),
  ) as Record<Tarea | "alQueso", string[]> & { nombre: string };
  const fallos = new Map<string, Set<string>>();
  const falla = (donde: string, que: string) =>
    fallos.set(que, (fallos.get(que) ?? new Set()).add(donde));

  async function abre(
    donde: string,
    { w = 390, h = 844, tema = "light", letra = 100, mas = "" } = {},
  ): Promise<Page> {
    const ctx = await navegador.newContext({
      viewport: { width: w, height: h },
      colorScheme: tema as "light" | "dark",
      reducedMotion: "reduce",
      locale: "es-ES",
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) => falla(donde, `se rompe: ${e.message}`));
    p.on(
      "console",
      (m) => m.type() === "error" && falla(donde, `avisa: ${m.text()}`),
    );
    p.on("request", (r) => {
      if (!/^(file|data|blob):/.test(r.url()))
        falla(donde, `pide algo fuera: ${r.url()}`);
    });
    await p.goto(`file://${join(DIR, "index.html")}?tema=${tema}${mas}`);
    if (letra !== 100) {
      await p.evaluate(
        (l) => (document.documentElement.style.fontSize = `${l}%`),
        letra,
      );
      await p.evaluate(() => dispatchEvent(new Event("resize")));
    }
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(80);
    return p;
  }

  const paso = async (
    p: Page,
    s: string,
    clic: (s: string) => Promise<void>,
  ) => {
    if (s.startsWith("type:")) await p.keyboard.type(s.slice(5));
    else if (s.startsWith("key:")) await p.keyboard.press(s.slice(4));
    else await clic(s);
    await p.waitForTimeout(60);
  };
  const visible = (p: Page, s: string) =>
    p.locator(s).locator("visible=true").first();

  async function empieza(t: Tarea, donde: string) {
    const p = await abre(donde);
    if (t === "g" || t === "h") {
      for (const s of guion.alQueso)
        await paso(p, s, (x) => visible(p, x).click());
      if (!(await aLaVista(p, "queso")))
        falla(donde, "alQueso no deja el queso a la vista");
      await p.evaluate(() =>
        (document.activeElement as HTMLElement | null)?.blur(),
      );
    }
    return p;
  }

  async function accesible(p: Page, donde: string) {
    await p.evaluate(AXE);
    const v = await p.evaluate(async () => {
      type V = {
        id: string;
        nodes: { html: string; failureSummary?: string }[];
      };
      const { axe } = window as unknown as {
        axe: { run(o: object): Promise<{ violations: V[] }> };
      };
      const r = await axe.run({
        preload: false,
        runOnly: [
          "wcag2a",
          "wcag2aa",
          "wcag2aaa",
          "wcag21a",
          "wcag21aa",
          "wcag22aa",
          "best-practice",
        ],
      });
      return r.violations.flatMap((x) =>
        x.nodes.map(
          (n) =>
            `axe ${x.id}: ${n.html.slice(0, 90)} ${(n.failureSummary ?? "").split("\n")[1]?.trim() ?? ""}`,
        ),
      );
    });
    for (const x of v) falla(donde, x);
  }

  /** What axe does not see: size of targets, sideways scroll, broken words, things on top. */
  const repasa = async (p: Page, donde: string) => {
    for (const x of await p.evaluate(() => {
      const malos: string[] = [];
      const nombre = (e: Element) =>
        `<${e.tagName.toLowerCase()}> "${(e.getAttribute("aria-label") ?? e.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40)}"`;
      const seVe = (e: Element) =>
        e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      if (document.documentElement.scrollWidth > innerWidth + 1)
        malos.push(
          `se desplaza de lado: ${document.documentElement.scrollWidth}px`,
        );
      const mandos = [
        ...document.querySelectorAll(
          "a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab]",
        ),
      ].filter(seVe);
      for (const e of mandos) {
        const r = (e.closest("label") ?? e).getBoundingClientRect();
        if (
          r.width <= 1 ||
          r.height <= 1 ||
          (e.tagName === "A" && e.closest("p"))
        )
          continue;
        if (r.width < 47.5 || r.height < 47.5)
          malos.push(
            `blanco de ${Math.round(r.width)}×${Math.round(r.height)}: ${nombre(e)}`,
          );
      }
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const rango = document.createRange();
      while (w.nextNode()) {
        const e = w.currentNode.parentElement;
        if (
          !e ||
          !seVe(e) ||
          e.closest("script,style,input,textarea") ||
          e.getBoundingClientRect().width <= 1
        )
          continue;
        for (const m of (w.currentNode.textContent ?? "").matchAll(
          /[\p{L}\p{N}]{3,}/gu,
        )) {
          rango.setStart(w.currentNode, m.index);
          rango.setEnd(w.currentNode, m.index + m[0].length);
          const alturas = new Set(
            [...rango.getClientRects()].map((q) => Math.round(q.top)),
          );
          if (alturas.size > 1) malos.push(`palabra partida: "${m[0]}"`);
        }
      }
      // Narrower than the screen and fixed: it must not lie on content.
      const flota = [...document.querySelectorAll("body *")].filter((e) => {
        const s = getComputedStyle(e),
          r = e.getBoundingClientRect();
        return (
          s.position === "fixed" &&
          seVe(e) &&
          !e.closest("dialog,[role=dialog],[role=status],[role=alert]") &&
          r.width > 1 &&
          r.height > 1 &&
          r.width < innerWidth * 0.9 &&
          r.height < innerHeight * 0.9
        );
      });
      for (const e of flota) {
        const a = e.getBoundingClientRect();
        for (const o of document.querySelectorAll(
          "main :is(a,button,input,select,p,h1,h2,h3,dt,dd,li,td)",
        )) {
          if (e.contains(o) || o.contains(e) || !seVe(o)) continue;
          const b = o.getBoundingClientRect();
          if (
            a.left < b.right - 1 &&
            b.left < a.right - 1 &&
            a.top < b.bottom - 1 &&
            b.top < a.bottom - 1
          ) {
            malos.push(`flota encima del contenido: ${nombre(e)}`);
            break;
          }
        }
      }
      return malos;
    }))
      falla(donde, x);
  };

  const filas: Record<string, unknown>[] = [];
  for (const t of Object.keys(TAREAS) as Tarea[]) {
    const pasos = guion[t];
    if (!pasos) {
      falla(t, "falta en tareas.json");
      continue;
    }
    // A finger. The thumb leaves from where the last tap was, and starts mid-screen.
    const p = await empieza(t, `${t}/dedo`);
    const antes = await estado(p);
    let x = 195,
      y = 480,
      toques = 0,
      teclas = 0,
      cm = 0;
    let bien = true;
    try {
      for (const s of pasos)
        await paso(p, s, async (sel) => {
          const l = visible(p, sel);
          await l.scrollIntoViewIfNeeded();
          const q = (await l.boundingBox())!;
          const cx = q.x + q.width / 2,
            cy = q.y + q.height / 2;
          cm += (Math.hypot(cx - x, cy - y) * 6.46) / 390;
          [x, y] = [cx, cy];
          toques++;
          await l.click();
        });
      teclas = pasos
        .filter((s) => s.startsWith("type:"))
        .reduce((n, s) => n + s.length - 5, 0);
      bien = await cumple(p, t, antes);
    } catch (e) {
      bien = false;
      falla(
        `${t}/dedo`,
        `no se puede hacer: ${(e as Error).message.split("\n")[0]}`,
      );
    }
    if (!bien) falla(`${t}/dedo`, "no queda hecha");
    await p.screenshot({ path: join(FOTOS, `${t}.png`) });
    await repasa(p, t);
    await accesible(p, t);
    await p.context().close();

    // The same with a keyboard alone: Tab to it, then the key that suits it.
    let tabs = 0,
      teclado = true;
    if (!rapido) {
      const k = await empieza(t, `${t}/teclado`);
      const a2 = await estado(k);
      try {
        for (const s of pasos)
          await paso(k, s, async (sel) => {
            const l = visible(k, sel);
            for (let i = 0; i < 300; i++) {
              const r = await l.evaluate((e) => {
                const f = document.activeElement;
                if (
                  f === e ||
                  (f && e.contains(f)) ||
                  (e as HTMLLabelElement).control === f
                )
                  return f instanceof HTMLInputElement &&
                    /radio|checkbox/.test(f.type)
                    ? "espacio"
                    : "intro";
                const radio = (e as HTMLLabelElement).control ?? e;
                return radio instanceof HTMLInputElement &&
                  radio.type === "radio" &&
                  f instanceof HTMLInputElement &&
                  f.name === radio.name
                  ? "flecha"
                  : "";
              });
              if (r === "intro" || r === "espacio") {
                await k.keyboard.press(r === "intro" ? "Enter" : "Space");
                return;
              }
              await k.keyboard.press(r === "flecha" ? "ArrowDown" : "Tab");
              tabs++;
            }
            throw new Error(`no se llega a ${sel}`);
          });
        teclado = await cumple(k, t, a2);
      } catch (e) {
        teclado = false;
        falla(
          `${t}/teclado`,
          `no se puede hacer: ${(e as Error).message.split("\n")[0]}`,
        );
      }
      if (!teclado) falla(`${t}/teclado`, "no queda hecha solo con teclado");
      await k.context().close();
    }
    filas.push({
      tarea: t,
      que: TAREAS[t],
      toques,
      teclas,
      pulgar: +cm.toFixed(1),
      tabuladores: rapido ? null : tabs,
      bien,
      teclado: rapido ? null : teclado,
    });
  }

  const tamanos: [string, Parameters<typeof abre>[1]][] = [
    ["portada", {}],
    ["portada-oscuro", { tema: "dark" }],
    ["portada-320", { w: 320, h: 640 }],
    ["portada-letra200", { letra: 200 }],
    ["portada-320-letra200", { w: 320, h: 640, letra: 200 }],
    ["portada-tumbado", { w: 844, h: 390 }],
    ["portada-tablet", { w: 820, h: 1180 }],
    ["portada-tablet-tumbada", { w: 1180, h: 820 }],
    ["portada-escritorio", { w: 1440, h: 900 }],
    ["portada-escritorio-oscuro", { w: 1440, h: 900, tema: "dark" }],
  ];
  const marco: Record<string, unknown> = {};
  for (const [n, o] of tamanos) {
    const p = await abre(n, o);
    await p.screenshot({ path: join(FOTOS, `${n}.png`) });
    marco[n] = await p.evaluate(() => {
      // What is left to read: the biggest thing that scrolls, less what is stuck to the window.
      const area = (r: { width: number; height: number }) => r.width * r.height;
      const cajas = [...document.querySelectorAll("body *")].filter(
        (e) =>
          /auto|scroll/.test(getComputedStyle(e).overflowY) &&
          e.scrollHeight > e.clientHeight + 1 &&
          e.checkVisibility(),
      );
      const hoja = cajas.sort(
        (a, b) =>
          area(b.getBoundingClientRect()) - area(a.getBoundingClientRect()),
      )[0];
      let libre = innerWidth * innerHeight,
        alto = document.documentElement.scrollHeight;
      if (hoja && document.documentElement.scrollHeight <= innerHeight + 1) {
        libre = area(hoja.getBoundingClientRect());
        alto = innerHeight * (hoja.scrollHeight / hoja.clientHeight);
      } else
        for (const e of document.querySelectorAll("body *"))
          if (
            /fixed|sticky/.test(getComputedStyle(e).position) &&
            e.checkVisibility() &&
            !e.parentElement?.closest("[data-contado]")
          ) {
            const r = e.getBoundingClientRect();
            if (
              r.width > 1 &&
              r.bottom > 0 &&
              r.top < innerHeight &&
              getComputedStyle(e).position === "fixed"
            ) {
              e.setAttribute("data-contado", "");
              libre -= area(r);
            }
          }
      return {
        ocupado: Math.round(100 - (100 * libre) / innerWidth / innerHeight),
        pantallas: +(alto / innerHeight).toFixed(1),
      };
    });
    await repasa(p, n);
    await accesible(p, n);
    await p.context().close();
  }
  const arbol = await abre("arbol");
  writeFileSync(
    join(FOTOS, "lector.txt"),
    await arbol.locator("body").ariaSnapshot(),
  );
  await arbol.context().close();

  const lista = [...fallos].map(([que, donde]) => ({ que, donde: [...donde] }));
  writeFileSync(
    join(FOTOS, "medidas.json"),
    JSON.stringify(
      { nombre: guion.nombre, filas, marco, fallos: lista },
      null,
      1,
    ),
  );
  const txt = [
    `${carpeta}: ${guion.nombre}`,
    ...filas.map(
      (f) =>
        `${f.bien ? "✓" : "✗"} ${f.tarea} ${f.que}: ${f.toques} toques, ${f.teclas} letras, pulgar ${f.pulgar} cm${rapido ? "" : `, teclado ${f.teclado ? `${f.tabuladores} tabuladores` : "NO"}`}`,
    ),
    ...Object.entries(marco).map(([n, m]) => `  ${n}: ${JSON.stringify(m)}`),
    ...lista.map(
      (f) =>
        `✗ ${f.que}\n    ${f.donde.slice(0, 5).join(", ")}${f.donde.length > 5 ? ` y ${f.donde.length - 5} más` : ""}`,
    ),
    lista.length
      ? `${lista.length} cosas que arreglar en ${carpeta}`
      : `✓ ${carpeta}: nada que arreglar`,
  ].join("\n");
  writeFileSync(join(FOTOS, "medidas.txt"), `${txt}\n`);
  return txt;
}

const cola = [...carpetas];
let mal = false;
await Promise.all(
  [1, 2, 3].map(async () => {
    for (let c = cola.shift(); c; c = cola.shift()) {
      const txt = await mide(c).catch((e: Error) => `✗ ${c}: ${e.message}`);
      mal ||= !txt.trimEnd().endsWith("nada que arreglar");
      console.log(`${txt}\n`);
    }
  }),
);
await navegador.close();
process.exit(mal ? 1 : 0);
