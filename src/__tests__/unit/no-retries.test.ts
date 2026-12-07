import { describe, expect, it, setDefaultTimeout } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// TypeScript 6's compiler API, as in server-actions.test.ts: TypeScript 7 has
// no JavaScript API yet, and this is a parse, not a type check.
import ts from "@typescript/typescript6";
import { withoutComments } from "../utils/without-comments";

/**
 * Nothing may turn a flaky test green.
 *
 * A test that passes on its second attempt is a defect reported as a pass, and
 * a suite that does that teaches everyone to re-run red. The owner's rule,
 * 2026-12-07: a flaky test is worse than none. TEST-5 is the case in point:
 * `retry: 2` hid an unhandled rejection in `withReplay` for two months as a
 * runner bug (`unit/replay.refusal.test.ts` now forces it every run).
 *
 * So bun's retries are refused wherever they can be set — a test's `retry`
 * option, `--retry` on a committed command, `retry` in bunfig — and the
 * browser suite fails a run on any test that passed only on a retry.
 * `--rerun-each` is not refused: it fails the run if any repetition fails, so
 * it can only find a flake.
 *
 * The tests are parsed rather than searched: a text search read `"public/*.js"`
 * as the start of a comment and stopped looking for 83 lines, missed
 * `{ retry }` written as shorthand, and went red on a QueryClient's
 * `retry: false`, which is not a test's retry at all.
 */

// Parsing some 300 files, and loading playwright.config.ts in a process of
// its own, take up to a second each on four quiet cores and over three on
// four busy ones: bun's 5 s is too near that (docs/TEST_SETUP.md, "Time
// limits").
setDefaultTimeout(30_000);

const root = join(import.meta.dir, "../../..");

function scan(pattern: string): string[] {
  return [...new Bun.Glob(pattern).scanSync({ cwd: root, dot: true })];
}

/** The calls that declare tests, through their modifiers: `it.skip`,
 * `test.if(x)`, `describe.each(rows)`. */
const DECLARES = new Set(["test", "it", "describe"]);

/** jest's way, and the name bun would give a default, as `setDefaultTimeout`. */
const SETS_DEFAULT = new Set(["retryTimes", "setDefaultRetries"]);

function rootName(node: ts.Expression): string | undefined {
  if (ts.isIdentifier(node)) return node.text;
  if (ts.isPropertyAccessExpression(node)) return rootName(node.expression);
  if (ts.isCallExpression(node)) return rootName(node.expression);
  return undefined;
}

function calledName(node: ts.Expression): string | undefined {
  if (ts.isIdentifier(node)) return node.text;
  if (ts.isPropertyAccessExpression(node)) return node.name.text;
  return undefined;
}

/**
 * Every place a file sets a retry, as `file:line`.
 *
 * - Any `retry` in the options of a call that declares a test, whatever its
 *   value, spread from a constant or not.
 * - Anywhere else, a `retry` whose value is a count — a number other than 0 —
 *   so that a shared `{ retry: 2 }` in a helper is found where it is written.
 *   TanStack Query's `retry: false` and the mocks of a query result's `retry`
 *   function are not counts.
 * - A call to `retryTimes` or `setDefaultRetries`.
 *
 * shortcut: identifiers are followed only to `const`s in the same file; a
 * count imported from another module is found only if that module writes it
 * as a `retry` property. Follow imports if a test ever needs that.
 */
function retriesIn(file: string): string[] {
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const text = readFileSync(join(root, file), "utf8");
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    kind,
  );

  const consts = new Map<string, ts.Expression>();
  const collect = (node: ts.Node): void => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer
    ) {
      consts.set(node.name.text, node.initializer);
    }
    ts.forEachChild(node, collect);
  };
  collect(source);

  const valueOf = (node: ts.Expression, depth = 0): ts.Expression => {
    if (
      ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node)
    ) {
      return valueOf(node.expression, depth);
    }
    const bound = ts.isIdentifier(node) ? consts.get(node.text) : undefined;
    return bound && depth < 10 ? valueOf(bound, depth + 1) : node;
  };

  const isCount = (node: ts.Expression): boolean => {
    const value = valueOf(node);
    return ts.isNumericLiteral(value) && Number(value.text) !== 0;
  };

  const found: ts.Node[] = [];

  /** A test's options: every `retry` key, followed through spreads. */
  const checkOptions = (node: ts.Expression, depth = 0): void => {
    const value = valueOf(node);
    if (!ts.isObjectLiteralExpression(value) || depth > 10) return;
    for (const property of value.properties) {
      if (ts.isSpreadAssignment(property)) {
        checkOptions(property.expression, depth + 1);
      } else if (property.name && propertyName(property.name) === "retry") {
        found.push(property);
      }
    }
  };

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      if (DECLARES.has(rootName(node.expression) ?? "")) {
        for (const argument of node.arguments) checkOptions(argument);
      }
      if (SETS_DEFAULT.has(calledName(node.expression) ?? "")) found.push(node);
    }
    if (
      ts.isPropertyAssignment(node) &&
      propertyName(node.name) === "retry" &&
      isCount(node.initializer)
    ) {
      found.push(node);
    }
    if (
      ts.isShorthandPropertyAssignment(node) &&
      node.name.text === "retry" &&
      isCount(node.name)
    ) {
      found.push(node);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  const lines = found.map(
    (node) =>
      source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
  );
  return [...new Set(lines)].map((line) => `${file}:${line}`);
}

function propertyName(name: ts.PropertyName): string | undefined {
  return ts.isIdentifier(name) || ts.isStringLiteral(name)
    ? name.text
    : undefined;
}

/**
 * `--retry` as a word of its own: after a space, a quote, `=` or `[`, as in
 * `bun test --retry 2`, `["bun", "test", "--retry=2"]` or `ARGS=--retry=2`.
 * Not `--retries`: Playwright's, which `failOnFlakyTests` answers.
 */
const RETRY_FLAG = /(?:^|[^\w-])--retry\b/;

/** curl's `--retry` fetches a download again; it re-runs no test. */
const NOT_A_TEST = /\bcurl\b/;

/** The lines of a committed command that ask for `--retry`. */
function retryFlagsIn(file: string): string[] {
  const text = readFileSync(join(root, file), "utf8");
  const code = /\.[cm]?[jt]s$/.test(file) ? withoutComments(text) : text;
  return code.split("\n").flatMap((line, index) =>
    RETRY_FLAG.test(line) && !NOT_A_TEST.test(line) && !/^\s*#/.test(line) // a shell or YAML comment
      ? [`${file}:${index + 1}`]
      : [],
  );
}

describe("bun's retries", () => {
  const files = [
    ...new Set([
      ...scan("src/__tests__/**/*.{ts,tsx}"),
      ...scan("src/**/*.test.{ts,tsx}"),
    ]),
  ];

  it("are looked for in every test file and helper", () => {
    expect(files.length).toBeGreaterThan(200);
    expect(files).toContain("src/__tests__/utils/without-comments.ts");
  });

  it("are declared by no test and no helper", () => {
    expect(files.flatMap(retriesIn)).toEqual([]);
  });

  it("are asked for by no committed command", () => {
    const sources = [
      "package.json",
      "Dockerfile",
      ...scan("scripts/**/*.{sh,ts,js,mjs}"),
      ...scan(".github/**/*.{yml,yaml}"),
    ];
    expect(sources.flatMap(retryFlagsIn)).toEqual([]);
  });

  it("are not set in bunfig.toml", () => {
    const bunfig = Bun.TOML.parse(
      readFileSync(join(root, "bunfig.toml"), "utf8"),
    ) as { test?: Record<string, unknown> };
    expect(bunfig.test).toBeDefined();
    expect(bunfig.test).not.toHaveProperty("retry");
  });
});

describe("the browser suite", () => {
  /** playwright.config.ts as evaluated, read in a process of its own because
   * the config reads `process.env.CI` once, when it is loaded. */
  function config(ci: boolean): { failOnFlakyTests?: unknown } {
    const env: Record<string, string | undefined> = {
      ...process.env,
      E2E_DATABASE_URL: "postgresql://flaky.invalid/never-connected",
      E2E_VALKEY_URL: "redis://flaky.invalid",
    };
    if (ci) env.CI = "true";
    else delete env.CI;
    const run = Bun.spawnSync({
      cmd: [
        process.execPath,
        "-e",
        `const { default: c } = await import("./playwright.config.ts");
         console.log(JSON.stringify({ failOnFlakyTests: c.failOnFlakyTests }));`,
      ],
      cwd: root,
      env,
    });
    expect(run.stderr.toString()).toBe("");
    return JSON.parse(run.stdout.toString());
  }

  // Both: `scripts/e2e-in-image.sh`, the pre-push gate, does not pass CI on.
  it.each([true, false])(
    "fails the run on a test that passed only on a retry (CI: %p)",
    (ci) => {
      expect(config(ci).failOnFlakyTests).toBe(true);
    },
  );
});
