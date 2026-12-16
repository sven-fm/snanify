import { flowContent } from "@/shared/app";
import { rankCell, waterWord } from "~/copy/rivers";
import { readingWords } from "~/copy/snan";

const modelled = {
  kind: "modelled" as const,
  cumecs: 900,
  modelledFor: "2026-10-29",
  stale: false,
  percentile: 86,
  band: "full" as const,
  series: [],
};

describe("waterWord", () => {
  it("gives today's word while the feed holds today's figure", () => {
    expect(waterWord({ reading: modelled, asOf: "2026-10-29", offline: false }, "en")).toEqual({ text: "High", today: true });
    expect(waterWord({ reading: modelled, asOf: "2026-10-29", offline: false }, "hi")).toEqual({ text: "ज़्यादा", today: true });
  });

  it("gives the usual-flow line for a kept figure or a seasonal median, never a word for today", () => {
    const usual = { text: flowContent.en.stateMedian, today: false };
    expect(waterWord({ reading: modelled, asOf: "2026-10-20", offline: true }, "en")).toEqual(usual);
    expect(waterWord({ reading: { kind: "normal", cumecs: 40, forDate: "2026-10-29" }, asOf: "2026-10-29", offline: true }, "en")).toEqual(usual);
  });
});

describe("rankCell", () => {
  it("says the rank as a plain share of days, the larger share always", () => {
    expect(rankCell(4, "hi")).toBe("96% दिनों से कम");
    expect(rankCell(86, "en")).toBe("Higher than on 86% of days");
    expect(rankCell(5, "en")).toBe("Lower than on 95% of days");
  });
});

describe("waterWord on a stale figure", () => {
  it("gives the plain word with no today dot when the feed's figure is stale", () => {
    const stale = { ...modelled, stale: true };
    expect(waterWord({ reading: stale, asOf: "2026-10-29", offline: false }, "en")).toEqual({ text: "High", today: false });
  });
});

describe("readingWords' rank line", () => {
  it("says the rank as a plain share of days, in either edition", () => {
    const names = { river: "गंगा", city: "हरिद्वार" };
    expect(readingWords({ ...modelled, percentile: 4 }, names, "hi", false).figure).toBe("900 m³/s, साल के इस समय के 96% दिनों से कम");
    expect(readingWords(modelled, { river: "Ganga", city: "Haridwar" }, "en", false).figure).toBe("900 m³/s, higher than on 86% of days this time of year");
  });
});
