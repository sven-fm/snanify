import Link from "next/link";
import { getGhat } from "@/content/rivers";
import { waterName } from "@/content/names";
import { SNAN } from "@/content/app";
import { ACCOUNT_COPY } from "@/content/web/account";
import type { Profile } from "@/lib/local";
import { localePath, type Lang } from "@/lib/locales";
import { sayClock } from "@/lib/clock";
import { LinkButton, SubmitButton } from "@/components/ui";
import { H3, QUIET, W700 } from "@/components/site/Reference";
import { UseSavedSheet } from "@/components/account/UseSavedSheet";
import type { OldSheet } from "@/lib/old-sheets";
import { deleteAccount, setReminder } from "@/app/[lang]/(app)/settings/account/actions";

/* ---------------------------------------------------------------------------
   /settings/account as it is drawn, from what the page has already read: no
   database here, so the view renders in a unit test as it does on the page.

   Signed out: one line and the sign-in press. Signed in, in one column at
   390 first: the saved sheet and its one press, "Use my saved sheet here";
   the sheets the account kept, each a ruled row to its own /p/[id], newest
   first; the morning email; deleting the account under a fold; signing out.
   --------------------------------------------------------------------------- */

export type AccountData = {
  sheets: OldSheet[];
  saved: { sheet: Profile; portraitUrl: string | null } | null;
  reminder: { hour: number; on: boolean; tz: string };
};

function Title({ lang }: { lang: Lang }) {
  const t = ACCOUNT_COPY[lang].head;
  const hi = lang === "hi";
  const [before, after = ""] = t.title.split("{accent}");
  return (
    <>
      <h1
        className={`display text-ink ${hi ? "text-[1.875rem]" : "text-[2rem] uppercase"}`}
        style={{ fontWeight: 800, lineHeight: hi ? 1.22 : 0.95, letterSpacing: hi ? 0 : "-0.01em" }}
      >
        {before}
        <span className="text-sindoor">{t.accent}</span>
        {after}
      </h1>
      <p className="mt-3 text-[1.0625rem] leading-[1.6] text-ink2">{t.plain}</p>
    </>
  );
}

function dayOf(keptOn: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${keptOn}T00:00:00Z`));
}

function riverOf(slug: string, lang: Lang): string {
  const ghat = getGhat(slug);
  return ghat ? waterName(ghat, "river", lang) : slug;
}

export function AccountView({
  lang,
  data,
  misstyped = false,
  remindersOff = false,
  signOut,
}: {
  lang: Lang;
  /** Null when nobody is signed in. */
  data: AccountData | null;
  misstyped?: boolean;
  /** Arrived from the one-tap link in a reminder. */
  remindersOff?: boolean;
  /** The sign-out control: a Clerk button, passed in so the view stays pure. */
  signOut?: React.ReactNode;
}) {
  const t = ACCOUNT_COPY[lang];

  if (!data) {
    const signIn = `${localePath(lang, "/sign-in")}?redirect_url=${encodeURIComponent(localePath(lang, "/settings/account"))}`;
    return (
      <div data-account="signed-out">
        <Title lang={lang} />
        <p className="mt-6 text-[1.0625rem] leading-[1.6] text-ink">{t.signedOut.body}</p>
        <LinkButton href={signIn} className="mt-6 w-full">
          {t.signedOut.cta}
        </LinkButton>
      </div>
    );
  }

  return (
    <div data-account="signed-in">
      <Title lang={lang} />

      {data.saved && (
        <section className="mt-10">
          <h2 className={H3} style={W700}>
            {t.saved.heading}
          </h2>
          {data.saved.sheet.names.length > 0 && (
            <p className="mt-2 font-bold leading-[1.6] text-ink">{data.saved.sheet.names.join(", ")}</p>
          )}
          <p className="mt-2 mb-4 leading-[1.6] text-ink2">{t.saved.body}</p>
          <UseSavedSheet
            lang={lang}
            sheet={data.saved.sheet}
            portraitUrl={data.saved.portraitUrl}
            label={t.saved.cta}
            working={t.saved.working}
            failed={t.saved.failed}
          />
        </section>
      )}

      <section className="mt-12">
        <h2 className={H3} style={W700}>
          {t.sheets.heading}
        </h2>
        {data.sheets.length === 0 ? (
          <p className="mt-3 leading-[1.6] text-ink">{t.sheets.empty}</p>
        ) : (
          <ol className="mt-3 border-b border-rule">
            {data.sheets.map((sheet) => (
              <li key={sheet.id} className="border-t border-rule" data-old-sheet>
                <Link
                  href={localePath(lang, `/p/${sheet.id}`)}
                  className="flex min-h-[56px] items-center justify-between gap-4 py-3 active:text-sindoor"
                >
                  <span className="font-bold text-ink">{riverOf(sheet.waterSlug, lang)}</span>
                  <span className="shrink-0 text-sm text-ink2 tabular-nums">{dayOf(sheet.keptOn, lang)}</span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="mt-12">
        <h2 className={H3} style={W700}>
          {t.reminder.heading}
        </h2>
        {remindersOff && (
          <p role="status" className="mt-3 font-bold text-ink">
            {t.reminder.off}
          </p>
        )}
        <form action={setReminder.bind(null, lang)} className="mt-3">
          <select
            name="reminderHour"
            defaultValue={String(data.reminder.hour)}
            aria-label={t.reminder.heading}
            className="field min-h-[48px] w-full text-[1.0625rem] text-ink"
          >
            {Array.from({ length: 24 }, (_, hour) => (
              <option key={hour} value={hour}>
                {sayClock({ hour, minute: 0 }, lang)}
              </option>
            ))}
          </select>
          <p className="mt-2 text-sm text-ink2">{data.reminder.tz}</p>
          <label className="mt-3 flex min-h-[44px] items-center gap-3 text-ink">
            <input type="checkbox" name="reminderOn" value="1" defaultChecked={data.reminder.on} />
            {t.reminder.toggle}
          </label>
          <SubmitButton variant="quiet" className="mt-1">
            {t.reminder.save}
          </SubmitButton>
        </form>
      </section>

      <details className="group mt-14" open={misstyped}>
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-ink active:text-sindoor [&::-webkit-details-marker]:hidden">
          <h2 className={H3} style={W700}>
            {t.remove.heading}
          </h2>
          <span aria-hidden="true" className="display text-xl text-ink2 group-open:hidden">
            +
          </span>
          <span aria-hidden="true" className="display hidden text-xl text-ink2 group-open:inline">
            −
          </span>
        </summary>
        <p className="mt-3 leading-[1.6] text-ink2">{t.remove.body}</p>
        <form action={deleteAccount.bind(null, lang)} className="mt-4">
          <input
            type="text"
            name="confirm"
            autoComplete="off"
            placeholder={t.remove.placeholder}
            aria-label={t.remove.placeholder}
            className="field min-h-[48px] w-full text-[1.0625rem] text-ink"
          />
          {misstyped && <p className="mt-2 text-sm font-bold text-sindoor">{t.remove.misstyped}</p>}
          <SubmitButton variant="quiet" className="mt-2">
            {t.remove.cta}
          </SubmitButton>
        </form>
      </details>

      {signOut && <div className="mt-10">{signOut}</div>}
      <p className="mt-6">
        <Link href={localePath(lang, "/settings")} className={QUIET}>
          {SNAN[lang].settings.title}
        </Link>
      </p>
    </div>
  );
}
