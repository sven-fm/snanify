"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TABS, type TabKey } from "@/content/app";
import { PALETTE } from "@/lib/palette";
import type { Lang } from "@/lib/locales";
import { TAB_KEYS, hidesTabBar, tabFor, tabHref } from "@/lib/nav";

/* Nav C, the app's tab bar (apps/mobile/app/(tabs)/_layout.tsx), on the web.
   The bar stays day ink in both editions, so its colours are fixed. The tab in
   hand sits on a marigold block with marigold's own ink on it, and the block
   settles across to the next tab in 240ms on the settle curve. The bar's foot
   is the home indicator's inset. Under 768px only; from there the same four
   sit in the masthead (MastheadTabs below). */
const BAR = PALETTE.day.ink;
const IDLE = PALETTE.night.ink2;
const BLOCK = PALETTE.day.marigold;
const PRESSED = PALETTE.day.ink2;

const LABEL: Record<Lang, string> = { en: "Tabs", hi: "टैब" };

/** The four icons, the app's own paths on a 24 grid. */
export function TabIcon({ name, size = 24 }: { name: TabKey; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      {name === "index" && (
        <>
          <path d="M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
          <circle cx={12} cy={7} r={3.2} />
        </>
      )}
      {name === "muhurat" && (
        <>
          <rect x={3.5} y={5} width={17} height={15} />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
          <circle cx={12} cy={15} r={1.6} />
        </>
      )}
      {name === "rivers" && <path d="M6 3c3 4-3 7 0 11s-3 7 0 7M14 3c3 4-3 7 0 11s-3 7 0 7" />}
      {name === "patras" && (
        <>
          <rect x={5} y={3} width={14} height={18} />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </>
      )}
    </svg>
  );
}

export function TabBar({ lang }: { lang: Lang }) {
  const pathname = usePathname() ?? "/";
  if (hidesTabBar(pathname)) return null;
  const active = tabFor(pathname);
  const index = active === null ? 0 : TAB_KEYS.indexOf(active);

  return (
    <nav
      aria-label={LABEL[lang]}
      data-tabbar
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink2 px-1.5 pt-[7px] md:hidden"
      style={{ backgroundColor: BAR, paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="relative mx-auto flex max-w-md">
        {/* The block: a quarter of the row, carried by whole tab widths. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-1/4 transition-transform duration-[240ms] ease-[cubic-bezier(.2,.8,.3,1)] motion-reduce:transition-none ${active === null ? "opacity-0" : ""}`}
          style={{ transform: `translateX(${index * 100}%)` }}
        >
          <div className="absolute inset-y-0 inset-x-1" style={{ backgroundColor: BLOCK }} />
        </div>
        {TAB_KEYS.map((key) => {
          const here = key === active;
          return (
            <Link
              key={key}
              href={tabHref(lang, key)}
              aria-current={here ? "page" : undefined}
              className={`relative flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 py-1 ${here ? "text-[var(--on-marigold)]" : "text-[var(--tab-idle)] active:bg-[var(--tab-press)]"}`}
              style={{ "--tab-idle": IDLE, "--tab-press": PRESSED } as React.CSSProperties}
            >
              <TabIcon name={key} />
              <span className="text-[11px] font-bold leading-4">{TABS[lang][key]}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** The same four in the masthead, from 768px: the tab in hand on marigold. */
export function MastheadTabs({ lang }: { lang: Lang }) {
  const pathname = usePathname() ?? "/";
  const active = tabFor(pathname);
  return (
    <nav aria-label={LABEL[lang]} className="hidden md:block">
      <ul className="flex bg-paper">
        {TAB_KEYS.map((key) => {
          const here = key === active;
          return (
            <li key={key}>
              <Link
                href={tabHref(lang, key)}
                aria-current={here ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-2 px-3 text-[14px] font-bold ${
                  here
                    ? "bg-marigold text-[var(--on-marigold)]"
                    : "text-ink2 hover:bg-ink hover:text-paper active:bg-ink active:text-paper"
                }`}
              >
                <TabIcon name={key} size={20} />
                {TABS[lang][key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
