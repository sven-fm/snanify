import Link from "next/link";
import { SNAN } from "@/content/app";
import { localePath, type Lang } from "@/lib/locales";

/** The cog: eight square teeth round a ring, the hub filled (apps/mobile/src/ui/SettingsCog.tsx). */
export function Gear({ size = 24 }: { size?: number }) {
  const teeth = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const p = (r: number) => `${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`;
    return `M${p(7.2)}L${p(10.4)}`;
  }).join("");
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d={teeth} strokeWidth={3} />
      <circle cx={12} cy={12} r={6} strokeWidth={2} />
      <circle cx={12} cy={12} r={2.2} fill="currentColor" stroke="none" />
    </svg>
  );
}

/** The way into the settings, at the top right: 44px, a tint under the thumb. */
export function Cog({ lang }: { lang: Lang }) {
  return (
    <Link
      href={localePath(lang, "/settings")}
      aria-label={SNAN[lang].tab.settings}
      className="flex h-11 w-11 shrink-0 items-center justify-center text-ink hover:bg-paper2 active:bg-paper3"
    >
      <Gear />
    </Link>
  );
}
