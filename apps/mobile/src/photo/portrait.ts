import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";

/* The photograph for the sheet: the website's window (src/lib/portrait.ts),
   cut on the phone. 4 : 5, centred across; a photograph taller than that
   keeps more of its top, because in a phone portrait the head sits in the
   upper third. The window starts 30% of the way into the excess. */

const ASPECT = 4 / 5;
const TALL_TOP = 0.3;
/** Wide enough for the sheet at three times its point size. */
const OUT_WIDTH = 960;

export type Window = { originX: number; originY: number; width: number; height: number };

/** The 4 : 5 window inside a photograph of this size, in whole pixels. */
export function portraitWindow(width: number, height: number): Window {
  if (width / height > ASPECT) {
    const w = Math.round(height * ASPECT);
    return { originX: Math.round((width - w) / 2), originY: 0, width: w, height };
  }
  const h = Math.round(width / ASPECT);
  return { originX: 0, originY: Math.round((height - h) * TALL_TOP), width, height: h };
}

/** Cut the window, size it for the sheet and keep it in the app's documents. Returns the kept file's uri. */
export async function cropPortrait(uri: string): Promise<string> {
  const source = await ImageManipulator.manipulate(uri).renderAsync();
  const window = portraitWindow(source.width, source.height);
  const cut = await ImageManipulator.manipulate(uri)
    .crop(window)
    .resize({ width: Math.min(OUT_WIDTH, window.width) })
    .renderAsync();
  const saved = await cut.saveAsync({ format: SaveFormat.JPEG, compress: 0.82 });
  // On the web the result is already a blob the page holds; there is no documents folder.
  if (Platform.OS === "web") return saved.uri;
  const kept = new File(Paths.document, `portrait-${Date.now()}.jpg`);
  new File(saved.uri).move(kept);
  return kept.uri;
}

/** Remove a portrait this app kept, when another replaces it or it is removed. */
export function forgetPortrait(uri: string | null): void {
  if (!uri || Platform.OS === "web" || !uri.startsWith(Paths.document.uri)) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // A file already gone is the outcome wanted.
  }
}
