import { describe, expect, it } from "vitest";
import { awayLine, pinnedPress } from "@/lib/web/home";
import type { PatraEntry } from "@/shared/app";

/* The Snan tab's one pinned press: nothing before the browser has been read,
   Share once today's sheet exists, Begin otherwise. */

const entry = (day: string) => ({ day }) as PatraEntry;

describe("pinnedPress", () => {
  it("is null before hydration", () => {
    expect(pinnedPress(null, "2026-12-14")).toBeNull();
  });

  it("shares once today holds a Patra", () => {
    expect(pinnedPress([entry("2026-12-13"), entry("2026-12-14")], "2026-12-14")).toBe("share");
  });

  it("begins while today is open", () => {
    expect(pinnedPress([entry("2026-12-13")], "2026-12-14")).toBe("begin");
    expect(pinnedPress([], "2026-12-14")).toBe("begin");
  });
});

describe("awayLine", () => {
  const sky = { zone: "America/New_York", city: "Edison", awayIn: "Berlin" };

  it("names the browser's clock and the city's where the two differ", () => {
    expect(awayLine(sky, "en")).toBe("Your phone is on Berlin time. These times are Edison's.");
    expect(awayLine({ ...sky, city: "एडिसन" }, "hi")).toBe("आपका फ़ोन Berlin के समय पर है। ये समय एडिसन के हैं।");
  });

  it("says nothing where the clocks agree", () => {
    expect(awayLine({ zone: "Europe/Berlin", city: "Berlin", awayIn: null }, "en")).toBeNull();
  });
});
