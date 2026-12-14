import { describe, expect, it } from "vitest";
import {
  breathWeight,
  cleanNames,
  cuesFor,
  holdWeight,
  localDay,
  mergeSettings,
  portraitWindow,
  recordMark,
  riverLevel,
  setupComplete,
  shareLine,
  TABS,
  type MarkInput,
  type PatraEntry,
  type Profile,
} from "@/shared/app";

/* The app's stores, sheet and copy, read from the one door both the site and
   the phone import: one definition, checked here once. */

const TORONTO = "America/Toronto";

function mark(at: string): MarkInput {
  return {
    at: new Date(at),
    timeZone: TORONTO,
    water: "ganga-haridwar",
    tithi: { en: "Shukla Ekadashi", hi: "शुक्ल एकादशी" },
    occasion: null,
    reading: { kind: "normal", cumecs: 500, forDate: "2026-10-28" },
    sankalp: "Peace for my family.",
  };
}

const complete: Profile = {
  place: { lat: 43.65, lon: -79.38, label: "Toronto", source: "city", citySlug: "toronto" },
  water: "ganga-haridwar",
  prayerId: "gayatri",
  names: ["Asha"],
  photoUri: null,
  sankalp: "Peace for my family.",
};

describe("the local day", () => {
  it("reads the calendar date in the zone", () => {
    const at = new Date("2026-10-29T03:30:00Z");
    expect(localDay(at, TORONTO)).toBe("2026-10-28");
    expect(localDay(at, "Asia/Kolkata")).toBe("2026-10-29");
  });
});

describe("recordMark", () => {
  it("keeps one Patra a local day", () => {
    const first = recordMark([], mark("2026-10-28T11:00:00Z"));
    const second = recordMark(first.entries, mark("2026-10-28T20:00:00Z"));
    expect(first.isNew).toBe(true);
    expect(second.isNew).toBe(false);
    expect(second.entries).toHaveLength(1);
  });

  it("counts a new morning across local midnight", () => {
    // 23:59 and 00:01 in Toronto (EDT, UTC-4).
    const late = recordMark([], mark("2026-10-29T03:59:00Z"));
    const early = recordMark(late.entries, mark("2026-10-29T04:01:00Z"));
    const entries: PatraEntry[] = early.entries;
    expect(entries.map((e) => e.morningNo)).toEqual([1, 2]);
  });
});

describe("the profile", () => {
  it("cleans names to five of at most sixty characters", () => {
    const names = cleanNames(["  Asha ", "", "a".repeat(80), "b", "c", "d", "e", "f"]);
    expect(names).toHaveLength(5);
    expect(names[1].length).toBe(60);
  });

  it("needs a sankalp to be set up", () => {
    expect(setupComplete(complete)).toBe(true);
    expect(setupComplete({ ...complete, sankalp: " " })).toBe(false);
  });
});

describe("mergeSettings", () => {
  it("follows the phone on an unknown theme and fills the defaults", () => {
    const s = mergeSettings({ theme: "sepia" });
    expect(s.theme).toBeNull();
    expect(s.sound).toBe(true);
    expect(s.reminders.ekadashi).toBe(false);
  });
});

describe("touch weights", () => {
  it("firms the hold as the ink fills", () => {
    const weights = Array.from({ length: 11 }, (_, i) => holdWeight(i + 1));
    expect(weights).toEqual([
      "soft", "soft", "soft",
      "light", "light", "light", "light",
      "medium", "medium", "medium", "medium",
    ]);
  });

  it("gives the breath its shape", () => {
    const weights = Array.from({ length: 10 }, (_, i) => breathWeight(i));
    expect(weights).toEqual(["soft", "soft", "light", "light", "medium", null, "light", null, "soft", null]);
  });
});

describe("sound cues", () => {
  it("closes the stillness on the soft tone and rings the mark", () => {
    expect(cuesFor("stillness", "mark")).toEqual([
      { tone: "soft", after: 0 },
      { tone: "bell", after: 1500 },
    ]);
  });

  it("plays the river at the day's level", () => {
    expect(riverLevel("spate")).toBe(0.5);
    expect(riverLevel(null)).toBe(0.32);
  });
});

describe("portraitWindow", () => {
  it("keeps more of the top of a tall photograph", () => {
    expect(portraitWindow(1000, 2000)).toEqual({ originX: 0, originY: 225, width: 1000, height: 1250 });
  });

  it("centres a wide photograph", () => {
    expect(portraitWindow(2000, 1000).originX).toBe(600);
  });
});

describe("copy", () => {
  it("names the tabs in Hindi", () => {
    expect(TABS.hi.patras).toBe("पत्र");
  });

  it("ends the share line on the smart link with its ref", () => {
    expect(shareLine("Ganga", "en", "web").endsWith("https://www.snanify.com/a?r=web")).toBe(true);
  });
});
