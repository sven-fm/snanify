import { render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { FONTS } from "~/theme/fonts";
import { leadingShift, Text } from "./Text";

describe("leadingShift", () => {
  it("moves a tight Martel line down by half the difference to its natural height", () => {
    // Martel Sans: 1.824 em. 16 at 21 => (29.18 - 21) / 2.
    expect(leadingShift(FONTS.textBold, 16, 21)).toBe(4.09);
  });

  it("frees Eczar's capitals at the display leading", () => {
    // Eczar: 1.777 em. 34 at 0.95 => (60.42 - 32.3) / 2.
    expect(leadingShift(FONTS.display, 34, 34 * 0.95)).toBe(14.06);
  });

  it("leaves type alone without a known face, a size or a leading", () => {
    expect(leadingShift("System", 16, 21)).toBe(0);
    expect(leadingShift(FONTS.text, 16, undefined)).toBe(0);
    expect(leadingShift(undefined, 16, 21)).toBe(0);
  });
});

describe("Text", () => {
  it("pads the top and gives the space back below, on top of the style's own margins", async () => {
    await render(
      <Text style={{ fontFamily: FONTS.text, fontSize: 14, lineHeight: 20, marginBottom: 6, paddingVertical: 2 }}>Ganga</Text>,
    );
    const flat = StyleSheet.flatten(screen.getByText("Ganga").props.style);
    const shift = leadingShift(FONTS.text, 14, 20);
    expect(flat.paddingTop).toBeCloseTo(2 + shift);
    expect(flat.marginBottom).toBeCloseTo(6 - shift);
  });

  it("gives a tight Devanagari line its marks' room inside the view, at the same place and height", async () => {
    await render(<Text style={{ fontFamily: FONTS.display, fontSize: 30, lineHeight: 30 * 1.22, marginBottom: 4 }}>गंगा</Text>);
    const flat = StyleSheet.flatten(screen.getByText("गंगा").props.style);
    const shift = leadingShift(FONTS.display, 30, 30 * 1.22);
    expect(flat.paddingTop).toBeCloseTo(2 * shift);
    expect(flat.marginTop).toBeCloseTo(-shift);
    expect(flat.marginBottom).toBeCloseTo(4 - shift);
  });

  it("leaves a span inside another Text alone", async () => {
    await render(
      <Text style={{ fontFamily: FONTS.display, fontSize: 34, lineHeight: 32 }}>
        Your <Text style={{ fontFamily: FONTS.display, fontSize: 34, lineHeight: 32, color: "red" }}>Ganga</Text>
      </Text>,
    );
    const flat = StyleSheet.flatten(screen.getByText("Ganga").props.style);
    expect(flat.paddingTop).toBeUndefined();
  });
});
