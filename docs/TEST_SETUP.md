# Test Setup Guide


## Which tier a new test belongs in

Four tiers, and the rule is that **a check belongs in the cheapest one that can
answer it honestly** (PROGRESS.md D25). The browser is not the thorough option;
it is the expensive one, and using it for a question a cheaper tier can settle
buys nothing and costs maintenance for ever.

| Tier | Runner | Answers | Cost |
|---|---|---|---|
| Static | Bun | Facts about source and CSS: token contrast, catalogue parity, internal links, how a procedure is declared, which errors a router throws | ms |
| Rendered | Bun + happy-dom | Facts about the DOM: names, roles, labels, ARIA wiring, keyboard interaction, and — through Tailwind's own compiler — what an element *declares* | s |
| Server | Bun + Postgres + Valkey | Procedures: guards, state transitions, side effects, household isolation, rate limiting | s |
| Browser | Playwright | Only what composition decides: layout, overflow, occlusion, contrast as painted, focus across a real page, the accessibility tree | min |

**A browser test has to justify itself by naming the thing only a browser can
answer.** If you cannot name it, the test belongs one tier down. The audit of
2026-08-11 removed five picker tests that failed this: keyboard navigation,
Escape and tab order are DOM facts, and the component suite already asserted
every one of them against the real component.

### One happy path per process, one engine

Running a business flow on five engines does not test five things. A sign-in is
tRPC, Prisma and Argon2id; none of it is rendered, and none of it changes
because the engine did.

So the browser suite is one happy path per process — sign in and out, products,
stock, shopping offline, receipts, household members, password, sessions,
two-step verification, passkeys — on chromium alone, every test in parallel.
Each test works on seeded rows no other test reads, or on an account and
household of its own, which `e2e/account.ts` writes straight into the suite's
database the way the application makes one — not through `/register`, a
once-per-installation step the suite cannot repeat on a database that already
has accounts. Layout, accessibility and security-header sweeps are not part
of it (PROGRESS D154); axe at AAA runs in the component suite instead
(`src/__tests__/utils/axe.ts`).

### The budget is enforced, not aspirational

`globalTimeout` is 5 minutes locally and 9 in CI. The suite runs in under one. If a
change pushes it past the ceiling the run fails, which is the point: a suite
that gets slower quietly is one that stops being run.

### A flaky test fails the run

No retry turns a test green: a flaky test is worse than none, because it
teaches everyone to re-run red. bun's retries — a test's `retry` option,
`bun test --retry`, `retry` under `[test]` in `bunfig.toml` — are refused by
`src/__tests__/unit/no-retries.test.ts`. Playwright retries twice in CI only
so that a test which passes on a retry is reported as *flaky*, with the trace
its retry records; `failOnFlakyTests` makes that a failed run, in CI and out
of it, whatever `--retries` is given. Locally there are no retries, so it
simply fails.

A flake has a cause, in the test or in the application. Find it, or move the
check to a tier that answers it deterministically. TEST-5 is why: `retry: 2`
covered an unhandled rejection in `withReplay` for two months, blamed on bun.
`--rerun-each` (bun) and `--repeat-each` (Playwright) are for measuring a
flake, not hiding it: a run fails if any repetition does.


## Prerequisites

Before running tests, ensure you have:

1. **Dependencies installed**
2. **Docker running** (required for integration tests)
3. **Environment variables configured**

## Quick Start

```bash
# 1. Install dependencies
bun install

# 2. Run fast suites (no DB required)
bun run test:unit
bun run test:components

# 3. Run integration tests (starts local DB/cache from this repo)
bun run test:integration

# 4. Run full test suite
bun run test

# 5. Run E2E tests (in Playwright's image, which brings the browsers)
bun run test:e2e
```

The Playwright driver also runs under Bun. `e2e/package.json` marks only the
browser tests as ES modules so Playwright imports them through Bun's native
TypeScript loader. In Playwright 1.62.1, the CommonJS path replaces `.ts` loaders
with the JavaScript loader; without this scope, `bunx --bun playwright test
--list` fails on TypeScript imports before any test runs. The nested file sets
module format only; it declares no package, dependencies or workspace.

## Test Database Configuration

### Using Docker (Recommended for CI/CD)

The integration tests use repo-managed infrastructure services from `docker-compose.dev.yml`.
You can start these services manually:

```bash
docker compose -f docker-compose.dev.yml up -d db cache
```

Or let the integration runner manage them automatically:

```bash
bun run test:integration
```

The runner recreates an isolated PostgreSQL database (`stoky_test`) on every run.
Tests connect from the host to `localhost:5432` and `localhost:6379`.

### Without Docker

`bun run test:integration` runs `scripts/test-integration-local.sh`, which
brings up its own containers **and overwrites `DATABASE_URL`** — so a hand-set
value in `.env` is ignored and the steps below will appear to do nothing.

To point the integration tests at a database you manage yourself, use
`bun run test:integration:only`, which runs the suite directly against whatever
`DATABASE_URL` is set to. That is also what CI uses, because the runner supplies
its own service containers.

1. Create a test database:
```bash
psql -U postgres -c "CREATE DATABASE stoky_test;"
psql -U postgres -c "CREATE USER stoky_test WITH PASSWORD 'test_password';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE stoky_test TO stoky_test;"
```

2. Set environment variables in `.env`:
```env
DATABASE_URL="postgresql://stoky_test:test_password@localhost:5432/stoky_test?schema=public"
```

## Running Tests

### Unit Tests
```bash
bun run test:unit
```

### Component + Utility Tests
```bash
bun run test:components
```

**The unit and component suites run their files in parallel; the
integration suite does not.** The counts were measured on CI's 4-vCPU
runner (probe runs `44755095303`, `44756289181`):

- `test:unit` is `--parallel=4`: four worker processes, each file in a fresh
  global (Bun's default under `--parallel`). 33 s serial, 22 s in parallel.
  Without isolation it was 20 s, but a file could then read another file's
  late `console.warn` (a stray `auth.signin.failed` in `auth-handler.test.ts`),
  and that cross-file state is the shape of TEST-11. Two seconds is not worth
  bringing that back. Three workers was no faster than serial in one probe:
  Bun hands each worker a contiguous run of paths, and `ocr-prepare` and
  `ocr-read`, the two slow files, are neighbours.
- `test:components` is `--parallel=3 --no-isolate`: 18 s serial, 8–11 s in
  parallel. Isolation brought this suite nothing (16 s), because each file
  pays for happy-dom and React again. Without it, a worker keeps one global
  across its files, as the serial run always did, but the order of those
  files changes from run to run. **A component test must leave things as
  it found them**: module state, `localStorage`, timers. `bun run
  test:components --randomize` shows a file that does not.
- **`next/navigation` is mocked with `mockNavigation`**
  (`src/__tests__/utils/mock-next.ts`), never with `mock.module`. A module
  mock belongs to the worker, not to the file, so a hand-written one that
  left an export out took it from whichever file ran next: a module importing
  `redirect` failed to load in CI's order and passed locally, twice. The
  helper spreads Next's real module in, answers the four hooks as a page at
  `/` would, and takes what a test replaces: `mockNavigation({ router: {
  push }, usePathname: () => "/inventory" })`. `navigation-mocks.test.ts`
  fails a `mock.module("next/navigation"` anywhere else. Any other module a
  test mocks must also carry every export: spread the real one in, as
  `auth-pages.test.tsx` does for `next/server` and `next/headers`.
- The integration suite's files share one database and one Valkey and are
  not written to run side by side, so it stays serial.

`--timings` (start the slowest file first) was measured and not adopted: it
made no difference at these worker counts, and a committed timings file would
need regenerating.

### Integration Tests
```bash
bun run test:integration
```

### Single Test File
```bash
bun run test:integration -- src/__tests__/integration/auth.flow.test.ts
```

### Keep DB/Cache Running After Tests
```bash
KEEP_TEST_SERVICES=true bun run test:integration
```

### E2E Tests
```bash
# Run all E2E tests — inside Playwright's own image, which carries the
# browsers and their system libraries (scripts/e2e-in-image.sh)
bun run test:e2e

# Run specific test file, or anything else `playwright test` takes
bun run test:e2e -- e2e/products.spec.ts
bun run test:e2e -- --project=passkeys
```

`--ui` and `--headed` need a display, which the container does not have. For
those, run `bunx --bun playwright test --ui` on the host, with whichever
browsers the host has; a host run that fails with `Executable doesn't exist`
is the machine missing a browser, not a failing test.

**It owns its data.** The suite runs against its **own database and cache** —
`stoky_e2e` in the same Postgres, Valkey db index 1 — derived in
`e2e/db-url.ts` from `DATABASE_URL`/`VALKEY_URL`, or taken verbatim from
`E2E_DATABASE_URL`/`E2E_VALKEY_URL` (what CI sets). A `seed` project runs
`prisma migrate deploy` (which creates the database on first contact) and
`bun run db:seed` against it; a `setup` project signs in as the demo account;
every browser project depends on both, so there is nothing to run first.

It re-seeds on *every* invocation rather than once, because the suite spends
the fixture as it goes — confirming a receipt line is a write, and the fixture
holds three confirmable lines. Before 2026-08-17 the seed ran against the
shared dev database scoped to the demo household, and that scoping was not
enough: it reset the household the owner was actively testing with. The suite
can now be run at any time without touching anything a person is using.

**It serves the production artefact.** The `webServer` runs `bun run build` and
then `bun --preload ./src/server/http/entry.ts .next/standalone/server.js` —
the same thing the Docker image runs —
on port **3100** by default (`PLAYWRIGHT_PORT` overrides). `next dev` sat there
until 2026-08-17 and hid an entire defect class: production auth broken under
green suites, and `upgrade-insecure-requests` killing every fetch on WebKit
over plain http. The build adds under a minute and the production server serves
faster than dev compiled, so the suite's wall clock barely moved.

**Passkeys are tested at `localhost`, everything else at 127.0.0.1.** The
suite names `127.0.0.1` everywhere because `localhost` is two addresses and
stacks disagree about which comes first (STATUS trap 8). A passkey cannot
live there: it belongs to a relying party named by a host, WebAuthn takes no
IP address as that name, and the server registers no passkey plugin at an IP
(`src/lib/auth/passkeys.ts`). So the one `webServer` lists both, **localhost
first** — `STOKY_URLS=http://localhost:3100,http://127.0.0.1:3100` — which
makes `localhost` the canonical address and the relying party while
127.0.0.1 stays a trusted origin for every other spec; both are plain http,
so the cookie's `Secure` decision, the only other thing the first entry
decides, is unchanged. The `passkeys` project runs `e2e/passkeys.spec.ts`
alone, in Chromium at `http://localhost:3100` with
`--host-resolver-rules=MAP localhost 127.0.0.1`, so trap 8 cannot come back
for the one project that has to use the name; its authenticator is
Chromium's virtual one, over the DevTools protocol. Setting
`PLAYWRIGHT_BASE_URL` to any other server leaves the project out, because
nothing says that server lists `localhost` first.

**Do not start a server for it, and do not stop yours.** `reuseExistingServer`
is off, so the suite never adopts a foreign server — a taken port fails loudly
instead. Your own `bun run dev` and the suite coexist: different port, different
database, and the standalone server takes no `next dev` single-instance lock.
The environment must be exported first (`set -a; . ./.env; set +a`), or the
config refuses with a message naming the variables it needs.

## Test Structure

```
src/__tests__/
├── integration/               # ~25 test files — brings up its own db + cache
├── unit/                      # ~42 test files — no database
├── components/                # ~31 test files — happy-dom, no database
├── setup/                     # preloads and helpers, not tests
│   ├── matchers.ts
│   ├── next-environment.ts    # bunfig.toml preloads it into every bun test
│   ├── password-cost.ts       # and this: Argon2id at its minimum cost
│   ├── receipt-readings.ts    # the integration suite preloads it: no unswapped OCR
│   ├── register-dom.ts
│   └── tailwind.ts            # resolves class lists through Tailwind's compiler
└── utils/
    ├── mock-next.ts           # mockNavigation, the only next/navigation mock
    └── test-helpers.ts

e2e/                           # Playwright — one happy path per spec file
├── *.spec.ts
├── account.ts                 # fresh account, sign in, sign out
├── db-url.ts                  # the suite's isolated database/cache URLs
├── seed.setup.ts              # migrate + seed the suite's own database
├── session.setup.ts           # sign in once; session.ts holds the mechanism
└── settle.ts                  # the shared wait
```

This listing used to name every test file and drifted within weeks of being
written — it said 8 integration files while 25 existed. Counts are approximate
on purpose; `ls` is the authority. `setup/register-dom.ts` is the preload that
gives the component suite a DOM; `setup/tailwind.ts` resolves a component's
class list through Tailwind's real compiler, which is how target size and line
spacing are checked without a browser.

`setup/next-environment.ts` is preloaded into every `bun test` by `bunfig.toml`,
whatever the suite or file. It loads Next's `node-environment-baseline` first,
as `next start` does, so `globalThis.AsyncLocalStorage` exists before any of
Next's server modules is evaluated. Without it, the first test file to import
`next/headers` or `next/server` left Next's request storage throwing for every
file after it in the same process (ISSUES TEST-11);
`unit/next-environment.test.ts` goes red if the preload is gone.

`setup/password-cost.ts` is preloaded the same way. It calls
`replacePasswordHashCost` (`src/lib/auth/password-hash.ts`), so every
password the application hashes under `bun test` — registration, members
added or reset, a password change, Better Auth's hash for an address with no
account — costs Argon2id at its minimum (1 MiB, one pass, one lane, about a
millisecond) instead of the production 64 MiB, three passes and four lanes.
Measured 2026-11-20, that was about a hundred hashes and six seconds of the
integration suite. A test that asserts the production cost puts it back for
itself with `replacePasswordHashCost()` and restores what that returns:
`unit/password-hash.test.ts` pins the parameters on a fresh copy of the
module, and the sign-in timing test in `integration/auth.flow.test.ts`
compares an unknown address with a wrong password, which at a millisecond
each would pass whatever sign-in did.

`setup/receipt-readings.ts` is preloaded by the integration suite alone
(`test:integration:only` and `scripts/test-integration-local.sh` pass
`--preload`), because it imports the receipt router. `receipt.upload` and
`receipt.reframe` start the receipt's reading after they answer and nothing
waits for it; a real one kept Tesseract's workers busy into the next file
(ISSUES TEST-12) and logged into whichever test was running when it found
its rows deleted (ISSUES TEST-13). The preload replaces the reading with one
that throws, so a test that starts one fails there and says why. A file
whose uploads are accepted swaps it for the length of the file with
`replaceReceiptReading` (`src/server/trpc/routers/receipt.ts`) and calls
what that returns in `afterAll`, which puts the refusal back.
`integration/receipt.upload.test.ts` goes red if the preload is not loaded —
which is also what happens to that file when it is run with a bare
`bun test`.

## Test Data Cleanup

The integration tests automatically clean up test data after each test. Test data is identified by:
- Email patterns containing `@example.com`
- Household names starting with "Test Household"
- Product names starting with "Test Product"

## Time limits

A test's time limit is there to end a hang. No test here asserts speed
through one, so a limit close to an honest run is a verdict on the machine:
the suites are run while other work has the processors, and a run that takes
2 s alone has been measured at 31 s.

- **A test with no limit of its own gets bun's 5 s.** Fine for a test that
  waits on the database; not for one whose own work is a good part of it — a
  photograph prepared, a process started, an image encoded, Argon2id at the
  production cost. Such a test states its limit as the third argument:
  `PREPARING` (`src/__tests__/utils/tickets.ts`) when it prepares a
  photograph, `30_000` otherwise. A file whose tests all do such work says
  it once, with `setDefaultTimeout` at its top, as
  `unit/ocr-prepare.test.ts` does: that holds for the file it is in and no
  other, and a test added there cannot forget it. `unit/time-limits.test.ts`
  fails a file that starts a process and states no limit.
- **The rule: at least ten times the slowest run on four quiet cores, and
  at least twice the slowest with the same four cores busy.** `PREPARING`,
  which many tests share, is held to ten times the busy one. Measure with
  `taskset -c 0-3 bun test <file> --reporter=junit --reporter-outfile=<xml>`
  (the `time` of each `testcase`), quiet and then with twelve
  `taskset -c 0-3 sh -c 'while :; do :; done'` running, and look at `uptime`
  first: another session's suite on the same cores makes "quiet" a guess.
  In the dev image, as CI runs it, give `docker run` `--cpuset-cpus 0-3`
  and start the twelve loops *inside* the container, before the suite: loops
  left on the host are another cgroup, which the scheduler gives its own
  share, and they load the suite half as much (8.8 s for a test that takes
  21.6 s with them inside).
- **A limit many tests share must fit the CI job's ceiling once per file,
  not once per test.** A preparation that hangs hangs every test that
  prepares, and twenty tests at `PREPARING` each would outlast the job's
  `timeout-minutes`; a job killed by its ceiling names no test, because
  "Name the failing tests" runs on a failure, not on a kill. So a file whose
  tests prepare calls `stopAtTheFirstHang()` (`src/__tests__/utils/tickets.ts`)
  at its top: once a test has run for its whole limit, every test after it
  fails at once, saying why. With `onImageThread("ocr", …)` made never to
  answer, the unit suite took 175 s in the dev image (each OCR file one
  test timed out, the rest not started) and `integration/ocr.pipeline.test.ts`
  176 s, against jobs of about a minute and a half without it.
- **The limit cannot be set once for a suite.** Bun 1.5.0 ignores
  `[test] timeout` in `bunfig.toml`, and `setDefaultTimeout` in a preload
  reaches only the first file of a run; a hook in a preload reaches none.
  Each was tried with a test that sleeps six seconds. `--timeout` on the
  command line does work, but a file run alone would not have it.
- **A guard inside a test starts its clock with the thing it guards**, not
  with the test: the 3 s one in `integration/ocr.pipeline.test.ts` was raced
  against a reading whose first 1.4 s are the photograph's preparation.
- **A failure that might never come is awaited plainly, with `failureOf`**
  (`src/__tests__/utils/tickets.ts`), not with `expect(...).rejects`. Bun
  1.4.5 does not end a `rejects` wait at the test's limit: the run hangs
  with it, where a plain `await` of the same promise is ended. Every
  preparation is such a promise, since a preparation that hangs never
  settles: with `rejects`, one hung `integration/ocr.pipeline.test.ts` until
  the job's ceiling killed it. A stand-in that "never answers" still gives
  up after a time far past the limit under test, as the stuck worker there
  does, so that the test fails in seconds and says why.

The limits set by measurement, slowest test of each group: three runs of
the suite in the dev image on four cores (`--cpuset-cpus 0-3`), quiet and
with twelve loops in the container, 2026-12-07.

| Tests | Limit | Quiet | Busy | Limit ÷ busy |
|---|---|---|---|---|
| prepare a photograph: `unit/ocr-prepare`, `unit/ocr-read` | `PREPARING`, 160 s | 3.6 s | 15.6 s | 10.2× |
| prepare a photograph: `integration/ocr.pipeline` | `PREPARING`, 160 s | 2.3 s | 7.1 s | 22× |
| `unit/no-retries` | 30 s, the file's default | 1.1 s | 3.7 s | 8× |
| `unit/release-verify-draft` | 30 s, the file's default | 0.35 s | 0.92 s | 33× |

A hang costs `ocr-prepare` and `ocr-read` one `PREPARING` each. They ran in
two of `test:unit`'s four workers; if a change to the file list ever put
them in one, it would be 320 s, still inside the unit job's ten minutes.

## A cache that outlives the run

`scripts/test-integration-local.sh` recreates the test database and not the
cache, and `test:integration:only` recreates neither, so a rate-limit counter
a test spends is still spent on the next run. The auth route counts an
attempt before it looks at anything else and refunds only a success. **A
request that is counted comes from an address of the run's own**:
`signInWith` sends `freshTestAddress()` (`src/__tests__/utils/authorize.ts`),
and a request built by hand does the same. A fixed one worked five times in
fifteen minutes and answered 429 on the sixth. What makes an address the
run's own is a random token drawn once per run, not `process.pid`: in the
dev image `scripts/ci-in-image.sh` runs, every run is pid 1, and its
addresses were the last run's.

## CI/CD Configuration

For GitHub Actions, use:

```yaml
- name: Run tests
  env:
    # 32 characters or more, the length production requires; the URL is the
    # one Better Auth is built with and the origin the sign-in helper sends.
    STOKY_SECRET: integration-suite-secret-not-a-real-one
    STOKY_URLS: https://stoky.example
  run: |
    bun run test:integration
```

## Troubleshooting

### "Can't reach database server" error
- Ensure PostgreSQL is running: `pg_isready -h localhost -p 5432`
- Check DATABASE_URL in `.env`
- Verify database exists: `psql -U postgres -l`

### "Prisma schema not found" error
- Run migrations: `bunx prisma migrate deploy`
- Generate client: `bunx prisma generate`

### E2E tests fail with connection refused
- The suite starts its own server — do not start one for it, and do not point
  it at one. A refusal at startup usually means the port is taken: pass
  `PLAYWRIGHT_PORT` with a free one (default 3100)
- A run that goes green for a while and then fails every remaining test with
  `ERR_CONNECTION_REFUSED` means the suite's server died underneath it — look
  at what else touched the machine, not at the tests

## Test Coverage

Measured per tier, and the denominators differ — each report counts only the
files that tier loads, so the three numbers must never be added into a project
figure. `docs/STATUS.md` carries the current numbers.

```bash
bun test --coverage src/__tests__/unit
bun test --coverage --preload ./src/__tests__/setup/register-dom.ts src/__tests__/components
bun test --coverage --preload ./src/__tests__/setup/receipt-readings.ts src/__tests__/integration
```

A path per tier, and not a bare `bun test --coverage`, which would contradict
the paragraph above it: one invocation over everything produces a single
denominator and hides exactly the distinction this section exists to make. It
would also fail — the component tier needs the `register-dom` preload the
`test:components` script carries, and the integration tier needs the database
`test:integration` starts and the `receipt-readings` preload it passes.

## Writing New Tests

### Integration Tests

Use the test helpers for database operations:

```typescript
import { createTestUser, cleanupTestUsers } from "../utils/test-helpers";

describe("My Feature", () => {
  afterEach(async () => {
    await cleanupTestUsers("@example.com");
  });

  it("should work", async () => {
    const user = await createTestUser({
      email: "test@example.com",
      name: "Test User",
      password: "password123",
    });
    // ... test code
  });
});
```

### E2E Tests

Use the page object pattern:

```typescript
import { test, expect } from "@playwright/test";

test("my feature", async ({ page }) => {
  await page.goto("/my-page");
  await expect(page.locator("h1")).toContainText("My Feature");
});
```
