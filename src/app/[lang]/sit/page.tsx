import type { Metadata } from "next";
import { Suspense } from "react";
import { sittingCopy } from "@/content/app";
import { Header } from "@/components/site/Header";
import { SitClient } from "@/components/sit/SitClient";
import { appRivers, type AppRivers } from "@/lib/app-rivers";
import { langParams, type Lang } from "@/lib/locales";
import { REVALIDATE_SECONDS, getLiveSnapshot } from "@/lib/riverdata";
import { pageMetadata } from "@/lib/seo";

/* ---------------------------------------------------------------------------
   /sit, the snan itself, in the browser.

   The page is static and refreshed with the river data every half hour: it
   carries the six waters' readings in the app's feed shape, and the client
   picks the person's water from this browser's own storage. Everything the
   sitting keeps stays in the browser.
   --------------------------------------------------------------------------- */

const ROUTE = "/sit";

/* Next reads this literal statically; it is checked against the data layer's window below. */
export const revalidate = 1800;

if (revalidate !== REVALIDATE_SECONDS) {
  throw new Error(`sit/page: revalidate is ${revalidate} but riverdata caches for ${REVALIDATE_SECONDS}`);
}

export function generateStaticParams() {
  return langParams();
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const meta = sittingCopy(lang).meta;
  return {
    ...pageMetadata({ lang, path: ROUTE, title: meta.title, description: meta.description }),
    robots: { index: false, follow: true },
  };
}

/** The feed, or null when the river data cannot be read: the sitting then shows the week's usual flow. */
async function rivers(): Promise<AppRivers | null> {
  try {
    return appRivers(await getLiveSnapshot());
  } catch {
    return null;
  }
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const feed = await rivers();

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Header lang={lang} currentPath={ROUTE} />
      <main>
        <Suspense fallback={<div className="min-h-[70svh]" aria-busy="true" />}>
          <SitClient lang={lang} rivers={feed} />
        </Suspense>
      </main>
    </>
  );
}
