import { CITIES, greatCircleKm } from "@/shared/app";
import { chosenCity, nearestCity, placeFromCity, placeFromGps, placeFieldText, placeLabel } from "~/place/nearest";

describe("nearestCity", () => {
  it("finds Toronto from its own centre", () => {
    const { city, km } = nearestCity(43.65, -79.38);
    expect(city.slug).toBe("toronto");
    expect(km).toBeLessThan(1);
  });
});

describe("placeFromGps", () => {
  it("names a listed city within 75 km", () => {
    const place = placeFromGps(43.7012, -79.4163);
    expect(place).toEqual({ lat: 43.7, lon: -79.42, label: "Toronto", source: "gps", citySlug: "toronto" });
  });

  it("names the city in Hindi on a Hindi phone", () => {
    expect(placeFromGps(43.65, -79.38, "hi")?.label).toBe("टोरंटो");
  });

  it("keeps a fix far from every listed city, on its own coordinates", () => {
    const place = placeFromGps(64.1466, -21.9426);
    expect(nearestCity(64.1466, -21.9426).km).toBeGreaterThan(75);
    expect(place).toEqual({ lat: 64.15, lon: -21.94, label: "Your location", source: "gps" });
  });

  it("labels a far fix in Hindi too", () => {
    expect(placeFromGps(64.1, -21.9, "hi")?.label).toBe("आपका स्थान");
  });
});

describe("chosenCity", () => {
  const toronto = CITIES.find((c) => c.slug === "toronto")!;
  const mississauga = CITIES.find((c) => c.slug !== "toronto" && greatCircleKm([c.lat, c.lon], [toronto.lat, toronto.lon]) < 75);

  it("counts a GPS fix near a listed city as that city chosen", () => {
    const place = placeFromGps(43.7012, -79.4163);
    expect(chosenCity(place, toronto)).toBe(true);
  });

  it("chooses the city picked from the search", () => {
    expect(chosenCity(placeFromCity(toronto, "en"), toronto)).toBe(true);
    if (mississauga) expect(chosenCity(placeFromCity(toronto, "en"), mississauga)).toBe(false);
  });

  it("puts the chosen place in the field as the result row reads it", () => {
    expect(placeFieldText(placeFromCity(toronto, "en"), "en")).toMatch(/^Toronto, /);
    expect(placeFieldText(placeFromGps(43.7012, -79.4163), "en")).toMatch(/^Toronto, /);
    expect(placeFieldText(placeFromGps(64.1466, -21.9426), "en")).toBe("Your location");
  });
});

describe("placeLabel", () => {
  it("names a listed city in the language the app speaks now, not the one setup was made in", () => {
    const place = placeFromCity(CITIES.find((c) => c.slug === "toronto")!, "en");
    expect(placeLabel(place, "en")).toBe("Toronto");
    expect(placeLabel(place, "hi")).toBe("टोरंटो");
    expect(placeLabel(placeFromGps(43.65, -79.38, "hi"), "en")).toBe("Toronto");
  });

  it("says 'your location' in the current language for a fix far from every city", () => {
    const far = placeFromGps(64.1466, -21.9426, "en");
    expect(placeLabel(far, "hi")).toBe("आपका स्थान");
    expect(placeLabel(placeFromGps(64.1, -21.9, "hi"), "en")).toBe("Your location");
  });

  it("falls back to the kept label for a city the list no longer has", () => {
    expect(placeLabel({ lat: 1, lon: 2, label: "Somewhere", source: "city", citySlug: "gone" }, "hi")).toBe("Somewhere");
  });
});
