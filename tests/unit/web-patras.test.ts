import { describe, expect, it } from "vitest";
import { isDayParam } from "@/lib/web/patras";

describe("isDayParam", () => {
  it("takes a real calendar day", () => {
    expect(isDayParam("2026-12-14")).toBe(true);
    expect(isDayParam("2028-02-29")).toBe(true);
  });

  it("refuses a day the calendar lacks, a bad month and anything else", () => {
    expect(isDayParam("2026-02-30")).toBe(false);
    expect(isDayParam("2026-02-29")).toBe(false);
    expect(isDayParam("2026-13-01")).toBe(false);
    expect(isDayParam("2026-12-1")).toBe(false);
    expect(isDayParam("../etc")).toBe(false);
    expect(isDayParam("")).toBe(false);
  });
});
