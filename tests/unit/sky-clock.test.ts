import { describe, expect, it } from "vitest";
import { CITIES } from "@/content/cities";
import { placeFromCity, placeFromGps, skyClock } from "@/lib/local/place";

const NOW = new Date("2026-12-16T10:00:00Z");
const edison = CITIES.find((c) => c.slug.startsWith("edison"))!;

describe("skyClock", () => {
  it("keeps the phone's clock where the chosen city reads the same hour", () => {
    const sky = skyClock(placeFromCity(edison, "en"), "America/New_York", NOW, "en");
    expect(sky).toEqual({ zone: "America/New_York", city: "New York", awayIn: null });
  });

  it("says the sky on the chosen city's clock when the phone keeps another", () => {
    const sky = skyClock(placeFromCity(edison, "en"), "Europe/Berlin", NOW, "en");
    expect(sky.zone).toBe(edison.zone);
    expect(sky.city).toBe(edison.name.en);
    expect(sky.awayIn).toBe("Berlin");
    expect(skyClock(placeFromCity(edison, "hi"), "Europe/Berlin", NOW, "hi").city).toBe(edison.name.hi);
  });

  it("keeps the phone's clock for a fix far from any listed city, and with no place", () => {
    const far = placeFromGps(-45, -150, "en");
    expect(far.citySlug).toBeUndefined();
    expect(skyClock(far, "Europe/Berlin", NOW, "en").awayIn).toBeNull();
    expect(skyClock(null, "Europe/Berlin", NOW, "en").zone).toBe("Europe/Berlin");
  });
});
