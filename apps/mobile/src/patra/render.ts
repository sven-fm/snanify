import { ImageFormat, loadData, Skia, type SkImage, type SkTypeface } from "@shopify/react-native-skia";
import { Directory, Paths, type File } from "expo-file-system";
import { Platform } from "react-native";
import type { PatraModel } from "~/patra/model";
import { PATRA_H, PATRA_W } from "~/patra/layout";
import { drawPatra } from "~/patra/paint";
import { GHAT_PLATES, PATRA_FONTS } from "~/patra/sources";
import { keptFile, keptUri, sheetName, thumbName, type KeptName } from "~/store/kept";

/* ---------------------------------------------------------------------------
   The memento as a PNG on the phone: drawn offscreen at 1080 by 1920 by the
   same painter the screen uses, written to documents/patras/<day>.png, with
   a 216 by 384 thumbnail beside it for the Patras tab.

   The fonts are read once and kept. A plate or a photograph that will not
   load leaves its space as paper rather than failing the sheet, as on the
   website; anything else rejects, and the caller keeps the entry without an
   image so a later draw can fill it.
   --------------------------------------------------------------------------- */

let fonts: Promise<ReturnType<typeof Skia.TypefaceFontProvider.Make>> | null = null;

function loadFonts() {
  fonts ??= (async () => {
    const provider = Skia.TypefaceFontProvider.Make();
    for (const [family, sources] of Object.entries(PATRA_FONTS)) {
      for (const source of sources) {
        const face = await loadData<SkTypeface>(source, (data) => Skia.Typeface.MakeFreeTypeFaceFromData(data));
        if (!face) throw new Error(`patra: no typeface for ${family}`);
        provider.registerFont(face, family);
      }
    }
    return provider;
  })().catch((error) => {
    fonts = null;
    throw error;
  });
  return fonts;
}

async function image(source: number | string | null): Promise<SkImage | null> {
  if (source === null) return null;
  try {
    return await loadData<SkImage>(source, (data) => Skia.Image.MakeImageFromEncoded(data));
  } catch {
    return null;
  }
}

/** The thumbnail's size: a fifth of the sheet, sharp in a row at three times its point size. */
export const THUMB_W = PATRA_W / 5;
export const THUMB_H = PATRA_H / 5;

function surfaceOf(w: number, h: number) {
  const surface = Skia.Surface.MakeOffscreen(w, h) ?? Skia.Surface.Make(w, h);
  if (!surface) throw new Error("patra: no surface");
  return surface;
}

/** The sheet scaled down to the thumbnail. */
export function thumbnailOf(sheet: SkImage): SkImage {
  const surface = surfaceOf(THUMB_W, THUMB_H);
  // Mitchell cubic: a fifth of the size without the shimmer of a plain sample.
  surface.getCanvas().drawImageRectCubic(sheet, Skia.XYWHRect(0, 0, sheet.width(), sheet.height()), Skia.XYWHRect(0, 0, THUMB_W, THUMB_H), 1 / 3, 1 / 3);
  surface.flush();
  return surface.makeImageSnapshot();
}

/** The day's sheet and its thumbnail as PNG bytes. */
export async function renderPatraBytes(model: PatraModel): Promise<{ sheet: Uint8Array; thumb: Uint8Array }> {
  const [provider, plate, portrait] = await Promise.all([
    loadFonts(),
    image(GHAT_PLATES[model.ghatPlate] ?? null),
    image(keptUri(model.photoUri)),
  ]);
  const surface = surfaceOf(PATRA_W, PATRA_H);
  drawPatra(surface.getCanvas(), model, { fonts: provider, plate, portrait });
  surface.flush();
  const snapshot = surface.makeImageSnapshot();
  return {
    sheet: snapshot.encodeToBytes(ImageFormat.PNG, 100),
    thumb: thumbnailOf(snapshot).encodeToBytes(ImageFormat.PNG, 100),
  };
}

async function keep(file: File, bytes: Uint8Array): Promise<void> {
  if (file.exists) file.delete();
  file.create();
  await file.write(bytes);
}

/** Draw the day's sheet and its thumbnail, keep both in the app's documents and return the sheet's kept name. */
export async function renderPatra(model: PatraModel, day: string): Promise<KeptName> {
  // The web build has no documents folder to keep a sheet in.
  if (Platform.OS === "web") throw new Error("patra: the web build keeps no sheet");
  const { sheet, thumb } = await renderPatraBytes(model);
  new Directory(Paths.document, "patras").create({ intermediates: true, idempotent: true });
  await keep(keptFile(thumbName(day)), thumb);
  await keep(keptFile(sheetName(day)), sheet);
  return sheetName(day);
}
