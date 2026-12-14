import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Lang } from "@/lib/locales";
import { pageMetadata } from "@/lib/seo";
import { isDayParam } from "@/lib/web/patras";
import { PATRAS_WEB } from "@/content/web/patras";
import { Header } from "@/components/site/Header";
import { PatraDay } from "@/components/patras/PatraDay";

/* One morning's sheet, from this browser's own store. Any real calendar day
   renders the same static shell on demand; a path that names no day is a 404
   before anything is read. Kept out of search. */

export const dynamicParams = true;

/* The days are the visitor's own, so none is known at build: each renders on
   first request and is kept. The locales come from the layout's langParams(). */
export function generateStaticParams(): { day: string }[] {
  return [];
}

type Params = Promise<{ lang: Lang; day: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, day } = await params;
  if (!isDayParam(day)) return {};
  const t = PATRAS_WEB[lang].day;
  return {
    ...pageMetadata({ lang, path: `/patras/${day}`, title: t.title, description: t.description }),
    robots: { index: false, follow: true },
  };
}

export default async function Page({ params }: { params: Params }) {
  const { lang, day } = await params;
  if (!isDayParam(day)) notFound();

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Header lang={lang} currentPath="/patras" />
      <main className="mx-auto max-w-md overflow-x-clip px-4 pt-4 pb-10">
        <PatraDay day={day} lang={lang} />
      </main>
    </>
  );
}
