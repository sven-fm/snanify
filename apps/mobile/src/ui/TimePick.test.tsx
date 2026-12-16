import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { TimePick } from "~/ui/TimePick";

let pickerProps: { onChange: (e: { type: string }, at?: Date) => void; is24Hour?: boolean; locale?: string } | null = null;
jest.mock("@react-native-community/datetimepicker", () => ({
  __esModule: true,
  default: (props: typeof pickerProps) => ((pickerProps = props), null),
}));

const tick = (h: number, m: number) => act(() => pickerProps!.onChange({ type: "set" }, new Date(2000, 0, 1, h, m)));

describe("TimePick on iOS", () => {
  it("holds the wheel in the picker and commits once, on Done", async () => {
    const onChange = jest.fn();
    const onClose = jest.fn();
    await render(<TimePick value={{ hour: 5, minute: 30 }} onChange={onChange} onClose={onClose} />);
    await tick(5, 35);
    await tick(5, 40);
    await tick(6, 10);
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole("button", { name: "Done" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ hour: 6, minute: 10 });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows the twelve-hour clock whatever the phone's own setting", async () => {
    await render(<TimePick value={{ hour: 17, minute: 30 }} onChange={jest.fn()} onClose={jest.fn()} />);
    expect(pickerProps!.is24Hour).toBe(false);
    expect(pickerProps!.locale).toBe("en_US_POSIX");
  });
});
