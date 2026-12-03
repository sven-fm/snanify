/* Renders the stills of V3, the fourth Kartik set, from the sitting recorded
   on 19 October in the v3 design (ads/out/screen-v3-*.png, cut from
   ads/in/sitting-v3.mov): the carousel cards and the plain "from home" static
   with the new start screen. The videos are render-demo.mjs.
   Run from the repo root: node ads/src/render-v3.mjs */
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { OFFER, OFFER_HEAD, PLAIN, V3 } from "./copy.mjs";

const tpl = pathToFileURL(resolve("ads/src/plain.html")).href;
const file = (p) => pathToFileURL(resolve(p)).href;
const screen = (n) => file(`ads/out/screen-v3-${n}.png`);
const OUT = "ads/out/v3";
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();

async function shot(params, out, transparent = false) {
  const page = await browser.newPage({ viewport: { width: params.w, height: params.h } });
  await page.goto(`${tpl}#${encodeURIComponent(JSON.stringify(params))}`);
  await page.waitForSelector("body[data-ready]");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: out, omitBackground: transparent });
  await page.close();
  console.log(out);
}

/* Where each screen's content sits, in pixels of the 1206-wide screen PNG:
   the carousel's phone starts there, below the app's top bar. The start
   screen is the clean one: cut below the site's navigation, its distance
   line painted out (screen-v3-start-clean.png; -tall runs on to the foot,
   for the static's phone). */
const OFF = { start: 0, reading: 240, breath: 240, hold: 300, mark: 300, patra: 250 };
const SRC = { start: "start-clean" };
const CTA = { en: "Start now", hi: "अभी शुरू कीजिए" };
const FIRST = { en: "Your first one today.", hi: "पहली आज ही।" };

for (const lang of ["en", "hi"]) {
  const v = V3[lang];
  /* The carousel: six parts of the morning, then the offer. */
  for (const [i, c] of v.cards.entries()) {
    await shot(
      { style: "card", lang, w: 1080, h: 1080, ...c, screen: screen(SRC[c.screen] ?? c.screen), off: OFF[c.screen] },
      `${OUT}/card-${lang}-${i + 1}.png`,
    );
  }
  for (const market of ["diaspora", "india"]) {
    await shot(
      { style: "cardoffer", lang, w: 1080, h: 1080, k: v.kicker, a: OFFER_HEAD[market][lang] + (lang === "hi" ? "।" : "."), sub: FIRST[lang], cta: CTA[lang] },
      `${OUT}/card-${lang}-${market}-7.png`,
    );
    /* The plain static with the v3 start screen in its phone. */
    for (const [size, [w, h]] of Object.entries({ 45: [1080, 1350], 916: [1080, 1920] })) {
      await shot(
        { style: "home", lang, w, h, ...PLAIN.home[lang], cta: PLAIN.cta[lang], offer: OFFER[market][lang], screen: screen("start-tall"), fit: true },
        `${OUT}/static-home-${lang}-${market}-${size}.png`,
      );
    }
  }
}
await browser.close();
