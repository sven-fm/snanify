import { portraitName, portraitWindow, type KeptName } from "@/lib/local";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { dropFile, putFile } from "./files";
import { profileStore } from "./stores";

/* The photograph for the sheet, cut in the browser as the phone cuts it
   (apps/mobile/src/photo/portrait.ts): the 4 : 5 window of
   src/lib/local/portrait-window.ts, 960 wide at most, in grey, as a JPEG,
   kept in IndexedDB under the app's own name. The sheet's painter prints it
   in the plate's two inks; grey here keeps the kept file small and the
   preview true to the print. The photograph never leaves the browser. */

const OUT_WIDTH = 960;
const QUALITY = 0.85;

async function bitmapOf(blob: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; done: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const b = await createImageBitmap(blob, { imageOrientation: "from-image" });
      return { source: b, width: b.width, height: b.height, done: () => b.close() };
    } catch {
      /* an <img> follows */
    }
  }
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
  return { source: img, width: img.naturalWidth, height: img.naturalHeight, done: () => URL.revokeObjectURL(url) };
}

/** Luma in place: each pixel's grey from its red, green and blue (Rec. 601). */
export function toGrey(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    const y = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    data[i] = y;
    data[i + 1] = y;
    data[i + 2] = y;
  }
}

/**
 * Cut, grey and keep a chosen photograph; returns its kept name. `previous`
 * is the portrait it replaces, dropped once the new one is kept: by default
 * the stored profile's. An edit passes its draft's own, so the stored one
 * stays until Save. Throws when the photograph cannot be read.
 */
export async function keepPortrait(file: File, previous: KeptName | null = profileStore.read().photoUri): Promise<KeptName> {
  const small = await shrinkPhoto(file);
  const pic = await bitmapOf(small);
  try {
    if (!pic.width || !pic.height) throw new Error("empty photograph");
    const win = portraitWindow(pic.width, pic.height);
    const w = Math.min(OUT_WIDTH, win.width);
    const h = Math.round((w * win.height) / win.width);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(pic.source, win.originX, win.originY, win.width, win.height, 0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h);
    toGrey(pixels.data);
    ctx.putImageData(pixels, 0, 0);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", QUALITY));
    if (!blob) throw new Error("no JPEG");
    const name = portraitName();
    await putFile(name, blob);
    if (previous && previous !== name) await dropFile(previous);
    return name;
  } finally {
    pic.done();
  }
}

/** A portrait the sheet no longer shows. */
export function forgetPortrait(name: KeptName | null): void {
  if (name) void dropFile(name);
}
