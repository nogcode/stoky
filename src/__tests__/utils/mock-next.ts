/**
 * The one place a test replaces `next/navigation`.
 *
 * `mock.module` replaces a module for every file left in the process (D50),
 * and the component suite runs its files in one global per worker, in an
 * order that changes. A hand-written mock that leaves an export out therefore
 * takes it away from whichever file runs next: a module importing `redirect`
 * then fails to load, in CI's order and not locally (d69a8f1, ba3af8d4). So
 * the real module is spread in and every export exists, whatever a test
 * overrides; `src/__tests__/unit/navigation-mocks.test.ts` fails a
 * `mock.module("next/navigation"` written anywhere else.
 */
import { mock } from "bun:test";
import * as navigation from "next/navigation";

type Navigation = typeof navigation;

/**
 * What a test replaces. `router` is laid over a router whose every method
 * does nothing; the rest are the module's exports by name, checked against
 * the real ones so a misspelt hook does not become a new export.
 */
type Overrides = Partial<Record<keyof Navigation, unknown>> & {
  router?: Partial<ReturnType<Navigation["useRouter"]>>;
};

// A copy, taken before any mock exists: Bun rewrites a mocked module's
// exports in place, so `navigation` itself reads as the last mock installed.
const real = { ...navigation };

const noop = (): void => {};

/**
 * Replaces `next/navigation` with the real module, the hooks answering as a
 * page at `/` with no query and no params would, and `overrides` on top.
 *
 * The hooks need answers because the real ones read an App Router that no
 * test mounts. Everything else is Next's own: `redirect` throws its
 * `NEXT_REDIRECT`, as it does in a page, unless a test passes one.
 */
export function mockNavigation({ router, ...overrides }: Overrides = {}): void {
  mock.module("next/navigation", () => ({
    ...real,
    useRouter: () => ({
      back: noop,
      forward: noop,
      prefetch: noop,
      push: noop,
      refresh: noop,
      replace: noop,
      ...router,
    }),
    usePathname: () => "/",
    useSearchParams: () => new URLSearchParams(),
    useParams: () => ({}),
    ...overrides,
  }));
}
