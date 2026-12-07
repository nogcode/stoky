import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { withoutComments } from "../utils/without-comments";

/**
 * `next/navigation` is mocked through `mockNavigation` and nowhere else.
 *
 * `mock.module` is process-global (D50): a hand-written mock missing an
 * export takes it away from every file that runs after it, so a module that
 * imports `redirect` fails to load, but only in a file order that puts it
 * there. CI's order did, twice: d69a8f1, and five mocks that left out
 * `redirect` in 2026-11 (ba3af8d4). Locally both passed every run. This file
 * used to check that each of 31 hand-written mocks named five exports, and
 * none of them named `permanentRedirect`, which a page imports. The helper
 * spreads the real module in, so there is no list to keep.
 */
const HELPER = "utils/mock-next.ts";

const root = join(import.meta.dir, "..");
const sources = [...new Bun.Glob("**/*.{ts,tsx}").scanSync(root)]
  .filter((file) => file !== HELPER)
  .map((file) => ({
    file,
    source: withoutComments(readFileSync(join(root, file), "utf8")),
  }));

describe("next/navigation in the test suites", () => {
  it("is never mocked by hand", () => {
    expect(
      sources
        .filter(({ source }) =>
          // Every spelling that replaces the module under bun; aliases are not chased.
          /\b(?:mock\.module|(?:vi|jest)\.mock)\(\s*["'`]next\/(?:dist\/client\/components\/)?navigation(?:\.js)?["'`]/.test(
            source,
          ),
        )
        .map(({ file }) => file),
    ).toEqual([]);
  });

  // The scan above passes on a glob that finds nothing, too.
  it("is mocked through the helper, in the suites the scan reads", () => {
    expect(
      sources.filter(({ source }) => source.includes("mockNavigation(")).length,
    ).toBeGreaterThan(20);
  });
});
