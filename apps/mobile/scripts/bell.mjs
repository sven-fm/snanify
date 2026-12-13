/* The sitting's two sounds, synthesised so every second of them is ours, after
   the bell in ads/launch/tanpura.mjs: inharmonic partials, each with its own
   fall, through a small room.
     bell.m4a  one clear strike on D5 that rings out over about four and a half seconds
     soft.m4a  a smaller, higher strike on A5 for the stillness, gone in about two
   Run from apps/mobile: node scripts/bell.mjs (needs afconvert, which ships with macOS). */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SR = 44100;
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "sounds");

/* A brass bell. Each partial is [ratio to f0, gain, fall in seconds (time constant)];
   the hum under the strike rings longest, the bright partials go first. */
function strike(out, f0, amp, parts, attack) {
  for (let k = 0; k < out.length; k++) {
    const t = k / SR, att = Math.min(1, t / attack);
    let v = 0;
    for (const [r, g, d] of parts) v += g * Math.exp(-t / d) * Math.sin(2 * Math.PI * f0 * r * t + r);
    out[k] += amp * att * v;
  }
}

/* A small Schroeder room, wetter than none and drier than a hall. */
function room(x) {
  const y = new Float64Array(x.length);
  const combs = [1557, 1617, 1491, 1422].map((d) => Math.round(d * 0.7));
  for (const d of combs) {
    const b = new Float64Array(d); let idx = 0, lp = 0;
    for (let k = 0; k < x.length; k++) {
      const o = b[idx]; lp = o * 0.55 + lp * 0.45;
      b[idx] = x[k] + lp * 0.72; idx = (idx + 1) % d; y[k] += o / combs.length;
    }
  }
  for (const d of [225, 556, 441]) {
    const b = new Float64Array(d); let idx = 0;
    for (let k = 0; k < y.length; k++) { const o = b[idx], v = y[k]; b[idx] = v + o * 0.5; y[k] = o - v * 0.5; idx = (idx + 1) % d; }
  }
  return y;
}

function render({ seconds, f0, parts, attack, wet, fade }) {
  const len = Math.round(seconds * SR), dry = new Float64Array(len);
  strike(dry, f0, 1, parts, attack);
  const w = room(dry), mix = new Float64Array(len);
  for (let k = 0; k < len; k++) {
    // The last `fade` seconds fall on a half cosine to true silence, so the file never ends on a click.
    const left = seconds - k / SR, env = left < fade ? 0.5 - 0.5 * Math.cos((Math.PI * left) / fade) : 1;
    mix[k] = (dry[k] + w[k] * wet) * env;
  }
  let peak = 0;
  for (const v of mix) peak = Math.max(peak, Math.abs(v));
  // -3.5 dBFS at the sample, leaving room for the encoder's overshoot.
  const g = Math.pow(10, -3.5 / 20) / peak;
  const data = Buffer.alloc(len * 2);
  for (let k = 0; k < len; k++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[k] * g)) * 32767), k * 2);
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

const SOUNDS = {
  bell: {
    seconds: 4.8, f0: 587.33, attack: 0.002, wet: 0.35, fade: 1.4,
    parts: [[0.5, 0.35, 1.25], [1, 1, 1.0], [1.19, 0.3, 0.8], [2.32, 0.5, 0.6], [4.25, 0.25, 0.35], [6.63, 0.14, 0.22], [9.38, 0.07, 0.14]],
  },
  soft: {
    seconds: 2.2, f0: 880, attack: 0.012, wet: 0.3, fade: 0.8,
    parts: [[1, 1, 0.5], [2.32, 0.3, 0.3], [4.25, 0.1, 0.16]],
  },
};

const tmp = join(tmpdir(), `snanify-bell-${process.pid}`);
mkdirSync(tmp, { recursive: true });
mkdirSync(OUT, { recursive: true });
for (const [name, spec] of Object.entries(SOUNDS)) {
  const wav = join(tmp, `${name}.wav`);
  writeFileSync(wav, render(spec));
  // AAC in an MPEG-4 file, mono, 64 kbps: small, and played natively on iOS, Android and the web.
  execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "64000", wav, join(OUT, `${name}.m4a`)]);
  console.log(`wrote assets/sounds/${name}.m4a`);
}
rmSync(tmp, { recursive: true, force: true });
