import { api, APP } from "./asc.mjs";
const VERSION = "c29e5ef6-7f60-496e-9ae7-81803aad153e";
const locs = (await api("GET", `/v1/appStoreVersions/${VERSION}/appStoreVersionLocalizations`)).data;
for (const l of locs) {
  const sets = await api("GET", `/v1/appStoreVersionLocalizations/${l.id}/appScreenshotSets?include=appScreenshots`);
  const shots = (sets.included ?? []).map((s) => s.attributes.assetDeliveryState?.state);
  console.log(l.attributes.locale, "kw", [...l.attributes.keywords].length, "chars,", Buffer.byteLength(l.attributes.keywords), "bytes | desc", l.attributes.description.length, "| shots", shots.length, [...new Set(shots)].join(","));
}
const v = await api("GET", `/v1/appStoreVersions/${VERSION}?include=build`);
console.log("version", v.data.attributes.versionString, v.data.attributes.appStoreState, "copyright", v.data.attributes.copyright, "build", v.included?.[0]?.attributes.version);
const app = await api("GET", `/v1/apps/${APP}`);
console.log("contentRights", app.data.attributes.contentRightsDeclaration);
