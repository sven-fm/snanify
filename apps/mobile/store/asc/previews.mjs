/* Makes the next App Store version and puts the app preview on it, in every locale: the
   English video on the four English storefronts, the Hindi one on Hindi. A live version is
   locked, so a preview always rides on a new one. Render the videos first:
     node ads/showcase/render.mjs --apple
   From the repo root: node apps/mobile/store/asc/previews.mjs 1.0.1 */
import { api, APP } from "./asc.mjs";
import fs from "node:fs";
import crypto from "node:crypto";

const VERSION = process.argv[2];
if (!VERSION) { console.log("usage: previews.mjs <version>"); process.exit(1); }
const POSTER = "00:00:18:15"; // the Sankalp Patra pulled from the phone
const WHATS_NEW = {
  en: "Thank you for your first mornings with Snanify. This update keeps the snan, the Sankalp Patra and the muhurat running smoothly.",
  hi: "Snanify के साथ आपकी पहली सुबहों के लिए धन्यवाद। यह अपडेट स्नान, संकल्प पत्र और मुहूर्त को सुचारु रखता है।",
};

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
  const sets = await api("GET", `/v1/appStoreVersionLocalizations/${l.id}/appPreviewSets`);
  let set = sets.data.find((s) => s.attributes.previewType === "IPHONE_67");
  if (set) { const old = await api("GET", `/v1/appPreviewSets/${set.id}/appPreviews`); for (const o of old.data) await api("DELETE", `/v1/appPreviews/${o.id}`); }
  else set = (await api("POST", `/v1/appPreviewSets`, { data: { type: "appPreviewSets", attributes: { previewType: "IPHONE_67" }, relationships: { appStoreVersionLocalization: { data: { type: "appStoreVersionLocalizations", id: l.id } } } } })).data;
  const file = `snanify-preview-${lang}.mp4`, buf = fs.readFileSync(new URL(`../../../../ads/showcase/out/${file}`, import.meta.url));
  const p = (await api("POST", `/v1/appPreviews`, { data: { type: "appPreviews", attributes: { fileName: file, fileSize: buf.length, mimeType: "video/mp4", previewFrameTimeCode: POSTER }, relationships: { appPreviewSet: { data: { type: "appPreviewSets", id: set.id } } } } })).data;
  for (const op of p.attributes.uploadOperations) {
    const r = await fetch(op.url, { method: op.method, headers: Object.fromEntries(op.requestHeaders.map((h) => [h.name, h.value])), body: buf.subarray(op.offset, op.offset + op.length) });
    if (!r.ok) throw new Error(`upload ${file} ${r.status}`);
  }
  await api("PATCH", `/v1/appPreviews/${p.id}`, { data: { type: "appPreviews", id: p.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash("md5").update(buf).digest("hex") } } });
  console.log("preview", l.attributes.locale, lang);
}

// Apple processes the video for a few minutes; this waits for every one to come back.
for (let i = 0; i < 40; i++) {
  const states = [];
  for (const l of locs) {
    const sets = await api("GET", `/v1/appStoreVersionLocalizations/${l.id}/appPreviewSets?include=appPreviews`);
    for (const x of sets.included ?? []) states.push(`${l.attributes.locale}:${x.attributes.assetDeliveryState?.state}`);
  }
  console.log(states.join(" "));
  if (states.every((s) => s.endsWith("COMPLETE"))) break;
  if (states.some((s) => s.endsWith("FAILED"))) { console.log(JSON.stringify(locs.map((l) => l.id))); process.exit(1); }
  await new Promise((r) => setTimeout(r, 30000));
}
