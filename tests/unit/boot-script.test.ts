import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { EMPTY_PROFILE, setupComplete, STORE_KEYS, type Profile } from "@/shared/app";
import { BOOT_ATTRS, bootScript } from "@/lib/web/boot";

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

const cases: [string, string][] = [
  ["complete", envelope(complete)],
  ["missing sankalp", envelope({ ...complete, sankalp: "" })],
  ["blank names", envelope({ ...complete, names: ["  "] })],
  ["place null", envelope({ ...complete, place: null })],
  ["garbage JSON", "{nope"],
];

describe("bootScript", () => {
  it("is one IIFE", () => {
    expect(bootScript.startsWith("(function(){")).toBe(true);
    expect(bootScript.trim().endsWith("})();")).toBe(true);
    expect(bootScript).not.toMatch(/=>|\blet\b|\bconst\b|`/);
  });

  for (const [name, raw] of cases) {
    it(`stamps data-setup exactly when setupComplete: ${name}`, () => {
      let parsed: Profile = EMPTY_PROFILE;
      try {
        parsed = { ...EMPTY_PROFILE, ...JSON.parse(raw).state };
      } catch {
        parsed = EMPTY_PROFILE;
      }
      const r = run({ items: { [STORE_KEYS.profile]: raw } });
      expect(r.attrs.has("data-js")).toBe(true);
      expect(r.attrs.get(BOOT_ATTRS.setup) === "1").toBe(setupComplete(parsed));
      if (setupComplete(parsed)) expect(r.attrs.get(BOOT_ATTRS.water)).toBe("ganga-haridwar");
      else expect(r.attrs.has(BOOT_ATTRS.water)).toBe(false);
    });
  }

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
