/**
 * Refuses the receipt reading an integration test starts without saying what
 * it should be.
 *
 * `receipt.upload` and `receipt.reframe` start the reading after they answer,
 * and nothing waits for it. A real one keeps three Tesseract workers busy for
 * seconds after the test, and its file, have ended: on a four-core runner
 * that starved the next file's sign-ins (ISSUES TEST-12), and when it lands
 * on rows the test has deleted it logs `Failed to process receipt: … P2025`
 * into whichever test is running by then (ISSUES TEST-13). Both failed in a
 * later file, and which one depended on the order of the files.
 *
 * So the reading is refused where it starts: the upload throws, in the test
 * that made it. A file whose uploads are accepted swaps the reading for one
 * of its own with `replaceReceiptReading`, as `receipt.upload.test.ts` does;
 * reading itself is `ocr.pipeline.test.ts`'s, which calls it and waits.
 *
 * Loaded with `--preload` by `test:integration:only` and
 * `scripts/test-integration-local.sh`, not through `bunfig.toml`: it imports
 * the receipt router, which the unit and component suites have no use for.
 * `receipt.upload.test.ts` goes red if it is not loaded, by the marker it
 * leaves on `globalThis` and before uploading anything.
 */
import { replaceReceiptReading } from "@/server/trpc/routers/receipt";

(globalThis as Record<symbol, unknown>)[
  Symbol.for("stoky.test.receiptReadingsPreloaded")
] = true;

replaceReceiptReading(() => {
  throw new Error(
    "This test started a receipt reading that nothing waits for. " +
      "Swap it with replaceReceiptReading() for the length of the file " +
      "(src/__tests__/setup/receipt-readings.ts says why).",
  );
});
