import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { withoutComments } from "../utils/without-comments";

/**
 * A test that starts a process states its time limit (docs/TEST_SETUP.md,
 * "Time limits"). Bun's 5 s judges the machine, not the test: on 2026-12-28 a
 * backup test that takes under a second alone ran out of them beside a busy
 * suite, and 24 other files had the same gap.
 */
const root = join(import.meta.dir, "..");
const starting = [...new Bun.Glob("**/*.test.{ts,tsx}").scanSync(root)]
  .map((file) => ({
    file,
    source: withoutComments(readFileSync(join(root, file), "utf8")),
  }))
  .filter(({ source }) =>
    /\b(?:Bun\.spawn|spawn|(?:spawn|execFile|exec)Sync|execFile)\(/.test(
      source,
    ),
  );

describe("a test file that starts processes", () => {
  it("states a time limit, for the file or for the test that does", () => {
    expect(
      starting
        .filter(
          ({ source }) => !/\bsetDefaultTimeout\(|\}, \d+_000\)/.test(source),
        )
        .map(({ file }) => file),
    ).toEqual([]);
  });

  // The scan above passes on a glob that finds nothing, too.
  it("is found by the scan", () => {
    expect(starting.length).toBeGreaterThan(20);
  });
});
