"use client";

import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";
import { RiverHorizon } from "@/components/kit/River";
import { ONBOARDING } from "@/content/app";
import { SETUP_STEPS, type SetupStep } from "@/lib/local";
import type { Lang } from "@/lib/locales";

/* The onboarding kit, a port of apps/mobile/src/ui/Onboarding.tsx: the step
   line, the frame every step shares (the step line, one column, the headline
   in tight capitals, a short hint, the fields, the one press held at the foot
   of the screen, the river under it), and the small parts: a label, quiet
   text, a field on a 2px rule, a quiet link, a choice press. */

const DEVANAGARI = /[ऀ-ॿ]/;

/** A filled dot: the bindu on the step in hand, smaller and in ink on the steps behind. */
export function Dot({ color, size = 10 }: { color: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 10 10" className="shrink-0">
      <circle cx="5" cy="5" r="5" fill={color} />
    </svg>
  );
}

function Ring() {
  return (
    <svg aria-hidden="true" width={9} height={9} viewBox="0 0 10 10" className="shrink-0">
      <circle cx="5" cy="5" r="4.25" fill="none" stroke="var(--ink-2)" strokeWidth="1.5" />
    </svg>
  );
}

/** The four steps: the bindu on this one, rings ahead, ink dots behind. */
export function StepLine({ step, lang }: { step: SetupStep; lang: Lang }) {
  const copy = ONBOARDING[lang];
  const here = SETUP_STEPS.indexOf(step);
  const said = copy.stepOf
    .replace("{n}", String(here + 1))
    .replace("{total}", String(SETUP_STEPS.length))
    .replace("{step}", copy.steps[step]);
  return (
    <ol aria-label={said} className="mb-4 flex flex-wrap gap-x-4 gap-y-1">
      {SETUP_STEPS.map((s, i) => (
        <li key={s} aria-current={i === here ? "step" : undefined} className="flex items-center gap-1.5 whitespace-nowrap">
          {i === here ? <Dot color="var(--sindoor)" /> : i < here ? <Dot color="var(--ink)" size={7} /> : <Ring />}
          <span
            className={`text-[14px] ${lang === "hi" ? "leading-6" : "leading-5"} ${i === here ? "font-bold text-ink" : "text-ink2"}`}
          >
            {copy.steps[s]}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** The one headline a screen has, in tight capitals; Hindi has no case. */
export function Headline({ lang, children }: { lang: Lang; children: string }) {
  const hi = lang === "hi";
  return (
    <h1
      tabIndex={-1}
      data-headline
      className={`display text-ink outline-none [overflow-wrap:anywhere] ${hi ? "text-[1.875rem]" : "text-[2rem] uppercase"}`}
      style={{ fontWeight: 800, lineHeight: hi ? 1.22 : 0.95, letterSpacing: hi ? 0 : "-0.01em" }}
    >
      {children}
    </h1>
  );
}

/** Quiet text in ink-2: a hint, a counter. */
export function Small({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <p className={`text-[14px] text-ink2 ${lang === "hi" ? "leading-6" : "leading-5"}`}>{children}</p>;
}

/** A small label above a field or a list of choices. */
export function Label({ children, htmlFor }: { children: string; htmlFor?: string }) {
  const Tag = htmlFor ? "label" : "p";
  return (
    <Tag htmlFor={htmlFor} className="mt-2 block text-[15px] font-bold leading-[22px] text-ink">
      {children}
    </Tag>
  );
}

/** A text field on a 2px rule that turns sindoor while it has the cursor. 17px, so iOS keeps its zoom. */
export const Field = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Field(
  { className = "", ...rest },
  ref,
) {
  return <input ref={ref} className={`field min-h-[48px] w-full py-2.5 text-[17px] text-ink ${className}`} {...rest} />;
});

/** A quiet link: sindoor text unless told ink, 44px tall, a tint under the thumb. */
export function QuietLink({
  label,
  onPress,
  disabled,
  tone = "sindoor",
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: "sindoor" | "ink";
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      className={`-ml-1 inline-flex min-h-[44px] items-center self-start px-1 text-left text-[15px] font-bold underline decoration-2 underline-offset-4 active:bg-paper2 disabled:opacity-60 ${
        tone === "ink" ? "text-ink" : "text-sindoor"
      }`}
    >
      {label}
    </button>
  );
}

/** One of setup's choices: a small block on 3px walls; the chosen one stays sunk with a sindoor face. */
export function Choice({
  label,
  chosen,
  onPress,
  children,
  flush = false,
}: {
  label: string;
  chosen: boolean;
  onPress: () => void;
  /** A face of its own (a choice with a picture), drawn flush to the walls. */
  children?: ReactNode;
  flush?: boolean;
}) {
  const deva = DEVANAGARI.test(label);
  return (
    <button
      type="button"
      aria-pressed={chosen}
      aria-label={children ? label : undefined}
      onClick={onPress}
      className={`press-choice w-full text-left text-[15px] font-bold ${deva ? "leading-[26px]" : "leading-5"} ${
        flush ? "items-stretch p-0" : "whitespace-pre-line"
      }`}
    >
      {children ?? label}
    </button>
  );
}

/** The primary press: sindoor, white, an arrow at the right, 56px. */
export function Press({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onPress} disabled={disabled} className="press w-full">
      <span>{label}</span>
      <span aria-hidden="true" className="shrink-0">
        →
      </span>
    </button>
  );
}

/**
 * The frame every step shares. The column scrolls; the press stays at the
 * foot of the screen, over a rule only while the fields run on under it; the
 * river lies below the press. The [lang] layout pads every page for the tab
 * bar, which /start hides, so the frame takes that padding back.
 */
export function Frame({
  step,
  lang,
  title,
  hint,
  back,
  children,
  press,
}: {
  step: SetupStep;
  lang: Lang;
  title: string;
  hint?: string;
  /** The quiet way back, at the top. */
  back: { label: string; onPress: () => void };
  children: ReactNode;
  press: ReactNode;
}) {
  const end = useRef<HTMLDivElement>(null);
  const [runsOn, setRunsOn] = useState(false);

  useEffect(() => {
    const el = end.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setRunsOn(!e.isIntersecting), { rootMargin: "0px 0px -88px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <main
      data-step={step}
      className="-mb-[calc(60px+env(safe-area-inset-bottom))] flex min-h-[100svh] flex-col overflow-x-clip md:mb-0"
    >
      <div className="mx-auto w-full max-w-md px-4 pt-[calc(env(safe-area-inset-top)+8px)]">
        <QuietLink label={`‹ ${back.label}`} onPress={back.onPress} tone="ink" />
        <div className="mt-2">
          <StepLine step={step} lang={lang} />
        </div>
        <Headline lang={lang}>{title}</Headline>
        {hint ? (
          <div className="mt-2">
            <Small lang={lang}>{hint}</Small>
          </div>
        ) : null}
        <div className="mt-4 flex flex-col gap-3 pb-6">{children}</div>
        <div ref={end} aria-hidden="true" className="h-px" />
      </div>
      <div className="grow" />
      <div className={`sticky bottom-0 z-10 border-t bg-paper ${runsOn ? "border-rule" : "border-transparent"}`}>
        <div className="mx-auto w-full max-w-md px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+14px)]">{press}</div>
      </div>
      <RiverHorizon height={88} className="mt-8" />
    </main>
  );
}
