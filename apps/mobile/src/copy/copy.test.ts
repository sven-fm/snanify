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
});
