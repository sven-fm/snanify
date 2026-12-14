"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clerkClient } from "@clerk/nextjs/server";
import { db, profiles, sittings, users } from "@/db";
import { requireUser } from "@/lib/auth";
import { remove, removePortraits } from "@/lib/blob";
import { localePath, type Lang } from "@/lib/locales";

const ROUTE = "/settings/account";

/* ---------------------------------------------------------------------------
   What somebody can do to their own account.

   DELETION IS REAL AND IT IS IN THE ORDER /privacy STATES. The files go
   first, because a blob whose row is gone is a file nobody can find to delete
   afterwards. Then our rows, which cascade from `users`. Then the sign-in.
   That order is the safe one when a step fails: if the rows cannot be
   deleted, the person can still sign in and press the button again; if the
   sign-in cannot be deleted after the rows are gone, what is left is a login
   with no personal data behind it, and the button works again from a fresh,
   empty account. The other order could strand the email, the names and the
   sankalp under an id nobody can sign in as to retry.

   The paid site's purchase and ledger rows (archived, docs/payments-archive.md)
   cascade with the user too: they are personal data, so they go. If that
   ever needs reversing, it reverses here and in the privacy page together,
   not in one of them.

   Only the server's copy goes. The phone's own copy of the sheet and the
   Patras lives in the browser, and the person clears it there.
   --------------------------------------------------------------------------- */

export async function setReminder(lang: Lang, formData: FormData): Promise<void> {
  const user = await requireUser(lang, ROUTE);

  const on = formData.get("reminderOn") === "1";
  const hour = Number(formData.get("reminderHour"));

  await db
    .update(users)
    .set({
      reminderOn: on,
      reminderHour: Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : user.reminderHour,
    })
    .where(eq(users.id, user.id));

  revalidatePath(localePath(lang, ROUTE));
}

export async function deleteAccount(lang: Lang, formData: FormData): Promise<void> {
  const user = await requireUser(lang, ROUTE);

  /* Typed, not clicked. A modal is dismissed by a thumb that was aiming
     somewhere else; a word has to be meant. */
  if (String(formData.get("confirm") ?? "").trim().toLowerCase() !== "delete") {
    redirect(`${localePath(lang, ROUTE)}?confirm=1`);
  }

  const [profile, kept] = await Promise.all([
    db
      .select({ portraitKey: profiles.portraitKey })
      .from(profiles)
      .where(eq(profiles.userId, user.id))
      .limit(1),
    db
      .select({ portraitKey: sittings.portraitKey, imageKey: sittings.imageKey })
      .from(sittings)
      .where(eq(sittings.userId, user.id)),
  ]);

  const keys = new Set<string>();
  if (profile[0]?.portraitKey) keys.add(profile[0].portraitKey);
  for (const row of kept) {
    if (row.portraitKey) keys.add(row.portraitKey);
    if (row.imageKey) keys.add(row.imageKey);
  }

  for (const key of keys) await remove(key);
  /* A replaced portrait is kept for the Patras made with it, and one chosen
     and replaced before any sitting is on no row at all: the store is listed
     under the person's own prefix so every one of them goes. */
  await removePortraits(user.id);

  /* Everything else cascades from here: profile, sittings, and the archived
     purchase and ledger rows. */
  await db.delete(users).where(eq(users.id, user.id));

  const clerk = await clerkClient();
  await clerk.users.deleteUser(user.id);

  /* Through /sign-out, not straight to /: the session cookie still verifies
     for about a minute, and /sign-out ends it in the browser. */
  redirect(localePath(lang, "/sign-out"));
}
