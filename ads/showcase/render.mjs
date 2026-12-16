/* Renders the app showcase: 1080 x 1920, 30 fps, 25 s, in English and Hindi.
   showcase.html draws the snan (the reading, the breath, the sankalp, the
   stillness, the mark), the Sankalp Patra pulled and stamped, the family chat,
   and the end card; the tanpura lies under it with a bell on each stamp, over the Ganga's running water.
   Run from the repo root:
     node ads/showcase/render.mjs            both videos
     node ads/showcase/render.mjs --stills   key frames as PNG, for checking
     node ads/showcase/render.mjs hi         one language
     node ads/showcase/render.mjs --apple    the App Store app previews: 886 x 1920, Apple's encoding */
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { writeTanpura } from "../launch/tanpura.mjs";

const DIR = "ads/showcase";
const FPS = 30;
const RIVER = "apps/mobile/assets/sounds/river-ganga.m4a";
const stills = process.argv.includes("--stills");
const apple = process.argv.includes("--apple");
const WIDTH = apple ? 886 : 1080;
const langs = ["en", "hi"].filter((l) => !process.argv.some((a) => ["en", "hi"].includes(a)) || process.argv.includes(l));
const MARKS = [["hook", 2.6], ["reading", 5.9], ["breath", 8.0], ["sankalp", 12.2], ["still", 14.6], ["mark", 16.0], ["patra", 18.6], ["fly", 19.8], ["chat", 22.3], ["end", 24.9]];

const browser = await chromium.launch();
for (const lang of langs) {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: 1920 } });
  await page.goto(`${pathToFileURL(resolve(`${DIR}/showcase.html`)).href}#${encodeURIComponent(JSON.stringify({ lang, w: WIDTH }))}`);
  await page.waitForSelector("body[data-ready]", { timeout: 60000 });
  await page.waitForLoadState("networkidle");
  const { total, stamps } = await page.evaluate(() => ({ total: window.TOTAL, stamps: window.STAMPS }));

  if (stills) {
    mkdirSync(`${DIR}/stills`, { recursive: true });
    for (const [name, t] of MARKS) {
      await page.evaluate((t) => window.frame(t), t);
      await page.screenshot({ path: `${DIR}/stills/${apple ? "preview-" : ""}${lang}-${name}.png` });
    }
    console.log(`${DIR}/stills/${lang}-*.png`);
  } else {
    mkdirSync(`${DIR}/out`, { recursive: true });
    const wav = `${DIR}/out/tanpura.wav`;
    writeTanpura(wav, total, stamps);
    const out = `${DIR}/out/snanify-${apple ? "preview" : "showcase"}-${lang}.mp4`;
    if (existsSync(out)) rmSync(out);
    const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-", "-i", wav, "-stream_loop", "-1", "-i", RIVER,
      // The Ganga's own running water from the app lies under the tanpura, faded in and out.
      "-filter_complex", `[2:a]volume=0.55,afade=t=in:d=1.5,afade=t=out:st=${(total - 2).toFixed(2)}:d=2[r];[1:a][r]amix=inputs=2:duration=first:normalize=0[a]`, "-map", "0:v", "-map", "[a]",
      "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-preset", "slow",
      // Apple asks for H.264 High at level 4.0, 10 to 12 Mbps, and 256 kbps stereo AAC.
      ...(apple ? ["-level", "4.0", "-b:v", "11M", "-maxrate", "12M", "-bufsize", "24M", "-c:a", "aac", "-b:a", "256k", "-ac", "2"] : ["-crf", "17", "-c:a", "aac", "-b:a", "192k"]), "-shortest", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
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
