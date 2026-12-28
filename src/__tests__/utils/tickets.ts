import { afterEach, beforeEach } from "bun:test";
import { decodePng } from "@/server/services/image";
import type { Confidence } from "@/server/services/ocr";
import { pngPainted } from "./png";

/**
 * The photographs the OCR tests prepare and read, and how they look at what
 * comes back: shared by `unit/ocr-prepare.test.ts` and
 * `unit/ocr-read.test.ts`, which are two files so that a parallel run can
 * prepare in both at once.
 */

export const WOOD: [number, number, number] = [120, 72, 30];
export const PAPER: [number, number, number] = [235, 235, 228];
export const INK: [number, number, number] = [20, 20, 20];

/**
 * A 400 × 180 table with a 100 × 120 ticket on it at (150, 30), printed with
 * rows of ink. Only just taller than wide: the preparation scales it to 1400
 * pixels across, so its time is all in its length, which no test is about.
 */
export function ticketOnATable(): Buffer {
  return pngPainted(400, 180, (x, y) => {
    if (x < 150 || x >= 250 || y < 30 || y >= 150) return WOOD;
    return y % 12 < 3 && x > 160 && x < 240 ? INK : PAPER;
  });
}

/**
 * A PNG the preparation made, its size and how many of its pixels are ink
 * (red below 128): all of them, and those in its left half. Counted as each
 * row is decoded, with no row kept and nothing allocated per pixel — the
 * readings are a million pixels each, and a test looks at six or twelve.
 */
export function inkOf(png: Buffer) {
  let ink = 0;
  let left = 0;
  const size = decodePng(png, (_, row, channels) => {
    const half = (row.length / channels) >> 1;
    for (let x = 0, i = 0; i < row.length; x++, i += channels) {
      if (row[i]! < 128) {
        ink++;
        if (x < half) left++;
      }
    }
  });
  return { ...size, ink, left };
}

/**
 * Room for a test that prepares whole photographs. It is there to end a
 * hang, not to judge speed: ten times the slowest such test on four cores
 * with twelve busy loops beside the suite (15.6 s; the table is in
 * docs/TEST_SETUP.md, "Time limits"). A hang costs a file this once, not
 * once per test (`stopAtTheFirstHang`), which keeps it inside the CI job's
 * ten minutes.
 */
export const PREPARING = 160_000;

/**
 * Once a test of the file has run for `limit`, every test after it fails at
 * once instead of waiting out a limit of its own. Called at the top of a
 * file whose tests prepare photographs, and file-scoped like any hook there.
 *
 * A preparation that hangs hangs every test that prepares: a limit per test
 * would add up to more than the CI job's ceiling, and a job killed by its
 * ceiling names no test at all (its summary step runs after a failure, not
 * after a kill). With this, a hang costs a file one `limit`: the test that
 * hung is reported as timed out, and those after it as not started.
 */
export function stopAtTheFirstHang(limit = PREPARING): void {
  let started = 0;
  let hung = false;
  beforeEach(() => {
    if (hung)
      throw new Error(
        `Not started: an earlier test in this file ran for its whole ${limit} ms.`,
      );
    started = performance.now();
  });
  afterEach(() => {
    if (performance.now() - started >= limit) hung = true;
  });
}

/**
 * What `promise` failed with, for a test to await where it would write
 * `expect(promise).rejects`: bun 1.4.5 never ends a `rejects` wait on a
 * promise that does not settle, not at the test's limit nor after it, and the
 * run hangs with it. A preparation that hangs is such a promise; awaited
 * plainly, as here, it is ended at the limit like any other.
 */
export async function failureOf(promise: Promise<unknown>): Promise<Error> {
  try {
    await promise;
  } catch (error) {
    return error as Error;
  }
  throw new Error("Expected it to fail, and it did not.");
}

/**
 * A 100 × 120 ticket on a table whose printed lines start at the left margin
 * and stop short of the right one, the way a ticket's article names do. Its
 * left and right are therefore told apart, and so is which way up it is.
 */
export function leftAlignedTicket(turn: 0 | 90 | 180 = 0): Buffer {
  const W = turn === 90 ? 180 : 400;
  const H = turn === 90 ? 400 : 180;
  return pngPainted(W, H, (px, py) => {
    // The upright ticket's own coordinates for this pixel.
    let [x, y] = [px, py];
    if (turn === 180) [x, y] = [399 - px, 179 - py];
    if (turn === 90) [x, y] = [py, 179 - px];
    if (x < 150 || x >= 250 || y < 30 || y >= 150) return WOOD;
    return y % 12 < 3 && x > 160 && x < 210 ? INK : PAPER;
  });
}

/** Tesseract's confidence, as far as these tests need it: sure of text that starts on the left. */
export const likesLeftText: Confidence = async (png) => {
  const { width, height, ink, left } = inkOf(png);
  const half = width >> 1;
  return left / (height * half) > (ink - left) / (height * (width - half))
    ? 90
    : 20;
};
