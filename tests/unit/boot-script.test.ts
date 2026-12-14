import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { EMPTY_PROFILE, readEnvelope, setupComplete, STORE_KEYS, type Profile } from "@/shared/app";
import { BOOT_ATTRS, bootScript } from "@/lib/web/boot";
import { parseProfile } from "@/lib/web/stores";

/* The boot script runs in a bare VM against a fake <html>, so what it stamps
   before paint can be held against `setupComplete` itself (Review Focus 4). */

type Run = {
  attrs: Map<string, string>;
  classes: Set<string>;
  replaced: string[];
};

function run(opts: {
  items?: Record<string, string>;
  throwingStorage?: boolean;
  standalone?: boolean;
  dark?: boolean;
  path?: string;
}): Run {
  const attrs = new Map<string, string>();
  const classes = new Set<string>();
  const replaced: string[] = [];
  const documentElement = {
    setAttribute: (k: string, v: string) => void attrs.set(k, String(v)),
    classList: {
      add: (c: string) => void classes.add(c),
      remove: (c: string) => void classes.delete(c),
      toggle: (c: string, on?: boolean) => {
        const next = on === undefined ? !classes.has(c) : on;
        if (next) classes.add(c);
        else classes.delete(c);
        return next;
      },
    },
  };
  const storage = {
    getItem: (k: string) => (opts.items && k in opts.items ? opts.items[k] : null),
  };
  const sandbox: Record<string, unknown> = {
    document: { documentElement },
    location: { pathname: opts.path ?? "/", replace: (u: string) => void replaced.push(u) },
    matchMedia: (q: string) => ({
      matches: q.includes("standalone") ? !!opts.standalone : q.includes("dark") ? !!opts.dark : false,
    }),
  };
  if (opts.throwingStorage) {
    Object.defineProperty(sandbox, "localStorage", {
      get() {
        throw new Error("SecurityError");
      },
    });
  } else {
    sandbox.localStorage = storage;
  }
  sandbox.window = sandbox;
  vm.runInNewContext(bootScript, sandbox);
  return { attrs, classes, replaced };
}

const complete: Profile = {
  place: { lat: 43.65, lon: -79.38, label: "Toronto", source: "city", citySlug: "toronto" },
  water: "ganga-haridwar",
  prayerId: "gayatri",
  names: ["Asha"],
  photoUri: null,
  sankalp: "For my mother's health",
};

const envelope = (state: unknown) => JSON.stringify({ state, version: 2 });

const cases: [string, string | null][] = [
  ["complete", envelope(complete)],
  ["missing sankalp", envelope({ ...complete, sankalp: "" })],
  ["blank names", envelope({ ...complete, names: ["  "] })],
  ["place null", envelope({ ...complete, place: null })],
  ["garbage JSON", "{nope"],
  ["nothing stored", null],
  ["unknown water", envelope({ ...complete, water: "foo" })],
  ["water a number", envelope({ ...complete, water: 7 })],
  ["unknown prayer", envelope({ ...complete, prayerId: "made-up" })],
  ["string lat", envelope({ ...complete, place: { ...complete.place, lat: "1", lon: 2 } })],
  ["missing lon", envelope({ ...complete, place: { lat: 1, label: "x" } })],
  ["place an array", envelope({ ...complete, place: [1, 2] })],
  ["names an object", envelope({ ...complete, names: { 0: "Asha" } })],
  ["names of numbers", envelope({ ...complete, names: [1, 2] })],
  ["names mixed", envelope({ ...complete, names: [1, " Ravi "] })],
  ["sankalp a number", envelope({ ...complete, sankalp: 5 })],
  ["missing fields", envelope({ water: "ganga-haridwar" })],
  ["state an array", envelope([complete])],
  ["state null", envelope(null)],
  ["state a string", envelope("complete")],
  ["no state key", JSON.stringify({ version: 2 })],
  ["envelope an array", JSON.stringify([{ state: complete, version: 2 }])],
  ["wrong version", JSON.stringify({ state: complete, version: 99 })],
  ["wrong version, hostile", JSON.stringify({ state: { ...complete, water: "foo" }, version: 1 })],
  ["JSON null", "null"],
  ["JSON number", "42"],
];

/** What the islands see: the stored envelope through the stores' own parser. */
const islandSetUp = (raw: string | null) => setupComplete(readEnvelope(raw, parseProfile, EMPTY_PROFILE));

describe("bootScript", () => {
  it("is one IIFE", () => {
    expect(bootScript.startsWith("(function(){")).toBe(true);
    expect(bootScript.trim().endsWith("})();")).toBe(true);
    expect(bootScript).not.toMatch(/=>|\blet\b|\bconst\b|`/);
  });

  for (const [name, raw] of cases) {
    it(`stamps data-setup exactly when the island is set up: ${name}`, () => {
      const r = run({ items: raw === null ? {} : { [STORE_KEYS.profile]: raw } });
      const setUp = islandSetUp(raw);
      expect(r.attrs.has("data-js")).toBe(true);
      expect(r.attrs.get(BOOT_ATTRS.setup) === "1").toBe(setUp);
      if (setUp) expect(r.attrs.get(BOOT_ATTRS.water)).toBe("ganga-haridwar");
      else expect(r.attrs.has(BOOT_ATTRS.water)).toBe(false);
    });
  }

  it("holds the complete profile as set up, so the table tests both answers", () => {
    expect(islandSetUp(envelope(complete))).toBe(true);
    expect(islandSetUp(envelope({ ...complete, names: [1, " Ravi "] }))).toBe(true);
  });

  it("stays silent when localStorage throws", () => {
    const r = run({ throwingStorage: true });
    expect(r.attrs.has("data-js")).toBe(true);
    expect(r.attrs.has(BOOT_ATTRS.setup)).toBe(false);
    expect(r.replaced).toEqual([]);
  });

  it("opens the Hindi edition from the home screen", () => {
    const items = { [STORE_KEYS.settings]: JSON.stringify({ state: { lang: "hi" }, version: 1 }) };
    expect(run({ items, standalone: true, path: "/" }).replaced).toEqual(["/hi"]);
    expect(run({ items, standalone: true, path: "/rivers" }).replaced).toEqual([]);
    expect(run({ items, standalone: false, path: "/" }).replaced).toEqual([]);
  });

  it("keeps the theme as before for the old key, and prefers the settings", () => {
    expect(run({ items: { "snanify-theme": "dark" } }).classes.has("dark")).toBe(true);
    expect(run({ items: { "snanify-theme": "light" }, dark: true }).classes.has("dark")).toBe(false);
    expect(run({ dark: true }).classes.has("dark")).toBe(true);
    expect(run({}).classes.has("dark")).toBe(false);
    const night = { [STORE_KEYS.settings]: JSON.stringify({ state: { theme: "dark" }, version: 1 }), "snanify-theme": "light" };
    expect(run({ items: night }).classes.has("dark")).toBe(true);
    const follow = { [STORE_KEYS.settings]: JSON.stringify({ state: { theme: null }, version: 1 }), "snanify-theme": "dark" };
    expect(run({ items: follow }).classes.has("dark")).toBe(true);
  });
});
