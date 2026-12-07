import { describe, it, expect } from "bun:test";
import { prepareForOcr } from "@/server/services/ocr";
import {
  PREPARING,
  inkShare,
  leftAlignedTicket,
  likesLeftText,
} from "../utils/tickets";

/**
 * Which way up the prepared ticket is handed back when something judges its
 * text. Without a judge it goes by its shape: `ocr-prepare-by-shape.test.ts`.
 */

describe("prepareForOcr", () => {
  it(
    "hands back the ticket upright, by its text",
    async () => {
      for (const turn of [0, 180] as const) {
        const prepared = await prepareForOcr(
          leftAlignedTicket(turn),
          likesLeftText,
        );
        const half = prepared.width >> 1;

        expect(inkShare(prepared, 0, half)).toBeGreaterThan(
          inkShare(prepared, half),
        );
      }
    },
    PREPARING,
  );

  it(
    "stands a ticket photographed on its side the long way up",
    async () => {
      const prepared = await prepareForOcr(
        leftAlignedTicket(90),
        likesLeftText,
      );
      const half = prepared.width >> 1;

      expect(prepared.height).toBeGreaterThan(prepared.width);
      expect(inkShare(prepared, 0, half)).toBeGreaterThan(
        inkShare(prepared, half),
      );
    },
    PREPARING,
  );
});
