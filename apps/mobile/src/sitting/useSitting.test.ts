import { AppState } from "react-native";
import { act, renderHook } from "@testing-library/react-native";
import { SITTING } from "@/shared/app";
import { useSitting, type SittingToday } from "~/sitting/useSitting";
import { renderPatra } from "~/patra/render";
import { usePatras } from "~/store/patras";
import { useProfile } from "~/store/profile";

// The sheet is drawn by Skia, which has no native side under Jest; the hook only has to hand it over.
jest.mock("~/patra/render", () => ({ renderPatra: jest.fn() }));
const render = renderPatra as jest.MockedFunction<typeof renderPatra>;

// The day's occasion comes from the reminders' dates; here it is a fixed answer, and the test counts the calls.
jest.mock("~/reminders/plan", () => ({ occasionToday: jest.fn(() => null) }));
const occasionToday = (jest.requireMock("~/reminders/plan") as { occasionToday: jest.Mock }).occasionToday;

const TODAY: SittingToday = {
  water: "ganga-haridwar",
  reading: { kind: "normal", cumecs: 1000, forDate: "2026-10-29" },
};

/** n seconds of the sitting's one-second clock. */
const ticks = (n: number) => act(() => jest.advanceTimersByTime(n * 1000));

async function mount() {
  return renderHook(() => useSitting(TODAY));
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date("2026-10-29T01:00:00Z"));
  usePatras.setState({ entries: [] });
  useProfile.setState({ names: ["Rekha Sharma"], prayerId: "sapta-nadi", sankalp: "My own words" });
  render.mockReset();
  occasionToday.mockReset();
  occasionToday.mockReturnValue(null);
  render.mockResolvedValue("file:///documents/patras/2026-10-28.png");
  // The clock runs only while the app is in front.
  Object.defineProperty(AppState, "currentState", { value: "active", configurable: true });
});

afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
});

describe("useSitting", () => {
  it("opens on the reading and moves to the breath after fifteen ticks", async () => {
    const { result } = await mount();
    expect(result.current.state.phase).toBe("reading");
    await ticks(SITTING.reading - 1);
    expect(result.current.state.phase).toBe("reading");
    await ticks(1);
    expect(result.current.state.phase).toBe("breath");
  });

  it("leaves the reading early on next", async () => {
    const { result } = await mount();
    await act(() => result.current.next());
    expect(result.current.state.phase).toBe("breath");
  });

  it("completes the hold after eleven ticks held", async () => {
    const { result } = await mount();
    await act(() => result.current.next());
    await act(() => result.current.next());
    expect(result.current.state.phase).toBe("hold");
    await act(() => result.current.holdStart());
    await ticks(SITTING.hold - 1);
    expect(result.current.state.phase).toBe("hold");
    expect(result.current.state.held).toBe(SITTING.hold - 1);
    await ticks(1);
    expect(result.current.state.phase).toBe("stillness");
  });

  it("stops the hold when the thumb lifts at five, and waits for the thumb", async () => {
    const { result } = await mount();
    await act(() => result.current.next());
    await act(() => result.current.next());
    await act(() => result.current.holdStart());
    await ticks(5);
    expect(result.current.state.held).toBe(5);
    await act(() => result.current.holdEnd());
    await ticks(30);
    expect(result.current.state.phase).toBe("hold");
    expect(result.current.state.held).toBe(0);
  });

  it("records the morning as the mark begins, once", async () => {
    const { result } = await mount();
    await act(() => result.current.next());
    await act(() => result.current.next());
    await act(() => result.current.holdStart());
    await ticks(SITTING.hold);
    await act(() => result.current.holdEnd());
    await act(() => result.current.next());
    expect(result.current.state.phase).toBe("mark");
    expect(usePatras.getState().entries).toHaveLength(1);
    expect(usePatras.getState().entries[0].sankalp).toBe("My own words");
    expect(result.current.entry?.water).toBe("ganga-haridwar");
    // The tithi is kept in both languages, so a Hindi sheet prints a Hindi tithi.
    // With its paksha, as the website's Patra prints it: "Shukla Chaturdashi".
    expect(result.current.entry?.tithi.en).toMatch(/^(Shukla|Krishna) \S/);
    expect(result.current.entry?.tithi.hi).toMatch(/^(\u0936\u0941\u0915\u094D\u0932|\u0915\u0943\u0937\u094D\u0923) [\u0900-\u097F]/);
    await ticks(SITTING.mark);
    expect(result.current.state.phase).toBe("done");
    expect(usePatras.getState().entries).toHaveLength(1);
  });

  it("records the occasion worked out at open, and the mark works nothing out", async () => {
    occasionToday.mockReturnValue({ en: "Kartik Purnima", hi: "कार्तिक पूर्णिमा" });
    const { result } = await mount();
    await ticks(0);
    expect(occasionToday).toHaveBeenCalledTimes(1);
    expect(occasionToday.mock.calls[0][0]).toBe("ganga-haridwar");
    await act(() => result.current.next());
    await act(() => result.current.next());
    await act(() => result.current.holdStart());
    await ticks(SITTING.hold);
    await act(() => result.current.holdEnd());
    await act(() => result.current.next());
    expect(result.current.state.phase).toBe("mark");
    expect(result.current.entry?.occasion).toEqual({ en: "Kartik Purnima", hi: "कार्तिक पूर्णिमा" });
    expect(occasionToday).toHaveBeenCalledTimes(1);
  });

  it("holds the clock while the app is away", async () => {
    Object.defineProperty(AppState, "currentState", { value: "background", configurable: true });
    const { result } = await mount();
    await ticks(SITTING.reading + 5);
    expect(result.current.state.phase).toBe("reading");
    expect(result.current.state.into).toBe(0);
  });

  it("records nothing when the person leaves during the breath", async () => {
    const { result } = await mount();
    await act(() => result.current.next());
    expect(result.current.state.phase).toBe("breath");
    await act(() => result.current.leave());
    await ticks(SITTING.breath + SITTING.hold + SITTING.stillness + SITTING.mark + 10);
    expect(result.current.state.phase).toBe("breath");
    expect(usePatras.getState().entries).toHaveLength(0);
  });

  async function toTheMark() {
    const hook = await mount();
    await act(() => hook.result.current.next());
    await act(() => hook.result.current.next());
    await act(() => hook.result.current.holdStart());
    await ticks(SITTING.hold);
    await act(() => hook.result.current.holdEnd());
    await act(() => hook.result.current.next());
    return hook;
  }

  it("draws the new morning's sheet once and keeps its image on the entry", async () => {
    const { result } = await toTheMark();
    expect(result.current.state.phase).toBe("mark");
    await act(async () => {});
    expect(render).toHaveBeenCalledTimes(1);
    const [model, day] = render.mock.calls[0];
    expect(day).toBe(usePatras.getState().entries[0].day);
    expect(model.names).toEqual(["Rekha Sharma"]);
    expect(JSON.stringify(model)).not.toContain("My own words");
    expect(usePatras.getState().entries[0].imageUri).toBe("file:///documents/patras/2026-10-28.png");
  });

  it("finishes the sitting without an image when the drawing fails", async () => {
    render.mockRejectedValue(new Error("no surface"));
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const { result } = await toTheMark();
    await act(async () => {});
    expect(usePatras.getState().entries[0].imageUri).toBeNull();
    expect(warn).toHaveBeenCalled();
    await ticks(SITTING.mark);
    expect(result.current.state.phase).toBe("done");
    warn.mockRestore();
  });

  it("draws nothing for a second sitting the same day", async () => {
    await toTheMark();
    await act(async () => {});
    const second = await toTheMark();
    await act(async () => {});
    expect(second.result.current.entry).not.toBeNull();
    expect(render).toHaveBeenCalledTimes(1);
  });
});
