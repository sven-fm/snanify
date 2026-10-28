import { searchCities } from "~/place/search";

describe("searchCities", () => {
  it("finds Toronto first from a Latin prefix", () => {
    expect(searchCities("toro", "en")[0].slug).toBe("toronto");
  });

  it("finds Toronto from a Devanagari prefix", () => {
    expect(searchCities("टोरं", "hi").map((c) => c.slug)).toContain("toronto");
  });

  it("ignores case and diacritics", () => {
    expect(searchCities("TÓRONTO", "en")[0].slug).toBe("toronto");
  });

  it("finds a city by its region", () => {
    const found = searchCities("ontario", "en");
    expect(found.map((c) => c.slug)).toContain("toronto");
    expect(found.every((c) => c.region?.en === "Ontario")).toBe(true);
  });

  it("puts a name match before a region match", () => {
    // Five cities start with "Wa"; Washington State's cities only match by region, after them.
    const found = searchCities("wa", "en").map((c) => c.name.en);
    expect(found.slice(0, 5)).toEqual(["Washington", "Waterloo", "Watford", "Walsall", "Warsaw"]);
    expect(found.slice(5).every((n) => !n.toLowerCase().startsWith("wa"))).toBe(true);
  });

  it("returns at most eight", () => {
    expect(searchCities("s", "en").length).toBeLessThanOrEqual(8);
    expect(searchCities("s", "en").length).toBe(8);
  });

  it("returns nothing for an empty query", () => {
    expect(searchCities("   ", "en")).toEqual([]);
  });
});
