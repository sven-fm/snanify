/* The photograph for the sheet: the website's window (src/lib/portrait.ts).
   4 : 5, centred across; a photograph taller than that keeps more of its top,
   because in a phone portrait the head sits in the upper third. The window
   starts 30% of the way into the excess. The cut itself is the phone's
   (apps/mobile/src/photo/portrait.ts) or the browser's. */

const ASPECT = 4 / 5;
const TALL_TOP = 0.3;

export type PortraitWindow = { originX: number; originY: number; width: number; height: number };

/** The 4 : 5 window inside a photograph of this size, in whole pixels. */
export function portraitWindow(width: number, height: number): PortraitWindow {
  if (width / height > ASPECT) {
    const w = Math.round(height * ASPECT);
    return { originX: Math.round((width - w) / 2), originY: 0, width: w, height };
  }
  const h = Math.round(width / ASPECT);
  return { originX: 0, originY: Math.round((height - h) * TALL_TOP), width, height: h };
}
