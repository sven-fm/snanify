import { describe, expect, it } from "vitest";
import { linkClicks } from "@/db/app-schema";
import { aasa, assetlinks, jsonOr404 } from "@/lib/association";
import { cleanRef, isPreviewBot, platformOf, recordClick, smartTarget } from "@/lib/smart-link";
import { freshDb } from "./helpers/db";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const PIXEL =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15";

describe("platformOf", () => {
  it("tells iOS, Android and desktop apart", () => {
    expect(platformOf(IPHONE)).toBe("ios");
    expect(platformOf(PIXEL)).toBe("android");
    expect(platformOf(MAC)).toBe("desktop");
    expect(platformOf(null)).toBe("desktop");
  });
});

describe("smartTarget", () => {
  it("lands on the site while a store URL is unset", () => {
    expect(smartTarget("ios", {}, "en")).toBe("https://www.snanify.com/");
    expect(smartTarget("android", {}, "hi")).toBe("https://www.snanify.com/hi");
    expect(smartTarget("desktop", { APP_STORE_URL: "https://x.test" }, "en")).toBe("https://www.snanify.com/");
  });

  it("sends iOS to the App Store", () => {
    const url = "https://apps.apple.com/app/id1";
    expect(smartTarget("ios", { APP_STORE_URL: url }, "en")).toBe(url);
  });

  it("sends Android to Play with the referrer", () => {
    const play = "https://play.google.com/store/apps/details?id=com.snanify.app";
    expect(smartTarget("android", { PLAY_STORE_URL: play }, "en", "abc")).toBe(
      `${play}&referrer=utm_source%3Dwhatsapp%26utm_campaign%3Dabc`,
    );
  });
});

describe("isPreviewBot", () => {
  it("flags link previewers and crawlers, not phones", () => {
    expect(isPreviewBot("WhatsApp/2.23.20.0 A")).toBe(true);
    expect(isPreviewBot("facebookexternalhit/1.1")).toBe(true);
    expect(isPreviewBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isPreviewBot(IPHONE)).toBe(false);
    expect(isPreviewBot(PIXEL)).toBe(false);
    expect(isPreviewBot(null)).toBe(false);
  });

  it("reads bot as a word or a crawler's versioned name, so a Cubot phone is a person", () => {
    expect(isPreviewBot("Mozilla/5.0 (Linux; Android 10; CUBOT X30) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36")).toBe(false);
    expect(isPreviewBot("Mozilla/5.0 (Linux; Android 11; Cubot_Note_8 Build/RP1A) Chrome/120.0 Mobile Safari/537.36")).toBe(false);
    expect(isPreviewBot("Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)")).toBe(true);
    expect(isPreviewBot("some bot 1.0")).toBe(true);
    expect(isPreviewBot("Mozilla/5.0 (compatible; bingbot/2.0)")).toBe(true);
  });
});

describe("cleanRef", () => {
  it("keeps a plain ref and drops anything else", () => {
    expect(cleanRef("abc-1")).toBe("abc-1");
    expect(cleanRef("ABC")).toBe("abc");
    expect(cleanRef("a b")).toBeNull();
    expect(cleanRef("x".repeat(40))).toBe("x".repeat(32));
    expect(cleanRef(null)).toBeNull();
  });
});

describe("recordClick", () => {
  it("writes one row", async () => {
    const db = await freshDb();
    await recordClick(db, { ref: "abc", platform: "ios", country: "US" });
    const rows = await db.select().from(linkClicks);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ ref: "abc", platform: "ios", country: "US" });
  });
});

describe("the association files", () => {
  it("builds the Apple file from the team id", () => {
    expect(aasa("ABCDE12345")?.applinks.details[0].appIDs[0]).toBe("ABCDE12345.com.snanify.app");
    expect(aasa("ABCDE12345")?.applinks.details[0].components).toEqual([{ "/": "/a" }, { "/": "/hi/a" }]);
    expect(aasa(undefined)).toBeNull();
  });

  it("builds the Android file from the certificate", () => {
    const [statement] = assetlinks("AA:BB")!;
    expect(statement.relation).toEqual(["delegate_permission/common.handle_all_urls"]);
    expect(statement.target).toMatchObject({ package_name: "com.snanify.app", sha256_cert_fingerprints: ["AA:BB"] });
    expect(assetlinks(undefined)).toBeNull();
    const two = assetlinks("AA:BB, CC:DD,, ")![0];
    expect(two.target.sha256_cert_fingerprints).toEqual(["AA:BB", "CC:DD"]);
  });

  it("answers 404 when unset and JSON when set", async () => {
    expect(jsonOr404(null).status).toBe(404);
    const ok = jsonOr404(aasa("T"));
    expect(ok.status).toBe(200);
    expect(ok.headers.get("content-type")).toContain("application/json");
  });
});
