/* Renders the V3 video ads as a product demo through demo.html: frames are
   cut from the sitting recorded on 19 October (ads/in/sitting-v3.mov, an
   iPhone screen recording, 1206 x 2622) and the page steps the camera,
   captions, swipes and end card over them at 30 fps, over the launch
   video's synthesised tanpura with one bell as the offer lands.
   The share sheet (58 to 69 s, with its closing slide) shows real contacts
   and stays out; each part's `lo` and `hi` keep the browser, the app's top
   bar and the Patra's foot (the city and the distance) out of frame, and the
   start screen's distance line is masked.
   Run from the repo root: node ads/src/render-demo.mjs [en|hi] [diaspora|india] [916|45] */
import { chromium } from "playwright";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { OFFER_HEAD, V3 } from "./copy.mjs";
import { writeTanpura } from "../launch/tanpura.mjs";

const IN = "ads/in/sitting-v3.mov";
const FRAMES = "ads/in/frames-v3";
const FPS = 30;
const file = (p) => pathToFileURL(resolve(p)).href;

/* Times in seconds of the recording; positions in pixels of the screen below
   the status bar (1206 wide, 2087 tall). `len` is the part's length in the
   ad; a part shorter than that holds its last frame. Paced like the launch
   video: every part plays at its real speed (the breath counts and the
   stillness's seconds fall in real time), except the eleven-second ink of
   the sankalp hold, which runs at double speed to show it filling. */
const PARTS = [
  { name: "start", in: 0.9, dur: 2.5, speed: 1, len: 2.5, lo: 170, hi: 1530, from: { x: 603, y: 700, z: 1.0 }, to: { x: 603, y: 740, z: 1.06 }, mask: [30, 574, 560, 56] },
  { name: "reading", in: 4.4, dur: 1.0, speed: 1, len: 2.6, bar: 0, lo: 230, hi: 1560, ax: 20, from: { x: 603, y: 780, z: 1.0 }, to: { x: 603, y: 800, z: 1.06 } },
  { name: "breath", in: 6.3, dur: 3.3, speed: 1, len: 3.3, bar: 1, lo: 230, hi: 2087, from: { x: 603, y: 900, z: 1.0 }, to: { x: 603, y: 940, z: 1.06 } },
  { name: "hold", in: 29.6, dur: 6.4, speed: 2, len: 3.2, bar: 2, lo: 230, hi: 2087, from: { x: 603, y: 900, z: 1.0 }, to: { x: 603, y: 960, z: 1.06 }, ax: 40, tap: [930, 1115] },
  { name: "still", in: 41.3, dur: 2.8, speed: 1, len: 2.8, bar: 3, lo: 230, hi: 2087, from: { x: 603, y: 820, z: 1.06 }, to: { x: 603, y: 860, z: 1.0 } },
  { name: "mark", in: 52.0, dur: 1.1, speed: 1, len: 2.8, bar: 4, lo: 230, hi: 2087, ax: 30, from: { x: 603, y: 700, z: 1.04 }, to: { x: 603, y: 860, z: 1.0 } },
  { name: "patra", in: 69.2, dur: 2.3, speed: 1, len: 3.0, lo: 250, hi: 1980, from: { x: 603, y: 900, z: 1.0 }, to: { x: 603, y: 960, z: 1.06 } },
];
const END_LEN = 3.4;
const SIZES = { 916: [1080, 1920], 45: [1080, 1350] };
const CTA = { en: "Start now", hi: "अभी शुरू कीजिए" };
const END_SUB = { en: "3 minutes. Then send it to the family.", hi: "3 मिनट। फिर परिवार को भेजिए।" };

/* The frames, once: cropped below the status bar and above Safari's toolbar,
   played at the part's speed. */
for (const q of PARTS) {
  const dir = `${FRAMES}/${q.name}`;
  if (!existsSync(dir) || readdirSync(dir).length === 0) {
    mkdirSync(dir, { recursive: true });
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(q.in), "-t", String(q.dur), "-i", IN,
      "-vf", `crop=1206:2087:0:200,setpts=(PTS-STARTPTS)/${q.speed},fps=${FPS}`, "-q:v", "2", `${dir}/%04d.jpg`]);
  }
  q.frames = readdirSync(dir).length;
  q.dir = file(dir);
}

const only = process.argv.slice(2);
const tpl = file("ads/src/demo.html");
const browser = await chromium.launch();
for (const lang of ["en", "hi"]) {
  for (const market of ["diaspora", "india"]) {
    for (const [size, [w, h]] of Object.entries(SIZES)) {
      if (only.length && !only.every((o) => [lang, market, size].includes(o))) continue;
      const v = V3[lang];
      const params = {
        lang, w, h, kicker: v.kicker, endLen: END_LEN,
        parts: PARTS.map((q, i) => ({ ...q, caption: v.captions[i] })),
        offer: OFFER_HEAD[market][lang] + (lang === "hi" ? "।" : "."),
        endSub: END_SUB[lang], cta: CTA[lang], sheet: file("ads/out/screen-v3-patra.png"),
      };
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.goto(`${tpl}#${encodeURIComponent(JSON.stringify(params))}`);
      await page.waitForSelector("body[data-ready]");
      const dur = await page.evaluate(() => window.DURATION);
      const out = `ads/upload/v4-kartik-${lang}-${market}-${size}.mp4`;
      /* The tanpura under the whole cut, the bell as the offer rises. */
      const wav = `${FRAMES}/tanpura.wav`;
      const endAt = PARTS.reduce((a, q) => a + q.len, 0);
      writeTanpura(wav, dur, [endAt + 0.3]);
      const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-",
        "-i", wav, "-shortest",
        "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium",
        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
      const done = new Promise((ok, fail) => ff.on("close", (c) => (c === 0 ? ok() : fail(new Error(`ffmpeg ${c}`)))));
      for (let i = 0; i < Math.round(dur * FPS); i++) {
        await page.evaluate((t) => window.frame(t), i / FPS);
        const buf = await page.screenshot({ type: "jpeg", quality: 93 });
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
      }
      ff.stdin.end();
      await done;
      await page.close();
      console.log(out, `${dur.toFixed(1)}s`);
    }
  }
}
await browser.close();
