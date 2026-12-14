"use client";

import { useEffect } from "react";
import { BOOT_ATTRS } from "@/lib/web/boot";
import { useProfile, useSettings, useSetUp } from "@/lib/web/stores";

/* The boot script stamps <html> once, before paint. Two things can leave the
   stamp stale: a hydration error anywhere on the page makes React render the
   document again from the server's props, which drops `data-setup`,
   `data-water` and the `dark` class; and another tab can change the profile or
   the theme. This puts the stamp back from the stores, after hydration and on
   every change, so the set-up half of a page and the night theme survive both. */

export function Restamp() {
  const setUp = useSetUp();
  const profile = useProfile();
  const settings = useSettings();
  const water = profile?.water ?? null;
  const theme = settings?.theme ?? null;
  const ready = settings !== null;

  useEffect(() => {
    if (setUp === null) return;
    const root = document.documentElement;
    if (setUp && water) {
      root.setAttribute(BOOT_ATTRS.setup, "1");
      root.setAttribute(BOOT_ATTRS.water, water);
    } else {
      root.removeAttribute(BOOT_ATTRS.setup);
      root.removeAttribute(BOOT_ATTRS.water);
    }
  }, [setUp, water]);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.setAttribute("data-js", "");
    let dark = true;
    if (theme === "dark" || theme === "light") dark = theme === "dark";
    else {
      try {
        const old = localStorage.getItem("snanify-theme");
        dark = old ? old === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
      } catch {
        dark = true;
      }
    }
    root.classList.toggle("dark", dark);
  }, [ready, theme]);

  return null;
}
