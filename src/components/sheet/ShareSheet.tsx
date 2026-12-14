"use client";

import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/ui";
import { PATRA, SNAN, type Lang } from "@/shared/app";
import { SHEET_COPY } from "@/content/web/sheet";
import { getFile } from "@/lib/web/files";
import { ensureSheet } from "@/lib/web/sheet";
import { saveImage, shareSheet, sheetFileName, todayText, whatsappHref } from "@/lib/web/share";
import { markShared, patrasStore } from "@/lib/web/stores";
import { WhatsAppGlyph } from "./WhatsAppGlyph";

/* ---------------------------------------------------------------------------
   Share now: the day's sheet as a file, with its line, to the system share
   sheet, WhatsApp the person's pick.

   THE FILE IS IN HAND BEFORE THE TAP. The sheet is drawn (or read from this
   browser's files) when the press mounts, so the tap calls `navigator.share`
   at once, inside the gesture: iOS drops a share opened after an await
   (the held-file approach of src/components/patra/ShareButton.tsx).

   Where the browser takes no file, the press becomes the WhatsApp link with
   the line, and a quiet Save image keeps the sheet, so every path ends with
   the person able to send it. One press either way.
   --------------------------------------------------------------------------- */

type Held = { file: File; blob: Blob; files: boolean };

function canShareFiles(file: File): boolean {
  try {
    return typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export function ShareSheet({ day, lang, onShared }: { day: string; lang: Lang; onShared?: () => void }) {
  const [held, setHeld] = useState<Held | null>(null);
  const [fallback, setFallback] = useState(false);
  const [busy, setBusy] = useState(false);
  const loading = useRef(false);
  const copy = SHEET_COPY[lang];

  useEffect(() => {
    let live = true;
    loading.current = true;
    (async () => {
      const name = await ensureSheet(day, lang);
      const blob = name ? await getFile(name) : null;
      if (!live) return;
      loading.current = false;
      if (!blob) {
        // No sheet could be drawn: the line still goes, by WhatsApp.
        setFallback(true);
        return;
      }
      const file = new File([blob], sheetFileName(day), { type: "image/png" });
      const files = canShareFiles(file);
      setHeld({ file, blob, files });
      if (!files) setFallback(true);
    })();
    return () => {
      live = false;
    };
  }, [day, lang]);

  const text = () => {
    const entry = patrasStore.read().entries.find((e) => e.day === day);
    return entry ? todayText(entry, lang) : "";
  };

  const shared = () => {
    markShared(day);
    onShared?.();
  };

  async function press() {
    if (!held || busy) return;
    setBusy(true);
    try {
      // Called before any await, so the gesture still stands.
      const outcome = await shareSheet({ file: held.file, text: text(), title: PATRA[lang].title });
      if (outcome === "shared") shared();
      if (outcome === "fallback") setFallback(true);
    } finally {
      setBusy(false);
    }
  }

  if (fallback) {
    return (
      <div className="flex w-full flex-col gap-4">
        <a
          href={whatsappHref(text())}
          target="_blank"
          rel="noopener noreferrer"
          onClick={shared}
          className={buttonClass("share", "w-full")}
        >
          <span>{copy.whatsapp}</span>
          <WhatsAppGlyph />
        </a>
        {held && (
          <>
            <p className="text-sm text-ink2">{copy.fallback}</p>
            <button
              type="button"
              onClick={() => saveImage(held.blob, sheetFileName(day))}
              className={buttonClass("quiet", "self-start")}
            >
              {copy.save}
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void press()}
      disabled={busy}
      aria-busy={!held}
      aria-label={held ? undefined : `${SNAN[lang].share}, ${copy.drawing}`}
      className={buttonClass("share", "w-full")}
    >
      <span>{SNAN[lang].share}</span>
      <WhatsAppGlyph />
    </button>
  );
}
