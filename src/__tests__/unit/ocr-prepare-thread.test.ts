import { describe, it, expect } from "bun:test";
import {
  OCR_TICKET_WIDTH,
  prepareForOcr,
  terminateWorker,
} from "@/server/services/ocr";
import { pngPainted } from "../utils/png";
import { INK, PAPER, PREPARING, WOOD, ticketOnATable } from "../utils/tickets";

/**
 * The thread the preparation runs on: off the server's, and there again
 * after an error or a stop.
 */

describe("prepareForOcr's thread", () => {
  it(
    "leaves the server's thread free while it works",
    async () => {
      // A 1200 × 1600 photo: its preparation is seconds of pixel loops.
      const photo = pngPainted(1200, 1600, (x, y) => {
        if (x < 200 || x >= 1000 || y < 100 || y >= 1500) return WOOD;
        return y % 24 < 6 && x > 260 && x < 900 ? INK : PAPER;
      });
      let last = performance.now();
      let longest = 0;
      const tick = setInterval(() => {
        const now = performance.now();
        longest = Math.max(longest, now - last);
        last = now;
      }, 5);
      try {
        await prepareForOcr(photo);
      } finally {
        clearInterval(tick);
      }

      // On this thread the same work stalls it for most of a second at a time.
      expect(longest).toBeLessThan(250);
    },
    PREPARING,
  );

  it(
    "fails with the error the preparation met, and carries on after it",
    async () => {
      await expect(
        prepareForOcr(Buffer.from("not an image")),
      ).rejects.toThrow();

      const prepared = await prepareForOcr(ticketOnATable());
      expect(prepared.width).toBe(OCR_TICKET_WIDTH);
    },
    PREPARING,
  );

  it(
    "starts again after it was stopped",
    async () => {
      await terminateWorker();

      expect((await prepareForOcr(ticketOnATable())).width).toBe(
        OCR_TICKET_WIDTH,
      );
    },
    PREPARING,
  );
});
