import { flowContent } from "@/shared/app";
import { percentileWords, waterWord } from "~/copy/rivers";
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

describe("waterWord on a stale figure", () => {
  it("gives the plain word with no today dot when the feed's figure is stale", () => {
    const stale = { ...modelled, stale: true };
    expect(waterWord({ reading: stale, asOf: "2026-10-29", offline: false }, "en")).toEqual({ text: "Full", today: false });
  });
});

describe("readingWords' rank line", () => {
  it("puts the bare number after the noun in Hindi, everywhere the app prints it", () => {
    const names = { river: "गंगा", city: "हरिद्वार" };
    expect(readingWords({ ...modelled, percentile: 4 }, names, "hi", false).figure).toBe("900 m³/s, 1997 से प्रतिशतक 4");
    expect(readingWords(modelled, { river: "Ganga", city: "Haridwar" }, "en", false).figure).toBe("900 m³/s, 86th percentile since 1997");
  });
});
