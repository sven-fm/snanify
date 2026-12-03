import { api, APP } from "./asc.mjs";
const VERSION = "c29e5ef6-7f60-496e-9ae7-81803aad153e";
await api("PATCH", `/v1/apps/${APP}`, { data: { type: "apps", id: APP, attributes: { contentRightsDeclaration: "USES_THIRD_PARTY_CONTENT" } } });
console.log("content rights set");
const notes = `Snanify is free and needs no account or login.

1. Open the app and follow the short setup: choose a river, add household names, pick a prayer.
2. The Snan tab begins the three-minute sitting: the reading, the breath, the sankalp (press and hold), one minute of stillness, and the mark.
3. The mark ends on the Sankalp Patra, an image the person shares through the system share sheet (WhatsApp is the usual target).
4. The Muhurat tab shows Brahma muhurat and the tithi for the chosen city, with optional local reminders.

River figures: modelled daily discharge from the Copernicus GloFAS flood model, read through Open-Meteo (CC BY 4.0). Panchang timings are computed on the device.

Sign in with Apple or Google is optional and only backs up the Patras. Account deletion: Settings, Your account, Delete my account.`;
const cur = await api("GET", `/v1/appStoreVersions/${VERSION}/appStoreReviewDetail`);
const attributes = { notes, demoAccountRequired: false };
if (cur.data) await api("PATCH", `/v1/appStoreReviewDetails/${cur.data.id}`, { data: { type: "appStoreReviewDetails", id: cur.data.id, attributes } });
else await api("POST", `/v1/appStoreReviewDetails`, { data: { type: "appStoreReviewDetails", attributes, relationships: { appStoreVersion: { data: { type: "appStoreVersions", id: VERSION } } } } });
console.log("review notes set");
