import { flowContent } from "@/shared/app";
import { percentileWords, waterWord } from "~/copy/rivers";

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
    expect(waterWord({ reading: modelled, asOf: "2026-10-29", offline: false }, "en")).toEqual({ text: "Full", today: true });
    expect(waterWord({ reading: modelled, asOf: "2026-10-29", offline: false }, "hi")).toEqual({ text: "भरी", today: true });
  });

  it("gives the usual-flow line for a kept figure or a seasonal median, never a word for today", () => {
    const usual = { text: flowContent.en.stateMedian, today: false };
    expect(waterWord({ reading: modelled, asOf: "2026-10-20", offline: true }, "en")).toEqual(usual);
    expect(waterWord({ reading: { kind: "normal", cumecs: 40, forDate: "2026-10-29" }, asOf: "2026-10-29", offline: true }, "en")).toEqual(usual);
  });
});

describe("percentileWords", () => {
  it("puts the bare number after the noun in Hindi, so a low rank reads right", () => {
    expect(percentileWords(4, "hi")).toBe("प्रतिशतक 4");
    expect(percentileWords(86, "en")).toBe("86th percentile");
  });
});
