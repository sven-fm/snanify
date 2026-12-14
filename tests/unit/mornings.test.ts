import { describe, expect, it } from "vitest";
import { nthMorning } from "@/lib/mornings";

describe("the morning kept, counted", () => {
  it("says the word up to tenth, then the figure", () => {
    expect(nthMorning(1, "en")).toBe("first");
    expect(nthMorning(4, "en")).toBe("fourth");
    expect(nthMorning(11, "en")).toBe("11th");
    expect(nthMorning(22, "en")).toBe("22nd");
  });

  it("takes the feminine in Hindi, for सुबह", () => {
    expect(nthMorning(2, "hi")).toBe("दूसरी");
    expect(nthMorning(6, "hi")).toBe("छठी");
    expect(nthMorning(14, "hi")).toBe("14वीं");
  });
});
