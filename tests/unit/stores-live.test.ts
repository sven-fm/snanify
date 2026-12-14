import { describe, expect, it } from "vitest";
import { STORES_LIVE, showsAppNote } from "@/lib/stores-live";

describe("STORES_LIVE", () => {
  it("holds the app note back while the stores are closed", () => {
    expect(STORES_LIVE).toBe(false);
    expect(showsAppNote(false)).toBe(false);
  });

  it("shows the note once when the stores are live", () => {
    expect(showsAppNote(false, true)).toBe(true);
    expect(showsAppNote(true, true)).toBe(false);
  });
});
