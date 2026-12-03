/* Renders the app showcase: 1080 x 1920, 30 fps, 25 s, in English and Hindi.
   showcase.html draws the snan (the reading, the breath, the sankalp, the
   stillness, the mark), the Sankalp Patra pulled and stamped, the family chat,
   and the end card; the tanpura lies under it with a bell on each stamp.
   Run from the repo root:
     node ads/showcase/render.mjs            both videos
     node ads/showcase/render.mjs --stills   key frames as PNG, for checking
     node ads/showcase/render.mjs hi         one language */
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { writeTanpura } from "../launch/tanpura.mjs";

const DIR = "ads/showcase";
const FPS = 30;
const stills = process.argv.includes("--stills");
const langs = ["en", "hi"].filter((l) => !process.argv.some((a) => ["en", "hi"].includes(a)) || process.argv.includes(l));
const MARKS = [["hook", 2.6], ["reading", 5.9], ["breath", 8.0], ["sankalp", 12.2], ["still", 14.6], ["mark", 16.0], ["patra", 18.6], ["fly", 19.8], ["chat", 22.3], ["end", 24.9]];

const browser = await chromium.launch();
for (const lang of langs) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto(`${pathToFileURL(resolve(`${DIR}/showcase.html`)).href}#${encodeURIComponent(JSON.stringify({ lang }))}`);
  await page.waitForSelector("body[data-ready]", { timeout: 60000 });
  await page.waitForLoadState("networkidle");
  const { total, stamps } = await page.evaluate(() => ({ total: window.TOTAL, stamps: window.STAMPS }));

  if (stills) {
    mkdirSync(`${DIR}/stills`, { recursive: true });
    for (const [name, t] of MARKS) {
      await page.evaluate((t) => window.frame(t), t);
      await page.screenshot({ path: `${DIR}/stills/${lang}-${name}.png` });
    }
    console.log(`${DIR}/stills/${lang}-*.png`);
  } else {
    mkdirSync(`${DIR}/out`, { recursive: true });
    const wav = `${DIR}/out/tanpura.wav`;
    writeTanpura(wav, total, stamps);
    const out = `${DIR}/out/snanify-showcase-${lang}.mp4`;
    if (existsSync(out)) rmSync(out);
    const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-", "-i", wav,
      "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "17", "-preset", "slow",
      "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
    const closed = new Promise((ok, fail) => ff.on("close", (c) => (c === 0 ? ok() : fail(new Error(`ffmpeg ${c}`)))));
    for (let i = 0; i < Math.round(total * FPS); i++) {
      await page.evaluate((t) => window.frame(t), i / FPS);
      const buf = await page.screenshot({ type: "jpeg", quality: 94 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    }
    ff.stdin.end();
    await closed;
    rmSync(wav);
    console.log(out, `${total.toFixed(2)} s`);
  }
  await page.close();
}
await browser.close();
