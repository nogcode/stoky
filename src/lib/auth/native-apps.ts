import {
  passkeyOfferedAt,
  passkeyRpHost,
  passkeyRpOrigin,
} from "@/lib/auth/passkeys";

/**
 * Which native apps may use this installation's passkeys (PROGRESS D157):
 * `STOKY_IOS_APPS` and `STOKY_ANDROID_APPS`, comma-separated, empty by default.
 *
 * iOS and Android let an app use a domain's passkeys only when the domain
 * names the app, in a file each platform reads from `/.well-known/`. A
 * household may run its own build, signed with its own key, so no app is
 * named here: it is the installation's to say.
 *
 * - **iOS**: `<Team ID>.<bundle id>`, answered at
 *   `/.well-known/apple-app-site-association`. Its ceremonies report the web's
 *   own origin, `https://<relying party>`, so the server accepts nothing new.
 * - **Android**: `<application id>=<SHA-256 of the signing certificate>`, as
 *   `keytool -list` prints it, answered at `/.well-known/assetlinks.json`.
 *   Its ceremonies report the certificate instead of an address, and exactly
 *   the ones listed are accepted (`androidOrigins`).
 *
 * Pure and environment-injected, like `public-url.ts`.
 */

type Env = Record<string, string | undefined>;

const IOS_APPS_ENV = "STOKY_IOS_APPS";
const ANDROID_APPS_ENV = "STOKY_ANDROID_APPS";

const IOS_APP = /^[A-Z0-9]{10}(?:\.[A-Za-z0-9-]+)+$/;
const ANDROID_APP =
  /^([A-Za-z]\w*(?:\.[A-Za-z]\w*)+)=((?:[0-9A-Fa-f]{2}:){31}[0-9A-Fa-f]{2})$/;

function entries(env: Env, name: string): string[] {
  return (env[name] ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function iosApps(env: Env): string[] {
  return entries(env, IOS_APPS_ENV).filter((entry) => IOS_APP.test(entry));
}

function androidApps(env: Env): { package: string; fingerprint: string }[] {
  return entries(env, ANDROID_APPS_ENV).flatMap((entry) => {
    const match = ANDROID_APP.exec(entry);
    return match
      ? [{ package: match[1], fingerprint: match[2].toUpperCase() }]
      : [];
  });
}

function listsApps(env: Env): boolean {
  return iosApps(env).length + androidApps(env).length > 0;
}

/**
 * Every entry that names no app, in words an operator can act on. The server
 * refuses to start on one (`src/lib/auth/environment.ts`): dropped silently, a
 * typo would look like a phone that offers no passkey for no reason.
 */
export function nativeAppProblems(env: Env): string[] {
  return [
    ...entries(env, IOS_APPS_ENV)
      .filter((entry) => !IOS_APP.test(entry))
      .map(
        (entry) =>
          `${IOS_APPS_ENV} has an entry that is not <Team ID>.<bundle id>: "${entry}". Write it as ABCDE12345.com.example.app.`,
      ),
    ...entries(env, ANDROID_APPS_ENV)
      .filter((entry) => !ANDROID_APP.test(entry))
      .map(
        (entry) =>
          `${ANDROID_APPS_ENV} has an entry that is not <application id>=<SHA-256 fingerprint>: "${entry}". Write it as com.example.app=AA:BB:…, the 32 pairs keytool -list prints.`,
      ),
  ];
}

/**
 * A warning when apps are listed where no phone could use them: both platforms
 * fetch their file from `https://<relying party>/`, on the default port, and
 * an iOS ceremony reports that address.
 */
export function nativeAppWarnings(env: Env): string[] {
  if (
    !listsApps(env) ||
    passkeyRpOrigin(env) === `https://${passkeyRpHost(env)}`
  )
    return [];
  return [
    `[auth] warning: ${IOS_APPS_ENV} or ${ANDROID_APPS_ENV} lists an app, but the first STOKY_URLS entry is not https on a domain name with no port, so no phone will offer that app a passkey.`,
  ];
}

/**
 * Whether a passkey ceremony without cookies, which only an app holds, is
 * answered to a request for `host` (its `Host` header): some app is listed,
 * and the request came to the relying party's own address (PROGRESS D158).
 */
export function nativePasskeysAt(
  host: string | null,
  env: Env = process.env,
): boolean {
  return listsApps(env) && passkeyOfferedAt(host, env);
}

/**
 * The origins an Android app's ceremony reports, one per certificate listed:
 * `android:apk-key-hash:` and the fingerprint in base64url without padding.
 * It names who signed the app, not the app: another one signed with the same
 * key reports the same.
 */
export function androidOrigins(env: Env): string[] {
  return androidApps(env).map(
    ({ fingerprint }) =>
      `android:apk-key-hash:${Buffer.from(fingerprint.replaceAll(":", ""), "hex").toString("base64url")}`,
  );
}

/**
 * An association file, or 404 where there is nothing to say: no app of that
 * platform listed, or a request for any name but the relying party's, since
 * the file speaks for the name it was fetched from. An hour of caching, so a
 * restart does not unsettle a phone; what the server itself accepts changes at
 * once.
 */
function associationFile(
  host: string | null,
  env: Env,
  apps: readonly unknown[],
  body: unknown,
): Response {
  return apps.length > 0 && passkeyOfferedAt(host, env)
    ? Response.json(body, {
        headers: { "cache-control": "public, max-age=3600" },
      })
    : new Response("Not Found", {
        status: 404,
        headers: { "cache-control": "no-store" },
      });
}

/** `/.well-known/apple-app-site-association`: shared credentials, and no links. */
export function appleAppSiteAssociation(
  host: string | null,
  env: Env = process.env,
): Response {
  const apps = iosApps(env);
  return associationFile(host, env, apps, { webcredentials: { apps } });
}

/**
 * `/.well-known/assetlinks.json`. `get_login_creds` is the relation for
 * sign-in credentials; Bitwarden asks for `handle_all_urls` alone, and Google
 * tells sites to list both. The second lets an app open this site's links only
 * if the app's own manifest claims them.
 */
export function assetLinks(
  host: string | null,
  env: Env = process.env,
): Response {
  const apps = androidApps(env);
  return associationFile(
    host,
    env,
    apps,
    apps.map((app) => ({
      relation: [
        "delegate_permission/common.get_login_creds",
        "delegate_permission/common.handle_all_urls",
      ],
      target: {
        namespace: "android_app",
        package_name: app.package,
        sha256_cert_fingerprints: [app.fingerprint],
      },
    })),
  );
}
