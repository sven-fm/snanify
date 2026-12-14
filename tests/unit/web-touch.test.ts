import { afterEach, describe, expect, it, vi } from "vitest";
import { DONE_PATTERN, PULSE_MS, touch, touchDone, touchKind } from "@/lib/web/touch";

/* The app's touches in the browser: the Vibration API where it exists, the
   one light tick Safari gives a switch inside a tap on an iPhone, and quiet
   everywhere else. */

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("touchKind", () => {
  it("vibrates where the browser can", () => {
    expect(touchKind({ vibrate: () => true, userAgent: "Android" } as unknown as Navigator)).toBe("vibrate");
  });

  it("ticks on an iPhone", () => {
    expect(touchKind({ userAgent: IPHONE } as unknown as Navigator)).toBe("ios-tick");
  });

  it("is quiet on a desktop and on the server", () => {
    expect(touchKind({ userAgent: "Mozilla/5.0 (X11; Linux x86_64)" } as unknown as Navigator)).toBe("none");
    expect(touchKind(undefined)).toBe("none");
  });
});

describe("touch", () => {
  it("maps each weight to its pulse", () => {
    const vibrate = vi.fn(() => true);
    vi.stubGlobal("navigator", { vibrate, userAgent: "Android" });
    touch("heavy");
    expect(vibrate).toHaveBeenCalledWith(40);
    touch("soft");
    expect(vibrate).toHaveBeenLastCalledWith(PULSE_MS.soft);
  });

  it("the mark is the done pattern", () => {
    const vibrate = vi.fn(() => true);
    vi.stubGlobal("navigator", { vibrate, userAgent: "Android" });
    touchDone();
    expect(vibrate).toHaveBeenCalledWith([30, 60, 40]);
    expect(DONE_PATTERN).toEqual([30, 60, 40]);
  });

  it("on an iPhone, outside a tap, does nothing", () => {
    const createElement = vi.fn();
    vi.stubGlobal("navigator", { userAgent: IPHONE });
    vi.stubGlobal("document", { createElement, body: { appendChild: vi.fn() } });
    touch("light");
    touchDone();
    expect(createElement).not.toHaveBeenCalled();
  });

  it("on an iPhone, inside a tap, clicks the hidden switch", () => {
    const label = { click: vi.fn(), setAttribute: vi.fn(), appendChild: vi.fn(), style: { cssText: "" }, htmlFor: "" };
    const input = { type: "", id: "", tabIndex: 0, setAttribute: vi.fn() };
    vi.stubGlobal("navigator", { userAgent: IPHONE });
    vi.stubGlobal("document", {
      createElement: (tag: string) => (tag === "label" ? label : input),
      body: { appendChild: vi.fn() },
    });
    touch("light", true);
    expect(label.click).toHaveBeenCalledTimes(1);
    expect(input.setAttribute).toHaveBeenCalledWith("switch", "");
  });

  it("never throws, whatever the browser does", () => {
    vi.stubGlobal("navigator", {
      vibrate: () => {
        throw new Error("blocked");
      },
      userAgent: "Android",
    });
    expect(() => touch("medium")).not.toThrow();
    expect(() => touchDone()).not.toThrow();
  });
});
