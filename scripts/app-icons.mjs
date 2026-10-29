/* ---------------------------------------------------------------------------
   The phone app's icon and splash files, from the same drawing of the mark
   (src/lib/logo-svg.ts) and the same palette (src/lib/palette.ts) as the
   website's icons in scripts/icons.mjs. Run after the mark or the palette
   changes, and commit what it writes:

     npm run app-icons

     apps/mobile/assets/icon.png              1024, the full mark on an opaque
                                              paper square (the stores refuse
                                              transparency; iOS rounds the corners)
     apps/mobile/assets/adaptive-icon.png     1024, Android's foreground layer:
                                              the mark inside the 66/108 safe
                                              circle, transparent around it; the
                                              paper behind it is app.json's
                                              backgroundColor
     apps/mobile/assets/adaptive-icon-mono.png  the same, as one flat silhouette,
                                              for Android 13's themed icons
     apps/mobile/assets/splash.png            the mark alone, day colours, on
                                              transparent; app.json sets the paper
     apps/mobile/assets/splash-dark.png       the mark in night colours, for a
                                              phone in dark mode
     apps/mobile/assets/notification-icon.png 96, the small cut as a white
                                              silhouette: Android draws a status
                                              bar icon from its alpha alone
     apps/mobile/assets/favicon.png           48, the small cut, for the web build
   --------------------------------------------------------------------------- */

import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { markSvg } from "../src/lib/logo-svg.ts";
import { PALETTE } from "../src/lib/palette.ts";

const dir = fileURLToPath(new URL("../apps/mobile/assets/", import.meta.url));
mkdirSync(dir, { recursive: true });
const out = (name) => `${dir}${name}`;

const colours = (p) => ({ paper: p.paper, ink: p.ink, sun: p.sindoor, water: p.teal });
const DAY = colours(PALETTE.day);
const NIGHT = colours(PALETTE.night);
/** One flat colour on transparent: the ring's inside left open. */
const SILHOUETTE = { paper: "none", ink: "#ffffff", sun: "#ffffff", water: "#ffffff" };

/** The mark alone, transparent outside the ring, at `size` pixels. */
async function markPng(size, { small = false, day = DAY } = {}) {
  const svg = markSvg({ small, size, day });
  return sharp(Buffer.from(svg), { density: 72 }).resize(size, size).png().toBuffer();
}

/** The mark, `share` of the side, centred on a `size` square: opaque `ground`, or transparent. */
async function placed(size, share, { ground, ...mark } = {}) {
  const inner = Math.round(size * share);
  const at = Math.round((size - inner) / 2);
  const canvas = ground
    ? { width: size, height: size, channels: 3, background: ground }
    : { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } };
  const image = sharp({ create: canvas }).composite([{ input: await markPng(inner, mark), left: at, top: at }]);
  return (ground ? image.removeAlpha() : image).png().toBuffer();
}

writeFileSync(out("icon.png"), await placed(1024, 0.8, { ground: DAY.paper }));
// 0.6 keeps the ring (95% of the mark's box) inside Android's 61% safe circle.
writeFileSync(out("adaptive-icon.png"), await placed(1024, 0.6));
writeFileSync(out("adaptive-icon-mono.png"), await placed(1024, 0.6, { day: SILHOUETTE }));
writeFileSync(out("splash.png"), await placed(1024, 1));
writeFileSync(out("splash-dark.png"), await placed(1024, 1, { day: NIGHT }));
writeFileSync(out("notification-icon.png"), await placed(96, 1, { small: true, day: SILHOUETTE }));
writeFileSync(out("favicon.png"), await markPng(48, { small: true }));

console.log(
  "app-icons: icon.png, adaptive-icon.png, adaptive-icon-mono.png, splash.png, splash-dark.png, notification-icon.png, favicon.png",
);
