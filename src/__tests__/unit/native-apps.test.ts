import { describe, expect, it } from "bun:test";
import { GET as appleRoute } from "@/app/.well-known/apple-app-site-association/route";
import { GET as androidRoute } from "@/app/.well-known/assetlinks.json/route";
import {
  androidOrigins,
  appleAppSiteAssociation,
  assetLinks,
  nativeAppProblems,
  nativeAppWarnings,
  nativePasskeysAt,
} from "@/lib/auth/native-apps";

/**
 * The native apps an installation lets use its passkeys (PROGRESS D157), and
 * the two files that say so to iOS and Android. Pure, so every case is an
 * environment literal.
 */

const FINGERPRINT =
  "14:6D:E9:83:C5:73:06:50:D8:EE:B9:95:2F:34:FC:64:16:A0:83:42:E6:1D:BE:A8:8A:04:96:B2:3F:CF:44:E5";
const OTHER = FINGERPRINT.replace("14:", "15:");

const env = (over: Record<string, string | undefined> = {}) => ({
  NODE_ENV: "production",
  STOKY_URLS: "https://stoky.example, https://stoky.lan",
  STOKY_IOS_APPS: "ABCDE12345.com.example.stoky",
  STOKY_ANDROID_APPS: `com.example.stoky=${FINGERPRINT}`,
  ...over,
});

describe("the association files", () => {
  it("name the apps listed, as JSON, for credentials and nothing else", async () => {
    const apple = appleAppSiteAssociation("stoky.example", env());
    expect(apple.status).toBe(200);
    expect(apple.headers.get("content-type")).toMatch(/^application\/json/);
    expect(await apple.json()).toEqual({
      webcredentials: { apps: ["ABCDE12345.com.example.stoky"] },
    });

    const android = assetLinks("stoky.example", env());
    expect(android.status).toBe(200);
    expect(android.headers.get("content-type")).toMatch(/^application\/json/);
    expect(await android.json()).toEqual([
      {
        relation: [
          "delegate_permission/common.get_login_creds",
          "delegate_permission/common.handle_all_urls",
        ],
        target: {
          namespace: "android_app",
          package_name: "com.example.stoky",
          sha256_cert_fingerprints: [FINGERPRINT],
        },
      },
    ]);
  });

  it("list several apps, whatever the spacing and the fingerprint's case", async () => {
    const several = env({
      STOKY_IOS_APPS: "ABCDE12345.com.example.stoky , ZYXWV98765.casa.Stoky-2,",
      STOKY_ANDROID_APPS: `com.example.stoky=${FINGERPRINT.toLowerCase()}, com.example.stoky.debug=${OTHER}`,
    });

    const apple = await appleAppSiteAssociation(
      "stoky.example",
      several,
    ).json();
    expect(apple).toEqual({
      webcredentials: {
        apps: ["ABCDE12345.com.example.stoky", "ZYXWV98765.casa.Stoky-2"],
      },
    });
    const android = (await assetLinks("stoky.example", several).json()) as {
      target: Record<string, unknown>;
    }[];
    expect(android.map(({ target }) => target)).toEqual([
      {
        namespace: "android_app",
        package_name: "com.example.stoky",
        sha256_cert_fingerprints: [FINGERPRINT],
      },
      {
        namespace: "android_app",
        package_name: "com.example.stoky.debug",
        sha256_cert_fingerprints: [OTHER],
      },
    ]);
  });

  it("do not exist with no app of that platform listed", () => {
    for (const unset of [undefined, "", " , "]) {
      const none = env({ STOKY_IOS_APPS: unset, STOKY_ANDROID_APPS: unset });
      expect(appleAppSiteAssociation("stoky.example", none).status).toBe(404);
      expect(assetLinks("stoky.example", none).status).toBe(404);
    }
    expect(
      appleAppSiteAssociation("stoky.example", env({ STOKY_IOS_APPS: "" }))
        .status,
    ).toBe(404);
    expect(
      assetLinks("stoky.example", env({ STOKY_IOS_APPS: "" })).status,
    ).toBe(200);
  });

  it("are answered at the relying party's address and at no other", () => {
    for (const host of ["stoky.lan", "192.168.1.10:3000", null]) {
      expect(appleAppSiteAssociation(host, env()).status, `${host}`).toBe(404);
      expect(assetLinks(host, env()).status, `${host}`).toBe(404);
    }
    // Nor where there are no passkeys to share.
    const lan = env({ STOKY_URLS: "http://192.168.1.10:3000" });
    expect(assetLinks("192.168.1.10:3000", lan).status).toBe(404);
  });

  it("are served by their routes for the Host asked for, from this process's settings", async () => {
    const before = { ...process.env };
    Object.assign(process.env, env(), { NODE_ENV: before.NODE_ENV });
    try {
      const ask = (route: (request: Request) => Response, host: string) =>
        route(new Request("http://127.0.0.1:3000/", { headers: { host } }));
      expect(await ask(appleRoute, "stoky.example").json()).toHaveProperty(
        "webcredentials",
      );
      expect(await ask(androidRoute, "stoky.example").json()).toHaveLength(1);
      expect(ask(appleRoute, "stoky.lan").status).toBe(404);
      expect(ask(androidRoute, "stoky.lan").status).toBe(404);
    } finally {
      for (const name of Object.keys(env())) {
        if (before[name] === undefined) delete process.env[name];
        else process.env[name as "STOKY_URLS"] = before[name];
      }
    }
  });

  it("are cached when they exist, and not when they do not", () => {
    const cached = (host: string) =>
      assetLinks(host, env()).headers.get("cache-control");
    expect(cached("stoky.example")).toBe("public, max-age=3600");
    expect(cached("stoky.lan")).toBe("no-store");
  });
});

describe("nativePasskeysAt", () => {
  it("is true at the relying party's address once an app of either platform is listed", () => {
    expect(nativePasskeysAt("stoky.example", env())).toBe(true);
    expect(nativePasskeysAt("stoky.example", env({ STOKY_IOS_APPS: "" }))).toBe(
      true,
    );
    expect(
      nativePasskeysAt("stoky.example", env({ STOKY_ANDROID_APPS: "" })),
    ).toBe(true);
  });

  it("is false with none, at another listed address, and with no host", () => {
    const none = env({ STOKY_IOS_APPS: "", STOKY_ANDROID_APPS: "" });
    expect(nativePasskeysAt("stoky.example", none)).toBe(false);
    expect(nativePasskeysAt("stoky.lan", env())).toBe(false);
    expect(nativePasskeysAt("stoky.example:8443", env())).toBe(false);
    expect(nativePasskeysAt(null, env())).toBe(false);
  });
});

describe("androidOrigins", () => {
  it("is what Android reports for each certificate: its SHA-256 in base64url, unpadded", () => {
    // Computed apart from this code, by the recipe in Android's "Create a
    // passkey" guide: base64.urlsafe_b64encode(a2b_hex(...)), "=" removed.
    expect(androidOrigins(env())).toEqual([
      "android:apk-key-hash:FG3pg8VzBlDY7rmVLzT8ZBagg0LmHb6oigSWsj_PROU",
    ]);
  });

  it("is empty with nothing listed", () => {
    expect(androidOrigins({})).toEqual([]);
  });
});

describe("nativeAppProblems", () => {
  it("accepts nothing listed, and apps of the right shape", () => {
    expect(nativeAppProblems({})).toEqual([]);
    expect(nativeAppProblems(env())).toEqual([]);
  });

  it("names each entry that is not an app: no wildcard, no half of one", () => {
    const ios = [
      "com.example.stoky",
      "ABCDE12345.*",
      "ABCDE12345",
      "abcde12345.com.example.stoky",
      "ABCDE12345.com.example/stoky",
    ];
    const android = [
      "com.example.stoky",
      FINGERPRINT,
      "com.example.stoky=*",
      `*=${FINGERPRINT}`,
      `stoky=${FINGERPRINT}`,
      `com.example.stoky=${FINGERPRINT.slice(3)}`,
      `com.example.stoky=${FINGERPRINT}:00`,
      `com.example.stoky=${FINGERPRINT.replaceAll(":", "")}`,
    ];
    for (const entry of ios) {
      const wrong = env({ STOKY_IOS_APPS: `ABCDE12345.ok, ${entry}` });
      expect(nativeAppProblems(wrong), entry).toEqual([
        expect.stringContaining(`"${entry}"`),
      ]);
    }
    for (const entry of android) {
      const wrong = env({ STOKY_ANDROID_APPS: entry });
      expect(nativeAppProblems(wrong), entry).toEqual([
        expect.stringContaining(`"${entry}"`),
      ]);
      // And, for anything that asks before the server has refused: nobody.
      expect(androidOrigins(wrong), entry).toEqual([]);
    }
  });
});

describe("nativeAppWarnings", () => {
  it("says so when no phone could use what is listed", () => {
    for (const urls of [
      "http://192.168.1.10:3000",
      "https://192.168.1.10",
      "https://stoky.example:8443",
      "http://localhost:3000",
    ]) {
      expect(nativeAppWarnings(env({ STOKY_URLS: urls })), urls).toHaveLength(
        1,
      );
    }
  });

  it("is silent at an address phones can use, and with nothing listed", () => {
    expect(nativeAppWarnings(env())).toEqual([]);
    expect(
      nativeAppWarnings({ STOKY_URLS: "http://192.168.1.10:3000" }),
    ).toEqual([]);
  });
});
