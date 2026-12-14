import type { Metadata } from "next";
import { Settings } from "@/components/settings/Settings";
import { Header } from "@/components/site/Header";
import { SNAN } from "@/content/app";
import { SETTINGS_COPY } from "@/content/web/settings";
import { langParams, type Lang } from "@/lib/locales";
import { pageMetadata } from "@/lib/seo";

/* Settings: static, and local. Every choice on it is kept in this browser
   (src/components/settings/Settings.tsx). */

export function generateStaticParams() {
  return langParams();
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = SETTINGS_COPY[lang].meta;
  return {
    ...pageMetadata({ lang, path: "/settings", title: t.title, description: t.description }),
    robots: { index: false, follow: true },
  };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const hi = lang === "hi";
  return (
    <>
      <Header lang={lang} currentPath="/settings" />
      <main className="overflow-x-clip">
        <div className="mx-auto max-w-md px-4 pt-6 pb-12">
          <h1
            className={`display text-ink ${hi ? "text-[1.875rem]" : "text-[2rem] uppercase"}`}
            style={{ fontWeight: 800, lineHeight: hi ? 1.22 : 0.95, letterSpacing: hi ? 0 : "-0.01em" }}
          >
            {SNAN[lang].settings.title}
          </h1>
          <div className="mt-2">
            <Settings lang={lang} />
          </div>
        </div>
      </main>
    </>
  );
}
