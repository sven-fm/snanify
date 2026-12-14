"use client";

/* eslint-disable @next/next/no-img-element -- an object URL from IndexedDB, which next/image cannot load */

import { useEffect, useState } from "react";
import { sheetName, thumbName, type KeptName, type Lang } from "@/shared/app";
import { fileUrl } from "@/lib/web/files";
import { ensureSheet } from "@/lib/web/sheet";

/* ---------------------------------------------------------------------------
   A day's sheet, or its thumbnail, from this browser's own files. A missing
   file is drawn again from the entry (ensureSheet), as on the phone. Until
   the image is in hand the frame holds the sheet's shape on paper, so the
   page does not jump.
   --------------------------------------------------------------------------- */

export function SheetImage({
  name,
  day,
  lang,
  alt,
  thumb = false,
  className = "",
}: {
  /** The entry's kept sheet name, or null when none is kept yet. */
  name: KeptName | null;
  day: string;
  lang: Lang;
  alt: string;
  /** The 216 by 384 thumbnail instead of the full sheet. */
  thumb?: boolean;
  className?: string;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    const want = thumb ? thumbName(day) : sheetName(day);
    (async () => {
      let url = name ? await fileUrl(want) : null;
      if (!url) {
        const drawn = await ensureSheet(day, lang);
        url = drawn ? await fileUrl(want) : null;
      }
      if (live) setSrc(url);
    })();
    return () => {
      live = false;
    };
  }, [name, day, lang, thumb]);

  return (
    <div className={`relative aspect-[9/16] w-full bg-paper2 ${className}`}>
      {src && (
        <img
          src={src}
          alt={alt}
          width={thumb ? 216 : 1080}
          height={thumb ? 384 : 1920}
          className="absolute inset-0 h-full w-full"
          decoding="async"
        />
      )}
    </div>
  );
}
