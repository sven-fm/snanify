/* Sends a Snanify version to App Review. It attaches the newest processed build of that
   version, carries the review contact and notes over from the version before when they are
   missing, checks both, then makes a review submission with the version in it and submits it.
   From the repo root: node apps/mobile/store/asc/submit.mjs 1.0.1 [--check] */
import { api, APP } from "./asc.mjs";

const VERSION_STRING = process.argv.find((a) => /^\d+\.\d+(\.\d+)?$/.test(a));
const check = process.argv.includes("--check");
if (!VERSION_STRING) { console.log("usage: submit.mjs <version> [--check]"); process.exit(1); }

const versions = (await api("GET", `/v1/apps/${APP}/appStoreVersions?filter[platform]=IOS`)).data;
const me = versions.find((x) => x.attributes.versionString === VERSION_STRING);
if (!me) { console.log("no version", VERSION_STRING); process.exit(1); }
const VERSION = me.id;

// The build: the newest valid one uploaded under this version string.
const builds = (await api("GET", `/v1/builds?filter[app]=${APP}&filter[preReleaseVersion.version]=${VERSION_STRING}&filter[processingState]=VALID&sort=-uploadedDate&limit=1`)).data;
if (builds[0]) await api("PATCH", `/v1/appStoreVersions/${VERSION}/relationships/build`, { data: { type: "builds", id: builds[0].id } });

// The review details: copied from the previous version when this one has none.
const cur = await api("GET", `/v1/appStoreVersions/${VERSION}/appStoreReviewDetail`).catch(() => ({ data: null }));
if (!cur.data) {
  const prev = versions.filter((x) => x.id !== VERSION).sort((a, b) => b.attributes.createdDate.localeCompare(a.attributes.createdDate))[0];
  const from = prev && (await api("GET", `/v1/appStoreVersions/${prev.id}/appStoreReviewDetail`).catch(() => ({ data: null }))).data;
  if (from) {
    const { contactFirstName, contactLastName, contactPhone, contactEmail, notes, demoAccountRequired } = from.attributes;
    await api("POST", `/v1/appStoreReviewDetails`, { data: { type: "appStoreReviewDetails", attributes: { contactFirstName, contactLastName, contactPhone, contactEmail, notes, demoAccountRequired }, relationships: { appStoreVersion: { data: { type: "appStoreVersions", id: VERSION } } } } });
    console.log("review details copied from", prev.attributes.versionString);
  }
}

const v = await api("GET", `/v1/appStoreVersions/${VERSION}?include=build,appStoreReviewDetail`);
const build = v.included?.find((x) => x.type === "builds");
const review = v.included?.find((x) => x.type === "appStoreReviewDetails")?.attributes ?? {};
const missing = [];
if (!build) missing.push("a build");
for (const k of ["contactFirstName", "contactLastName", "contactPhone", "contactEmail"]) if (!review[k]) missing.push(k);
console.log(`version ${v.data.attributes.versionString}, ${v.data.attributes.appStoreState}, build ${build?.attributes.version ?? "none"}`);
if (missing.length) { console.log("missing:", missing.join(", ")); process.exit(1); }
if (check) { console.log("ready"); process.exit(0); }

const sub = (await api("POST", `/v1/reviewSubmissions`, { data: { type: "reviewSubmissions", attributes: { platform: "IOS" }, relationships: { app: { data: { type: "apps", id: APP } } } } })).data;
await api("POST", `/v1/reviewSubmissionItems`, { data: { type: "reviewSubmissionItems", relationships: { reviewSubmission: { data: { type: "reviewSubmissions", id: sub.id } }, appStoreVersion: { data: { type: "appStoreVersions", id: VERSION } } } } });
const done = await api("PATCH", `/v1/reviewSubmissions/${sub.id}`, { data: { type: "reviewSubmissions", id: sub.id, attributes: { submitted: true } } });
console.log("submitted:", done.data.attributes.state);
