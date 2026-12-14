import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { WELCOME } from "@/content/app";

describe("the web app manifest", () => {
  it("opens standalone on the Snan tab", () => {
    const m = manifest();
    expect(m.start_url).toBe("/?source=home");
    expect(m.display).toBe("standalone");
    expect(m.scope).toBe("/");
    expect(m.id).toBe("/");
    expect(m.background_color).toBe("#f2ead9");
    expect(m.theme_color).toBe("#f2ead9");
    expect(m.description).toBe(WELCOME.en.lines[0]);
  });
});
