/* Fills the App Store Connect record for Snanify from apps/mobile/store/app-store.md:
   the name, subtitle and privacy URL per locale, the categories, the description, keywords
   and promotional text, the copyright and the build, the age rating, the price and the
   territories, and the screenshots from screens/out (flattened to opaque RGB, as Apple asks).
   From the repo root: node apps/mobile/store/asc/push.mjs [info|version|age|price|shots|dry] <version>
   The version and shots steps work on the version named, with its newest valid build. */
import { api, APP } from "./asc.mjs";
import fs from "node:fs";
import crypto from "node:crypto";
import os from "node:os";
import { execFileSync } from "node:child_process";
// The version string as the second argument (it must exist: version.mjs makes it), and its newest valid build.
const INFO = "6ff64aa3-f3ce-402e-8d3a-d2778706443f";
const VERSION_STRING = process.argv[3];
if (!VERSION_STRING && !["dry", "info", "age", "price"].includes(process.argv[2])) { console.log("usage: push.mjs <step> <version>"); process.exit(1); }
const VERSION = VERSION_STRING && (await api("GET", `/v1/apps/${APP}/appStoreVersions?filter[platform]=IOS&filter[versionString]=${VERSION_STRING}`)).data[0]?.id;
const BUILD = VERSION_STRING && (await api("GET", `/v1/builds?filter[app]=${APP}&filter[preReleaseVersion.version]=${VERSION_STRING}&filter[processingState]=VALID&sort=-uploadedDate&limit=1`)).data[0]?.id;
if (VERSION_STRING && !VERSION) { console.log("no version", VERSION_STRING, "yet: run version.mjs first"); process.exit(1); }
const md = fs.readFileSync(new URL("../app-store.md", import.meta.url), "utf8");
const en = md.slice(md.indexOf("## English"), md.indexOf("## Hindi")), hi = md.slice(md.indexOf("## Hindi"), md.indexOf("## Screenshots"));
const block = (sec, head, n = 0) => { let i = sec.indexOf(head); if (i < 0) throw new Error("no " + head); for (let k = 0; k <= n; k++) { i = sec.indexOf("```\n", i) + 4; if (k < n) i = sec.indexOf("\n```", i) + 4; } return sec.slice(i, sec.indexOf("\n```", i)); };
const step = process.argv[2] ?? "all";
const URLS = { marketingUrl: "https://www.snanify.com", supportUrl: "https://www.snanify.com/faq" };
const L = {
  "en-US": { name: "Snanify: Ganga Snan & Panchang", subtitle: "Hindu Calendar, Muhurat, Tithi", keywords: block(en, "**Set A"), description: block(en, "### Description"), promotionalText: block(en, "### Promotional text") },
  "en-GB": { name: "Snanify: Ganga Snan & Panchang", subtitle: "Brahma Muhurat & Ekadashi Days", keywords: block(en, "**Set B"), description: block(en, "### Description"), promotionalText: block(en, "### Promotional text") },
  "en-CA": { name: "Snanify: Ganga Snan & Panchang", subtitle: "Hindu Calendar, Muhurat, Tithi", keywords: block(en, "**Set C"), description: block(en, "### Description"), promotionalText: block(en, "### Promotional text") },
  "en-AU": { name: "Snanify: Ganga Snan & Panchang", subtitle: "Hindu Calendar, Muhurat, Tithi", keywords: block(en, "**Set C"), description: block(en, "### Description"), promotionalText: block(en, "### Promotional text") },
  "hi": { name: block(hi, "### Name"), subtitle: block(hi, "### Subtitle"), keywords: block(hi, "### Keywords", 1), keywordsSafe: block(hi, "### Keywords", 0), description: block(hi, "### Description"), promotionalText: block(hi, "### Promotional text") },
};
if (step === "dry") { for (const [k, v] of Object.entries(L)) console.log(k, v.name, "|", v.subtitle, "|", v.keywords, "|", v.promotionalText.slice(0, 50), "|", v.description.slice(0, 50), v.description.length); process.exit(0); }
const log = (...a) => console.log(...a);

if (step === "all" || step === "info") {
  // App info: name, subtitle and privacy URL per locale; categories.
  const have = Object.fromEntries((await api("GET", `/v1/appInfos/${INFO}/appInfoLocalizations`)).data.map((d) => [d.attributes.locale, d.id]));
  for (const [loc, v] of Object.entries(L)) {
    const attributes = { name: v.name, subtitle: v.subtitle, privacyPolicyUrl: "https://www.snanify.com/privacy" };
    if (have[loc]) await api("PATCH", `/v1/appInfoLocalizations/${have[loc]}`, { data: { type: "appInfoLocalizations", id: have[loc], attributes } });
    else await api("POST", `/v1/appInfoLocalizations`, { data: { type: "appInfoLocalizations", attributes: { locale: loc, ...attributes }, relationships: { appInfo: { data: { type: "appInfos", id: INFO } } } } });
    log("info", loc);
  }
  await api("PATCH", `/v1/appInfos/${INFO}`, { data: { type: "appInfos", id: INFO, relationships: { primaryCategory: { data: { type: "appCategories", id: "LIFESTYLE" } }, secondaryCategory: { data: { type: "appCategories", id: "REFERENCE" } } } } });
  log("categories");
}

if (step === "all" || step === "version") {
  const have = Object.fromEntries((await api("GET", `/v1/appStoreVersions/${VERSION}/appStoreVersionLocalizations`)).data.map((d) => [d.attributes.locale, d.id]));
  for (const [loc, v] of Object.entries(L)) {
    const mk = (keywords) => ({ description: v.description, keywords, promotionalText: v.promotionalText, ...URLS });
    const send = async (attributes) => have[loc]
      ? api("PATCH", `/v1/appStoreVersionLocalizations/${have[loc]}`, { data: { type: "appStoreVersionLocalizations", id: have[loc], attributes } })
      : api("POST", `/v1/appStoreVersionLocalizations`, { data: { type: "appStoreVersionLocalizations", attributes: { locale: loc, ...attributes }, relationships: { appStoreVersion: { data: { type: "appStoreVersions", id: VERSION } } } } }).then((r) => (have[loc] = r.data.id, r));
    try { await send(mk(v.keywords)); log("version", loc, "keywords long"); }
    catch (e) { if (!v.keywordsSafe) throw e; log("long keywords refused:", e.message.slice(0, 300)); await send(mk(v.keywordsSafe)); log("version", loc, "keywords safe"); }
  }
  await api("PATCH", `/v1/appStoreVersions/${VERSION}`, { data: { type: "appStoreVersions", id: VERSION, attributes: { copyright: "2026 Newconic" }, ...(BUILD ? { relationships: { build: { data: { type: "builds", id: BUILD } } } } : {}) } });
  log("copyright and build", BUILD ?? "none yet");
}

if (step === "all" || step === "age") {
  const none = ["alcoholTobaccoOrDrugUseOrReferences", "contests", "gamblingSimulated", "horrorOrFearThemes", "matureOrSuggestiveThemes", "medicalOrTreatmentInformation", "profanityOrCrudeHumor", "sexualContentGraphicAndNudity", "sexualContentOrNudity", "violenceCartoonOrFantasy", "violenceRealistic", "violenceRealisticProlongedGraphicOrSadistic", "gunsOrOtherWeapons"];
  const no = ["gambling", "unrestrictedWebAccess", "lootBox", "messagingAndChat", "parentalControls", "ageAssurance", "userGeneratedContent", "advertising", "healthOrWellnessTopics", "socialMedia"];
  let attributes = { ...Object.fromEntries(none.map((k) => [k, "NONE"])), ...Object.fromEntries(no.map((k) => [k, false])) };
  for (let tries = 0; tries < 12; tries++) {
    try { await api("PATCH", `/v1/ageRatingDeclarations/${INFO}`, { data: { type: "ageRatingDeclarations", id: INFO, attributes } }); log("age rating", Object.keys(attributes).length, "answers"); break; }
    catch (e) {
      const bad = (e.json?.errors ?? []).map((x) => x.source?.pointer?.split("/").pop()).filter(Boolean);
      if (!bad.length) throw e;
      log("dropping", bad.join(",")); for (const b of bad) delete attributes[b];
    }
  }
}

if (step === "all" || step === "price") {
  const pts = await api("GET", `/v1/apps/${APP}/appPricePoints?filter[territory]=USA&limit=200`);
  const free = pts.data.find((p) => Number(p.attributes.customerPrice) === 0);
  try {
    await api("POST", `/v1/appPriceSchedules`, { data: { type: "appPriceSchedules", relationships: { app: { data: { type: "apps", id: APP } }, baseTerritory: { data: { type: "territories", id: "USA" } }, manualPrices: { data: [{ type: "appPrices", id: "${p0}" }] } } },
      included: [{ type: "appPrices", id: "${p0}", attributes: { startDate: null }, relationships: { appPricePoint: { data: { type: "appPricePoints", id: free.id } } } }] });
    log("price free");
  } catch (e) { log("price:", e.message.slice(0, 400)); }
  // Every territory but mainland China, which needs an ICP filing.
  const terr = []; let next = `/v1/territories?limit=200`;
  while (next) { const r = await api("GET", next); terr.push(...r.data.map((d) => d.id)); next = r.links?.next; }
  const ids = terr;
  try {
    await api("POST", `/v2/appAvailabilities`, { data: { type: "appAvailabilities", attributes: { availableInNewTerritories: true }, relationships: { app: { data: { type: "apps", id: APP } }, territoryAvailabilities: { data: ids.map((_, i) => ({ type: "territoryAvailabilities", id: `\${t${i}}` })) } } },
      included: ids.map((t, i) => ({ type: "territoryAvailabilities", id: `\${t${i}}`, attributes: { available: t !== "CHN" }, relationships: { territory: { data: { type: "territories", id: t } } } })) });
    log("available in", ids.length - 1, "territories, China mainland off");
  } catch (e) { log("availability:", e.message.slice(0, 400)); }
}

function flat(lang) {
  const src = new URL(`../screens/out/${lang}/`, import.meta.url).pathname, dir = `${os.tmpdir()}/snanify-shots-${lang}`;
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(src).filter((f) => f.endsWith(".png"))) execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", src + f, "-pix_fmt", "rgb24", `${dir}/${f}`]);
  return dir;
}
if (step === "all" || step === "shots") {
  const locs = (await api("GET", `/v1/appStoreVersions/${VERSION}/appStoreVersionLocalizations`)).data;
  for (const l of locs) {
    const lang = l.attributes.locale === "hi" ? "hi" : "en";
    const sets = await api("GET", `/v1/appStoreVersionLocalizations/${l.id}/appScreenshotSets`);
    let set = sets.data.find((s) => s.attributes.screenshotDisplayType === "APP_IPHONE_67");
    if (set) { const old = await api("GET", `/v1/appScreenshotSets/${set.id}/appScreenshots`); for (const o of old.data) await api("DELETE", `/v1/appScreenshots/${o.id}`); }
    else set = (await api("POST", `/v1/appScreenshotSets`, { data: { type: "appScreenshotSets", attributes: { screenshotDisplayType: "APP_IPHONE_67" }, relationships: { appStoreVersionLocalization: { data: { type: "appStoreVersionLocalizations", id: l.id } } } } })).data;
    const dir = flat(lang);
    for (const f of fs.readdirSync(dir).sort()) {
      const buf = fs.readFileSync(`${dir}/${f}`);
      const shot = (await api("POST", `/v1/appScreenshots`, { data: { type: "appScreenshots", attributes: { fileName: f, fileSize: buf.length }, relationships: { appScreenshotSet: { data: { type: "appScreenshotSets", id: set.id } } } } })).data;
      for (const op of shot.attributes.uploadOperations) {
        const r = await fetch(op.url, { method: op.method, headers: Object.fromEntries(op.requestHeaders.map((h) => [h.name, h.value])), body: buf.subarray(op.offset, op.offset + op.length) });
        if (!r.ok) throw new Error(`upload ${f} ${r.status}`);
      }
      await api("PATCH", `/v1/appScreenshots/${shot.id}`, { data: { type: "appScreenshots", id: shot.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash("md5").update(buf).digest("hex") } } });
    }
    log("screenshots", l.attributes.locale, lang);
  }
}
