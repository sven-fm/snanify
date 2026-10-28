import { ImageFormat, loadData, Skia, type SkImage, type SkTypeface } from "@shopify/react-native-skia";
import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";
import type { PatraModel } from "~/patra/model";
import { PATRA_H, PATRA_W } from "~/patra/layout";
import { drawPatra } from "~/patra/paint";
import { GHAT_PLATES, PATRA_FONTS } from "~/patra/sources";

/* ---------------------------------------------------------------------------
   The memento as a PNG on the phone: drawn offscreen at 1080 by 1920 by the
   same painter the screen uses, written to documents/patras/<day>.png.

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

/** The day's sheet as PNG bytes. */
export async function renderPatraBytes(model: PatraModel): Promise<Uint8Array> {
  const [provider, plate, portrait] = await Promise.all([
    loadFonts(),
    image(GHAT_PLATES[model.ghatPlate] ?? null),
    image(model.photoUri),
  ]);
  const surface = Skia.Surface.MakeOffscreen(PATRA_W, PATRA_H) ?? Skia.Surface.Make(PATRA_W, PATRA_H);
  if (!surface) throw new Error("patra: no surface");
  drawPatra(surface.getCanvas(), model, { fonts: provider, plate, portrait });
  surface.flush();
  return surface.makeImageSnapshot().encodeToBytes(ImageFormat.PNG, 100);
}

/** The file a day's sheet is kept in. */
export function patraFile(day: string): File {
  return new File(Paths.document, "patras", `${day}.png`);
}

/** Draw the day's sheet, keep it in the app's documents and return its uri. */
export async function renderPatra(model: PatraModel, day: string): Promise<string> {
  // The web build has no documents folder to keep a sheet in.
  if (Platform.OS === "web") throw new Error("patra: the web build keeps no sheet");
  const bytes = await renderPatraBytes(model);
  new Directory(Paths.document, "patras").create({ intermediates: true, idempotent: true });
  const file = patraFile(day);
  if (file.exists) file.delete();
  file.create();
  await file.write(bytes);
  return file.uri;
}
