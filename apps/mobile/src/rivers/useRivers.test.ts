import { AppState } from "react-native";
import { act, renderHook } from "@testing-library/react-native";
import type { AppRivers } from "@/lib/app-rivers";
import { REFRESH_MS, useRivers } from "~/rivers/useRivers";
import { useRiversCache } from "~/rivers/store";

const FEED: AppRivers = {
  generatedAt: "2026-10-29T01:00:00.000Z",
  waters: [
    {
      slug: "ganga-haridwar",
      reading: { kind: "normal", cumecs: 500, forDate: "2026-10-29" },
      sunrise: null,
      windows: [],
    },
  ],
};

const flush = () => act(async () => {});
let fetchMock: jest.Mock;

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date("2026-10-29T01:00:00Z"));
  useRiversCache.setState({ feed: null, fetchedAt: 0, live: null, triedAt: 0 });
  fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => FEED });
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe("useRivers", () => {
  it("shares the live feed with an instance mounted later in the window", async () => {
    const a = await renderHook(() => useRivers());
    await flush();
    expect(a.result.current.feed).toEqual(FEED);

    const b = await renderHook(() => useRivers());
    await flush();
    expect(b.result.current.feed).toEqual(FEED);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("fetches again once the window has passed", async () => {
    await renderHook(() => useRivers());
    await flush();
    jest.setSystemTime(Date.now() + REFRESH_MS + 1000);
    await renderHook(() => useRivers());
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not retry inside the window after a failure", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));
    await renderHook(() => useRivers());
    await flush();
    await renderHook(() => useRivers());
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("waits for hydration before fetching", async () => {
    const persist = useRiversCache.persist;
    jest.spyOn(persist, "hasHydrated").mockReturnValue(false);
    let finish: () => void = () => {};
    jest.spyOn(persist, "onFinishHydration").mockImplementation((fn) => {
      finish = () => fn(useRiversCache.getState());
      return () => {};
    });
    await renderHook(() => useRivers());
    await flush();
    expect(fetchMock).not.toHaveBeenCalled();
    finish();
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("removes its hydration listener on unmount", async () => {
    const persist = useRiversCache.persist;
    jest.spyOn(persist, "hasHydrated").mockReturnValue(false);
    const off = jest.fn();
    jest.spyOn(persist, "onFinishHydration").mockReturnValue(off);
    const h = await renderHook(() => useRivers());
    await h.unmount();
    expect(off).toHaveBeenCalledTimes(1);
  });

  it("refreshes on a later foreground after a mount before hydration", async () => {
    const persist = useRiversCache.persist;
    let hydrated = false;
    jest.spyOn(persist, "hasHydrated").mockImplementation(() => hydrated);
    let finish: () => void = () => {};
    const off = jest.fn();
    jest.spyOn(persist, "onFinishHydration").mockImplementation((fn) => {
      finish = () => fn(useRiversCache.getState());
      return off;
    });
    let onChange: (s: string) => void = () => {};
    jest.spyOn(AppState, "addEventListener").mockImplementation(((_: string, fn: (s: string) => void) => {
      onChange = fn;
      return { remove: () => {} };
    }) as never);
    await renderHook(() => useRivers());
    hydrated = true;
    finish();
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(off).toHaveBeenCalledTimes(1);

    jest.setSystemTime(Date.now() + REFRESH_MS + 1000);
    onChange("active");
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
