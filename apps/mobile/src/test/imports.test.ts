/* The website's code reaches the app through one door: `@/shared/app`, which
   the bundle may load. Every other `@/` import is `import type`, erased at
   build, so nothing that reaches the database or the server is bundled into
   the phone. Tests may load what they mock. */

const fs = jest.requireActual<{
  readdirSync(dir: string, options: { withFileTypes: true }): { name: string; isDirectory(): boolean }[];
  readFileSync(file: string, encoding: "utf8"): string;
}>("fs");
const resolve = (id: string) => (require as unknown as { resolve(id: string): string }).resolve(id);
const APP = resolve("../../package.json").replace(/package\.json$/, "");

function sources(dir: string): string[] {
  return fs.readdirSync(APP + dir, { withFileTypes: true }).flatMap((e) => {
    const path = `${dir}/${e.name}`;
    if (e.isDirectory()) return sources(path);
    return /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) && !e.name.endsWith(".d.ts") ? [path] : [];
  });
}

/** Each `@/` module a file loads at run time, outside the shared door. */
function valueImports(text: string): string[] {
  const found: string[] = [];
  const statement = /\b(import|export)\s+(type\s+)?([^;]*?)\s*from\s*["'](@\/[^"']+)["']/gs;
  for (const m of text.matchAll(statement)) {
    if (m[4] === "@/shared/app" || m[2]) continue;
    found.push(`${m[1]} ${m[3].replace(/\s+/g, " ")} from ${m[4]}`);
  }
  for (const m of text.matchAll(/\bimport\s+["'](@\/[^"']+)["']/g)) found.push(`import ${m[1]}`);
  // A dynamic load counts, unless it sits in a type ("typeof import(...)").
  for (const m of text.matchAll(/(typeof\s+)?\b(require|import)\(\s*["'](@\/[^"']+)["']\s*\)/g)) {
    if (!m[1] && m[3] !== "@/shared/app") found.push(`${m[2]}(${m[3]})`);
  }
  return found;
}

describe("the app's imports of the website's code", () => {
  const files = [...sources("src"), ...sources("app")];

  it("reads the app's own sources", () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it("loads only @/shared/app at run time; every other @/ import is import type", () => {
    const offending = files.flatMap((f) => valueImports(fs.readFileSync(APP + f, "utf8")).map((i) => `${f}: ${i}`));
    expect(offending).toEqual([]);
  });

  it("catches a value import, a mixed one and a require", () => {
    expect(valueImports(`import { getGhat } from "@/shared/app";`)).toEqual([]);
    expect(valueImports(`import type { AppRivers } from "@/lib/app-rivers";`)).toEqual([]);
    expect(valueImports(`import { db } from "@/db";`)).toEqual(["import { db } from @/db"]);
    expect(valueImports(`import {\n  type A,\n  b,\n} from "@/lib/x";`)).toHaveLength(1);
    expect(valueImports(`const x = require("@/lib/x");`)).toEqual(["require(@/lib/x)"]);
    expect(valueImports(`type R = typeof import("@/lib/x");`)).toEqual([]);
  });
});
