import { alertOwner } from "@/lib/alert";
import { timingSafeEqual } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { db, users } from "@/db";
import { sendReminder } from "@/lib/email";
import { isDue, localDate, type Remindable } from "@/lib/reminders";
import { getLiveSnapshot } from "@/lib/riverdata";
import { getGhat } from "@/content/rivers";
import { waterName } from "@/content/names";
import { profiles, sittings } from "@/db/schema";
import type { Lang } from "@/lib/locales";

/* ---------------------------------------------------------------------------
   The morning reminder, sent hourly to whoever is due.

   GITHUB RUNS THE CLOCK. A reminder that respects somebody's own hour has to
   be checked every hour, and a Vercel Hobby account allows one cron a day, so
   `vercel.json` carries no cron and .github/workflows/reminders.yml calls this
   endpoint on the hour with CRON_SECRET as a bearer token. Vercel Pro would
   let the schedule move back here in one line:

     "crons": [{ "path": "/api/cron/reminders", "schedule": "0 * * * *" }]

   The endpoint is idempotent per person per local day, so a late or repeated
   tick is harmless.

   IT SAYS WHAT THE RIVER IS DOING, and nothing else. No streak, no count, no
   day missed. The only true reason to open it is that the water is running the
   way it is running this morning, so that is the whole message.

   ONLY PEOPLE WHO SIT. Somebody with a sitting in the last thirty days gets
   it; somebody who has drifted away gets nothing, because a daily email to a
   person who stopped is noise in their inbox. The link opens the Snan tab.

   THE WRITE HAPPENS BEFORE THE SEND. `last_reminded_on` is set first, guarded
   on its own previous value, so two overlapping runs cannot both claim the
   same person. Losing a reminder to a failed send is better than sending two,
   and the next day's is unaffected either way.
   --------------------------------------------------------------------------- */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function authorised(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;

  const header = request.headers.get("authorization") ?? "";
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: Request): Promise<Response> {
  if (!authorised(request)) return new Response("no", { status: 401 });

  const at = new Date();

  /* Everybody with the reminder on, a finished profile and a sitting in the
     last thirty days. */
  const candidates = await db
    .select({
      id: users.id,
      email: users.email,
      tz: users.tz,
      locale: users.locale,
      reminderHour: users.reminderHour,
      reminderOn: users.reminderOn,
      lastRemindedOn: users.lastRemindedOn,
      waterSlug: profiles.waterSlug,
    })
    .from(users)
    .innerJoin(profiles, eq(profiles.userId, users.id))
    .where(
      and(
        eq(users.reminderOn, true),
        sql`${profiles.completedAt} is not null`,
        sql`exists (select 1 from ${sittings} where ${sittings.userId} = ${users.id} and ${sittings.keptAt} > ${new Date(at.getTime() - THIRTY_DAYS_MS).toISOString()}::timestamptz)`,
      ),
    );

  const due = candidates.filter((person) =>
    isDue(
      {
        id: person.id,
        tz: person.tz,
        reminderHour: person.reminderHour,
        reminderOn: person.reminderOn,
        lastRemindedOn: person.lastRemindedOn,
      } satisfies Remindable,
      at,
    ),
  );

  if (due.length === 0) {
    return Response.json({ checked: candidates.length, sent: 0 });
  }

  const snapshot = await getLiveSnapshot();
  let sent = 0;

  for (const person of due) {
    const today = localDate(at, person.tz);

    /* Claim the day first. The guard on the previous value is what makes two
       overlapping runs safe: the second updates no rows and skips. */
    const claimed = await db
      .update(users)
      .set({ lastRemindedOn: today })
      .where(
        and(
          eq(users.id, person.id),
          person.lastRemindedOn === null
            ? sql`${users.lastRemindedOn} is null`
            : eq(users.lastRemindedOn, person.lastRemindedOn),
        ),
      )
      .returning({ id: users.id });

    if (claimed.length === 0) continue;

    const water = snapshot.waters.find((w) => w.slug === person.waterSlug);
    const ghat = getGhat(person.waterSlug);
    const lang: Lang = person.locale === "hi" ? "hi" : "en";

    try {
      const result = await sendReminder({
        to: person.email,
        userId: person.id,
        lang,
        water: ghat ? waterName(ghat, "river", lang) : person.waterSlug,
        band: water?.discharge.kind === "modelled" ? water.discharge.percentile.band : "usual",
        percentile: water?.discharge.kind === "modelled" ? water.discharge.percentile.value : null,
        cumecs: water?.discharge.kind === "modelled" ? water.discharge.cumecs : null,
      });
      if (result.sent) sent += 1;
    } catch (error) {
      console.error("reminders: could not send to", person.id, error);
      await alertOwner("reminders: could not send", `person ${person.id}\n${error instanceof Error ? `${error.message}\n${error.stack ?? ""}` : String(error)}`);
    }
  }

  return Response.json({ checked: candidates.length, due: due.length, sent });
}
