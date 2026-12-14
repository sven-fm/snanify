"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { buttonClass } from "@/components/ui";
import type { Profile } from "@/lib/local";
import type { Lang } from "@/lib/locales";
import { keepPortrait } from "@/lib/web/portrait";
import { DRAFT_KEY, startHref } from "@/lib/web/start-path";

/* "Use my saved sheet here": the sheet an account saved on the server comes
   into this browser as the draft /start opens on in import mode, so the
   person checks it, answers the one thing the server never held (the place)
   and saves it as their own. The portrait comes from its public URL, cut and
   kept in IndexedDB like a photograph chosen here. A portrait that will not
   load leaves the sheet without one; the rest still comes across. */

async function portraitFrom(url: string | null): Promise<Profile["photoUri"]> {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await keepPortrait(new File([blob], "portrait.jpg", { type: blob.type || "image/jpeg" }), null);
  } catch {
    return null;
  }
}

export function UseSavedSheet({
  lang,
  sheet,
  portraitUrl,
  label,
  working,
  failed,
}: {
  lang: Lang;
  sheet: Profile;
  portraitUrl: string | null;
  label: string;
  working: string;
  failed: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "working" | "failed">("idle");

  async function bring() {
    setState("working");
    const photoUri = await portraitFrom(portraitUrl);
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...sheet, photoUri }));
    } catch {
      setState("failed");
      return;
    }
    router.push(startHref(lang, { mode: "import" }));
  }

  return (
    <div>
      <button
        type="button"
        onClick={bring}
        disabled={state === "working"}
        className={buttonClass("solid", "w-full")}
        data-use-saved
      >
        <span>{state === "working" ? working : label}</span>
      </button>
      {state === "failed" && (
        <p role="status" className="mt-2 text-sm font-bold text-sindoor">
          {failed}
        </p>
      )}
    </div>
  );
}
