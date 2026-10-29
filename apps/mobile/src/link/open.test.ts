import { appPathFor } from "~/link/open";

describe("appPathFor", () => {
  it("opens the share link on the Snan tab, ref and all", () => {
    expect(appPathFor("https://www.snanify.com/a?r=test")).toBe("/");
    expect(appPathFor("https://www.snanify.com/a")).toBe("/");
  });

  it("opens the Hindi share link on the Snan tab", () => {
    expect(appPathFor("https://www.snanify.com/hi/a?r=x1")).toBe("/");
  });

  it("takes a path without its host, as the router may hand it over", () => {
    expect(appPathFor("/a?r=test")).toBe("/");
    expect(appPathFor("/hi/a")).toBe("/");
  });

  it("leaves every other path to the router", () => {
    expect(appPathFor("/about")).toBe("/about");
    expect(appPathFor("snanify://patra/2026-10-28")).toBe("snanify://patra/2026-10-28");
    expect(appPathFor("/river/ganga")).toBe("/river/ganga");
  });
});
