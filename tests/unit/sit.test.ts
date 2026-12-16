import { describe, expect, it } from "vitest";
import type { AppRivers } from "@/lib/app-rivers";
import type { Profile } from "@/lib/local";
import { readingProps, sitRoute, startsAtOnce } from "@/lib/web/sit";
import { SIT_COPY } from "@/content/web/sit";

const SET_UP: Profile = {
  place: { lat: 43.65, lon: -79.38, label: "Toronto", source: "city", citySlug: "toronto" },
  water: "ganga-haridwar",
  prayerId: "gayatri",
  names: ["Anjali Sharma"],
  photoUri: null,
  sankalp: "For my mother.",
};

const NOW = new Date("2026-12-14T06:00:00Z");

describe("sitRoute", () => {
  it("sends a visitor who has not set up to /start with the water and the way back (Review Focus 3)", () => {
    expect(sitRoute({ profile: null, water: "shipra-ujjain", lang: "hi" })).toEqual({
      go: "start",
      href: "/hi/start?water=shipra-ujjain&then=sit",
    });
  });

  it("treats a half-made sheet as not set up", () => {
    const r = sitRoute({ profile: { ...SET_UP, sankalp: "" }, water: null, lang: "en" });
    expect(r.go).toBe("start");
  });

  it("drops an unknown water from the start link", () => {
    expect(sitRoute({ profile: null, water: "thames", lang: "en" })).toEqual({ go: "start", href: "/start?then=sit" });
  });

  it("sits at a valid ?water= for this sitting, else at the profile's own", () => {
    expect(sitRoute({ profile: SET_UP, water: "kaveri-talakaveri", lang: "en" })).toEqual({ go: "sit", water: "kaveri-talakaveri" });
    expect(sitRoute({ profile: SET_UP, water: "thames", lang: "en" })).toEqual({ go: "sit", water: "ganga-haridwar" });
    expect(sitRoute({ profile: SET_UP, water: null, lang: "en" })).toEqual({ go: "sit", water: "ganga-haridwar" });
  });
});

describe("startsAtOnce", () => {
  it("waits for a tap while the sound is on and the context is not running", () => {
    expect(startsAtOnce({ soundOn: true, audio: "suspended" })).toBe(false);
    expect(startsAtOnce({ soundOn: true, audio: "none" })).toBe(false);
    expect(startsAtOnce({ soundOn: true, audio: "interrupted" })).toBe(false);
  });

  it("starts at once with the sound off, or with a context already running", () => {
    expect(startsAtOnce({ soundOn: false, audio: "none" })).toBe(true);
    expect(startsAtOnce({ soundOn: true, audio: "running" })).toBe(true);
  });
});

describe("readingProps", () => {
  const modelled: AppRivers = {
    generatedAt: NOW.toISOString(),
    waters: [
      {
        slug: "ganga-haridwar",
        reading: {
          kind: "modelled",
          cumecs: 797,
          modelledFor: "2026-12-14",
          stale: false,
          percentile: 86,
          band: "full",
          series: [],
        },
        sunrise: null,
        windows: [],
      },
    ],
  };

  it("a seasonal median carries no percentile and no band", () => {
    const r = readingProps({ generatedAt: NOW.toISOString(), waters: [] }, "ganga-haridwar", SET_UP.place, "en", NOW);
    expect(r.percentile).toBeNull();
    expect(r.band).toBeNull();
    expect(r.figure).not.toMatch(/measured/i);
  });

  it("a modelled reading carries its rank, the river's names and the distance", () => {
    const r = readingProps(modelled, "ganga-haridwar", SET_UP.place, "en", NOW);
    expect(r.percentile).toBe(86);
    expect(r.band).toBe("full");
    expect(r.figure).toBe("797 m³/s, higher than on 86% of days this time of year");
    expect(r.water).toBe("Ganga");
    expect(r.city).toBe("Haridwar");
    expect(r.distance).toMatch(/^1[01],\d{3} km from you$/);
  });

  it("has no distance without a place, and speaks Hindi in Hindi", () => {
    const r = readingProps(modelled, "ganga-haridwar", null, "hi", NOW);
    expect(r.distance).toBeNull();
    expect(r.water).toBe("गंगा");
  });
});

describe("the sitting's web lines", () => {
  it("are short, in both editions, with no em dash and no negative build", () => {
    for (const lang of ["en", "hi"] as const) {
      for (const s of Object.values(SIT_COPY[lang])) {
        expect(s).not.toContain("—");
        expect(s).not.toMatch(/\b(no|nobody|nothing|never|not)\b/i);
      }
    }
  });
});
