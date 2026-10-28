import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { getAnimatedStyle } from "react-native-reanimated";
import { SITTING } from "@/shared/app";
import { Hold } from "~/sitting/Hold";

// Typed from Reanimated's web stub (no arguments); under Jest it is the native helper that reads a component.
const animatedStyle = getAnimatedStyle as unknown as (node: unknown) => { width?: unknown };

// The fill is hidden from screen readers (the words under it say the same), so the query includes hidden elements.
const fillWidth = () => animatedStyle(screen.getByTestId("hold-fill", { includeHiddenElements: true })).width;
const settle = (ms = 0) => act(() => jest.advanceTimersByTime(ms));
const pct = (held: number) => `${Number(((held / SITTING.hold) * 100).toFixed(2))}%`;

const props = { names: ["Asha", "Ravi"], sankalp: "May my family be well.", onHoldStart: () => {}, onHoldEnd: () => {} };

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
});

describe("Hold", () => {
  it("shows the names and the person's own words", async () => {
    await render(<Hold {...props} held={0} />);
    expect(screen.getByText("Asha, Ravi")).toBeTruthy();
    expect(screen.getByText("May my family be well.")).toBeTruthy();
  });

  it("fills to held / SITTING.hold while the thumb is down", async () => {
    const { rerender } = await render(<Hold {...props} held={0} />);
    await settle();
    expect(fillWidth()).toBe("0%");

    await fireEvent(screen.getByTestId("hold-press"), "pressIn");
    await rerender(<Hold {...props} held={5} />);
    await settle();
    expect(fillWidth()).toBe(pct(5));

    await rerender(<Hold {...props} held={8} />);
    await settle();
    expect(fillWidth()).toBe(pct(8));
  });

  it("drains when the thumb lifts", async () => {
    const onHoldEnd = jest.fn();
    const { rerender } = await render(<Hold {...props} onHoldEnd={onHoldEnd} held={0} />);
    await fireEvent(screen.getByTestId("hold-press"), "pressIn");
    await rerender(<Hold {...props} onHoldEnd={onHoldEnd} held={5} />);
    await fireEvent(screen.getByTestId("hold-press"), "pressOut");
    await settle(500);
    expect(onHoldEnd).toHaveBeenCalledTimes(1);
    expect(fillWidth()).toBe("0%");
  });
});
