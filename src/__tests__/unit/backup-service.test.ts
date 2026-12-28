import { afterEach, describe, expect, it, setDefaultTimeout } from "bun:test";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";

// Its tests start processes (docs/TEST_SETUP.md, "Time limits").
setDefaultTimeout(30_000);

/**
 * The bundle's `backup` service is a shell loop written into
 * deploy/docker-compose.yml. These tests run that very text, as Compose hands
 * it to `sh -c` (`$$` → `$`, the environment's defaults applied), in a
 * directory standing for data/backups, with stub `pg_isready`, `pg_dump`,
 * `sleep` and `date` first on PATH: what is under test is when a dump is
 * made, kept, named and pruned, and how the loop stops, not PostgreSQL. CI
 * runs them in the Alpine image, under BusyBox's sh.
 */

const root = join(import.meta.dir, "../../..");
const service = (
  Bun.YAML.parse(
    readFileSync(join(root, "deploy/docker-compose.yml"), "utf8"),
  ) as {
    services: Record<
      string,
      {
        command: string[];
        environment: Record<string, string>;
        healthcheck: { test: string[] };
      }
    >;
  }
).services.backup;
const text = service.command[0];
/** The file the health check looks for: the settings were accepted. */
const marker = service.healthcheck.test.at(-1)!;
/** What `date +%s` answers: 2026-12-14 03:00:00 UTC. */
const NOW = Date.UTC(2026, 11, 14, 3) / 1000;
const DAY = 86_400;
const fixtures: string[] = [];

afterEach(() => {
  for (const fixture of fixtures.splice(0))
    rmSync(fixture, { recursive: true, force: true });
});

/** The environment Compose gives the container, with `settings` from .env. */
function environment(settings: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(service.environment).map(([key, value]) => [
      key,
      value
        .replace(
          /\$\{(\w+):-([^}]*)\}/g,
          (_, name: string, fallback: string) =>
            settings[name] ? settings[name] : fallback,
        )
        .replace(/\$\{\w+:\?[^}]*\}/g, "test-password"),
    ]),
  );
}

// Delivers the signal and then blocks, as a real sleep or pg_dump would: a
// shell that waited for it in the foreground would take the 5 s.
const stop = (signal: string) =>
  `kill -${signal} "$PPID"; exec /bin/sleep 5 < /dev/null > /dev/null 2>&1`;

function run(
  options: {
    settings?: Record<string, string>;
    /** The sleep that stops the container, as `docker compose stop` would. */
    stopAtSleep?: number;
    /** The pg_dump call during which it is stopped instead. */
    stopAtDump?: number;
    /** TERM is Compose's default; the image's STOPSIGNAL is INT. */
    signal?: "TERM" | "INT";
    /** Which pg_dump calls fail, counting from 1. */
    failing?: number[];
    /** The rename into place fails, as on a full or read-only disk. */
    mvFails?: boolean;
    /** How many pg_isready calls find the server not accepting connections. */
    notReady?: number;
    /** A date that ticks one second per call, so names follow the calls. */
    ticking?: boolean;
    /** Files already in data/backups, each this many seconds old (30 days). */
    present?: string[];
    ages?: Record<string, number>;
  } = {},
) {
  const fixture = mkdtempSync(join(tmpdir(), "stoky-backup-"));
  fixtures.push(fixture);
  const backups = join(fixture, "backups");
  const bin = join(fixture, "bin");
  const tmp = join(fixture, "tmp");
  for (const dir of [backups, bin, tmp]) mkdirSync(dir);
  for (const name of options.present ?? []) {
    writeFileSync(join(backups, name), "older\n");
    const time = NOW - (options.ages?.[name] ?? 30 * DAY);
    utimesSync(join(backups, name), time, time);
  }
  const log = join(fixture, "log");
  writeFileSync(log, "");
  const signal = options.signal ?? "TERM";
  const count = (name: string) =>
    `n=$(( $(cat "${fixture}/${name}.count" 2>/dev/null || echo 0) + 1 )); echo "$n" > "${fixture}/${name}.count"`;
  writeFileSync(
    join(bin, "pg_isready"),
    `#!/bin/sh
${count("pg_isready")}
echo "pg_isready $* PGHOST=$PGHOST" >> "${log}"
[ "$n" -le ${options.notReady ?? 0} ] && exit 2
exit 0
`,
    { mode: 0o755 },
  );
  writeFileSync(
    join(bin, "pg_dump"),
    `#!/bin/sh
${count("pg_dump")}
echo "pg_dump $* PGHOST=$PGHOST PGUSER=$PGUSER PGDATABASE=$PGDATABASE PGPASSWORD=$PGPASSWORD" >> "${log}"
while [ "$#" -gt 0 ]; do [ "$1" = -f ] && out="$2"; shift; done
case " ${(options.failing ?? []).join(" ")} " in
  *" $n "*) echo half > "$out"; echo "pg_dump: error: connection refused" >&2; exit 1 ;;
esac
[ "$n" = "${options.stopAtDump ?? 0}" ] && { echo half > "$out"; ${stop(signal)}; }
echo "dump $n" > "$out"
`,
    { mode: 0o755 },
  );
  writeFileSync(
    join(bin, "sleep"),
    `#!/bin/sh
${count("sleep")}
echo "sleep $*" >> "${log}"
[ "$n" -ge ${options.stopAtSleep ?? 1} ] && { ${stop(signal)}; }
exit 0
`,
    { mode: 0o755 },
  );
  if (options.mvFails)
    writeFileSync(
      join(bin, "mv"),
      `#!/bin/sh\necho "mv: can't rename '$1': No space left on device" >&2\nexit 1\n`,
      { mode: 0o755 },
    );
  writeFileSync(
    join(bin, "date"),
    `#!/bin/sh
[ "$1" = +%s ] && { echo ${NOW}; exit 0; }
${
  options.ticking
    ? `${count("date")}\nprintf '20261214T0300%02dZ\\n' "$n"`
    : `exec /bin/date "$@"`
}
`,
    { mode: 0o755 },
  );
  const started = performance.now();
  const result = Bun.spawnSync(["sh", "-c", text.replaceAll("$$", "$")], {
    cwd: backups,
    env: {
      PATH: `${bin}:${process.env.PATH}`,
      TMPDIR: tmp,
      ...environment(options.settings ?? {}),
    },
    timeout: 20_000,
  });
  return {
    exitCode: result.exitCode,
    /** Milliseconds until the shell exited. */
    elapsed: performance.now() - started,
    stdout: result.stdout.toString(),
    stderr: result.stderr.toString(),
    accepted: () => existsSync(join(tmp, basename(marker))),
    files: () => readdirSync(backups).toSorted(),
    mode: (name: string) => statSync(join(backups, name)).mode & 0o777,
    content: (name: string) => readFileSync(join(backups, name), "utf8"),
    log: () => readFileSync(log, "utf8").trim().split("\n").filter(Boolean),
  };
}

describe("the bundle's backup service", () => {
  it("leaves Compose no `$` of its own to interpolate", () => {
    // A single `$name` would be replaced by Compose from .env, usually with
    // nothing, before the shell ever saw it.
    expect(text.replaceAll("$$", "")).not.toContain("$");
  });

  it("is healthy by a file in its tmpfs, which only accepted settings write", () => {
    expect(dirname(marker)).toBe("/tmp");
    expect(text).toContain(`touch "$\${TMPDIR:-/tmp}/${basename(marker)}"`);
  });

  it("dumps the database at once when there is no dump, named by UTC time, then waits a day", () => {
    const result = run();
    expect(result.exitCode).toBe(0);
    expect(result.accepted()).toBe(true);
    const files = result.files();
    expect(files).toEqual([
      expect.stringMatching(/^stoky-\d{8}T\d{6}Z\.dump$/),
    ]);
    const [name] = files;
    expect(result.content(name!)).toBe("dump 1\n");
    // Only the owner, PostgreSQL's 70, can read it.
    expect(result.mode(name!)).toBe(0o600);
    expect(result.log()).toEqual([
      "pg_isready -q PGHOST=db",
      `pg_dump -Fc -f ${name}.partial PGHOST=db PGUSER=stoky PGDATABASE=stoky PGPASSWORD=test-password`,
      "sleep 86400",
    ]);
    expect(result.stdout).toContain(`Copia hecha: ${name} (7 bytes)\n`);
    expect(result.stderr).toBe("");
  });

  // After a reboot Docker starts db and backup together: depends_on orders
  // only `docker compose up`.
  it("waits for the server to accept connections before dumping", () => {
    const result = run({ notReady: 2, stopAtSleep: 3 });
    expect(result.exitCode).toBe(0);
    expect(result.files()).toHaveLength(1);
    expect(result.log().map((line) => line.split(" ")[0])).toEqual([
      "pg_isready",
      "sleep",
      "pg_isready",
      "sleep",
      "pg_isready",
      "pg_dump",
      "sleep",
    ]);
    expect(result.log().filter((line) => line.startsWith("sleep"))).toEqual([
      "sleep 5",
      "sleep 5",
      "sleep 86400",
    ]);
  });

  it("keeps no trace of a failed dump, and tries again at the next interval", () => {
    const result = run({
      settings: { STOKY_BACKUP_INTERVAL_HOURS: "6" },
      failing: [1],
      stopAtSleep: 2,
      ticking: true,
      // What a container killed in the middle of a dump leaves.
      present: ["stoky-20261213T030000Z.dump.partial"],
    });
    expect(result.exitCode).toBe(0);
    expect(result.files()).toEqual(["stoky-20261214T030002Z.dump"]);
    expect(result.content("stoky-20261214T030002Z.dump")).toBe("dump 2\n");
    expect(result.stderr).toContain(
      "Error: la copia stoky-20261214T030001Z.dump ha fallado",
    );
    expect(result.log().filter((line) => line.startsWith("sleep"))).toEqual([
      "sleep 21600",
      "sleep 21600",
    ]);
  });

  it("does not call a dump made when it could not be renamed into place", () => {
    const result = run({ mvFails: true, ticking: true });
    expect(result.exitCode).toBe(0);
    expect(result.stdout).not.toContain("Copia hecha");
    expect(result.stderr).toContain(
      "Error: la copia stoky-20261214T030001Z.dump ha fallado",
    );
    expect(result.files()).toEqual([]);
  });

  // Every restart dumping would let a boot loop rotate two weeks of dumps
  // away, and an empty re-created database replace them.
  it("does not dump at start before the newest dump is an interval old, and waits only the rest", () => {
    const result = run({
      settings: { STOKY_BACKUP_INTERVAL_HOURS: "6" },
      stopAtSleep: 2,
      ticking: true,
      present: ["stoky-20261214T010000Z.dump"],
      ages: { "stoky-20261214T010000Z.dump": 2 * 3600 },
    });
    expect(result.exitCode).toBe(0);
    expect(
      result.log().map((line) => line.split(" ").slice(0, 2).join(" ")),
    ).toEqual(["sleep 14400", "pg_isready -q", "pg_dump -Fc", "sleep 21600"]);
    expect(result.stdout).toContain("la siguiente, dentro de 240 min");
    expect(result.files()).toEqual([
      "stoky-20261214T010000Z.dump",
      "stoky-20261214T030001Z.dump",
    ]);
  });

  it("waits no longer than an interval for a dump dated after the clock", () => {
    const result = run({
      present: ["stoky-20271214T030000Z.dump"],
      ages: { "stoky-20271214T030000Z.dump": -365 * DAY },
    });
    expect(result.exitCode).toBe(0);
    expect(result.log()).toEqual(["sleep 86400"]);
  });

  it("is not held back by a recent file of another name", () => {
    const result = run({
      present: ["stoky-pre-upgrade.dump"],
      ages: { "stoky-pre-upgrade.dump": 60 },
    });
    expect(result.log()[0]).toBe("pg_isready -q PGHOST=db");
  });

  it("keeps the newest STOKY_BACKUP_KEEP dumps and deletes the older ones", () => {
    const result = run({
      settings: { STOKY_BACKUP_KEEP: "2" },
      stopAtSleep: 3,
      ticking: true,
      present: ["stoky-20261101T030000Z.dump", "notes.txt"],
    });
    expect(result.exitCode).toBe(0);
    expect(result.files()).toEqual([
      "notes.txt",
      "stoky-20261214T030002Z.dump",
      "stoky-20261214T030003Z.dump",
    ]);
    expect(
      result.stdout
        .split("\n")
        .filter((line) => line.startsWith("Copia borrada")),
    ).toEqual([
      "Copia borrada: stoky-20261101T030000Z.dump",
      "Copia borrada: stoky-20261214T030001Z.dump",
    ]);
  });

  it("never deletes a file it did not name, nor the dump it has just made", () => {
    // An operator's own dump sorts after every timestamp, and so does one
    // named by a clock that has since been set back.
    const result = run({
      settings: { STOKY_BACKUP_KEEP: "1" },
      ticking: true,
      present: ["stoky-pre-upgrade.dump", "stoky-20991231T000000Z.dump"],
    });
    expect(result.exitCode).toBe(0);
    expect(result.files()).toEqual([
      "stoky-20261214T030001Z.dump",
      "stoky-20991231T000000Z.dump",
      "stoky-pre-upgrade.dump",
    ]);
    expect(result.stdout).not.toContain("Copia borrada");
  });

  it("keeps fourteen by default", () => {
    const result = run({ stopAtSleep: 16, ticking: true });
    expect(result.exitCode).toBe(0);
    expect(result.files()).toHaveLength(14);
    expect(result.files()[0]).toBe("stoky-20261214T030003Z.dump");
  });

  it("makes no dump when the interval is 0, and says so", () => {
    const result = run({ settings: { STOKY_BACKUP_INTERVAL_HOURS: "0" } });
    expect(result.exitCode).toBe(0);
    expect(result.accepted()).toBe(true);
    expect(result.files()).toEqual([]);
    expect(result.log()).toEqual(["sleep 86400"]);
    expect(result.stdout).toContain("desactivadas");
  });

  for (const [name, value] of [
    ["STOKY_BACKUP_INTERVAL_HOURS", "-1"],
    ["STOKY_BACKUP_INTERVAL_HOURS", "1.5"],
    ["STOKY_BACKUP_INTERVAL_HOURS", "24h"],
    ["STOKY_BACKUP_INTERVAL_HOURS", "08"],
    // Past 9999 hours, `hours * 3600` can overflow into a negative sleep.
    ["STOKY_BACKUP_INTERVAL_HOURS", "10000"],
    ["STOKY_BACKUP_INTERVAL_HOURS", "9999999999999999"],
    ["STOKY_BACKUP_KEEP", "0"],
    ["STOKY_BACKUP_KEEP", "-2"],
    ["STOKY_BACKUP_KEEP", "07"],
    ["STOKY_BACKUP_KEEP", "all"],
  ] as const) {
    it(`names the setting once and idles, never healthy, on ${name}=${value}`, () => {
      // Never healthy fails `docker compose up --wait` (measured 2026-12-14
      // with KEEP=0: exit 1 after 16 s, `container … is unhealthy`, no
      // restart). Exiting would be a restart loop, which `--wait` misses.
      const result = run({ settings: { [name]: value } });
      expect(result.exitCode).toBe(0);
      expect(result.accepted()).toBe(false);
      expect(result.stderr.split("Error:")).toHaveLength(2);
      expect(result.stderr).toContain(`Error: ${name} `);
      expect(result.stderr).toContain(`'${value}'`);
      expect(result.log()).toEqual(["sleep 86400"]);
      expect(result.files()).toEqual([]);
    });
  }

  for (const signal of ["TERM", "INT"] as const) {
    it(`stops at once on SIG${signal} while it sleeps`, () => {
      const result = run({ signal });
      expect(result.exitCode).toBe(0);
      expect(result.elapsed).toBeLessThan(3000);
    });

    it(`stops at once on SIG${signal} during a dump, leaving no partial dump`, () => {
      const result = run({ signal, stopAtDump: 1 });
      expect(result.exitCode).toBe(0);
      expect(result.elapsed).toBeLessThan(3000);
      expect(result.files()).toEqual([]);
      expect(result.stdout).not.toContain("Copia hecha");
    });
  }
});
