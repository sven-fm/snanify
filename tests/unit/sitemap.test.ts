import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { navItem, navLabel } from "@/lib/nav";

describe("the sitemap", () => {
  const urls = sitemap().map((e) => e.url);

  it("lists /calendar in both editions", () => {
    expect(urls).toContain("https://www.snanify.com/calendar");
    expect(urls).toContain("https://www.snanify.com/hi/calendar");
  });

  it("leaves the folded routes out", () => {
    for (const path of ["/snan", "/begin", "/setup", "/today", "/account", "/specimen"]) {
      expect(urls).not.toContain(`https://www.snanify.com${path}`);
    }
  });
});

describe("the footer's calendar link", () => {
  it("goes to /calendar in each edition", () => {
    expect(navItem("en", "calendar").href).toBe("/calendar");
    expect(navItem("hi", "calendar").href).toBe("/hi/calendar");
    expect(navLabel("hi", "calendar")).toBe("स्नान तिथियाँ");
  });
});
