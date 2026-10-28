import { nearestCity, placeFromGps } from "~/place/nearest";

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
