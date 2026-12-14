import type { Metadata } from "next";
import { Suspense } from "react";
import { StartFlow } from "@/components/start/StartFlow";
import { setupContent } from "@/content/setup";
import { appRivers } from "@/lib/app-rivers";
import { langParams, type Lang } from "@/lib/locales";
import { getLiveSnapshot } from "@/lib/riverdata";
import { pageMetadata } from "@/lib/seo";

/* First open: the place, the water, the sheet, the sankalp. Static, remade
   every half hour so the water step and the specimen carry the day's feed;
   the steps themselves run in the browser (src/components/start). */

export const revalidate = 1800;

export function generateStaticParams() {
  return langParams();
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = setupContent[lang].meta;
  return {
    ...pageMetadata({ lang, path: "/start", title: t.title, description: t.description }),
    robots: { index: false, follow: true },
  };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const rivers = appRivers(await getLiveSnapshot());
  return (
    <Suspense fallback={<main className="min-h-[100svh]" />}>
      <StartFlow lang={lang} rivers={rivers} />
    </Suspense>
  );
}
