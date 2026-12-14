import { describe, expect, it } from "vitest";
import { parseStart, reachableStep, startHref } from "@/lib/web/start-path";

describe("start path", () => {
  it("reads a water and defaults the rest", () => {
    expect(parseStart({ water: "ganga-haridwar" })).toEqual({
      step: "place",
      mode: "first",
      water: "ganga-haridwar",
      then: null,
    });
  });

  it("drops an unknown water and an unknown step", () => {
    const r = parseStart({ water: "thames", step: "nope" });
    expect(r.water).toBeNull();
    expect(r.step).toBe("place");
  });

  it("reads the step, the mode and then", () => {
    expect(parseStart({ step: "sankalp", mode: "edit", then: "sit" })).toEqual({
      step: "sankalp",
      mode: "edit",
      water: null,
      then: "sit",
    });
    expect(parseStart({ mode: ["import"], then: "home" })).toMatchObject({ mode: "import", then: null });
  });

  it("builds the Hindi link with a water and then", () => {
    expect(startHref("hi", { water: "shipra-ujjain", then: "sit" })).toBe("/hi/start?water=shipra-ujjain&then=sit");
  });

  it("builds an edit link on a step", () => {
    expect(startHref("en", { mode: "edit", step: "sheet" })).toBe("/start?step=sheet&mode=edit");
  });

  it("opens no step ahead of what the sheet holds", () => {
    const place = { lat: 43.65, lon: -79.38, label: "Toronto", source: "city" as const };
    const empty = { place: null, water: null, prayerId: null, names: [], photoUri: null, sankalp: "" };
    expect(reachableStep(empty, "sankalp")).toBe("place");
    expect(reachableStep({ ...empty, place }, "sheet")).toBe("water");
    expect(reachableStep({ ...empty, place, water: "ganga-haridwar" }, "sankalp")).toBe("sheet");
    expect(reachableStep({ ...empty, place, water: "ganga-haridwar", prayerId: "gayatri", names: ["  "] }, "sankalp")).toBe("sheet");
    const ready = { ...empty, place, water: "ganga-haridwar" as const, prayerId: "gayatri", names: ["Asha"] };
    expect(reachableStep(ready, "sankalp")).toBe("sankalp");
    expect(reachableStep(ready, "water")).toBe("water");
  });

  it("leaves the defaults out of the link", () => {
    expect(startHref("en")).toBe("/start");
    expect(startHref("en", { step: "place", mode: "first" })).toBe("/start");
  });
});
