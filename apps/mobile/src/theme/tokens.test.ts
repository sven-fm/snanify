import { PALETTE } from "@/shared/app";
import { tokens } from "~/theme/tokens";

describe("tokens", () => {
  it("reads the day paper in the light scheme", () => {
    expect(tokens("light").paper).toBe(PALETTE.day.paper);
  });

  it("reads the night ink in the dark scheme", () => {
    expect(tokens("dark").ink).toBe(PALETTE.night.ink);
  });

  it("keeps marigold the same at night", () => {
    expect(tokens("dark").marigold).toBe(PALETTE.day.marigold);
  });
});
