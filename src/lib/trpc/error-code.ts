import { TRPCClientError } from "@trpc/client";

/** The tRPC code a refusal carries; `undefined` when the server never answered. */
export function codeOf(error: unknown): string | undefined {
  return error instanceof TRPCClientError
    ? (error.data?.code as string | undefined)
    : undefined;
}
