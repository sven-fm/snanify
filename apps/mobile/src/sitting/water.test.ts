import { sittingWater } from "~/sitting/water";

describe("sittingWater", () => {
  it("takes the water a river's screen asked for", () => {
    expect(sittingWater("godavari-nashik", "ganga-haridwar")).toBe("godavari-nashik");
    expect(sittingWater(["yamuna-mathura"], "ganga-haridwar")).toBe("yamuna-mathura");
  });

  it("falls to the profile's water with no param or a stranger", () => {
    expect(sittingWater(undefined, "ganga-haridwar")).toBe("ganga-haridwar");
    expect(sittingWater("not-a-river", "ganga-haridwar")).toBe("ganga-haridwar");
    expect(sittingWater(undefined, null)).toBeNull();
  });
});
