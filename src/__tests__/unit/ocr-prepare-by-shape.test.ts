import { describe, it, expect } from "bun:test";
import { OCR_TICKET_WIDTH, prepareForOcr } from "@/server/services/ocr";
import { pngPainted } from "../utils/png";
import {
  INK,
  PAPER,
  PREPARING,
  inkShare,
  leftAlignedTicket,
  ticketOnATable,
} from "../utils/tickets";

/**
 * What is prepared when nothing judges the ticket's text: the corners a
 * person framed, or the paper found, stood by its proportions. With a judge:
 * `ocr-prepare-by-text.test.ts`.
 */

describe("prepareForOcr", () => {
  it(
    "reads the ticket from the corners a person framed, not from where it finds paper",
    async () => {
      // The table beside the ticket, framed: no paper is looked for, and
      // what was framed is what is prepared — wood, with no ink rows.
      const table = await prepareForOcr(
        ticketOnATable(),
        undefined,
        undefined,
        [
          [0, 0.1],
          [0.3, 0.1],
          [0.3, 0.9],
          [0, 0.9],
        ],
      );
      // The ticket itself, framed: its short side scaled as a ticket's is.
      const ticket = await prepareForOcr(
        ticketOnATable(),
        undefined,
        undefined,
        [
          [0.375, 0.1],
          [0.625, 0.1],
          [0.625, 0.9],
          [0.375, 0.9],
        ],
      );

      expect(inkShare(table)).toBeLessThan(0.01);
      expect(ticket.width).toBe(OCR_TICKET_WIDTH);
      expect(inkShare(ticket)).toBeGreaterThan(0.05);
    },
    PREPARING,
  );

  it(
    "with no judge of text, goes by the proportions alone",
    async () => {
      const prepared = await prepareForOcr(leftAlignedTicket(180));
      const half = prepared.width >> 1;

      // Upside down as photographed: nothing said otherwise.
      expect(inkShare(prepared, half)).toBeGreaterThan(
        inkShare(prepared, 0, half),
      );
    },
    PREPARING,
  );
});

describe("prepareForOcr on a straightened ticket", () => {
  it(
    "stands a tilted ticket lying on its side the long way up",
    async () => {
      // 700 × 300, long side across, tilted 8°, on a dark table.
      const t = (8 * Math.PI) / 180;
      const lying = pngPainted(1000, 1000, (px, py) => {
        const dx = px - 500;
        const dy = py - 500;
        const x = dx * Math.cos(t) + dy * Math.sin(t);
        const y = -dx * Math.sin(t) + dy * Math.cos(t);
        if (Math.abs(x) > 350 || Math.abs(y) > 150) return [50, 35, 20];
        return (x + 350) % 24 < 6 && Math.abs(y) < 120 ? INK : PAPER;
      });
      const prepared = await prepareForOcr(lying);

      expect(prepared.height / prepared.width).toBeCloseTo(700 / 300, 1);
    },
    PREPARING,
  );
});
