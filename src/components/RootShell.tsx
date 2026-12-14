import { Analytics } from "@vercel/analytics/next";
import { ScrollReveal } from "@/components/ScrollReveal";
import { MetaPixel } from "@/components/MetaPixel";
import { ConsentBanner } from "@/components/ConsentBanner";
import { currencyScript } from "@/lib/currency";
import { fontClass } from "@/lib/fonts";
import { localeDef, type Lang } from "@/lib/locales";
import { bootScript } from "@/lib/web/boot";

/**
 * `data-script` rather than `lang` is what the type layer in globals.css keys
 * off, because Hindi and Marathi share Devanagari and Bengali and Assamese
 * share a script. `lang` still carries the locale, for screen readers,
 * hyphenation and Google.
 */
export function RootShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const def = localeDef(lang);

  return (
    <html
      lang={def.tag}
      dir={def.dir}
      data-script={def.script}
      className={fontClass(lang)}
      suppressHydrationWarning
    >
      {/* Must be a real <head> child: React refuses to hydrate a sync <script>
         placed directly under <html>. The lint rule below points at next/head,
         which is Pages Router only and does not apply here. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        {/* The theme, data-js, and data-setup / data-water before first paint.
            See src/lib/web/boot.ts. */}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {/* Stamps data-cur before first paint, so only the reader's own price
            is ever painted. See src/lib/currency.ts. */}
        <script dangerouslySetInnerHTML={{ __html: currencyScript }} />
      </head>
      <body className="antialiased">
        {children}
        <ScrollReveal />
        {/* Vercel Web Analytics, no cookies, no cross-site identifiers. */}
        <Analytics />
        {/* Meta, only where it may measure; see src/lib/meta.ts. */}
        <MetaPixel />
        {/* The cookie notice, only where the law asks for one. */}
        <ConsentBanner lang={lang} />
      </body>
    </html>
  );
}
