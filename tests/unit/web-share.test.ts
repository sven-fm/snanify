import { describe, expect, it } from "vitest";
import type { PatraEntry } from "@/shared/app";
import { shareSheet, todayText, whatsappHref } from "@/lib/web/share";

/* The share in the browser: the file through Web Share where it is taken,
   the WhatsApp link and a saved image where it is not. */

const file = { name: "sankalp-patra.png", type: "image/png" } as unknown as File;
const input = { file, text: "line", title: "Sankalp Patra" };

describe("shareSheet", () => {
  it("falls back when the browser has no canShare", async () => {
    await expect(shareSheet(input, {} as Navigator)).resolves.toBe("fallback");
  });

  it("falls back when the browser will not take files", async () => {
    const nav = { canShare: () => false, share: async () => {} } as unknown as Navigator;
    await expect(shareSheet(input, nav)).resolves.toBe("fallback");
  });

  it("is dismissed when the person closes the sheet", async () => {
    const nav = {
      canShare: () => true,
      share: () => Promise.reject(new DOMException("x", "AbortError")),
    } as unknown as Navigator;
    await expect(shareSheet(input, nav)).resolves.toBe("dismissed");
  });

  it("is shared when the sheet resolves, with the file in it", async () => {
    let sent: ShareData | null = null;
    const nav = {
      canShare: () => true,
      share: async (d: ShareData) => {
        sent = d;
      },
    } as unknown as Navigator;
    await expect(shareSheet(input, nav)).resolves.toBe("shared");
    expect(sent!.files).toEqual([file]);
    expect(sent!.text).toBe("line");
  });

  it("falls back when share is refused", async () => {
    const nav = {
      canShare: () => true,
      share: () => Promise.reject(new DOMException("x", "NotAllowedError")),
    } as unknown as Navigator;
    await expect(shareSheet(input, nav)).resolves.toBe("fallback");
  });
});

describe("whatsappHref", () => {
  it("encodes the line", () => {
    expect(whatsappHref("a b&c")).toBe("https://wa.me/?text=a%20b%26c");
  });
});

describe("todayText", () => {
  const entry: PatraEntry = {
    day: "2026-12-14",
    water: "ganga-haridwar",
    madeAt: "2026-12-14T11:40:00.000Z",
    timeZone: "America/Toronto",
    morningNo: 7,
    tithi: { en: "Chaturdashi", hi: "चतुर्दशी" },
    occasion: null,
    reading: { kind: "normal", cumecs: 500, forDate: "2026-12-14" },
    imageUri: null,
    shared: false,
    sankalp: "MY OWN WORDS 42",
  };

  it("names the morning and ends on the web link", () => {
    const t = todayText(entry, "en");
    expect(t).toContain("My 7th morning.");
    expect(t).toContain("Ganga");
    expect(t).toContain("Chaturdashi");
    expect(t.endsWith("https://www.snanify.com/a?r=web")).toBe(true);
    expect(t).not.toContain("MY OWN WORDS");
  });

  it("prefers the occasion and speaks Hindi", () => {
    const t = todayText({ ...entry, occasion: { en: "Kartik Purnima", hi: "कार्तिक पूर्णिमा" } }, "hi");
    expect(t).toContain("कार्तिक पूर्णिमा");
    expect(t.endsWith("https://www.snanify.com/hi/a?r=web")).toBe(true);
  });

  it("offers the app only once the stores are live", () => {
    for (const lang of ["en", "hi"] as const) {
      const t = todayText(entry, lang);
      expect(t).not.toMatch(/\bapp\b|ऐप/i);
      expect(todayText(entry, lang, true)).toMatch(/\bapp\b|ऐप/i);
    }
  });
});
