import Link from "next/link";
import { content } from "@/lib/content";
import { localePath, type Lang } from "@/lib/i18n";
import { withSamvat } from "@/lib/occasions";
import { Logo } from "@/components/Logo";
import { RiverStrip } from "@/components/kit";
import { LangSwitch } from "@/components/site/LangSwitch";
import { Cog } from "@/components/shell/Cog";
import { MastheadTabs } from "@/components/shell/TabBar";

export type NavLink = { href: string; label: string };

/**
 * A masthead rather than an app bar: the wordmark, and at the right the
 * language and the cog into the settings. From 768px the app's four tabs sit
 * in the row between them; under it they are the tab bar at the foot
 * (src/components/shell/TabBar.tsx). No rules: once the page scrolls, a fold
 * appears under it and it reads as a sheet laid over the page.
 *
 * It sits on the river strip (spec 5.6), the same on every page: teal waves
 * behind the bar, fading downward into paper. The logo and the controls stand
 * on their own paper ground so no ripple reads through the type. The strip
 * runs its full 74px past the bar at the top of the page and is trimmed to the
 * bar once the page scrolls (`[data-strip]` in globals.css).
 *
 * `currentPath` is the locale-independent route, so the language switch lands
 * on the same page instead of dumping you at home.
 */
export function Header({
  lang,
  currentPath = "/",
}: {
  lang: Lang;
  currentPath?: string;
  /* The old masthead's links and Begin press. Accepted until every page stops
     passing them; the tabs and the Snan tab carry the way in now. */
  links?: NavLink[];
  ctaTo?: string;
  ctaAfterHero?: boolean;
  hideCta?: boolean;
}) {
  const t = content[lang];
  /* The almanac's edition line, computed so it turns over at Chaitra by itself. */
  const edition = withSamvat(t.edition, lang);

  return (
    <header className="sticky top-0 z-50 bg-paper" data-masthead>
      {/* Behind the bar's content and above its paper: the header is its
          own stacking context, so -z-10 paints over the header's ground and
          under everything in flow. */}
      <div data-strip className="absolute inset-x-0 top-0 -z-10 h-[74px] overflow-hidden">
        <RiverStrip />
      </div>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex h-14 items-center justify-between gap-3 sm:gap-4">
          <Link href={localePath(lang, "/")} className="-ml-1.5 shrink-0 bg-paper px-1.5 py-1 active:opacity-70">
            <Logo />
          </Link>

          <MastheadTabs lang={lang} />

          <div className="-mr-1.5 flex items-center gap-2 bg-paper px-1.5 py-1 sm:gap-3">
            {/* The almanac's edition line. Vikram Samvat runs ~57 years ahead
                of CE; each locale sets it in its own numerals. */}
            <span className="label hidden text-ink2 xl:inline">{edition}</span>
            <LangSwitch lang={lang} currentPath={currentPath} label={t.langLabel} />
            <Cog lang={lang} />
          </div>
        </div>
      </div>
    </header>
  );
}
