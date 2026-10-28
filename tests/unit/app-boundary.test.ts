import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The phone app imports the site's pure TypeScript through src/shared/app.ts and
// nothing else. This walks the import graph from that one file and pins what it may reach.

const ROOT = path.resolve(__dirname, "../..");
const ENTRY = path.join(ROOT, "src/shared/app.ts");
const FORBIDDEN =
  /^(server-only|next(\/|$)|node:|react(-dom)?$|@\/db|@vercel|sharp|@resvg|harfbuzzjs|stripe|@clerk)/;

// Every import and re-export specifier of a source file, `import type` left out.
function specifiers(source: string): string[] {
  const out: string[] = [];
  const statement = /(?:^|\n)\s*(import|export)\s+(type\s+)?([^;]*?)\bfrom\s+["']([^"']+)["']|(?:^|\n)\s*import\s+["']([^"']+)["']/g;
  for (const m of source.matchAll(statement)) {
    if (m[5]) {
      out.push(m[5]);
      continue;
    }
    if (m[2]) continue;
    const clause = m[3].trim();
    const named = clause.match(/^\{([\s\S]*)\}$/);
    if (named) {
      const items = named[1].split(",").map((s) => s.trim()).filter(Boolean);
      if (items.length > 0 && items.every((s) => s.startsWith("type "))) continue;
    }
    out.push(m[4]);
  }
  for (const m of source.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g)) out.push(m[1]);
  return out;
}

function resolveFile(from: string, spec: string): string {
  const base = spec.startsWith("@/")
    ? path.join(ROOT, "src", spec.slice(2))
    : path.resolve(path.dirname(from), spec);
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")]) {
    if (existsSync(candidate) && /\.(tsx?|json)$/.test(candidate)) return candidate;
  }
  throw new Error(`cannot resolve ${spec} from ${path.relative(ROOT, from)}`);
}

function walk() {
  const modules = new Set<string>();
  const bare = new Set<string>();
  const forbidden: string[] = [];
  const queue = [ENTRY];
  while (queue.length > 0) {
    const file = queue.pop()!;
    if (modules.has(file)) continue;
    modules.add(file);
    if (file.endsWith(".json")) continue;
    const rel = path.relative(ROOT, file);
    for (const spec of specifiers(readFileSync(file, "utf8"))) {
      if (FORBIDDEN.test(spec)) forbidden.push(`${rel} -> ${spec}`);
      else if (spec.startsWith("@/") || spec.startsWith(".")) queue.push(resolveFile(file, spec));
      else bare.add(spec);
    }
  }
  return { modules: [...modules].map((f) => path.relative(ROOT, f)), bare: [...bare], forbidden };
}

describe("the app boundary", () => {
  const { modules, bare, forbidden } = walk();

  it("reaches no server, framework, react or database import", () => {
    expect(forbidden).toEqual([]);
  });

  it("reaches only modules under src/lib and src/content", () => {
    const outside = modules.filter(
      (m) => m !== "src/shared/app.ts" && !m.startsWith("src/lib/") && !m.startsWith("src/content/"),
    );
    expect(outside).toEqual([]);
  });

  it("uses astronomy-engine as its only package", () => {
    expect(bare).toEqual(["astronomy-engine"]);
  });
});
