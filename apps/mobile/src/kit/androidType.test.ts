import { androidType, spToDp } from "~/kit/androidType";
import { FONTS } from "~/theme/fonts";

describe("androidType", () => {
  it("follows Android's font scale curve", () => {
    expect(spToDp(10, 1.3, 36)).toBeCloseTo(13);
    expect(spToDp(26, 1.3, 36)).toBeCloseTo(27.6);
    expect(spToDp(13, 2, 36)).toBeCloseTo(25);
    expect(spToDp(26, 1.3, 33)).toBeCloseTo(33.8);
    expect(spToDp(26, 1, 36)).toBe(26);
  });

  it("keeps a line in step with its font, capped", () => {
    // At 2.0 the day name in the week's squares stays as at 1.3.
    const at2 = androidType({ fontFamily: FONTS.text, fontSize: 10, lineHeight: 13 }, 2, 1.3, 36, false);
    const at13 = androidType({ fontFamily: FONTS.text, fontSize: 10, lineHeight: 13 }, 1.3, 1.3, 36, false);
    expect(at2).toEqual(at13);
    expect(at2.lineHeight).toBeCloseTo(16.9);
    expect(androidType({ fontFamily: FONTS.text, fontSize: 15, lineHeight: 21 }, 1, 1.3, 36, false)).toEqual({});
  });

  it("gives a tight Devanagari line room for its marks and keeps its height", () => {
    const s = androidType({ fontFamily: FONTS.display, fontSize: 34, lineHeight: 41.48 }, 1, 1.3, 36, true);
    expect(s.paddingTop).toBeGreaterThan(9);
    expect((s.paddingTop as number) + (s.marginTop as number)).toBe(0);
    expect((s.paddingBottom as number) + (s.marginBottom as number)).toBe(0);
    expect(androidType({ fontFamily: FONTS.display, fontSize: 34, lineHeight: 41.48 }, 1, 1.3, 36, false)).toEqual({});
  });
});
