/**
 * Photographs one prototype and holds it to the accessibility bar the
 * application already keeps, so that a system cannot be picked on looks alone.
 *
 *   bash docs/mockups/design-systems/review.sh <slug> [--only=inventario,compra] [--rapido]
 *
 * Every screen, in both themes, on a phone, a tablet and a desktop; then the
 * other palettes and the other typefaces, which `--rapido` skips. It fails on
 * what a screenshot does not show: AAA contrast and the rest of axe, targets
 * under 48px, sideways scrolling (at 320px too), type too small to read, a
 * floating control over content, a request to somebody else's server, and
 * anything the page logs as an error. Pictures go to `.review/<slug>/`.
 */
import { chromium, type Page } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const slug = process.argv[2];
if (!slug || slug.startsWith("--")) throw new Error("usage: review.sh <slug>");
const only = process.argv
  .find((arg) => arg.startsWith("--only="))
  ?.slice("--only=".length)
  .split(",");

const HERE = import.meta.dir;
const OUT = join(HERE, ".review", slug);
const AXE = readFileSync(
  join(HERE, "../../../node_modules/axe-core/axe.min.js"),
  "utf8",
);

const ALL = ["inicio", "inventario", "compra", "ticket", "cocina", "sistema"];
const SCREENS = only ?? ALL;
const VIEWPORTS = {
  movil: { width: 390, height: 844 },
  tablet: { width: 820, height: 1180 },
  escritorio: { width: 1440, height: 900 },
} as const;
type Device = keyof typeof VIEWPORTS;
const DEVICES: Device[] = ["movil", "tablet", "escritorio"];

/** What to look at: one combination at one size. */
interface Run {
  device: Device;
  theme: "light" | "dark";
  /** Absent for the system as designed, the first of each list. */
  choice?: { que: "paleta" | "tipografia"; id: string };
}

/** What `<slug>/opciones.js` declares (BRIEF.md). */
interface Sistema {
  paletas: { id: string }[];
  tipografias: { id: string }[];
}
// A classic script that writes on `window`: give it one, and import it.
Object.assign(globalThis, { window: globalThis });
await import(join(HERE, slug, "opciones.js"));
const sistema = (globalThis as unknown as { SISTEMAS: Record<string, Sistema> })
  .SISTEMAS[slug]!;

const RUNS: Run[] = DEVICES.flatMap((device) => [
  { device, theme: "light" as const },
  { device, theme: "dark" as const },
]);
if (!process.argv.includes("--rapido")) {
  // A palette changes colours, so it is measured where there is most and least
  // of everything; a typeface changes sizes, so it is measured at every one.
  for (const { id } of sistema.paletas.slice(1))
    for (const device of ["movil", "escritorio"] as const)
      for (const theme of ["light", "dark"] as const)
        RUNS.push({ device, theme, choice: { que: "paleta", id } });
  for (const { id } of sistema.tipografias.slice(1))
    for (const device of DEVICES)
      RUNS.push({ device, theme: "light", choice: { que: "tipografia", id } });
}

/** Runs in the page: what axe does not measure. */
function measure(kitchen: boolean): string[] {
  const found: string[] = [];
  const name = (el: Element): string =>
    `<${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? ` class="${el.className}"` : ""}> "${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40)}"`;
  const visible = (el: Element): boolean =>
    el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  // Visually hidden text and skip links are 1px boxes until focused.
  const hiddenOnPurpose = (r: DOMRect): boolean =>
    r.width <= 1 || r.height <= 1;

  if (document.documentElement.scrollWidth > window.innerWidth)
    found.push(
      `scrolls sideways: ${document.documentElement.scrollWidth}px in ${window.innerWidth}px`,
    );

  for (const el of document.querySelectorAll(
    "a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=switch]",
  )) {
    if (!visible(el)) continue;
    // A checkbox inside its label is as big as the label.
    const target = el.closest("label") ?? el;
    const r = target.getBoundingClientRect();
    if (hiddenOnPurpose(r)) continue;
    // A link inside a sentence is exempt (WCAG 2.5.8).
    if (el.tagName === "A" && el.closest("p")) continue;
    if (r.width < 47.5 || r.height < 47.5)
      found.push(
        `target ${Math.round(r.width)}×${Math.round(r.height)}: ${name(el)}`,
      );
  }

  const floor = kitchen ? 20 : 14;
  const small = new Map<string, string>();
  const main = document.querySelector("main") ?? document.body;
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement;
    if (!el || !walker.currentNode.textContent?.trim() || !visible(el))
      continue;
    if (hiddenOnPurpose(el.getBoundingClientRect())) continue;
    const size = Number.parseFloat(getComputedStyle(el).fontSize);
    if (size < floor) small.set(`${size}px`, name(el));
  }
  for (const [size, where] of small)
    found.push(`type under ${floor}px (${size}): ${where}`);
  return found;
}

/**
 * The owner's rule for the floating action: it must not cover content. A bar
 * the width of the screen is chrome and content scrolls under it; anything
 * narrower that stays put must sit in space nothing else uses.
 */
function covered(): string[] {
  const found = new Set<string>();
  const floating = [...document.querySelectorAll("body *")].filter((el) => {
    const style = getComputedStyle(el);
    if (style.position !== "fixed" || style.visibility === "hidden")
      return false;
    if (!el.checkVisibility()) return false;
    if (el.closest("dialog, [role=status], [role=alert]")) return false;
    const r = el.getBoundingClientRect();
    return (
      r.width > 1 &&
      r.height > 1 &&
      r.width < window.innerWidth * 0.9 &&
      r.height < window.innerHeight * 0.9
    );
  });
  const content = document.querySelectorAll(
    "main :is(a, button, input, select, p, h1, h2, h3, dt, dd, li, td)",
  );
  for (const el of floating) {
    const a = el.getBoundingClientRect();
    for (const other of content) {
      if (el.contains(other) || other.contains(el)) continue;
      if (getComputedStyle(other).position === "fixed") continue;
      if (floating.some((f) => f !== el && f.contains(other))) continue;
      const b = other.getBoundingClientRect();
      if (
        a.left < b.right - 1 &&
        b.left < a.right - 1 &&
        a.top < b.bottom - 1 &&
        b.top < a.bottom - 1
      )
        found.add(
          `floating "${el.textContent?.trim().slice(0, 30)}" covers <${other.tagName.toLowerCase()}>`,
        );
    }
  }
  return [...found];
}

async function open(page: Page, screen: string, run: Run): Promise<void> {
  // The screen goes in the query too: a hash alone keeps the document, and each
  // screen has to start clean.
  const query = new URLSearchParams({ pantalla: screen });
  if (run.choice) query.set(run.choice.que, run.choice.id);
  await page.goto(
    `file://${join(HERE, slug!, "index.html")}?${query}#${screen}`,
  );
  await page.evaluate(() => document.fonts.ready);
  const missing = await page.evaluate(() =>
    [...document.fonts]
      .filter((f) => f.status === "error")
      .map((f) => f.family),
  );
  if (missing.length > 0)
    throw new Error(`fonts not loaded: ${missing.join()}`);
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const problems = new Map<string, Set<string>>();
const report = (where: string, what: string): void => {
  const places = problems.get(what) ?? new Set<string>();
  problems.set(what, places.add(where));
};

/** The first screen of the system as designed, to tell a choice from no choice. */
const designed = new Map<string, Buffer>();

async function look(run: Run): Promise<void> {
  const { device, theme, choice } = run;
  const viewport = VIEWPORTS[device];
  const variant = choice ? `-${choice.que}-${choice.id}` : "";
  const context = await browser.newContext({
    viewport,
    colorScheme: theme,
    deviceScaleFactor: device === "movil" ? 2 : 1,
    reducedMotion: "reduce",
    locale: "es-ES",
  });
  const page = await context.newPage();
  let where = "";
  page.on("request", (request) => {
    if (!/^(file|data|blob):/.test(request.url()))
      report(where, `asks another server for ${request.url()}`);
  });
  page.on("pageerror", (error) => report(where, `throws: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") report(where, `logs: ${message.text()}`);
  });

  for (const screen of SCREENS) {
    where = `${screen}/${device}/${theme}${variant}`;
    await open(page, screen, run);
    const file = join(OUT, `${screen}-${device}-${theme}${variant}`);
    const picture = await page.screenshot({ path: `${file}.png` });
    // The whole page is for judging the layout, which a choice does not change.
    if (!choice)
      await page.screenshot({ path: `${file}-entera.png`, fullPage: true });
    const same = `${screen}/${device}/${theme}`;
    if (!choice) designed.set(same, picture);
    else if (designed.get(same)?.equals(picture))
      report(where, `${choice.que} "${choice.id}" changes nothing`);

    for (const found of await page.evaluate(measure, screen === "cocina"))
      report(where, found);

    const height = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    for (let y = 0; y < height; y += viewport.height / 2) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      for (const found of await page.evaluate(covered)) report(where, found);
    }
    await page.evaluate(() => window.scrollTo(0, 0));

    // All of it in sight: axe takes a control half under a bar for a small one.
    await page.setViewportSize({ ...viewport, height: height + 200 });
    await page.evaluate(AXE);
    const violations = await page.evaluate(async () => {
      const { axe } = window as unknown as {
        axe: { run: (o: object) => Promise<{ violations: Violation[] }> };
      };
      interface Violation {
        id: string;
        help: string;
        nodes: { html: string; failureSummary?: string }[];
      }
      const result = await axe.run({
        // It would fetch the stylesheets again, which file:// refuses; no
        // rule used here reads them.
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
      return result.violations.flatMap((v) =>
        v.nodes.map(
          (n) =>
            `axe ${v.id}: ${n.html.slice(0, 90)} ${(n.failureSummary ?? "").split("\n")[1]?.trim() ?? v.help}`,
        ),
      );
    });
    for (const violation of violations) report(where, violation);
    await page.setViewportSize(viewport);
  }

  // WCAG 1.4.10: 320 CSS pixels is a phone, or a laptop at 400%.
  if (device === "movil" && theme === "light" && choice?.que !== "paleta") {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const screen of SCREENS) {
      where = `${screen}/320px/${theme}${variant}`;
      await open(page, screen, run);
      const width = await page.evaluate(
        () => document.documentElement.scrollWidth,
      );
      if (width > 320) report(where, `scrolls sideways: ${width}px in 320px`);
    }
  }
  await context.close();
}

/** Three at a time: with two reviews let in at once, that is most of 8 cores. */
async function lookAll(runs: Run[]): Promise<void> {
  const queue = [...runs];
  await Promise.all(
    [1, 2, 3].map(async () => {
      for (let run = queue.shift(); run; run = queue.shift()) await look(run);
    }),
  );
}
// The choices are compared with the system as designed, so that goes first.
await lookAll(RUNS.filter((run) => !run.choice));
await lookAll(RUNS.filter((run) => run.choice));
await browser.close();

for (const [what, places] of problems) {
  const list = [...places];
  console.log(
    `✗ ${what}\n    ${list.slice(0, 4).join(", ")}${list.length > 4 ? ` and ${list.length - 4} more` : ""}`,
  );
}
console.log(
  problems.size === 0
    ? `✓ ${slug}: ${SCREENS.length} screens in ${RUNS.length} combinations of size, theme, palette and typeface, nothing to fix`
    : `${problems.size} problems in ${slug}`,
);
process.exit(problems.size === 0 ? 0 : 1);
