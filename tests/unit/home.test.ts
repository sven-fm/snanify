import { describe, expect, it } from "vitest";
import { pinnedPress } from "@/lib/web/home";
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
