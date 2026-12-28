# Component Test Suite

Behavioural tests for the UI components: every test renders the real component
into a DOM and asserts on what a user would see or do.

## Running

```bash
bun run test:components
```

The script preloads `src/__tests__/setup/register-dom.ts`, which registers the
happy-dom globals. Running `bun test src/__tests__/components` without that
preload fails — there is no `document`.

## How the suite is wired

| Piece | Purpose |
|---|---|
| `src/__tests__/setup/register-dom.ts` | Registers happy-dom globals (+ a `ResizeObserver` stub). Preloaded. |
| `src/__tests__/setup/matchers.ts` | Adds the jest-dom assertions to Bun's `expect`. Imported first by each test file. |
| `src/__tests__/utils/render.tsx` | `renderWithIntl` — wraps a component in the Spanish next-intl provider. |
| `src/__tests__/utils/axe.ts` | `axeViolations` — axe-core at AAA over a rendered container; `""` when clean. |
| `src/__tests__/utils/mock-next.ts` | `mockNavigation` — the only mock of `next/navigation`: Next's real module with the hooks answered, and what a test overrides. |
| `src/types/bun-test-dom.d.ts` | Types the jest-dom matchers onto `bun:test`. |

`matchers.ts` is imported per test file rather than preloaded on purpose:
importing `@testing-library/*` from inside a preload evaluates it before
happy-dom has a `document.body`, and its `screen` helper then binds permanently
to a broken world.

## Conventions

- **Translations are real.** `renderWithIntl` loads `messages/es.json`, so tests
  assert on actual Spanish strings ("Inventario", "Eliminar artículo"). A
  renamed or deleted translation key fails the test instead of silently
  rendering a placeholder.
- **Query by role and accessible name** wherever possible. Falling back to a
  class selector is a hint the component needs a better accessible name.
- **Mock at the module boundary,** not the component: `mock.module(...)` for
  `@/lib/trpc/client`, `next/link`, server actions, and the barcode-scanner
  library, and `mockNavigation(...)` for `next/navigation`, then
  `await import(...)` the component afterwards. A module mock outlives its
  file (`docs/TEST_SETUP.md`), so it carries every export of the real module.
- **Every screen passes axe at AAA.** A test that renders a whole page ends
  with `expect(await axeViolations(container)).toBe("")`, after a `findBy`
  for real content so it audits the loaded page, not its skeleton. happy-dom
  has no layout, so contrast comes back incomplete; `check:contrast` owns it.
- **No tautologies.** An assertion that cannot fail is not a test. Every test
  here was verified to fail against a deliberately broken component.

## Known gaps

- `CreateProductInline` has no component test of its own.
- No visual regression coverage: happy-dom has no layout.
