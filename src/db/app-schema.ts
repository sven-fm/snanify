import {
  bigserial,
  index,
  jsonb,
  pgSchema,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/* ---------------------------------------------------------------------------
   The phone app's tables, in their own Postgres schema.

   The app is a separate product from the website. Its rows live in the `app`
   schema and never reference the website's tables, so the two can be read,
   exported or dropped without touching each other.

   A device is minted on the phone (its uuid is the identity), so the first
   open can be counted before any account exists. An account is optional and
   arrives later, with the backup.
   --------------------------------------------------------------------------- */

export const app = pgSchema("app");

/** The account the app offers after a few mornings, so a backup survives a new phone. Clerk holds the email. */
export const accounts = app.table("accounts", {
  /** The app's Clerk user id. */
  id: text("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One install of the app. */
export const devices = app.table(
  "devices",
  {
    /** Minted on the phone. */
    id: uuid("id").primaryKey(),
    /** "ios" or "android". */
    platform: text("platform").notNull(),
    /** Null when the person has denied consent. */
    model: text("model"),
    osVersion: text("os_version").notNull(),
    appVersion: text("app_version").notNull(),
    locale: text("locale").notNull(),
    /** The edition the app is read in: "en" or "hi". */
    lang: text("lang").notNull(),
    timeZone: text("time_zone").notNull(),
    /** The share link ref the install came from, when there was one. */
    installRef: text("install_ref"),
    ip: text("ip"),
    country: text("country"),
    region: text("region"),
    city: text("city"),
    /** "granted", "denied" or "not-required". */
    consent: text("consent").notNull(),
    accountId: text("account_id").references(() => accounts.id),
    firstSeen: timestamp("first_seen", { withTimezone: true }).notNull().defaultNow(),
    lastSeen: timestamp("last_seen", { withTimezone: true }).notNull().defaultNow(),
  },
  // An account's delete clears its devices' link by this column.
  (t) => [index("app_devices_account_idx").on(t.accountId)],
);

/** The names an event may carry. */
export const EVENT_NAMES = [
  "first_open",
  "location_set",
  "setup_done",
  "snan_started",
  "snan_done",
  "share_pressed",
  "share_opened",
  "second_session",
  "reminders_granted",
  "account_made",
] as const;

export type EventName = (typeof EVENT_NAMES)[number];

/** What a device did, as the phone saw it. `at` is the phone's clock, `received_at` ours. */
export const events = app.table(
  "events",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    /** Minted on the phone, so a retried batch lands once. */
    clientId: uuid("client_id").notNull().unique(),
    deviceId: uuid("device_id")
      .notNull()
      .references(() => devices.id),
    name: text("name").notNull(),
    at: timestamp("at", { withTimezone: true }).notNull(),
    props: jsonb("props").notNull().default({}),
    receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("app_events_name_at_idx").on(t.name, t.at), index("app_events_device_idx").on(t.deviceId)],
);

/** A tap on a share link, before anyone has the app. */
export const linkClicks = app.table("link_clicks", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  ref: text("ref"),
  /** "ios", "android" or "desktop". */
  platform: text("platform").notNull(),
  country: text("country"),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});

/** The one copy of a person's setup and sheets, kept for a new phone. */
export const backups = app.table("backups", {
  accountId: text("account_id")
    .primaryKey()
    .references(() => accounts.id),
  profile: jsonb("profile").notNull(),
  patras: jsonb("patras").notNull(),
  photoUrl: text("photo_url"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
