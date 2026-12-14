"use client";

import { useRef } from "react";

/* One choice of a few, on one ruled row (apps/mobile/src/ui/Segments.tsx):
   square cells in an ink frame, the chosen one filled sindoor with white on
   it, as the chosen press is. Settings uses it where three stacked presses
   would push the rest off the screen. The arrow keys move the choice, as a
   radio group's do. */
export function Segments<T extends string | null>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
  /** What the row chooses, for a screen reader. */
  label: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  const at = Math.max(
    options.findIndex((o) => o.value === value),
    0,
  );

  function onKeyDown(e: React.KeyboardEvent) {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (step === 0) return;
    e.preventDefault();
    const next = (at + step + options.length) % options.length;
    onChange(options[next].value);
    row.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[next]?.focus();
  }

  return (
    <div ref={row} role="radiogroup" aria-label={label} onKeyDown={onKeyDown} className="flex border-2 border-ink">
      {options.map((o, i) => {
        const chosen = o.value === value;
        return (
          <button
            key={o.label}
            type="button"
            role="radio"
            aria-checked={chosen}
            tabIndex={i === at ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={`flex min-h-[48px] min-w-0 flex-1 items-center justify-center px-1.5 text-center text-[14px] font-bold leading-[22px] ${
              i > 0 ? "border-l-2 border-ink" : ""
            } ${chosen ? "bg-sindoor text-[#ffffff] active:bg-maroon" : "bg-paper text-ink active:bg-paper2"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
