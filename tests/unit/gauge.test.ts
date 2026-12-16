import { describe, expect, it } from "vitest";
import { gaugeModel } from "@/lib/gauge";
import { bandFor } from "@/lib/riverdata";
import { flowContent, rankWords, rankedFigure } from "@/content/flow";

describe("gaugeModel", () => {
  it("cuts the strip at the band edges", () => {
    expect(gaugeModel(50).segments.map((s) => [s.from, s.to])).toEqual([
      [0, 0.1],
      [0.1, 0.3],
      [0.3, 0.7],
      [0.7, 0.9],
      [0.9, 1],
    ]);
  });
  it("puts today at its percentile and names the band", () => {
    expect(gaugeModel(86)).toMatchObject({ dot: 0.86, band: "full" });
    expect(gaugeModel(0).dot).toBe(0);
    expect(gaugeModel(100).dot).toBe(1);
  });
  it("clamps out-of-range percentiles", () => {
    expect(gaugeModel(-5).dot).toBe(0);
    expect(gaugeModel(140).dot).toBe(1);
  });
  it("agrees with bandFor", () => {
    for (const p of [0, 9.9, 10, 29, 30, 69, 70, 89, 90, 100]) {
      expect(gaugeModel(p).band).toBe(bandFor(p));
    }
  });
  it("shows no dot when the feed is quiet", () => {
    expect(gaugeModel(null)).toMatchObject({ dot: null, band: null });
    expect(gaugeModel(null).segments).toHaveLength(5);
  });
});

describe("plain river words", () => {
  it("says 'for this time of year' in every English plain line", () => {
    for (const line of Object.values(flowContent.en.plain)) expect(line).toMatch(/for this time of year\.$/);
    expect(flowContent.en.plain.full).toBe("Higher than usual for this time of year.");
  });
  it("has a Hindi line for every band", () => {
    expect(Object.keys(flowContent.hi.plain)).toEqual(Object.keys(flowContent.en.plain));
    for (const line of Object.values(flowContent.hi.plain)) expect(line).toMatch(/^साल के इस समय के हिसाब से .*।$/);
  });
});

describe("the rank in words", () => {
  it("says the larger share, higher from the 50th percentile up and lower under it", () => {
    expect(rankWords(95, "en")).toBe("Higher than on 95% of days at this time of year since 1997");
    expect(rankWords(5, "en")).toBe("Lower than on 95% of days at this time of year since 1997");
    expect(rankWords(50, "en", "short")).toBe("higher than on 50% of days this time of year");
    expect(rankWords(49.4, "en", "short")).toBe("lower than on 51% of days this time of year");
    expect(rankWords(86, "en", "cell")).toBe("Higher than on 86% of days");
  });

  it("speaks Hindi as Hindi", () => {
    expect(rankWords(95, "hi")).toBe("1997 से अब तक, साल के इस समय के 95% दिनों से ज़्यादा");
    expect(rankWords(5, "hi", "short")).toBe("साल के इस समय के 95% दिनों से कम");
    expect(rankWords(86, "hi", "cell")).toBe("86% दिनों से ज़्यादा");
  });

  it("joins the figure in the short form, and never says percentile", () => {
    expect(rankedFigure("384 m³/s", 95, "en")).toBe("384 m³/s, higher than on 95% of days this time of year");
    for (const lang of ["en", "hi"] as const)
      for (const form of ["long", "short", "cell"] as const)
        for (const p of [5, 30, 50, 70, 95]) expect(rankWords(p, lang, form)).not.toMatch(/percentile|प्रतिशतक/i);
  });
});
