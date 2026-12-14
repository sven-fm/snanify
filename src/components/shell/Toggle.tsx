"use client";

/* A square switch (apps/mobile/src/kit/Toggle.tsx): a 2px ink frame on paper
   with an ink knob at the left, or on sindoor with a white knob at the right.
   Its target reaches 44px; under the thumb the ground darkens a step, so a
   phone has a press state. */
export function Toggle({
  value,
  onChange,
  label,
}: {
  value: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={label}
      onClick={() => onChange(!value)}
      className="group flex min-h-[44px] w-12 shrink-0 items-center justify-center"
    >
      <span
        className={`relative block h-[23px] w-10 border-2 border-ink ${
          value ? "bg-sindoor group-active:bg-maroon" : "bg-paper2 group-active:bg-paper3"
        }`}
      >
        <span
          className={`absolute top-[2px] block h-[15px] w-[15px] ${value ? "left-[19px] bg-[#ffffff]" : "left-[2px] bg-ink"}`}
        />
      </span>
    </button>
  );
}
