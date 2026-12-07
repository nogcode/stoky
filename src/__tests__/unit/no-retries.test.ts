import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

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
 * option, `--retry` on a committed `bun test` command, `retry` in bunfig — and
 * the browser suite keeps its CI retries only to label a flake, with
 * `failOnFlakyTests` failing the run on it. `--rerun-each` is not refused: it
 * fails the run if any repetition fails, so it can only find a flake.
 */

const root = join(import.meta.dir, "../../..");

/**
 * A bun test's retry option, or jest's `retryTimes`. The mocks of a query
 * result's `retry` (`() => {}` or `noop`) are TanStack Query's, not this.
 */
const RETRY_OPTION = /\bretry\s*:(?!\s*(?:\(\)\s*=>|noop\b))|\bretryTimes\s*\(/;

/** The code of a file, without its comments, which may name the option. */
function code(file: string): string {
  return readFileSync(join(root, file), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
}

/** `bun test … --retry`, with shell line continuations joined. */
const RETRY_FLAG = /\bbun\b[^\n]*\btest\b[^\n]*\s--retry\b/;

function scan(pattern: string, cwd = root): string[] {
  return [...new Bun.Glob(pattern).scanSync({ cwd, dot: true })];
}

describe("bun's retries", () => {
  const tests = scan("src/**/*.test.{ts,tsx}");

  it("are looked for in every test file", () => {
    expect(tests.length).toBeGreaterThan(200);
  });

  it("are declared by no test", () => {
    const offenders = tests.filter((file) => RETRY_OPTION.test(code(file)));
    expect(offenders).toEqual([]);
  });

  it("are asked for by no committed command", () => {
    const sources = [
      "package.json",
      ...scan("scripts/**/*.{sh,ts}"),
      ...scan(".github/workflows/*.yml"),
      "Dockerfile",
    ];
    const offenders = sources.filter((file) =>
      RETRY_FLAG.test(
        readFileSync(join(root, file), "utf8").replace(/\\\n/g, " "),
      ),
    );
    expect(offenders).toEqual([]);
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
  // Loading the config takes ~2s in the CI image, too near bun's default 5s.
  it.each([true, false])(
    "fails the run on a test that passed only on a retry (CI: %p)",
    (ci) => {
      expect(config(ci).failOnFlakyTests).toBe(true);
    },
    30_000,
  );
});
