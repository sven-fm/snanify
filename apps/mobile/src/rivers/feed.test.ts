import type { AppRivers } from "@/lib/app-rivers";
import { seasonalNormal } from "@/shared/app";
import { readingWords } from "~/copy/snan";
import { fetchFeed, readingFor } from "~/rivers/feed";

const TODAY = "2026-10-29";
/** The phone's clock in these tests: five hours after the live feed was made. */
const NOW = new Date("2026-10-29T06:00:00.000Z");

function feedAt(generatedAt: string, cumecs: number): AppRivers {
  return {
    generatedAt,
    waters: [
      {
        slug: "ganga-haridwar",
        reading: {
          kind: "modelled",
          cumecs,
          modelledFor: generatedAt.slice(0, 10),
          stale: false,
          percentile: 62,
          band: "usual",
          series: [{ date: generatedAt.slice(0, 10), cumecs }],
        },
        sunrise: null,
        windows: [],
      },
    ],
  };
}

describe("readingFor", () => {
  const live = feedAt("2026-10-29T01:00:00.000Z", 812);
  const old = feedAt("2026-10-25T01:00:00.000Z", 640);

  it("uses the live feed first, online", () => {
    const r = readingFor(live, old, "ganga-haridwar", TODAY, NOW);
    expect(r.offline).toBe(false);
    expect(r.asOf).toBe(live.generatedAt);
    expect(r.reading).toMatchObject({ kind: "modelled", cumecs: 812, percentile: 62 });
  });

  it("falls to the cache offline, with the cache's own date", () => {
    const r = readingFor(null, old, "ganga-haridwar", TODAY, NOW);
    expect(r.offline).toBe(true);
    expect(r.asOf).toBe(old.generatedAt);
    expect(r.reading).toMatchObject({ kind: "modelled", cumecs: 640, stale: true });
  });

  it("dates the server's stale figure, as offline", () => {
    const stale = feedAt("2026-10-29T01:00:00.000Z", 812);
    stale.waters[0].reading = { ...stale.waters[0].reading, stale: true } as typeof stale.waters[0]["reading"];
    const r = readingFor(stale, old, "ganga-haridwar", TODAY, NOW);
    expect(r.offline).toBe(true);
    expect(r.asOf).toBe(stale.generatedAt);
    expect(r.reading).toMatchObject({ kind: "modelled", cumecs: 812, stale: true });
  });

  it("dates a live feed made more than a day ago, as offline", () => {
    const r = readingFor(live, old, "ganga-haridwar", TODAY, new Date("2026-10-30T01:00:01.000Z"));
    expect(r.offline).toBe(true);
    expect(r.reading).toMatchObject({ cumecs: 812, stale: true });
    // A day to the minute is still fresh.
    expect(readingFor(live, old, "ganga-haridwar", TODAY, new Date("2026-10-30T01:00:00.000Z")).offline).toBe(false);
  });

  it("gives the Snan tab and the sitting a dated figure line for an old feed", () => {
    const r = readingFor(live, old, "ganga-haridwar", TODAY, new Date("2026-10-31T06:00:00.000Z"));
    const names = { river: "Ganga", city: "Haridwar" };
    expect(readingWords(r.reading, names, "en", r.offline).figure).toMatch(/, figure for 29 Oct$/);
    expect(readingWords(r.reading, names, "hi", r.offline).figure).toMatch(/का आँकड़ा$/);
  });

  it("keeps a fresh live figure undated", () => {
    expect(readingFor(live, old, "ganga-haridwar", TODAY, NOW).reading).toMatchObject({ stale: false });
  });

  it("falls to the usual flow for the week when nothing has arrived, with no percentile", () => {
    const r = readingFor(null, null, "ganga-haridwar", TODAY, NOW);
    expect(r.offline).toBe(true);
    expect(r.reading.kind).toBe("normal");
    expect(r.reading).toEqual({
      kind: "normal",
      cumecs: seasonalNormal("ganga-haridwar", TODAY).median,
      forDate: TODAY,
    });
    expect("percentile" in r.reading).toBe(false);
  });

  it("uses the usual flow for a water the feed and the cache both lack", () => {
    const r = readingFor(live, old, "shipra-ujjain", TODAY, NOW);
    expect(r.reading.kind).toBe("normal");
    expect(r.offline).toBe(true);
  });
});

describe("fetchFeed", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it("resolves null when the network is down", async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new Error("offline")) as unknown as typeof fetch;
    await expect(fetchFeed()).resolves.toBeNull();
  });

  it("resolves null on a bad status or a malformed body", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: false }) as unknown as typeof fetch;
    await expect(fetchFeed()).resolves.toBeNull();
    globalThis.fetch = jest
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({ nope: 1 }) }) as unknown as typeof fetch;
    await expect(fetchFeed()).resolves.toBeNull();
  });

  it("returns the feed when it arrives whole", async () => {
    const live = feedAt("2026-10-29T01:00:00.000Z", 812);
    globalThis.fetch = jest
      .fn()
      .mockResolvedValue({ ok: true, json: async () => live }) as unknown as typeof fetch;
    await expect(fetchFeed()).resolves.toEqual(live);
  });
});

describe("fetchFeed validation", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it("drops malformed waters and keeps the good ones", async () => {
    const good = feedAt("2026-10-29T01:00:00.000Z", 812).waters[0];
    const body = {
      generatedAt: "2026-10-29T01:00:00.000Z",
      waters: [good, null, { slug: 5, reading: { kind: "normal" } }, { slug: "x", reading: { kind: "odd" } }, { slug: "y" }, { ...good, slug: "z", windows: "no" }],
    };
    globalThis.fetch = jest
      .fn()
      .mockResolvedValue({ ok: true, json: async () => body }) as unknown as typeof fetch;
    const feed = await fetchFeed();
    expect(feed?.waters).toEqual([good]);
  });
});
