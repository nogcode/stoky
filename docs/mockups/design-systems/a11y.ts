/**
 * Measures the part of WCAG 2.2 A, AA and AAA that axe cannot, because it is
 * drawn or only shows when somebody uses the page.
 *
 *   bash docs/mockups/design-systems/review.sh <slug> --a11y [--only=inventario]
 *
 * - Text contrast from the painted pixels, in every palette, theme and typeface.
 * - Fields, checkboxes and icon-only controls: 3:1 against what is around them.
 * - The keyboard: everything reached, the focus seen, thick enough, uncovered,
 *   and its mark off the letters of others.
 * - What opens: every button is pressed, and what appears goes through the same.
 * - Text at 200% and with the spacing of 1.4.12: nothing cut, nothing on top.
 *
 * A specimen that shows a state and does nothing should be `inert`, which is
 * also what it is. It starts each line with the criterion. No findings is not conformance: what
 * a person has to judge is in A11Y.md.
 */
import { chromium, type Browser, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const slug = process.argv[2]!;
const only = process.argv
  .find((arg) => arg.startsWith("--only="))
  ?.slice("--only=".length)
  .split(",");
const HERE = import.meta.dir;
const AXE = readFileSync(
  join(HERE, "../../../node_modules/axe-core/axe.min.js"),
  "utf8",
);
const SCREENS = only ?? [
  "inicio",
  "inventario",
  "compra",
  "ticket",
  "cocina",
  "sistema",
];

type Estado = { tema: string; paleta: string; tipografia: string };
type Rect = { x: number; y: number; w: number; h: number };
Object.assign(globalThis, { window: globalThis });
await import(join(HERE, slug, "opciones.js"));
const sistema = (
  globalThis as unknown as {
    SISTEMAS: Record<
      string,
      { paletas: { id: string }[]; tipografias: { id: string }[] }
    >;
  }
).SISTEMAS[slug]!;
const TEMAS = ["light", "dark"];
const PALETAS = sistema.paletas.map((p) => p.id);
const TIPOS = sistema.tipografias.map((t) => t.id);
const COLOURS = TEMAS.flatMap((tema) =>
  PALETAS.map((paleta) => ({ tema, paleta, tipografia: TIPOS[0]! })),
);
const EVERY = COLOURS.flatMap((c) =>
  TIPOS.map((tipografia) => ({ ...c, tipografia })),
);

const problems = new Map<string, Set<string>>();
const byHand = new Set<string>();
const report = (where: string, what: string): void => {
  problems.set(what, (problems.get(what) ?? new Set<string>()).add(where));
};
const label = (e: Estado): string => `${e.tema}/${e.paleta}/${e.tipografia}`;

/* ---- in the page ------------------------------------------------------- */

/** Installed in every page; long names, so that none of its own hides them. */
function install(): void {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const w = window as unknown as Record<string, unknown>;
  w.auditRgba = (colour: string): number[] => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r!, g!, b!, a! / 255];
  };
  w.auditNombre = (el: Element): string =>
    `<${el.tagName.toLowerCase()}${typeof el.className === "string" && el.className ? ` class="${el.className}"` : ""}> "${(
      el.getAttribute("aria-label") ??
      el.textContent ??
      ""
    )
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 40)}"`;
  w.auditSeVe = (el: Element): boolean =>
    el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  /** The bar that stays put and has this in it, if there is one. */
  w.auditBarra = (el: Element | null): Element | null => {
    while (el && !/fixed|sticky/.test(getComputedStyle(el).position))
      el = el.parentElement;
    return el;
  };
}
declare const auditRgba: (colour: string) => number[];
declare const auditNombre: (el: Element) => string;
declare const auditSeVe: (el: Element) => boolean;
declare const auditBarra: (el: Element | null) => Element | null;

interface Text extends Rect {
  colour: number[];
  large: boolean;
  what: string;
}
/**
 * Every line of text in sight, and the controls that need an edge of 3:1, in
 * the coordinates of the window, which is what gets photographed.
 */
function collect(): {
  texts: Text[];
  controls: (Rect & { what: string; field: boolean })[];
} {
  const texts: Text[] = [];
  const add = (el: Element, r: DOMRect, colour: string, what: string): void => {
    if (r.width < 3 || r.height < 3) return;
    // Under something, or half out of a box that scrolls: not on show.
    for (const y of [r.top + 2, r.top + r.height / 2, r.bottom - 2]) {
      const at = document.elementFromPoint(r.x + r.width / 2, y);
      if (!at || (!el.contains(at) && !at.contains(el))) return;
      // A bar need not be straight: the ends of a line go under it first.
      for (const x of [r.left + 2, r.right - 2]) {
        const end = document.elementFromPoint(x, y);
        const bar = auditBarra(end);
        if (bar && bar !== auditBarra(el)) return;
      }
    }
    if (r.top < 0 || r.bottom > innerHeight) return;
    const style = getComputedStyle(el);
    const px = Number.parseFloat(style.fontSize);
    const c = auditRgba(colour);
    for (let up: Element | null = el; up; up = up.parentElement)
      c[3]! *= Number(getComputedStyle(up).opacity);
    texts.push({
      x: r.x,
      y: r.y,
      w: r.width,
      h: r.height,
      colour: c,
      large: px >= 24 || (px >= 18.66 && Number(style.fontWeight) >= 700),
      what,
    });
  };
  const off = (el: Element): boolean =>
    el.closest(":disabled, [aria-disabled=true]") !== null;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const el = node.parentElement;
    if (!el || !node.textContent?.trim() || !auditSeVe(el) || off(el)) continue;
    if (el.closest("option, script, style")) continue;
    const box = el.getBoundingClientRect();
    if (box.width <= 1 || box.height <= 1) continue;
    range.selectNodeContents(node);
    const style = getComputedStyle(el);
    for (const r of range.getClientRects())
      add(el, r, el.closest("svg") ? style.fill : style.color, auditNombre(el));
  }
  const controls: (Rect & { what: string; field: boolean })[] = [];
  for (const el of document.querySelectorAll<HTMLInputElement>(
    "input:not([type=hidden]), select, textarea, button, a[href], summary, [role=button], [role=checkbox], [role=radio], [role=switch]",
  )) {
    if (off(el)) continue;
    const tick =
      /^(checkbox|radio)$/.test(el.type ?? "") ||
      /^(checkbox|radio|switch)$/.test(el.getAttribute("role") ?? "");
    const field = !tick && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
    if (field && auditSeVe(el) && (el.value || el.placeholder)) {
      const style = getComputedStyle(el);
      const empty = !el.value;
      const r = el.getBoundingClientRect();
      add(
        el,
        // Without its border, which is not what the letters stand on.
        new DOMRect(
          r.x + el.clientLeft,
          r.y + el.clientTop,
          el.clientWidth,
          el.clientHeight,
        ),
        empty ? getComputedStyle(el, "::placeholder").color : style.color,
        `${empty ? "placeholder" : "value"} of ${auditNombre(el)}`,
      );
    }
    if (!tick && !field && el.textContent?.trim()) continue;
    // A drawn tick hides the real one and lives in its label.
    let box: Element = el;
    const own = el.getBoundingClientRect();
    if (tick && (own.width < 12 || !auditSeVe(el)))
      box = el.closest("label") ?? el;
    const r = box.getBoundingClientRect();
    if (!auditSeVe(box) || r.width < 3 || r.height < 3) continue;
    const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    if (!at || (!box.contains(at) && !at.contains(box))) continue;
    if (r.top < 0 || r.bottom > innerHeight) continue;
    controls.push({
      x: r.x,
      y: r.y,
      w: r.width,
      h: r.height,
      what: auditNombre(el),
      field,
    });
  }
  return { texts, controls };
}

/** Text cut, pushed out or printed over other text. */
function cut(): string[] {
  const found = new Set<string>();
  if (document.documentElement.scrollWidth > innerWidth + 1)
    found.add("the page scrolls sideways");
  const lines: { el: Element; r: DOMRect; bar: Element | null }[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement;
    if (!el || !walker.currentNode.textContent?.trim() || !auditSeVe(el))
      continue;
    if (el.closest("option, script, style, svg")) continue;
    const own = el.getBoundingClientRect();
    if (own.width <= 1 || own.height <= 1) continue;
    // What stays put is meant to pass over the rest.
    const bar = auditBarra(el);
    range.selectNodeContents(walker.currentNode);
    for (const r of range.getClientRects()) {
      if (r.width < 2) continue;
      for (let up: Element | null = el; up; up = up.parentElement) {
        const style = getComputedStyle(up);
        const b = up.getBoundingClientRect();
        // Hidden on purpose, and not a line cut in half.
        if (b.width <= 1 || b.height <= 1) break;
        if (
          (/hidden|clip/.test(style.overflowX) &&
            (r.right > b.right + 2 || r.left < b.left - 2)) ||
          (/hidden|clip/.test(style.overflowY) && r.bottom > b.bottom + 4)
        ) {
          found.add(`text cut: ${auditNombre(el)}`);
          break;
        }
        if (/auto|scroll/.test(style.overflowX + style.overflowY)) break;
      }
      lines.push({ el, r, bar });
    }
  }
  for (const [i, a] of lines.entries())
    for (const b of lines.slice(i + 1)) {
      if (a.bar !== b.bar) continue;
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      // Line boxes touch when the leading is tight; letters do not until here.
      if (x > 3 && y > Math.min(a.r.height, b.r.height) * 0.45)
        found.add(
          `text over text: ${auditNombre(a.el)} and ${auditNombre(b.el)}`,
        );
    }
  return [...found];
}

/** 1.4.8, for what is long enough to be read as a block. */
function blocks(): string[] {
  const found: string[] = [];
  for (const el of document.querySelectorAll("p, li, dd")) {
    if (!auditSeVe(el) || el.querySelector("p, li, dl, button, input"))
      continue;
    const style = getComputedStyle(el);
    const line = Number.parseFloat(style.lineHeight);
    const px = Number.parseFloat(style.fontSize);
    const rows = el.getBoundingClientRect().height / (line || px * 1.2);
    const letters = el.textContent!.trim().replace(/\s+/g, " ").length;
    // A name and its amount on three lines is a row, not a block of text.
    if (rows < 2.6 || letters < 120) continue;
    if (style.textAlign === "justify")
      found.push(`AAA 1.4.8 justified: ${auditNombre(el)}`);
    if ((line || px * 1.2) / px < 1.49)
      found.push(
        `AAA 1.4.8 leading ${((line || px * 1.2) / px).toFixed(2)}, under 1.5: ${auditNombre(el)}`,
      );
    if (letters / rows > 82)
      found.push(
        `AAA 1.4.8 about ${Math.round(letters / rows)} letters to a line, over 80: ${auditNombre(el)}`,
      );
  }
  return found;
}

/** Controls that cannot be told apart by name, and what only a mouse reaches. */
function names(): string[] {
  const { axe } = window as unknown as {
    axe: {
      setup: (el: Element) => void;
      teardown: () => void;
      commons: { text: { accessibleText: (el: Element) => string } };
    };
  };
  const found: string[] = [];
  const seen = new Map<string, Element[]>();
  axe.setup(document.documentElement);
  const focusable =
    "a[href], button, input, select, textarea, summary, [tabindex], label, option";
  for (const el of document.querySelectorAll("a[href], button, summary")) {
    if (!auditSeVe(el) || el.closest("[inert]")) continue;
    const name = axe.commons.text.accessibleText(el).trim();
    seen.set(name, [...(seen.get(name) ?? []), el]);
  }
  axe.teardown();
  for (const [name, els] of seen) {
    // The same button in two rows of the same product does the same thing.
    const goes = new Set(
      els.map((el, i) => {
        const row = el.closest("[data-id]")?.getAttribute("data-id");
        return (
          el.getAttribute("href") ??
          (row ? `${row} ${el.className} ${el.innerHTML}` : i)
        );
      }),
    );
    if (els.length > 1 && goes.size > 1)
      found.push(
        `AAA 2.4.9 ${els.length} controls named "${name.slice(0, 50)}" do different things`,
      );
  }
  for (const el of document.querySelectorAll("body *"))
    if (
      auditSeVe(el) &&
      getComputedStyle(el).cursor === "pointer" &&
      !el.closest(focusable)
    )
      found.push(
        `A 2.1.1 looks pressable and takes no focus: ${auditNombre(el)}`,
      );
  return found;
}

/* ---- outside it -------------------------------------------------------- */

const lin = Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});
const lum = (r: number, g: number, b: number): number =>
  0.2126 * lin[r]! + 0.7152 * lin[g]! + 0.0722 * lin[b]!;
const ratio = (a: number, b: number): number =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

interface Picture {
  data: Buffer;
  width: number;
  height: number;
}
async function picture(png: Buffer): Promise<Picture> {
  const { data, info } = await sharp(png)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}
function* pixels(p: Picture, r: Rect): Generator<[number, number, number]> {
  const right = Math.min(p.width, Math.floor(r.x + r.w));
  const bottom = Math.min(p.height, Math.floor(r.y + r.h));
  for (let y = Math.max(0, Math.ceil(r.y)); y < bottom; y++)
    for (let x = Math.max(0, Math.ceil(r.x)); x < right; x++) {
      const i = (y * p.width + x) * 3;
      yield [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!];
    }
}
function colours(p: Picture, r: Rect): Map<number, number> {
  const count = new Map<number, number>();
  for (const [red, green, blue] of pixels(p, r)) {
    const key = (red << 16) | (green << 8) | blue;
    count.set(key, (count.get(key) ?? 0) + 1);
  }
  return count;
}
/** The luminance there is most of: the ground a thing stands on. */
function ground(p: Picture, r: Rect): number {
  const [key] = [...colours(p, r)].toSorted((a, b) => b[1] - a[1])[0] ?? [
    0xffffff,
  ];
  return lum(key >> 16, (key >> 8) & 255, key & 255);
}

/** Contrast of everything in sight, as painted. The page is as tall as it needs. */
async function contrast(page: Page, where: string): Promise<void> {
  // The photograph is taken with movement finished, so the colours are read so.
  await page.evaluate(() => {
    for (const a of document.getAnimations())
      if (a.effect?.getComputedTiming().endTime !== Infinity) a.finish();
  });
  const { texts, controls } = await page.evaluate(collect);
  // Only the letters go: marks, icons and grounds painted in currentColor stay.
  const style = await page.addStyleTag({
    content: `*, ::before, ::after, ::placeholder { -webkit-text-fill-color: transparent !important; -webkit-text-stroke-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important }
      svg text { fill: transparent !important }`,
  });
  const p = await picture(await page.screenshot({ animations: "disabled" }));
  await style.evaluate((el) => (el as Element).remove());
  for (const t of texts) {
    const need = t.large ? 4.5 : 7;
    const [r, g, b, a] = t.colour as [number, number, number, number];
    const grounds = colours(p, t);
    // A rule or an edge that crosses the line box is not its ground.
    let left = 0.12 * [...grounds.values()].reduce((x, y) => x + y, 0);
    let worst = Infinity;
    for (const [at, many] of [...grounds]
      .map(([key, count]): [number, number] => {
        const [br, bg, bb] = [key >> 16, (key >> 8) & 255, key & 255];
        const mix = (ink: number, under: number): number =>
          Math.round(ink * a + under * (1 - a));
        return [
          ratio(lum(mix(r, br), mix(g, bg), mix(b, bb)), lum(br, bg, bb)),
          count,
        ];
      })
      .toSorted((x, y) => x[0] - y[0])) {
      worst = at;
      left -= many;
      if (left < 0) break;
    }
    if (worst < need - 0.005)
      report(
        `${where} (${worst.toFixed(2)})`,
        `${worst < (t.large ? 3 : 4.5) ? "AA 1.4.3" : "AAA 1.4.6"} contrast under ${need}: ${t.what}`,
      );
  }
  for (const c of controls) {
    const out = { x: c.x - 4, y: c.y - 4, w: c.w + 8, h: c.h + 8 };
    const around = ground(p, { ...out, h: 3 });
    let marked = 0;
    // A field is told by its edge, the rest by whatever is drawn inside.
    const areas = c.field
      ? [
          { x: c.x - 1, y: c.y - 1, w: c.w + 2, h: 5 },
          { x: c.x - 1, y: c.y + c.h - 4, w: c.w + 2, h: 5 },
        ]
      : [c];
    for (const area of areas)
      for (const [r, g, b] of pixels(p, area))
        if (ratio(lum(r, g, b), around) >= 3) marked++;
    if (marked < (c.field ? c.w * 0.7 : 20))
      report(where, `AA 1.4.11 no edge or mark at 3:1: ${c.what}`);
  }
}

async function open(
  browser: Browser,
  screen: string,
  estado: Estado,
  size: { width: number; height: number },
): Promise<Page> {
  const context = await browser.newContext({
    viewport: size,
    reducedMotion: "reduce",
    locale: "es-ES",
  });
  const page = await context.newPage();
  await page.addInitScript(install);
  await page.goto(
    `file://${join(HERE, slug, "index.html")}?${new URLSearchParams(estado)}#${screen}`,
  );
  await page.evaluate(() => document.fonts.ready);
  return page;
}
/** Nothing under a fixed bar: the window grows until the page fits in it. */
async function unroll(page: Page, width: number): Promise<void> {
  const height = await page.evaluate(
    () => document.documentElement.scrollHeight,
  );
  await page.setViewportSize({ width, height: Math.min(height + 200, 9000) });
  // What the page works out from its size comes a frame later, and nobody sees
  // the frame before.
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done(null))),
      ),
  );
}
const apply = (page: Page, estado: Estado): Promise<void> =>
  page.evaluate(async (e) => {
    (
      window as unknown as { Ajustes: { aplicar: (e: object) => void } }
    ).Ajustes.aplicar(e);
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => done(null)));
  }, estado);

async function axe(page: Page, where: string): Promise<void> {
  if (!(await page.evaluate(() => "axe" in window))) await page.evaluate(AXE);
  const result = await page.evaluate(async () => {
    interface Rule {
      id: string;
      help: string;
      nodes: { html: string }[];
    }
    const { axe } = window as unknown as {
      axe: {
        run: (o: object) => Promise<{ violations: Rule[]; incomplete: Rule[] }>;
      };
    };
    const { violations, incomplete } = await axe.run({
      preload: false,
      rules: { "label-content-name-mismatch": { enabled: true } },
    });
    const flat = (rules: Rule[]): string[] =>
      rules.flatMap((r) =>
        r.nodes.map((n) => `axe ${r.id}, ${r.help}: ${n.html.slice(0, 100)}`),
      );
    return {
      violations: flat(violations),
      // Contrast axe cannot settle is what the pixels are for.
      incomplete: flat(
        incomplete.filter((r) => !r.id.startsWith("color-contrast")),
      ),
    };
  });
  for (const v of result.violations) report(where, v);
  for (const i of result.incomplete) byHand.add(i);
}

/** Tab through the page as somebody without a mouse does. */
async function keyboard(
  page: Page,
  where: string,
  most: number,
): Promise<void> {
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    (document.activeElement as HTMLElement | null)?.blur();
  });
  const looked = new Set<string>();
  let steps = 0;
  for (; steps < 250; steps++) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const w = window as unknown as { visitados?: Set<Element> };
      w.visitados ??= new Set();
      if (w.visitados.has(el)) return null;
      w.visitados.add(el);
      const own = el.getBoundingClientRect();
      const drawn = own.width > 4 && own.height > 4 && auditSeVe(el);
      const box = drawn ? el : (el.closest("label") ?? el);
      const r = box.getBoundingClientRect();
      // The middle of each side: the corners of a round one are not its own.
      const [x0, y0] = [r.left + r.width / 2, r.top + r.height / 2];
      const spots = [
        [x0, y0],
        [x0, r.top + 3],
        [x0, r.bottom - 3],
        [r.left + 3, y0],
        [r.right - 3, y0],
      ];
      const covers = new Set<string>();
      let hidden = 0;
      const cut = getComputedStyle(box).clipPath !== "none";
      for (let [x, y] of spots) {
        // Of something cut to a shape, the shape: in from the side of its box
        // until it is there, under whatever is on top.
        for (let step = 0; cut && step < 8; step++) {
          const pile = document.elementsFromPoint(x!, y!);
          if (pile.length === 0 || pile.some((e) => box.contains(e))) break;
          x = x! + (x0 - x!) / 8;
          y = y! + (y0 - y!) / 8;
        }
        const at = document.elementFromPoint(x!, y!);
        if (at && (box.contains(at) || at.contains(box))) continue;
        hidden++;
        covers.add(at ? auditNombre(at) : "the edge of the window");
      }
      // The letters of others that its mark could run over. Not for what opens
      // on top of the page, as the skip link does.
      const near: { x: number; y: number; w: number; h: number; t: string }[] =
        [];
      const letters = document.createTreeWalker(
        /fixed|absolute/.test(getComputedStyle(box).position)
          ? box
          : document.body,
        NodeFilter.SHOW_TEXT,
      );
      const range = document.createRange();
      while (letters.nextNode()) {
        const of = letters.currentNode.parentElement!;
        if (!letters.currentNode.textContent?.trim() || box.contains(of))
          continue;
        range.selectNodeContents(letters.currentNode);
        for (const l of range.getClientRects()) {
          const far =
            l.right < r.left - 8 ||
            l.left > r.right + 8 ||
            l.bottom < r.top - 8 ||
            l.top > r.bottom + 8;
          if (far || l.width < 4 || !auditSeVe(of)) continue;
          if (auditBarra(of) !== auditBarra(box)) continue;
          // Only for a screen reader.
          if (of.getBoundingClientRect().width <= 1) continue;
          const at = document.elementFromPoint(
            l.x + l.width / 2,
            l.y + l.height / 2,
          );
          if (at && !of.contains(at) && !at.contains(of)) continue;
          // The body of the letters, without the air of the line around it.
          near.push({
            x: l.x + 1,
            y: l.y + l.height * 0.2,
            w: l.width - 2,
            h: l.height * 0.6,
            t: auditNombre(of),
          });
        }
      }
      // One picture of each kind, and one more for each distance to the letters.
      const gap = Math.min(
        9,
        ...near.map((l) =>
          Math.round(
            Math.max(
              l.x - r.right,
              r.left - l.x - l.w,
              l.y - r.bottom,
              r.top - l.y - l.h,
            ),
          ),
        ),
      );
      return {
        near,
        rect: { x: r.x, y: r.y, w: r.width, h: r.height },
        what: auditNombre(el),
        kind: `${el.tagName}.${el.className}.${el.getAttribute("role")}.${el.parentElement?.className}.${gap}`,
        hidden: r.height > innerHeight ? 0 : hidden,
        covers: [...covers].slice(0, 2).join(" and "),
      };
    });
    if (!stop) break;
    if (stop.hidden === 5)
      report(
        `${where} ${stop.what}`,
        `AA 2.4.11 focus hidden by ${stop.covers}`,
      );
    else if (stop.hidden > 0)
      report(
        `${where} ${stop.what}`,
        `AAA 2.4.12 focus partly hidden by ${stop.covers}`,
      );
    if (stop.hidden === 5) continue;
    if (looked.has(stop.kind) || looked.size >= most) continue;
    looked.add(stop.kind);
    const size = page.viewportSize()!;
    const x = Math.max(0, stop.rect.x - 8);
    const y = Math.max(0, stop.rect.y - 8);
    const clip = {
      x,
      y,
      width: Math.min(size.width, stop.rect.x + stop.rect.w + 8) - x,
      height: Math.min(size.height, stop.rect.y + stop.rect.h + 8) - y,
    };
    if (clip.width < 4 || clip.height < 4) continue;
    const on = await picture(
      await page.screenshot({ clip, animations: "disabled" }),
    );
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    const offPicture = await picture(
      await page.screenshot({ clip, animations: "disabled" }),
    );
    let changed = 0;
    const over = new Map<string, number>();
    for (let i = 0; i < on.data.length; i += 3) {
      const a = lum(on.data[i]!, on.data[i + 1]!, on.data[i + 2]!);
      const b = lum(
        offPicture.data[i]!,
        offPicture.data[i + 1]!,
        offPicture.data[i + 2]!,
      );
      if (ratio(a, b) < 3) continue;
      changed++;
      const px = clip.x + ((i / 3) % on.width);
      const py = clip.y + Math.floor(i / 3 / on.width);
      for (const l of stop.near)
        if (px >= l.x && px < l.x + l.w && py >= l.y && py < l.y + l.h)
          over.set(l.t, (over.get(l.t) ?? 0) + 1);
    }
    for (const [t, many] of over)
      if (many > 4)
        report(where, `AA 1.4.3 the focus mark of ${stop.what} runs over ${t}`);
    // 2.4.13 asks for a line of 2px around it, at 3:1 with how it was before.
    // Only of the sides in the window: something taller than it has two or less.
    const { x: left, y: top, w, h } = stop.rect;
    const seen = (from: number, to: number, end: number): number =>
      Math.max(0, Math.min(to, end) - Math.max(from, 0));
    const wide = seen(left, left + w, size.width);
    const tall = seen(top, top + h, size.height);
    const line =
      2 *
      ((top >= 0 ? wide : 0) +
        (top + h <= size.height ? wide : 0) +
        (left >= 0 ? tall : 0) +
        (left + w <= size.width ? tall : 0));
    if (changed < line * 0.15)
      report(where, `AA 2.4.7 focus not seen (3:1): ${stop.what}`);
    else if (changed < line * 0.75)
      report(
        where,
        `AAA 2.4.13 focus mark is ${Math.round((changed / line) * 100)}% of a 2px line at 3:1: ${stop.what}`,
      );
  }
  if (steps === 250) report(where, "A 2.1.2 the tab key never gets out");
  for (const missed of await page.evaluate(() => {
    const { visitados } = window as unknown as { visitados?: Set<Element> };
    return [
      ...document.querySelectorAll<HTMLInputElement>(
        "a[href], button, input:not([type=hidden]), select, textarea, summary",
      ),
    ]
      .filter(
        (el) =>
          !visitados?.has(el) &&
          el.checkVisibility({ visibilityProperty: true }) &&
          !el.disabled &&
          el.tabIndex >= 0 &&
          el.type !== "radio" &&
          !el.closest("[inert]"),
      )
      .map(auditNombre);
  }))
    report(where, `A 2.1.1 the tab key never reaches ${missed}`);
}

const PHONE = { width: 390, height: 844 };
const BASE: Estado = {
  tema: "light",
  paleta: PALETAS[0]!,
  tipografia: TIPOS[0]!,
};
const DARK = { ...BASE, tema: "dark" };

/** Every combination, by its pixels; then what does not depend on colour. */
async function still(browser: Browser, screen: string): Promise<void> {
  for (const [device, width, all] of [
    ["movil", 390, EVERY],
    ["escritorio", 1440, COLOURS],
  ] as const) {
    const page = await open(browser, screen, BASE, { width, height: 900 });
    await page.evaluate(() => {
      for (const d of document.querySelectorAll("details")) d.open = true;
    });
    for (const estado of all) {
      await apply(page, estado);
      await unroll(page, width);
      await contrast(page, `${screen}/${device}/${label(estado)}`);
    }
    await apply(page, BASE);
    await axe(page, `${screen}/${device}`);
    for (const found of [
      ...(await page.evaluate(names)),
      ...(await page.evaluate(blocks)),
    ])
      report(`${screen}/${device}`, found);
    await page.context().close();
  }
}

async function keys(browser: Browser, screen: string): Promise<void> {
  for (const [name, estado, size] of [
    ["movil/light", BASE, PHONE],
    ["movil/dark", DARK, PHONE],
    ["escritorio/light", BASE, { width: 1440, height: 900 }],
    // 1280×1024 at 400%, which is where 1.4.10 looks.
    ["320x256", BASE, { width: 320, height: 256 }],
  ] as const) {
    const page = await open(browser, screen, estado, size);
    await keyboard(page, `${screen}/${name}`, 60);
    await page.context().close();
  }
  // The mark is a colour, so once in each palette.
  if (screen === (SCREENS.includes("inventario") ? "inventario" : SCREENS[0]))
    for (const estado of COLOURS.filter((c) => c.paleta !== BASE.paleta)) {
      const page = await open(browser, screen, estado, PHONE);
      await keyboard(page, `${screen}/movil/${label(estado)}`, 12);
      await page.context().close();
    }
}

/** 1.4.4 and 1.4.12. */
async function bigger(browser: Browser, screen: string): Promise<void> {
  for (const tipografia of TIPOS)
    for (const [name, width] of [
      ["movil", 390],
      ["320px", 320],
      ["escritorio", 1280],
    ] as const) {
      const page = await open(
        browser,
        screen,
        { ...BASE, tipografia },
        { width, height: 900 },
      );
      const where = `${screen}/${name}/${tipografia}`;
      await page.evaluate(() => {
        const w = window as unknown as { antes: Map<Element, number> };
        w.antes = new Map(
          [...document.querySelectorAll("main *:not(svg, svg *)")]
            .filter(auditSeVe)
            .map((el) => [
              el,
              Number.parseFloat(getComputedStyle(el).fontSize),
            ]),
        );
      });
      const spacing = await page.addStyleTag({
        content: `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important }
          p { margin-bottom: 2em !important }`,
      });
      await unroll(page, width);
      for (const found of await page.evaluate(cut))
        report(where, `AA 1.4.12 with wider spacing, ${found}`);
      await spacing.evaluate((el) => (el as Element).remove());
      if (name === "320px") {
        await page.context().close();
        continue;
      }
      await page.addStyleTag({
        content: "html { font-size: 200% !important }",
      });
      await unroll(page, width);
      // The same element before and after: a table may have become rows, and
      // when all of it was drawn again the smallest letter speaks for the rest.
      const { still, of } = await page.evaluate(() => {
        const { antes } = window as unknown as { antes: Map<Element, number> };
        const size = (el: Element): number =>
          Number.parseFloat(getComputedStyle(el).fontSize);
        const same = [...antes].filter(
          ([el]) => el.isConnected && auditSeVe(el),
        );
        if (same.length > 0)
          return {
            still: same.filter(([el, px]) => size(el) < px * 1.3).length,
            of: same.length,
          };
        const now = [...document.querySelectorAll("main *:not(svg, svg *)")]
          .filter(auditSeVe)
          .map(size);
        return {
          still: Number(Math.min(...now) < Math.min(...antes.values()) * 1.3),
          of: 1,
        };
      });
      if (still > 0)
        report(
          `${where} (${still} of ${of})`,
          `AA 1.4.4 elements that keep their size when the reader asks for bigger text (px, use rem)`,
        );
      for (const found of await page.evaluate(cut))
        report(where, `AA 1.4.4 with text at 200%, ${found}`);
      await page.context().close();
    }
}

/** Press each kind of button once and look at what comes out. */
async function states(browser: Browser, screen: string): Promise<void> {
  const page = await open(browser, screen, BASE, PHONE);
  const buttons = await page.evaluate(() => {
    const kinds = new Set<string>();
    return [...document.querySelectorAll<HTMLButtonElement>("button")].flatMap(
      (el, i) => {
        const kind = `${el.className}|${el.getAttribute("aria-haspopup")}|${Object.keys(el.dataset).join()}|${el.closest("main") ? "" : el.textContent}`;
        if (!auditSeVe(el) || el.disabled || el.closest("[inert]")) return [];
        if (kinds.has(kind)) return [];
        kinds.add(kind);
        return [i];
      },
    );
  });
  await page.context().close();
  const seen = new Set<string>();
  for (const i of buttons.slice(0, 24)) {
    const p = await open(browser, screen, BASE, PHONE);
    const pressed = await p.evaluate((n) => {
      const el = document.querySelectorAll("button")[n];
      if (!el) return null;
      el.scrollIntoView({ block: "center" });
      el.focus();
      return auditNombre(el);
    }, i);
    await p.keyboard.press("Enter");
    await p.waitForTimeout(350);
    const out = await p.evaluate(() => {
      const box = [
        ...document.querySelectorAll(
          "dialog[open], [role=dialog], [role=alertdialog], [popover]:popover-open",
        ),
      ].find(auditSeVe);
      const live = [
        ...document.querySelectorAll(
          "[role=status], [role=alert], [aria-live]:not([aria-live=off])",
        ),
      ].find((el) => el.textContent?.trim());
      return {
        box: box
          ? {
              what: auditNombre(box),
              focus: box.contains(document.activeElement),
            }
          : null,
        toast:
          live && auditSeVe(live) ? live.textContent!.trim().slice(0, 40) : "",
        lost: document.activeElement === document.body,
      };
    });
    const where = `${screen}/after pressing ${pressed}`;
    if (out.lost) report(where, "A 2.4.3 the focus is lost after pressing");
    const what = out.box?.what ?? out.toast;
    if (what && !seen.has(what)) {
      seen.add(what);
      await axe(p, where);
      for (const estado of COLOURS) {
        await apply(p, estado);
        await contrast(p, `${where}/${label(estado)}`);
      }
    }
    if (out.box) {
      if (!out.box.focus)
        report(where, `A 2.4.3 the focus stays outside ${out.box.what}`);
      await p.keyboard.press("Escape");
      await p.waitForTimeout(250);
      const back = await p.evaluate(
        (n) => ({
          open: [
            ...document.querySelectorAll("dialog[open], [role=dialog]"),
          ].some(auditSeVe),
          same:
            document.activeElement === document.querySelectorAll("button")[n],
          on: document.activeElement ? auditNombre(document.activeElement) : "",
        }),
        i,
      );
      if (back.open) report(where, "A 2.1.2 Escape does not close it");
      else if (!back.same)
        report(where, `A 2.4.3 closing it leaves the focus on ${back.on}`);
    }
    await p.context().close();
  }
}

const browser = await chromium.launch();
const queue = SCREENS.flatMap((screen) =>
  [still, keys, bigger, states].map((check) => ({ screen, check })),
);
await Promise.all(
  [1, 2, 3, 4].map(async () => {
    for (let job = queue.shift(); job; job = queue.shift())
      await job.check(browser, job.screen);
  }),
);
await browser.close();

const order = (what: string): number => (what.startsWith("AAA") ? 1 : 0);
for (const [what, places] of [...problems].toSorted(
  (a, b) => order(a[0]) - order(b[0]),
)) {
  const list = [...places];
  console.log(
    `✗ ${what}\n    ${list.slice(0, 3).join(", ")}${list.length > 3 ? ` and ${list.length - 3} more` : ""}`,
  );
}
if (byHand.size > 0)
  console.log(
    `? axe could not decide, look yourself:\n${[...byHand].map((b) => `    ${b}`).join("\n")}`,
  );
const aaa = [...problems.keys()].filter((what) => order(what) === 1).length;
console.log(
  problems.size === 0
    ? `✓ ${slug}: nothing measured fails A, AA or AAA, in ${EVERY.length} combinations of theme, palette and typeface`
    : `${slug}: ${problems.size - aaa} problems in A and AA, ${aaa} in AAA`,
);
process.exit(problems.size === 0 ? 0 : 1);
