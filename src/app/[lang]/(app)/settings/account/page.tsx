import type { Metadata } from "next";
import { SignOutButton } from "@clerk/nextjs";
import { eq } from "drizzle-orm";
import { db, profiles } from "@/db";
import { AccountView, type AccountData } from "@/components/account/AccountView";
import { Header } from "@/components/site/Header";
import { buttonClass } from "@/components/ui";
import { ACCOUNT_COPY } from "@/content/web/account";
import { currentUser } from "@/lib/auth";
import { blobUrl } from "@/lib/blob";
import { langParams, localePath, type Lang } from "@/lib/locales";
import { profileFromSaved, sheetsOf } from "@/lib/old-sheets";
import { pageMetadata } from "@/lib/seo";

/* ---------------------------------------------------------------------------
   /settings/account, the one page on the free site that reads a session.

   Signed out, it asks for a sign-in. Signed in, it lists the sheets the
   account kept, each at its own /p/[id], brings the saved sheet into this
   browser, and keeps the morning email's switch and the delete button that
   /account used to carry (/account folds here in src/proxy.ts). Per request,
   so one person's sheets are never baked into a prerendered page.
   --------------------------------------------------------------------------- */

const ROUTE = "/settings/account";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return langParams();
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = ACCOUNT_COPY[lang].meta;
  return {
    ...(await pageMetadata({ lang, path: ROUTE, title: t.title, description: t.description })),
    robots: { index: false, follow: false },
  };
}

/** The portrait's public URL, or null where the store is not configured (a local build). */
function portraitUrlOf(key: string | null): string | null {
  if (!key) return null;
  try {
    return blobUrl(key);
  } catch {
    return null;
  }
}

async function load(userId: string, reminder: AccountData["reminder"]): Promise<AccountData> {
  const [sheets, saved] = await Promise.all([
    sheetsOf(db, userId),
    db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1),
  ]);
  const row = saved[0];
  return {
    sheets,
    saved: row ? { sheet: profileFromSaved(row), portraitUrl: portraitUrlOf(row.portraitKey) } : null,
    reminder,
  };
}

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ confirm?: string; reminders?: string }>;
}) {
  const [{ lang }, query] = await Promise.all([params, searchParams]);
  const user = await currentUser(lang);
  const data = user ? await load(user.id, { hour: user.reminderHour, on: user.reminderOn, tz: user.tz }) : null;

  return (
    <>
      <Header lang={lang} currentPath="/settings" />
      <main className="overflow-x-clip">
        <div className="mx-auto max-w-md px-4 pt-6 pb-16">
          <AccountView
            lang={lang}
            data={data}
            misstyped={query.confirm === "1"}
            remindersOff={query.reminders === "off"}
            signOut={
              user ? (
                <SignOutButton redirectUrl={localePath(lang, "/settings")}>
                  <button type="button" className={buttonClass("quiet")}>
                    {ACCOUNT_COPY[lang].signOut}
                  </button>
                </SignOutButton>
              ) : null
            }
          />
        </div>
      </main>
    </>
  );
}
