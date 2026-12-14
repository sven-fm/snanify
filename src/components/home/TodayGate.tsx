"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import type { AppRivers } from "@/lib/app-rivers";
import type { Lang } from "@/lib/locales";
import { BOOT_ATTRS } from "@/lib/web/boot";

/* The set-up Snan tab, fetched only by a browser the boot script stamped as
   set up. A first visitor (and Google) never downloads it: Today carries the
   sky, the occasions, the week and the sheet, none of which the welcome needs.
   The server and the hydrating render both give the same empty frame Today
   gives before its stores are read, so nothing moves. */

const FRAME = <div className="mx-auto min-h-[100svh] max-w-md px-4" />;

const Today = dynamic(() => import("./Today").then((m) => m.Today), { ssr: false, loading: () => FRAME });

const never = () => () => {};
const stamped = () => document.documentElement.getAttribute(BOOT_ATTRS.setup) === "1";

export function TodayGate({ lang, rivers }: { lang: Lang; rivers: AppRivers }) {
  const setUp = useSyncExternalStore(never, stamped, () => false);
  return setUp ? <Today lang={lang} rivers={rivers} /> : FRAME;
}
