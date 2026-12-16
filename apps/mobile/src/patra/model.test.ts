import type { PatraEntry } from "~/store/patras";
import { EMPTY_PROFILE, type Profile } from "~/store/profile";
import { patraModel } from "~/patra/model";

const modelled: PatraEntry["reading"] = {
  kind: "modelled",
  cumecs: 797.4,
  modelledFor: "2026-10-15",
  stale: false,
  percentile: 86,
  band: "full",
  series: [],
};
const normal: PatraEntry["reading"] = { kind: "normal", cumecs: 717, forDate: "2026-10-15" };

const ENTRY: PatraEntry = {
  day: "2026-10-15",
  water: "ganga-haridwar",
  // 6:12 AM in New York is 3:42 PM in India.
  madeAt: "2026-10-15T10:12:00.000Z",
  timeZone: "America/New_York",
  morningNo: 1,
  tithi: { en: "Chaturdashi", hi: "चतुर्दशी" },
  occasion: null,
  reading: modelled,
  imageUri: null,
  shared: false,
  sankalp: "",
};

const SANKALP = "May my mother walk without pain by Diwali";

const PROFILE: Profile = {
  ...EMPTY_PROFILE,
  place: { lat: 40.71, lon: -74.01, label: "New York", source: "city" },
  water: "ganga-haridwar",
  prayerId: "sapta-nadi",
  names: ["Rekha Sharma", "Anil Sharma"],
  photoUri: null,
  sankalp: SANKALP,
};

const NOW = new Date("2026-10-15T10:15:00Z");

function model(entry: Partial<PatraEntry> = {}, profile: Partial<Profile> = {}, lang: "en" | "hi" = "en") {
  return patraModel({ entry: { ...ENTRY, ...entry }, profile: { ...PROFILE, ...profile }, lang, now: NOW });
}

describe("patraModel", () => {
  it("has no badge on the first morning", () => {
    expect(model({ morningNo: 1 }).badge).toBeNull();
  });

  it("carries the morning badge from the second morning, in either edition", () => {
    expect(model({ morningNo: 2 }).badge).toBe("2nd morning");
    expect(model({ morningNo: 7 }).badge).toBe("7th morning");
    expect(model({ morningNo: 7 }, {}, "hi").badge).toBe("सातवीं सुबह");
  });

  it("sizes the names by their count", () => {
    expect(model({}, { names: ["A"] }).nameSize).toBe(21);
    expect(model({}, { names: ["A", "B"] }).nameSize).toBe(21);
    expect(model({}, { names: ["A", "B", "C"] }).nameSize).toBe(17);
    expect(model({}, { names: ["A", "B", "C", "D"] }).nameSize).toBe(14);
    expect(model({}, { names: ["A", "B", "C", "D", "E"] }).nameSize).toBe(14);
  });

  it("never carries the sankalp", () => {
    for (const lang of ["en", "hi"] as const) {
      expect(JSON.stringify(model({ morningNo: 3 }, {}, lang))).not.toContain(SANKALP);
    }
    expect(Object.keys(model())).not.toContain("sankalp");
  });

  it("prints the figure and its rank only for a modelled reading", () => {
    const m = model({ reading: modelled });
    expect(m.figure).toBe("797 m³/s");
    expect(m.figureNote).toBe("Higher than on 86% of days");
    expect(m.percentile).toBe(86);
    expect(m.state).toBe("High today.");
    expect(m.sentence).toBe("Higher than usual for this time of year.");
    expect(model({ reading: modelled }, {}, "hi").figureNote).toBe("86% दिनों से ज़्यादा");
  });

  it("dates a figure that was not the morning's own, in either edition", () => {
    const kept = { ...modelled, stale: true } as PatraEntry["reading"];
    const en = model({ reading: kept });
    expect(en.figure).toMatch(/ m³\/s, figure for \d{1,2} \w{3}$/);
    const hi = model({ reading: kept }, {}, "hi");
    expect(hi.figure).toMatch(/ m³\/s, .+ का आँकड़ा$/);
    expect(model({ reading: modelled }).figure).not.toMatch(/figure for/);
  });

  it("gives a seasonal median no figure, no percentile and no sentence", () => {
    const m = model({ reading: normal });
    expect(m.figure).toBeNull();
    expect(m.percentile).toBeNull();
    expect(m.sentence).toBeNull();
    expect(m.state).toBe("Usual for the season.");
    expect(m.figureNote).toBe("Seasonal median, 1997 to 2025");
  });

  it("prints India's wall clock of the moment the morning was made", () => {
    const m = model();
    expect(m.footer.ist).toBe("3:42 PM IST");
    expect(m.footer.local).toBe("6:12 AM in New York");
    expect(m.footer.site).toBe("snanify.com");
    expect(model({}, {}, "hi").footer.local).toBe("New York में सुबह 6:12");
    expect(model({}, {}, "hi").footer.ist).toBe("दोपहर 3:42 IST");
  });

  it("dates the sheet in the zone it was made in, with the tithi in the edition", () => {
    expect(model().dateLine).toBe("15 October 2026, Chaturdashi");
    expect(model({}, {}, "hi").dateLine).toContain("चतुर्दशी");
    expect(model({}, {}, "hi").header).toBe("संकल्प पत्र");
  });

  it("names the water with the river apart, for sindoor", () => {
    expect(model().place).toEqual({ before: "at the ", river: "Ganga", rest: ", Har Ki Pauri, Haridwar" });
    const hi = model({}, {}, "hi").place;
    expect(hi.before).toBe("");
    expect(hi.rest.startsWith(" के तट पर, ")).toBe(true);
  });

  it("keeps five sixty-character names, Latin and Devanagari, as five entries", () => {
    const latin = "Rekha Sharma Venkataraman Subramaniam Iyer Chandrasekharan Na".slice(0, 60);
    const deva = "रेखा शर्मा वेंकटरमन सुब्रमण्यम अय्यर चंद्रशेखरन नायर पिल्लै".padEnd(60, "क").slice(0, 60);
    const names = [latin, deva, latin, deva, latin];
    const m = model({}, { names });
    expect(m.names).toEqual(names);
    expect(m.nameSize).toBe(14);
  });

  it("drops blank names", () => {
    expect(model({}, { names: ["  ", "Rekha", ""] }).names).toEqual(["Rekha"]);
  });

  it("gives the distance from the person's place, and none without one", () => {
    expect(model().footer.km).toMatch(/^\d{1,3}(,\d{2,3})* km away$/);
    expect(model({}, { place: null }).footer.km).toBeNull();
  });

  it("prints the prayer in Devanagari and the person's own photograph", () => {
    const m = model({}, { photoUri: "file:///p.jpg" });
    expect(m.prayer.length).toBeGreaterThan(0);
    expect(m.prayer.every((l) => /[ऀ-ॿ]/.test(l))).toBe(true);
    expect(m.photoUri).toBe("file:///p.jpg");
    expect(model({}, { prayerId: null }).prayer).toEqual([]);
  });

  it("seeds the river from the day's facts, the same each time", () => {
    expect(model().riverSeed).toMatch(/^[0-9a-f]{8}$/);
    expect(model().riverSeed).toBe(model().riverSeed);
    expect(model({ day: "2026-10-16" }).riverSeed).not.toBe(model().riverSeed);
    expect(model().ghatPlate).toBe("ganga-haridwar");
  });
});
