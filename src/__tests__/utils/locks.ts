import { prisma } from "@/lib/prisma";

/**
 * Resolves once a statement is waiting for a lock somebody else holds, so a
 * test of two overlapping calls knows they overlap instead of sleeping.
 */
export async function untilSomebodyWaits(): Promise<void> {
  for (let tries = 0; tries < 200; tries += 1) {
    const [{ waiting }] = await prisma.$queryRaw<[{ waiting: number }]>`
      SELECT count(*)::int AS waiting FROM pg_locks WHERE NOT granted
    `;
    if (waiting > 0) return;
    await Bun.sleep(10);
  }
  throw new Error("Nobody waited for a lock");
}
