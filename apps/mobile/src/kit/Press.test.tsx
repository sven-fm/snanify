import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { getAnimatedStyle } from "react-native-reanimated";

// Typed from Reanimated's web stub (no arguments); under Jest it is the native helper that reads a component.
const animatedStyle = getAnimatedStyle as unknown as (node: unknown) => { transform?: unknown; opacity?: unknown };
import { Press } from "~/kit/Press";

/** The face's translation and the walls' opacity, as drawn now. */
function sunkState() {
  const face = animatedStyle(screen.getByTestId("press-face"));
  const wall = animatedStyle(screen.getByTestId("press-walls"));
  return { transform: face.transform, wall: wall.opacity };
}

const RAISED = { transform: [{ translateX: 0 }, { translateY: 0 }], wall: 1 };
const SUNK = { transform: [{ translateX: 3 }, { translateY: 3 }], wall: 0 };

describe("Press", () => {
  it("fires onPress once on a press", async () => {
    const onPress = jest.fn();
    await render(<Press label="Begin" onPress={onPress} />);
    await fireEvent.press(screen.getByRole("button", { name: /Begin/ }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does nothing when disabled", async () => {
    const onPress = jest.fn();
    await render(<Press label="Begin" onPress={onPress} disabled />);
    await fireEvent.press(screen.getByRole("button", { name: /Begin/ }));
    expect(onPress).not.toHaveBeenCalled();
  });

  describe("a choice", () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => {
      jest.runOnlyPendingTimers();
      jest.useRealTimers();
    });

    const settle = () => act(() => jest.advanceTimersByTime(500));

    it("sinks when chosen and rises when another is chosen", async () => {
      const { rerender } = await render(<Press label="Ganga" variant="choice" onPress={() => {}} />);
      await settle();
      expect(sunkState()).toEqual(RAISED);

      await rerender(<Press label="Ganga" variant="choice" chosen onPress={() => {}} />);
      await settle();
      expect(sunkState()).toEqual(SUNK);

      await rerender(<Press label="Ganga" variant="choice" chosen={false} onPress={() => {}} />);
      await settle();
      expect(sunkState()).toEqual(RAISED);
    });
  });
});
