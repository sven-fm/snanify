import * as account from "~/copy/account";
import * as muhurat from "~/copy/muhurat";
import * as onboarding from "~/copy/onboarding";
import * as patra from "~/copy/patra";
import * as patras from "~/copy/patras";
import * as reminders from "~/copy/reminders";
import * as rivers from "~/copy/rivers";
import * as share from "~/copy/share";
import * as snan from "~/copy/snan";
import * as track from "~/copy/track";

/* Every string the app ships from its copy files, in both languages, keeps the
   project's copy rule: no em dash, no middle dot. */

const MODULES = { account, muhurat, onboarding, patra, patras, reminders, rivers, share, snan, track };

function strings(value: unknown, path: string, out: [string, string][]): [string, string][] {
  if (typeof value === "string") out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, `${path}[${i}]`, out));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) strings(v, `${path}.${k}`, out);
  }
  return out;
}

const all = Object.entries(MODULES).flatMap(([name, mod]) => strings(mod, name, []));

describe("the app's copy", () => {
  it("has strings in both languages to check", () => {
    expect(all.some(([p]) => p.includes(".en."))).toBe(true);
    expect(all.some(([p]) => p.includes(".hi."))).toBe(true);
  });

  it("carries no em dash and no middle dot", () => {
    expect(all.filter(([, s]) => /[—·]/.test(s))).toEqual([]);
  });

  it("names the river data's source, modelled, in both languages", () => {
    for (const lang of ["en", "hi"] as const) {
      const line = rivers.RIVERS_COPY[lang].source;
      expect(line).toMatch(/Copernicus.*GloFAS.*Open-Meteo.*CC BY 4\.0/);
      expect(line).not.toMatch(/measured|मापा/i);
    }
    expect(rivers.RIVERS_COPY.en.source).toMatch(/^Modelled/);
  });

  it("keeps the source line out of the sitting and the Patra", () => {
    const { readdirSync, readFileSync } = jest.requireActual<{ readdirSync(d: string): string[]; readFileSync(f: string, e: "utf8"): string }>("fs");
    const resolve = (id: string) => (require as unknown as { resolve(id: string): string }).resolve(id);
    const app = resolve("../../package.json").replace(/package\.json$/, "");
    const files = [
      ...["src/sitting", "src/patra"].flatMap((d) => readdirSync(app + d).map((f) => `${d}/${f}`)),
      "app/sitting.tsx",
      "app/after-snan.tsx",
    ].filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f));
    expect(files.length).toBeGreaterThan(10);
    for (const f of files) expect([f, /\.source\b|GloFAS|Open-Meteo/.test(readFileSync(app + f, "utf8"))]).toEqual([f, false]);
  });
});
