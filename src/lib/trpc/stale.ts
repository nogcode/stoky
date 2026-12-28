import type { api } from "./client";

/**
 * What a write makes stale, said once per kind of write.
 *
 * Each direct mutation used to name the queries it remembered: adding stock
 * refreshed the inventory overview and nothing else, so the product page, the
 * expiry lists, the shopping list's "en casa" figures and the catalogue all
 * kept the number from before the write; reconciling a refused consumption
 * refreshed nothing at all; applying a receipt moved stock and prices and
 * refreshed neither. A list per call site is a list that is wrong at most of
 * them, so the answer lives here, by router — an over-wide invalidation costs
 * a refetch of what is on screen, and a narrow one costs a wrong number.
 *
 * The queue's drain needs none of this: it invalidates everything once per
 * settled drain (`WriteQueueProvider`).
 */

type Utils = ReturnType<typeof api.useUtils>;

/**
 * Anything that moves stock or changes the catalogue: the inventory and the
 * buy list show each product's name and minimum beside its stock.
 */
export function invalidateAfterProductChange(
  utils: Pick<Utils, "inventory" | "product" | "shopping">,
): Promise<unknown> {
  return Promise.all([
    utils.inventory.invalidate(),
    // Product pages show the batches, the catalogue shows totals.
    utils.product.invalidate(),
    // The buy list reads stock against each minimum.
    utils.shopping.invalidate(),
  ]);
}

/** Applying a receipt: stock, prices and the receipt itself all move. */
export function invalidateAfterReceiptApplied(
  utils: Pick<
    Utils,
    "inventory" | "product" | "shopping" | "price" | "receipt"
  >,
): Promise<unknown> {
  return Promise.all([
    invalidateAfterProductChange(utils),
    utils.price.invalidate(),
    utils.receipt.invalidate(),
  ]);
}
