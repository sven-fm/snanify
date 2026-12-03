/**
 * @jest-environment @shopify/react-native-skia/jestEnv.js
 */
import { Skia } from "@shopify/react-native-skia";
import { PATRA_H, PATRA_W } from "~/patra/layout";
import { THUMB_H, THUMB_W, thumbnailOf } from "~/patra/render";

jest.mock("expo-file-system", () => require("~/test/files").fakeFileSystem());
jest.mock("~/patra/sources", () => ({ GHAT_PLATES: {}, PATRA_FONTS: {} }));

/* The Patras tab shows a thumbnail kept beside each sheet, a fifth of its size. */

describe("the thumbnail", () => {
  it("is 216 by 384, the sheet scaled whole", () => {
    expect([THUMB_W, THUMB_H]).toEqual([216, 384]);
    const surface = Skia.Surface.Make(PATRA_W, PATRA_H)!;
    const paint = Skia.Paint();
    paint.setColor(Skia.Color("#12110e"));
    // The lower half inked: the thumbnail keeps it in its own lower half.
    surface.getCanvas().drawRect(Skia.XYWHRect(0, PATRA_H / 2, PATRA_W, PATRA_H / 2), paint);
    surface.flush();
    const thumb = thumbnailOf(surface.makeImageSnapshot());
    expect([thumb.width(), thumb.height()]).toEqual([216, 384]);
    const px = (y: number) => Array.from(thumb.readPixels(108, y, { width: 1, height: 1, alphaType: 1, colorType: 4 }) as Uint8Array).slice(0, 3);
    expect(px(300)).toEqual([0x12, 0x11, 0x0e]);
    expect(px(50)).not.toEqual([0x12, 0x11, 0x0e]);
  });
});
