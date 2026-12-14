import { describe, expect, it } from "vitest";
import { adsAllowed } from "@/lib/meta";

/* Meta measures only where it may without a consent banner. */

describe("adsAllowed", () => {
  it("measures readers outside the consent countries", () => {
    for (const c of ["US", "CA", "IN", "AE", "SG", "AU", "us"]) expect(adsAllowed(c)).toBe(true);
  });

  it("stays off in the EU, the EEA, the UK and Switzerland, and for an unknown country", () => {
    for (const c of ["DE", "FR", "IE", "NO", "IS", "GB", "CH", "de"]) expect(adsAllowed(c)).toBe(false);
    expect(adsAllowed(null)).toBe(false);
    expect(adsAllowed("")).toBe(false);
  });
});

describe("the cookie notice", () => {
  it("lets Meta load from the first visit where no notice is owed", async () => {
    const { metaMayLoad, noticeOwed } = await import("@/lib/consent");
    expect(metaMayLoad("1", undefined)).toBe(true);
    expect(noticeOwed("1", undefined)).toBe(false);
  });

  it("asks in a consent country, and loads Meta only after a yes", async () => {
    const { metaMayLoad, noticeOwed } = await import("@/lib/consent");
    expect(noticeOwed("ask", undefined)).toBe(true);
    expect(metaMayLoad("ask", undefined)).toBe(false);
    expect(metaMayLoad("ask", "no")).toBe(false);
    expect(noticeOwed("ask", "no")).toBe(false);
    expect(metaMayLoad("ask", "yes")).toBe(true);
    expect(noticeOwed("ask", "yes")).toBe(false);
  });

  it("treats a missing cookie as a reader Meta may not measure", async () => {
    const { metaMayLoad, noticeOwed } = await import("@/lib/consent");
    expect(metaMayLoad(undefined, "yes")).toBe(false);
    expect(noticeOwed(undefined, undefined)).toBe(false);
  });
});
