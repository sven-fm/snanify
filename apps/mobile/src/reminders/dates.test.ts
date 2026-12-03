import AsyncStorage from "@react-native-async-storage/async-storage";
import { resolveOccasion } from "@/lib/occasions";
import { OCCASIONS, type ResolvedDate } from "@/shared/app";
import { CARD_DAYS, datedOccasions, useOccasionDates } from "~/reminders/dates";
import { nextOccasion } from "~/reminders/next";

// The real resolver, counted.
jest.mock("@/lib/occasions", () => {
  const actual = jest.requireActual("@/lib/occasions");
  return { ...actual, resolveOccasion: jest.fn(actual.resolveOccasion) };
});
const resolver = resolveOccasion as jest.MockedFunction<typeof resolveOccasion>;

const TORONTO = { lat: 43.65, lon: -79.38 };
// 14:30 in India on 28 October 2026.
const NOW = new Date("2026-10-28T09:00:00Z");
const KEY = `2026-10-28|ganga-haridwar|${CARD_DAYS}`;

beforeEach(() => {
  useOccasionDates.setState({ entries: {} });
  resolver.mockClear();
});

describe("datedOccasions", () => {
  it("reads the dates kept for today without working anything out", () => {
    const kept: ResolvedDate[] = [{ slug: "kartik-purnima-2026", ghat: "ganga-haridwar", kind: "day", date: "2026-11-24" }];
    useOccasionDates.setState({ entries: { [KEY]: kept } });
    const next = nextOccasion({ water: "ganga-haridwar", place: TORONTO, timeZone: "America/Toronto", lang: "en", now: NOW });
    expect(resolver).not.toHaveBeenCalled();
    expect(next?.name).toBe("Kartik Purnima");
  });

  it("works out a cold day over the card's window once, keeps it on the phone, and cuts the plan's from it", async () => {
    const dates = datedOccasions("ganga-haridwar", NOW, 32);
    // Only the occasions whose months can touch the window are worked out.
    expect(resolver.mock.calls.length).toBeGreaterThan(0);
    expect(resolver.mock.calls.length).toBeLessThan(OCCASIONS.length);
    expect(resolver.mock.calls.every(([, from, to]) => from === "2026-10-27" && to === "2027-02-24")).toBe(true);
    expect(dates.every((d) => d.resolved.date <= "2026-11-28" && (d.resolved.to ?? d.resolved.date) >= "2026-10-27")).toBe(true);
    expect(dates.some((d) => d.occasion.slug === "kartik-purnima-2026" && d.resolved.date === "2026-11-24")).toBe(true);

    resolver.mockClear();
    datedOccasions("ganga-haridwar", NOW, 32);
    // The card asks next: the same kept window, nothing worked out twice.
    const card = datedOccasions("ganga-haridwar", NOW);
    expect(resolver).not.toHaveBeenCalled();
    expect(card.length).toBeGreaterThan(dates.length);
    const saved = JSON.parse((await AsyncStorage.getItem("snanify.occasion-dates")) ?? "{}");
    expect(Object.keys(saved.state.entries)).toEqual([KEY]);
  });

  it("drops the days in India that have passed", () => {
    useOccasionDates.setState({ entries: { "2026-10-27|ganga-haridwar|32": [] } });
    useOccasionDates.getState().put("2026-10-28|ganga-haridwar|32", []);
    expect(Object.keys(useOccasionDates.getState().entries)).toEqual(["2026-10-28|ganga-haridwar|32"]);
  });
});
