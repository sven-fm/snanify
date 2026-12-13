import { ImageFormat, loadData, Skia, type SkTypeface, type SkTypefaceFontProvider } from "@shopify/react-native-skia";
import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";
import { CARD_H, CARD_W } from "~/panchang/card/layout";
import type { PanchangCardModel } from "~/panchang/card/model";
import { drawCard } from "~/panchang/card/paint";
import { PATRA_FONTS } from "~/patra/sources";

/* ---------------------------------------------------------------------------
   The day's panchang as a PNG on the phone: drawn offscreen at 1080 by 1350
   by the painter beside it, written to the cache folder as
   panchang/<day>-<lang>.png for the share sheet to pick up. A new draw replaces the
   day's file, so a card sent twice carries the second draw's times.
   --------------------------------------------------------------------------- */

let fonts: Promise<SkTypefaceFontProvider> | null = null;

/* The Patra's fonts read once and kept: `loadFonts` in src/patra/render.ts,
   where it is private, under the same family names. */
function loadFonts(): Promise<SkTypefaceFontProvider> {
  fonts ??= (async () => {
    const provider = Skia.TypefaceFontProvider.Make();
    for (const [family, sources] of Object.entries(PATRA_FONTS)) {
      for (const source of sources) {
        const face = await loadData<SkTypeface>(source, (data) => Skia.Typeface.MakeFreeTypeFaceFromData(data));
        if (!face) throw new Error(`panchang card: no typeface for ${family}`);
        provider.registerFont(face, family);
      }
    }
    return provider;
  })().catch((error: unknown) => {
    fonts = null;
    throw error;
  });
  return fonts;
}

/** The day's card as PNG bytes. */
export async function renderCardBytes(model: PanchangCardModel): Promise<Uint8Array> {
  const provider = await loadFonts();
  const surface = Skia.Surface.MakeOffscreen(CARD_W, CARD_H) ?? Skia.Surface.Make(CARD_W, CARD_H);
  if (!surface) throw new Error("panchang card: no surface");
  drawCard(surface.getCanvas(), model, provider);
  surface.flush();
  return surface.makeImageSnapshot().encodeToBytes(ImageFormat.PNG, 100);
}

/** Draw the day's card into the cache folder and return the file's uri. */
export async function renderCardFile(model: PanchangCardModel): Promise<string> {
  if (Platform.OS === "web") throw new Error("panchang card: the web build keeps no file");
  const bytes = await renderCardBytes(model);
  const folder = new Directory(Paths.cache, "panchang");
  folder.create({ intermediates: true, idempotent: true });
  const file = new File(folder, `${model.day}-${model.lang}.png`);
  if (file.exists) file.delete();
  file.create();
  await file.write(bytes);
  return file.uri;
}
