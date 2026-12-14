import type { Metadata } from "next";
import { PATRAS, TABS } from "@/shared/app";
import { langParams, type Lang } from "@/lib/locales";
import { pageMetadata } from "@/lib/seo";
import { PATRAS_WEB } from "@/content/web/patras";
import { Header } from "@/components/site/Header";
import { Capitals } from "@/components/site/Reference";
import { Shelf } from "@/components/patras/Shelf";

/* The Patras tab: a static shell, the same for everyone, and the shelf an
   island fills from this browser's own store. Kept out of search: what it
   shows lives only on the visitor's phone. */

const ROUTE = "/patras";

export function generateStaticParams() {
  return langParams();
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = PATRAS_WEB[lang].meta;
  return {
    ...pageMetadata({ lang, path: ROUTE, title: t.title, description: t.description }),
    robots: { index: false, follow: true },
  };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const accent = TABS[lang].patras;
  const title = PATRAS[lang].sheet.back.replace(accent, "{accent}");

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Header lang={lang} currentPath={ROUTE} />
      <main className="mx-auto max-w-md overflow-x-clip px-4 pt-6 pb-10">
        <Capitals lang={lang} title={title} accent={accent} />
        <Shelf lang={lang} />
      </main>
    </>
  );
}
