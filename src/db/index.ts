import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as websiteSchema from "@/db/schema";
import * as appSchema from "@/db/app-schema";

const schema = { ...websiteSchema, ...appSchema };

/* ---------------------------------------------------------------------------
   The one database connection.

   NEON OVER WEBSOCKET, NOT OVER HTTP, AND THE REASON MATTERS.

   The HTTP driver is the obvious choice for serverless: no pool, no connection
   to leak when an invocation is frozen, one round trip per query. It was the
   first thing here, and it was wrong, because it does not support transactions
   at all. It does not degrade or batch them; `db.transaction()` throws "No
   transactions support in neon-http driver" the moment it is called.

   That is fatal for every write here that must land whole: the app's backup
   (src/lib/app-backup.ts) locks an account's row, merges its Patras by day
   and writes them back,
   and the app's events (src/lib/app-events.ts) upsert the install and append
   its moments in one go. A transaction needs a session, so the driver is the
   WebSocket one.

   The failure is invisible in tests, which run against Postgres in process,
   and surfaces only against the real database.

   The pool is created once per module load and reused across invocations on a
   live instance.
   --------------------------------------------------------------------------- */

function connectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is missing. Run `vercel env pull .env.local` to fetch it from Neon.",
    );
  }
  return url;
}

const pool = new Pool({ connectionString: connectionString() });

export const db = drizzle(pool, { schema });

export type Database = typeof db;

export * from "@/db/schema";
