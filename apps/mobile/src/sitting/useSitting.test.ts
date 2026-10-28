import { AppState } from "react-native";
import { act, renderHook } from "@testing-library/react-native";
import { SITTING } from "@/shared/app";
import { useSitting, type SittingToday } from "~/sitting/useSitting";
import { usePatras } from "~/store/patras";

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
    expect(result.current.entry?.water).toBe("ganga-haridwar");
    // The tithi is kept in both languages, so a Hindi sheet prints a Hindi tithi.
    expect(result.current.entry?.tithi.en).toMatch(/\S/);
    expect(result.current.entry?.tithi.hi).toMatch(/[\u0900-\u097F]/);
    await ticks(SITTING.mark);
    expect(result.current.state.phase).toBe("done");
    expect(usePatras.getState().entries).toHaveLength(1);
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
});
