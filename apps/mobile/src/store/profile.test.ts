import { cleanNames, cleanSankalp, setupComplete, type Profile } from "~/store/profile";

describe("cleanNames", () => {
  it("trims, drops empties, caps count and length", () => {
    const out = cleanNames(["  Asha ", "", "a".repeat(80), "b", "c", "d", "e", "f"]);
    expect(out).toHaveLength(5);
    expect(out[0]).toBe("Asha");
    expect(out[1]).toHaveLength(60);
  });
});

describe("cleanSankalp", () => {
  it("trims and caps", () => {
    expect(cleanSankalp("  x ")).toBe("x");
    expect(cleanSankalp("y".repeat(400))).toHaveLength(280);
  });
});

describe("setupComplete", () => {
  const full: Profile = {
    place: { lat: 1, lon: 2, label: "Toronto", source: "city" },
    water: "ganga-haridwar",
    prayerId: "p1",
    names: ["Asha"],
    photoUri: null,
    sankalp: "Peace",
  };
  it("is true when everything is set", () => expect(setupComplete(full)).toBe(true));
  it("is false without a sankalp", () => expect(setupComplete({ ...full, sankalp: "  " })).toBe(false));
  it("is false without a name", () => expect(setupComplete({ ...full, names: [] })).toBe(false));
});
