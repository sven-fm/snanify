import { describe, expect, it } from "vitest";
import { RIVERS } from "@/content/rivers";
import { appRivers } from "@/lib/app-rivers";
import type { LiveSnapshot, WaterState } from "@/lib/riverdata";

const normal = { p10: 100, median: 300, p90: 900 };

function water(slug: string, modelled: boolean): WaterState {
  return {
    slug,
    discharge: modelled
      ? {
          kind: "modelled",
          cumecs: 812,
          modelledFor: "2026-10-27",
          ageDays: 1,
          stale: false,
          percentile: { value: 86, capped: null, band: "full" },
          trend: "rising",
          deltaPct: 4,
          normal,
          series: [{ date: "2026-10-27", cumecs: 812 }],
          month: [
            { date: "2026-10-26", cumecs: 790 },
            { date: "2026-10-27", cumecs: 812 },
          ],
        }
      : { kind: "normal", cumecs: 300, normal, forDate: "2026-10-28" },
    sky: {
      kind: "computed",
      sunrise: "2026-10-28T06:10:00+05:30",
      sunset: "2026-10-28T17:30:00+05:30",
      sunriseTomorrow: "2026-10-29T06:11:00+05:30",
      isDay: false,
    },
    windows: [
      {
        id: "brahma",
        startsAt: "2026-10-28T04:30:00+05:30",
        endsAt: "2026-10-28T05:18:00+05:30",
        open: false,
        onNextDay: false,
      },
    ],
    current: null,
    next: null,
  } as unknown as WaterState;
}

// The snapshot lists the waters in reverse, so the test sees the RIVERS order restored.
const snapshot = {
  generatedAt: "2026-10-28T00:00:00.000Z",
  source: "live",
  floodOk: true,
  weatherOk: true,
  latestModelledFor: "2026-10-27",
  waters: [...RIVERS].reverse().map((r) => water(r.slug, r.slug === RIVERS[0].slug)),
} as unknown as LiveSnapshot;

describe("appRivers", () => {
  const out = appRivers(snapshot);

  it("lists six waters in RIVERS order", () => {
    expect(out.waters.map((w) => w.slug)).toEqual(RIVERS.map((r) => r.slug));
    expect(out.generatedAt).toBe(snapshot.generatedAt);
  });

  it("carries a modelled reading with its percentile, band and the month as its series", () => {
    const r = out.waters[0].reading;
    expect(r).toMatchObject({ kind: "modelled", percentile: 86, band: "full", cumecs: 812, stale: false });
    if (r.kind === "modelled") expect(r.series).toHaveLength(2);
  });

  it("carries a normal reading without a percentile", () => {
    const r = out.waters[1].reading;
    expect(r.kind).toBe("normal");
    expect(r).not.toHaveProperty("percentile");
    expect(r).toEqual({ kind: "normal", cumecs: 300, forDate: "2026-10-28" });
  });

  it("carries sunrise and the windows", () => {
    expect(out.waters[0].sunrise).toBe("2026-10-28T06:10:00+05:30");
    expect(out.waters[0].windows).toEqual([
      { id: "brahma", start: "2026-10-28T04:30:00+05:30", end: "2026-10-28T05:18:00+05:30" },
    ]);
  });
});
