import { describe, it, expect } from "bun:test";
import { OCR_READINGS, readReceiptPhoto } from "@/server/services/ocr";
import { PREPARING, READ, ticketOnATable } from "../utils/tickets";

/**
 * The readings of one ticket are asked for together, and called off together
 * when one fails.
 */

describe("readReceiptPhoto", () => {
  it(
    "asks for every reading before the first one answers",
    async () => {
      let asked = 0;
      let answer!: () => void;
      const answered = new Promise<void>((resolve) => (answer = resolve));
      const reading = readReceiptPhoto(ticketOnATable(), async () => {
        if (++asked === OCR_READINGS.length) answer();
        await answered;
        return READ;
      });

      expect(await reading).toBe(READ);
      expect(asked).toBe(OCR_READINGS.length);
    },
    PREPARING,
  );

  it(
    "calls off the readings still waiting when one fails",
    async () => {
      const signals: (AbortSignal | undefined)[] = [];
      const reading = readReceiptPhoto(
        ticketOnATable(),
        async (_image, _options, signal) => {
          signals.push(signal);
          if (signals.length === 1) throw new Error("timed out");
          return READ;
        },
      );

      await expect(reading).rejects.toThrow("timed out");
      expect(signals).toHaveLength(OCR_READINGS.length);
      for (const signal of signals) expect(signal?.aborted).toBe(true);
    },
    PREPARING,
  );
});
