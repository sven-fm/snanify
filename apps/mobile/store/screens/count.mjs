// Checks every fenced block of app-store.md against its App Store limit.
// Keywords are counted in UTF-8 bytes, everything else in characters.
import { readFileSync } from "node:fs";
const md = readFileSync(new URL("../app-store.md", import.meta.url), "utf8");
const LIMIT = { name: 30, subtitle: 30, keywords: 100, "promotional text": 170, description: 4000, "what's new": 4000 };
let field = null, bad = 0;
const lines = md.split("\n");
for (let i = 0; i < lines.length; i++) {
  const h = lines[i].match(/^###\s+([^,\n]+)/);
  if (h) field = h[1].trim().toLowerCase().replace(/^what's new.*/, "what's new");
  const sub = lines[i].match(/^\| (en-\w\w|es-MX)[^|]*\| `([^`]+)` \|/);
  if (sub) { const n = [...sub[2]].length; console.log(`${n <= 30 ? "ok " : "BAD"} subtitle ${sub[1]}: ${n}/30`); if (n > 30) bad++; }
  if (lines[i] === "```" && field && LIMIT[field] !== undefined) {
    let j = i + 1; const body = [];
    while (lines[j] !== "```") body.push(lines[j++]);
    const text = body.join("\n");
    const n = field === "keywords" ? Buffer.byteLength(text) : [...text].length;
    const chars = [...text].length; const ok = n <= LIMIT[field] || (field === "keywords" && chars <= 100 && /[\u0900-\u097F]/.test(text) && n > 100);
    if (!ok) bad++;
    const dup = field === "keywords" ? text.split(",").filter((w, k, a) => a.indexOf(w) !== k) : [];
    console.log(`${ok && !dup.length ? "ok " : "BAD"} ${field}: ${n}/${LIMIT[field]}${field === "keywords" ? " bytes" : ""}${dup.length ? " dup " + dup : ""}  ${text.slice(0, 40).replace(/\n/g, " ")}`);
    i = j;
  }
}
const em = md.match(/—/g);
if (em) { console.log("BAD em dashes:", em.length); bad++; }
process.exit(bad ? 1 : 0);
