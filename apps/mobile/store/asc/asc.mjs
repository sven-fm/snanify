/* A small App Store Connect API client. The token is signed with the team's admin key, kept
   outside the repo (see checklist.md, step 1). */
import crypto from "node:crypto";
import fs from "node:fs";
const KEY = fs.readFileSync("/Users/sven/dev/admin/AuthKey_AA9W66RNP6.p8", "utf8");
const b64u = (b) => Buffer.from(b).toString("base64url");
function token() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64u(JSON.stringify({ alg: "ES256", kid: "AA9W66RNP6", typ: "JWT" }));
  const p = b64u(JSON.stringify({ iss: "78d0bf88-df50-46e9-9522-a38f849051ce", iat: now, exp: now + 1100, aud: "appstoreconnect-v1" }));
  const sig = crypto.sign("sha256", Buffer.from(`${h}.${p}`), { key: KEY, dsaEncoding: "ieee-p1363" });
  return `${h}.${p}.${b64u(sig)}`;
}
export async function api(method, path, body) {
  const url = path.startsWith("http") ? path : `https://api.appstoreconnect.apple.com${path}`;
  const r = await fetch(url, { method, headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let json; try { json = text ? JSON.parse(text) : {}; } catch { json = { raw: text }; }
  if (!r.ok) { const e = new Error(`${method} ${path} ${r.status}: ${JSON.stringify(json.errors ?? json).slice(0, 1500)}`); e.status = r.status; e.json = json; throw e; }
  return json;
}
export const APP = "6842399246";
