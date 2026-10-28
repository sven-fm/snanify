import { fireEvent, render, screen } from "@testing-library/react-native";
import { Press } from "~/kit/Press";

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
});
