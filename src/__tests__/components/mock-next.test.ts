import { describe, expect, it } from "bun:test";
// Next's own file, which `next/navigation` re-exports and no test mocks: the
// real exports, whatever ran in this process before.
import * as real from "next/dist/client/components/navigation";
import { mockNavigation } from "../utils/mock-next";

/**
 * In this suite rather than the unit one: it leaves `next/navigation` mocked,
 * which every file here does and no unit file may.
 */
describe("mockNavigation", () => {
  it("keeps every export of the real module, under the overrides", async () => {
    mockNavigation({ usePathname: () => "/inventory" });
    const mocked = await import("next/navigation");

    expect(Object.keys(mocked)).toEqual(
      expect.arrayContaining(Object.keys(real)),
    );
    expect(mocked.permanentRedirect).toBe(real.permanentRedirect);
    expect(mocked.usePathname()).toBe("/inventory");
  });

  it("lays a test's router over one that does nothing", async () => {
    const pushed: string[] = [];
    mockNavigation({ router: { push: (href) => void pushed.push(href) } });
    const router = (await import("next/navigation")).useRouter();

    router.push("/kitchen");
    router.replace("/shopping");
    expect(pushed).toEqual(["/kitchen"]);
  });

  it("starts from the real module, not from the mock before it", async () => {
    mockNavigation({ notFound: () => "left by another file" });
    mockNavigation();
    const mocked = await import("next/navigation");

    expect(mocked.notFound).toBe(real.notFound);
    expect(mocked.usePathname()).toBe("/");
  });
});
