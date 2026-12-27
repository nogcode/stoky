import { afterEach, describe, expect, it } from "bun:test";
import {
  MutationObserver,
  onlineManager,
  type QueryClient,
  useQueryClient,
} from "@tanstack/react-query";
import { renderToString } from "react-dom/server";
import { TRPCProvider } from "@/lib/trpc/client";

/** The query client every screen writes through. */

let queryClient: QueryClient;
function Probe() {
  queryClient = useQueryClient();
  return null;
}

afterEach(() => onlineManager.setOnline(true));

describe("a write made with no signal", () => {
  it("fails, so the screen can say so, rather than waiting for ever", async () => {
    renderToString(
      <TRPCProvider>
        <Probe />
      </TRPCProvider>,
    );
    onlineManager.setOnline(false);

    const write = new MutationObserver(queryClient, {
      mutationFn: () => Promise.reject(new Error("Failed to fetch")),
    });
    const outcome = await Promise.race([
      write.mutate().catch((error: Error) => error.message),
      Bun.sleep(200).then(() => "still waiting"),
    ]);

    expect(outcome).toBe("Failed to fetch");
  });
});
