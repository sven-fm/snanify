import { holdClock } from "@/lib/clock";
import { SNAN, type Lang, type NextOccasion } from "@/shared/app";

/* The marigold card of the next occasion for the person's river (apps/mobile/
   src/ui/NextCard.tsx): on the Snan tab a plain card, not a press. Ink on
   marigold is `--on-marigold`, the same by day and by night. */

export function NextCard({ river, occasion, lang }: { river: string; occasion: NextOccasion; lang: Lang }) {
  return (
    <div className="mt-5 border-2 border-ink bg-marigold px-3 py-2.5 text-[var(--on-marigold)]">
      <p className="text-[0.75rem] font-bold leading-[1.45]">{SNAN[lang].tab.comingUp.replace("{river}", river)}</p>
      <p className="display text-[1.25rem] leading-[1.2]">{occasion.name}</p>
      <p className="text-[0.75rem] leading-[1.45]">
        {occasion.day}, {holdClock(occasion.window)}
      </p>
    </div>
  );
}
