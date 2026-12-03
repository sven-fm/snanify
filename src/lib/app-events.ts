import { sql } from "drizzle-orm";
import type { PgColumn, PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { devices, events, EVENT_NAMES, type EventName } from "@/db/app-schema";
import { adsAllowed } from "@/lib/meta";

/* ---------------------------------------------------------------------------
   The intake for what the phone app reports: one device, a few events.

   `db` is injected so the route passes the real one and tests pass PGlite.
   When the person has denied consent, ip, city, region and model are not
   stored. The country stays: it decides whether consent is asked at all.
   --------------------------------------------------------------------------- */

export const MAX_EVENTS = 50;

export class InvalidEvent extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidEvent";
  }
}

export type IngestInput = {
  device: {
    id: string;
    platform: string;
    model: string;
    osVersion: string;
    appVersion: string;
    locale: string;
    lang: string;
    timeZone: string;
    installRef?: string;
    consent: "granted" | "denied" | "not-required";
  };
  events: { id: string; name: EventName; at: string; props?: Record<string, string | number | boolean> }[];
};

export type RequestMeta = {
  ip: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDb = PgDatabase<PgQueryResultHKT, any>;

const NAMES: readonly string[] = EVENT_NAMES;

function decode(value: string | null): string | null {
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** The caller's place, as Vercel's headers give it. */
export function requestMeta(req: Request): RequestMeta {
  const fwd = req.headers.get("x-forwarded-for");
  return {
    ip: fwd ? fwd.split(",")[0].trim() || null : null,
    country: decode(req.headers.get("x-vercel-ip-country")),
    region: decode(req.headers.get("x-vercel-ip-country-region")),
    city: decode(req.headers.get("x-vercel-ip-city")),
  };
}

export async function ingest(
  db: AnyDb,
  input: IngestInput,
  req: RequestMeta,
): Promise<{ consentRequired: boolean }> {
  if (input.events.length > MAX_EVENTS) throw new InvalidEvent("too many events");
  const rows = input.events.map((e) => {
    if (!NAMES.includes(e.name)) throw new InvalidEvent(`unknown event ${String(e.name)}`);
    const at = new Date(e.at);
    if (Number.isNaN(at.getTime())) throw new InvalidEvent("bad event time");
    return { clientId: e.id, deviceId: input.device.id, name: e.name, at, props: e.props ?? {} };
  });

  const d = input.device;
  const denied = d.consent === "denied";
  const values = {
    platform: d.platform,
    model: denied ? null : d.model,
    osVersion: d.osVersion,
    appVersion: d.appVersion,
    locale: d.locale,
    lang: d.lang,
    timeZone: d.timeZone,
    installRef: d.installRef ?? null,
    ip: denied ? null : req.ip,
    country: req.country,
    region: denied ? null : req.region,
    city: denied ? null : req.city,
    consent: d.consent,
  };

  // A call without geo (a header the edge did not send) keeps what is known.
  const keep = (col: PgColumn) => sql`coalesce(excluded.${sql.identifier(col.name)}, ${col})`;
  await db.transaction(async (tx) => {
    await tx
      .insert(devices)
      .values({ id: d.id, ...values })
      .onConflictDoUpdate({
        target: devices.id,
        set: {
          ...values,
          country: keep(devices.country),
          ip: denied ? null : keep(devices.ip),
          region: denied ? null : keep(devices.region),
          city: denied ? null : keep(devices.city),
          lastSeen: sql`now()`,
        },
      });
    if (rows.length > 0) await tx.insert(events).values(rows).onConflictDoNothing();
  });

  return { consentRequired: !adsAllowed(req.country) };
}
