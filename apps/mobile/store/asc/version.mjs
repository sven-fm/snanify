/* Makes the next App Store version and writes its What's New in every locale, from the two
   "What's New, version <version>" blocks in store/app-store.md (English first, Hindi second).
   The screenshots and the app preview carry over from the version before.
   From the repo root: node apps/mobile/store/asc/version.mjs 1.1.0 */
import { api, APP } from "./asc.mjs";
import fs from "node:fs";

const VERSION = process.argv[2];
if (!VERSION) { console.log("usage: version.mjs <version>"); process.exit(1); }
const listing = fs.readFileSync(new URL("../app-store.md", import.meta.url), "utf8");
const blocks = [...listing.matchAll(new RegExp(`### What's New, version ${VERSION.replaceAll(".", "\\.")}\\n\\n\`\`\`\\n([\\s\\S]*?)\\n\`\`\``, "g"))].map((m) => m[1]);
if (blocks.length !== 2) { console.log(`app-store.md holds ${blocks.length} What's New blocks for ${VERSION}; it needs two`); process.exit(1); }
const WHATS_NEW = { en: blocks[0], hi: blocks[1] };

const all = (await api("GET", `/v1/apps/${APP}/appStoreVersions?filter[platform]=IOS`)).data;
let v = all.find((x) => x.attributes.versionString === VERSION);
if (!v) {
  v = (await api("POST", `/v1/appStoreVersions`, { data: { type: "appStoreVersions", attributes: { platform: "IOS", versionString: VERSION, copyright: "2026 Newconic" }, relationships: { app: { data: { type: "apps", id: APP } } } } })).data;
  console.log("version", VERSION, "created", v.id);
} else console.log("version", VERSION, v.attributes.appStoreState, v.id);

const locs = (await api("GET", `/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`)).data;
for (const l of locs) {
  const lang = l.attributes.locale === "hi" ? "hi" : "en";
  await api("PATCH", `/v1/appStoreVersionLocalizations/${l.id}`, { data: { type: "appStoreVersionLocalizations", id: l.id, attributes: { whatsNew: WHATS_NEW[lang] } } });
  const shots = await api("GET", `/v1/appStoreVersionLocalizations/${l.id}/appScreenshotSets`);
  const previews = await api("GET", `/v1/appStoreVersionLocalizations/${l.id}/appPreviewSets`);
  console.log(l.attributes.locale, lang, "what's new written;", shots.data.length, "screenshot sets,", previews.data.length, "preview sets");
}
