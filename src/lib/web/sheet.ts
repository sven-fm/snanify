import type { AppRivers } from "@/lib/app-rivers";
import { devaFontClass } from "@/lib/fonts";
import {
  istToday,
  layoutPatra,
  localDay,
  patraModel,
  PATRA_H,
  PATRA_W,
  readingFor,
  readTithi,
  sheetName,
  thumbName,
  tithiNames,
  type KeptName,
  type Lang,
  type Op,
  type PatraEntry,
  type PatraModel,
  type Profile,
} from "@/shared/app";
import { getFile, putFile } from "./files";
import { canvasMeasure, duotone, fontsUsed, paintOps, PRINT_DUOTONE, sheetFamilies, type SheetFamilies } from "./sheet-paint";
import { patrasStore, profileStore, setImage } from "./stores";

/* ---------------------------------------------------------------------------
   The day's Sankalp Patra as a PNG, drawn in the browser: a port of the app's
   apps/mobile/src/patra/{draw,render}.ts. The model and the layout are the
   app's own; the painter is sheet-paint.ts. 1080 by 1920, with a 216 by 384
   thumbnail for the Patras tab, both kept in files.ts under the app's names.

   THE FONTS FIRST. The canvas sets text in whatever face is loaded when it
   draws, so the layout runs once to learn every style and its letters, each
   is awaited with `document.fonts.load`, and the layout runs again on the
   real widths. The faces are read from a hidden span carrying the Devanagari
   cuts' class, so a Hindi name on an English page sets in Eczar's Devanagari.

   A plate or a photograph that will not load leaves its space as paper, as
   on the phone; anything else rejects and the entry keeps no image, so a
   later ask draws it again.
   --------------------------------------------------------------------------- */

type Surface = {
  canvas: HTMLCanvasElement | OffscreenCanvas;
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
};

/** An OffscreenCanvas where the browser draws 2D on one, else a detached canvas. */
function surface(w: number, h: number): Surface {
  if (typeof OffscreenCanvas !== "undefined") {
    try {
      const canvas = new OffscreenCanvas(w, h);
      const ctx = canvas.getContext("2d");
      if (ctx) return { canvas, ctx };
    } catch {
      /* Safari before 16.4 has no 2D context offscreen */
    }
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("patra: no canvas");
  return { canvas, ctx };
}

async function pngOf(canvas: HTMLCanvasElement | OffscreenCanvas): Promise<Blob> {
  if ("convertToBlob" in canvas) return canvas.convertToBlob({ type: "image/png" });
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("patra: no png"))), "image/png"),
  );
}

let host: Element | null = null;

/** The sheet's two faces, read from a hidden span under the Devanagari cuts' class. */
export function hostFamilies(): SheetFamilies {
  if (!host || !host.isConnected) {
    host = document.querySelector("[data-sheet-fonts]");
    if (!host) {
      const span = document.createElement("span");
      span.setAttribute("data-sheet-fonts", "");
      span.setAttribute("aria-hidden", "true");
      span.className = devaFontClass;
      span.style.display = "none";
      document.body.appendChild(span);
      host = span;
    }
  }
  return sheetFamilies(host);
}

/** Every face the ops set, loaded; a face that fails leaves the canvas its fallback. */
async function loadFonts(ops: Op[], families: SheetFamilies): Promise<void> {
  if (typeof document === "undefined" || !document.fonts?.load) return;
  await Promise.all(fontsUsed(ops, families).map(({ font, text }) => document.fonts.load(font, text).catch(() => [])));
}

/** The ops on the real widths, once the faces are in. */
export async function layoutLoaded(
  ctx: Surface["ctx"],
  model: PatraModel,
  families: SheetFamilies,
): Promise<Op[]> {
  await loadFonts(layoutPatra(model, canvasMeasure(ctx as CanvasRenderingContext2D, families)), families);
  return layoutPatra(model, canvasMeasure(ctx as CanvasRenderingContext2D, families));
}

async function imageFrom(src: string | Blob): Promise<CanvasImageSource | null> {
  try {
    if (typeof src !== "string" && typeof createImageBitmap === "function") {
      return await createImageBitmap(src);
    }
    const url = typeof src === "string" ? src : URL.createObjectURL(src);
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    try {
      await img.decode();
    } finally {
      if (typeof src !== "string") URL.revokeObjectURL(url);
    }
    return img;
  } catch {
    return null;
  }
}

const plates = new Map<string, Promise<CanvasImageSource | null>>();

/** The ghat's plate, the website's own /waters picture, kept for the visit. */
function plateFor(slug: string): Promise<CanvasImageSource | null> {
  let p = plates.get(slug);
  if (!p) {
    p = imageFrom(`/waters/${slug}.webp`).then((img) => {
      if (!img) plates.delete(slug);
      return img;
    });
    plates.set(slug, p);
  }
  return p;
}

/** The portrait as kept, or a uri with a scheme of its own as it stands. */
async function portraitOf(uri: string | null): Promise<CanvasImageSource | null> {
  if (!uri) return null;
  if (/^[a-z]+:/i.test(uri)) return imageFrom(uri);
  const blob = await getFile(uri);
  return blob ? imageFrom(blob) : null;
}

/** The portrait at the print's inner size, in the site's duotone. */
function printed(photo: CanvasImageSource, ops: Op[]): CanvasImageSource | null {
  const print = ops.find((o): o is Extract<Op, { kind: "print" }> => o.kind === "print");
  if (!print) return null;
  const w = Math.round(print.mount.w - 2 * print.pad);
  const h = Math.round(print.mount.h - 2 * print.pad);
  try {
    const { canvas, ctx } = surface(w, h);
    const iw = (photo as { width: number }).width;
    const ih = (photo as { height: number }).height;
    const scale = Math.max(w / iw, h / ih);
    const sw = w / scale;
    const sh = h / scale;
    ctx.drawImage(photo, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h);
    duotone(data.data, PRINT_DUOTONE.dark, PRINT_DUOTONE.light);
    ctx.putImageData(data, 0, 0);
    return canvas;
  } catch {
    return null;
  }
}

/**
 * Paint the model onto a 1080 by 1920 context: fonts, plate and photograph
 * awaited first. `wanted` is asked once they are in; false paints nothing, so
 * a live specimen paints only its latest model.
 */
export async function paintSheet(ctx: Surface["ctx"], model: PatraModel, wanted: () => boolean = () => true): Promise<void> {
  const families = hostFamilies();
  const [ops, plate, portrait] = await Promise.all([
    layoutLoaded(ctx, model, families),
    plateFor(model.ghatPlate),
    portraitOf(model.photoUri),
  ]);
  if (!wanted()) return;
  const photo = portrait ? printed(portrait, ops) : null;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, PATRA_W, PATRA_H);
  paintOps(ctx, ops, { plate, photo, families });
}

async function render(model: PatraModel): Promise<{ sheet: Blob; thumb: Blob }> {
  const big = surface(PATRA_W, PATRA_H);
  await paintSheet(big.ctx, model);
  const small = surface(THUMB_W, THUMB_H);
  small.ctx.imageSmoothingEnabled = true;
  small.ctx.imageSmoothingQuality = "high";
  small.ctx.drawImage(big.canvas, 0, 0, PATRA_W, PATRA_H, 0, 0, THUMB_W, THUMB_H);
  const [sheet, thumb] = await Promise.all([pngOf(big.canvas), pngOf(small.canvas)]);
  return { sheet, thumb };
}

/** The thumbnail's size: a fifth of the sheet. */
export const THUMB_W = PATRA_W / 5;
export const THUMB_H = PATRA_H / 5;

/** The day's sheet as a 1080 by 1920 PNG. The sankalp is never on it. */
export async function drawSheet(input: { entry: PatraEntry; profile: Profile; lang: Lang }): Promise<Blob> {
  const model = patraModel({ ...input, now: new Date() });
  return (await render(model)).sheet;
}

const inFlight = new Map<string, Promise<KeptName | null>>();

/**
 * The kept name of the day's sheet, drawn now if this browser holds no file
 * for it: the sheet and its thumbnail kept, the entry pointed at them. One
 * draw per day at a time; null when the day has no entry or the draw fails.
 */
export function ensureSheet(day: string, lang: Lang): Promise<KeptName | null> {
  const running = inFlight.get(day);
  if (running) return running;
  const job = (async () => {
    const entry = patrasStore.read().entries.find((e) => e.day === day);
    if (!entry) return null;
    if (entry.imageUri && (await getFile(entry.imageUri))) return entry.imageUri;
    const model = patraModel({ entry, profile: profileStore.read(), lang, now: new Date() });
    const { sheet, thumb } = await render(model);
    await putFile(thumbName(day), thumb);
    await putFile(sheetName(day), sheet);
    setImage(day, sheetName(day));
    return sheetName(day);
  })()
    .catch((error: unknown) => {
      console.warn("patra: the sheet was not drawn", error);
      return null;
    })
    .finally(() => inFlight.delete(day));
  inFlight.set(day, job);
  return job;
}

/**
 * This morning's sheet as it would be, from what the setup holds: today's
 * date, tithi and reading, no morning badge, no sankalp. With no feed the
 * reading is the seasonal median, which the sheet labels as such.
 */
export function specimenModel(profile: Profile, lang: Lang, rivers: AppRivers | null = null, now = new Date()): PatraModel {
  const water = profile.water ?? "ganga-haridwar";
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
  const entry: PatraEntry = {
    day: localDay(now, zone),
    water,
    madeAt: now.toISOString(),
    timeZone: zone,
    morningNo: 1,
    tithi: tithiNames(readTithi(now)),
    occasion: null,
    reading: readingFor(rivers, null, water, istToday(now), now).reading,
    imageUri: null,
    shared: false,
    sankalp: "",
  };
  return patraModel({ entry, profile: { ...profile, water, sankalp: "" }, lang, now });
}

/** The specimen as a PNG. */
export async function drawSpecimen(profile: Profile, lang: Lang, rivers: AppRivers | null = null): Promise<Blob> {
  return (await render(specimenModel(profile, lang, rivers))).sheet;
}
