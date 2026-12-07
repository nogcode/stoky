import { describe, it, expect } from "bun:test";
import { OCR_READINGS, readReceiptPhoto } from "@/server/services/ocr";
import {
  PREPARING,
  READ,
  leftAlignedTicket,
  likesLeftText,
  ticketOnATable,
} from "../utils/tickets";

/**
 * When the prepared ticket is read a second time, half turned: only when
 * nothing was read and nothing had judged which way up it is.
 */

describe("readReceiptPhoto", () => {
  it(
    "reads it half turned when nothing was read and no judge said which way up",
    async () => {
      let calls = 0;
      const text = await readReceiptPhoto(ticketOnATable(), async () =>
        ++calls > OCR_READINGS.length ? READ : "",
      );

      expect(text).toBe(READ);
      expect(calls).toBe(2 * OCR_READINGS.length);
    },
    PREPARING,
  );

  it(
    "does not read it again when its text said which way up",
    async () => {
      let calls = 0;
      await readReceiptPhoto(
        leftAlignedTicket(),
        async () => (calls++, ""),
        likesLeftText,
      );

      expect(calls).toBe(OCR_READINGS.length);
    },
    PREPARING,
  );
});
