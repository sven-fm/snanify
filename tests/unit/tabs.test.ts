import { describe, expect, it } from "vitest";
import { TAB_KEYS, hidesTabBar, snanHereHref, tabFor, tabHref } from "@/lib/nav";

describe("the four tabs", () => {
  it("are the app's four, in its order", () => {
    expect(TAB_KEYS).toEqual(["index", "muhurat", "rivers", "patras"]);
  });

  it("know the tab a path belongs to, in either edition", () => {
    expect(tabFor("/")).toBe("index");
    expect(tabFor("/hi")).toBe("index");
    expect(tabFor("/hi/")).toBe("index");
    expect(tabFor("/hi/panchang/delhi")).toBe("index");
    expect(tabFor("/settings")).toBe("index");
    expect(tabFor("/muhurat/kartik-snan-2026")).toBe("muhurat");
    expect(tabFor("/kumbh")).toBe("muhurat");
    expect(tabFor("/live")).toBe("rivers");
    expect(tabFor("/hi/rivers")).toBe("rivers");
    expect(tabFor("/hi/patras/2026-12-14")).toBe("patras");
    expect(tabFor("/faq")).toBeNull();
    expect(tabFor("/history")).toBeNull();
  });

  it("stand down on the sitting and the onboarding", () => {
    expect(hidesTabBar("/hi/sit")).toBe(true);
    expect(hidesTabBar("/sit")).toBe(true);
    expect(hidesTabBar("/start")).toBe(true);
    expect(hidesTabBar("/")).toBe(false);
    expect(hidesTabBar("/settings")).toBe(false);
  });

  it("link through the locale", () => {
    expect(tabHref("hi", "patras")).toBe("/hi/patras");
    expect(tabHref("en", "index")).toBe("/");
    expect(tabHref("hi", "index")).toBe("/hi");
  });

  it("send a river's own page to the sitting with its water", () => {
    expect(snanHereHref("en", "shipra-ujjain")).toBe("/sit?water=shipra-ujjain");
  });
});
