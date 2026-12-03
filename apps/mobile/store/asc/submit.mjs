/* Sends Snanify 1.0 to App Review. It checks first that the review contact is filled and a
   build is attached, then makes a review submission with the version in it and submits it.
   From the repo root: node apps/mobile/store/asc/submit.mjs [--check] */
import { api, APP } from "./asc.mjs";

const VERSION = "c29e5ef6-7f60-496e-9ae7-81803aad153e";
const check = process.argv.includes("--check");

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
