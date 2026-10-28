import { db } from "@/db";
import { EVENT_NAMES } from "@/db/app-schema";
import { ingest, InvalidEvent, MAX_EVENTS, requestMeta, type IngestInput } from "@/lib/app-events";
import { allow, clientKey } from "@/lib/limiter";

/* The phone app reports a device and a few events. Writes to the app schema. */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 64 * 1024;
const CONSENTS = ["granted", "denied", "not-required"];
const DEVICE_TEXT = ["platform", "model", "osVersion", "appVersion", "locale", "lang", "timeZone"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function bad(message: string): Response {
  return Response.json({ error: message }, { status: 400 });
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function parse(body: unknown): IngestInput | string {
  if (!isObject(body) || !isObject(body.device) || !Array.isArray(body.events)) return "shape";
  const d = body.device;
  if (typeof d.id !== "string" || !UUID.test(d.id)) return "device id";
  for (const k of DEVICE_TEXT) {
    if (typeof d[k] !== "string" || d[k].length === 0 || d[k].length > 100) return `device ${k}`;
  }
  if (d.installRef !== undefined && (typeof d.installRef !== "string" || d.installRef.length > 100))
    return "device installRef";
  if (typeof d.consent !== "string" || !CONSENTS.includes(d.consent)) return "device consent";
  if (body.events.length > MAX_EVENTS) return "too many events";
  for (const e of body.events) {
    if (!isObject(e) || typeof e.name !== "string" || !(EVENT_NAMES as readonly string[]).includes(e.name))
      return "event name";
    if (typeof e.id !== "string" || !UUID.test(e.id)) return "event id";
    if (typeof e.at !== "string" || Number.isNaN(Date.parse(e.at))) return "event time";
    if (e.props !== undefined) {
      if (!isObject(e.props)) return "event props";
      for (const v of Object.values(e.props)) {
        if (typeof v !== "string" && typeof v !== "number" && typeof v !== "boolean")
          return "event props";
      }
    }
  }
  return body as unknown as IngestInput;
}

export async function POST(request: Request): Promise<Response> {
  if (!allow(clientKey(request), 60, 60_000)) {
    return Response.json({ error: "slow down" }, { status: 429 });
  }
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return bad("body too large");
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return bad("json");
  }
  const input = parse(json);
  if (typeof input === "string") return bad(input);
  try {
    return Response.json(await ingest(db, input, requestMeta(request)));
  } catch (e) {
    if (e instanceof InvalidEvent) return bad(e.message);
    throw e;
  }
}
