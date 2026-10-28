import { localDay } from "~/store/day";

describe("localDay", () => {
  const at = new Date("2026-10-29T03:30:00Z");
  it("reads the date in Toronto", () => {
    expect(localDay(at, "America/Toronto")).toBe("2026-10-28");
  });
  it("reads the date in Kolkata", () => {
    expect(localDay(at, "Asia/Kolkata")).toBe("2026-10-29");
  });
});
