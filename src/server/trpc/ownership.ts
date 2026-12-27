import { TRPCError } from "@trpc/server";
import type { Prisma } from "@/generated/prisma/client";

/**
 * Refuse an id from the client that names another household's row, before it is
 * written: the row it is written on is the caller's own, but reading it back
 * includes the store or the location, so a guessed id would leak their names
 * (ISSUES.md SEC-1).
 *
 * NOT_FOUND rather than FORBIDDEN: telling an outsider that an id exists but
 * is not theirs confirms the id exists. No id passes without a query, because
 * "anywhere" names no row.
 *
 * Given the transaction client, the check and the write see the same snapshot.
 */
export async function assertOwnStore(
  db: Prisma.TransactionClient,
  storeId: string | null | undefined,
  householdId: string,
): Promise<void> {
  if (!storeId) return;

  const store = await db.store.findFirst({
    where: { id: storeId, householdId },
    select: { id: true },
  });

  if (!store) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Store not found" });
  }
}

/** The same, for a storage location. */
export async function assertOwnLocation(
  db: Prisma.TransactionClient,
  locationId: string | null | undefined,
  householdId: string,
): Promise<void> {
  if (!locationId) return;

  const location = await db.storageLocation.findFirst({
    where: { id: locationId, householdId },
    select: { id: true },
  });

  if (!location) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Location not found" });
  }
}
