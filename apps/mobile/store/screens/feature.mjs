// The Google Play feature graphic, 1024 x 500, English and Hindi, in the campaign layer:
// full-bleed marigold, the hero's stripes, stacked capitals in Eczar on the left, the mark
// and the wordmark from brand/logo on the right, the river along the foot. The middle stays
// free of words, because Play can set its play button over the centre.
//
//   node apps/mobile/store/screens/feature.mjs
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../../..");
const OUT = join(HERE, "../play");
const C = { ink: "#141210", paper: "#f2ead9", sindoor: "#c8251d", marigold: "#f2c230", tealLight: "#5c9aa5" };
const W = 1024;
const H = 500;
const MARK = readFileSync(join(ROOT, "brand/logo/mark-dark.svg"), "utf8").replace("<svg", '<svg width="210" height="210"');
const WORD = readFileSync(join(ROOT, "brand/logo/wordmark-on-marigold.svg"), "utf8").replace("<svg", '<svg width="240" height="73"');

const HEAD = {
  en: ["YOUR *GANGA*", "SNAN.", "FROM HOME."],
  hi: ["आपका *गंगा*", "स्नान।", "घर से।"],
};

const r2 = (n) => n.toFixed(2);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** The river strip: wave lines, the marigold path of light and the sun on the horizon. Flat SVG. */
function river(h) {
  const hy = 26;
  let paths = "";
  for (let i = 0; i < 5; i++) {
    const y = hy + 16 + i * ((h - hy - 16) / 5);
    let d = `M0 ${r2(y)}`;
    for (let x = 0; x <= W + 20; x += 20) d += ` L${x} ${r2(y + Math.sin((x / W) * Math.PI * 6 + i * 0.9) * (3 + i))}`;
    paths += `<path d="${d}" fill="none" stroke="${C.tealLight}" stroke-width="2"/>`;
  }
  let dashes = "";
  for (let i = 0; i < 5; i++) {
    const y = hy + 10 + i * ((h - hy - 14) / 5);
    const cx = W * 0.8 - i * 26;
    for (let k = -1; k <= 1; k++) {
      const len = 14 + i * 5;
      dashes += `<rect x="${r2(cx + k * (12 + i * 14) - len / 2)}" y="${r2(y)}" width="${r2(len)}" height="${r2(4 + i)}" fill="${C.marigold}"/>`;
    }
  }
  return `<svg width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" style="display:block">
    <circle cx="${r2(W * 0.8)}" cy="${hy}" r="34" fill="${C.sindoor}"/><rect y="${hy}" width="${W}" height="${h - hy}" fill="${C.ink}"/>
    ${paths}${dashes}<rect y="${hy - 2}" width="${W}" height="4" fill="${C.ink}"/></svg>`;
}

function html(lang) {
  const hi = lang === "hi";
  const head = HEAD[lang].map((l) => esc(l).replace(/\*([^*]+)\*/g, `<span style="color:${C.sindoor}">$1</span>`)).join("<br>");
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Eczar:wght@800&display=block" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden;background:${C.marigold};position:relative}
.head{position:absolute;left:60px;top:${hi ? 64 : 78}px;font-family:Eczar,serif;font-weight:800;font-size:${hi ? 72 : 76}px;line-height:${hi ? 1.2 : 0.95};letter-spacing:${hi ? 0 : -0.02}em;color:${C.ink};font-synthesis:none;white-space:nowrap}</style></head><body>
<div style="position:absolute;left:0;right:0;top:0;height:26px;background:repeating-linear-gradient(-45deg,${C.sindoor} 0 18px,${C.marigold} 18px 36px)"></div>
<div class="head">${head}</div>
<div style="position:absolute;left:705px;top:56px;width:240px;display:flex;flex-direction:column;align-items:center;gap:14px">${MARK}${WORD}</div>
<div style="position:absolute;left:0;right:0;bottom:0">${river(104)}</div>
</body></html>`;
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
for (const lang of ["en", "hi"]) {
  await page.setContent(html(lang), { waitUntil: "networkidle" });
  // The words step down until they end left of 440, clear of the centre.
  await page.evaluate(async () => {
    await document.fonts.ready;
    const head = document.querySelector(".head");
    let size = parseFloat(getComputedStyle(head).fontSize);
    while (head.getBoundingClientRect().right > 440 && size > 40) head.style.fontSize = (size -= 2) + "px";
    // Centred in the height above the river.
    head.style.top = Math.round((500 - 104 + 26 - head.getBoundingClientRect().height) / 2) + "px";
  });
  // The words keep clear of the centre, where Play may put its play button: right edge left of 452.
  const right = await page.evaluate(() => Math.round(document.querySelector(".head").getBoundingClientRect().right));
  const path = join(OUT, `feature-${lang}.png`);
  await page.screenshot({ path });
  console.log(lang, path, `words end at ${right}px`, right > 452 ? "INTO THE CENTRE" : "clear of the centre");
}
await browser.close();
