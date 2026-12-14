import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { DEFAULT_LANG, LANGS } from "@/lib/locales";
import { ADS_COOKIE, adsAllowed } from "@/lib/meta";

/**
 * Keeps the public URL scheme (English unprefixed, every other locale under its
 * ISO 639-1 code) while the route tree is authored once under src/app/[lang].
 *
 *   /rivers      -> rewrite  /en/rivers      (URL bar keeps /rivers)
 *   /ta/rivers   -> pass through, matches [lang]=ta
 *   /en/rivers   -> 308 redirect to /rivers  (one canonical URL per page)
 *
 * The prefix set is derived from the registry rather than written out, so
 * adding a locale needs no edit here. It is a Set because this runs on every
 * request that is not a static asset.
 *
 * Next 16 renamed middleware.ts to proxy.ts.
 */

const PREFIXES = new Set<string>(LANGS.filter((l) => l !== DEFAULT_LANG));

/** Locale prefixes that were once public. Their URLs are indexed, so they land on
 * the English page rather than a 404 while Search Console works through them. */
const RETIRED = new Set(["bn", "mr", "te", "ta", "gu", "kn", "ml", "or", "pa", "as"]);

/**
 * Routes that were folded into others. A 308 rather than a 404 keeps whatever
 * link equity they earned and keeps anyone's bookmark working. The paid site's
 * routes (14 December 2026, docs/payments-archive.md) land on their homes in
 * the free one: the flow and the explainers on the Snan tab, setup on /start,
 * the account under settings. Each is one hop; the query is dropped.
 */
const FOLDED: Record<string, string> = {
  "/begin": "/",
  "/begin/done": "/",
  "/begin/go": "/",
  "/setup": "/start",
  "/today": "/",
  "/account": "/settings/account",
  // The old reminder calendar feed: a subscribed calendar lands on the muhurat dates.
  "/account/reminder.ics": "/muhurat",
  "/snan": "/",
  "/specimen": "/",
  "/how-it-works": "/",
  "/patra": "/",
  "/patra/sample": "/",
  "/verify": "/faq",
  "/ethics": "/faq#how",
};

/**
 * Where a folded route goes, its locale prefix kept; null for every other
 * path. The Snan tab with a prefix is `/hi`, never `/hi/`.
 */
export function foldedTarget(pathname: string): string | null {
  const first = pathname.split("/")[1];
  const prefixed = PREFIXES.has(first) || RETIRED.has(first);
  const rest = prefixed ? pathname.slice(first.length + 1) : pathname;
  const to = FOLDED[rest.replace(/\/$/, "")];
  if (!to) return null;
  const prefix = PREFIXES.has(first) ? `/${first}` : "";
  return prefix && to === "/" ? prefix : `${prefix}${to}`;
}

/**
 * Whether the Meta Pixel may load from the first visit ("1") or only after
 * the reader says yes to the cookie notice ("ask"); see src/lib/meta.ts. Read
 * by the browser, so not httpOnly, and rewritten on every response, so a
 * reader who travels is treated by where they are.
 */
function stampAds(res: NextResponse, req: NextRequest): NextResponse {
  const country = req.headers.get("x-vercel-ip-country");
  res.cookies.set(ADS_COOKIE, adsAllowed(country) ? "1" : "ask", {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

function route(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1];

  // A folded route keeps its readers, in whichever locale asked for it.
  const folded = foldedTarget(pathname);
  if (folded) return NextResponse.redirect(new URL(folded, req.url), 308);

  // A retired locale lands on the English page it used to have.
  if (RETIRED.has(first)) {
    const rest = pathname.slice(first.length + 1) || "/";
    return NextResponse.redirect(new URL(rest + search, req.url), 308);
  }

  // /en/... is never canonical, collapse it to the unprefixed form.
  if (first === DEFAULT_LANG) {
    const rest = pathname.slice(DEFAULT_LANG.length + 1) || "/";
    return NextResponse.redirect(new URL(rest + search, req.url), 308);
  }

  // /hi/..., /ta/... and the rest already match [lang].
  if (PREFIXES.has(first)) return stampAds(NextResponse.next(), req);

  // Everything else is English: rewrite without changing the visible URL.
  return stampAds(NextResponse.rewrite(new URL(`/${DEFAULT_LANG}${pathname}${search}`, req.url)), req);
}

/**
 * Clerk reads its session cookie here so every server component downstream can
 * ask who is signed in without a round trip of its own. It protects nothing by
 * itself: pages call `requireUser` and decide for themselves, which keeps the
 * rule next to the page it applies to rather than in a list here.
 *
 * The URL scheme runs inside it, unchanged.
 */
const withClerk = clerkMiddleware(async (_auth, req) => route(req));

/**
 * Only the signed-in routes pass through Clerk. On a marketing page Clerk has
 * nothing to read, and on a development instance its middleware answered a
 * first visit with a round trip to clerk.accounts.dev and back, 1.6 seconds
 * before the landing page could paint. The pages that call `requireUser` or
 * render Clerk's widgets all live under these prefixes, in either edition:
 * the account under settings, the sheet's owner view and the sign-in pages.
 * /settings itself is local to the browser and never reads a session.
 */
export const APP_PATH = /^\/(?:[a-z]{2}\/)?(?:settings\/account|p|sign-in|sign-up|sign-out)(?:\/|$)/;

/**
 * /p/specimen is a development fixture: the owner's sheet on a tall page, for
 * tests/e2e/patra-print.spec.ts. In production it is the site's own 404,
 * answered here by the catch-all, so a probe never reaches Clerk or the
 * page's function. The page keeps its own production check as well.
 */
const DEV_FIXTURE = /^\/(?:([a-z]{2})\/)?p\/specimen(?:\/|$)/;

/** Where a production request for a development fixture goes; undefined for every other path. */
export function fixtureNotFound(pathname: string, env = process.env.NODE_ENV): string | undefined {
  if (env !== "production") return undefined;
  const match = DEV_FIXTURE.exec(pathname);
  if (!match) return undefined;
  const lang = match[1] && (PREFIXES.has(match[1]) || match[1] === DEFAULT_LANG) ? match[1] : DEFAULT_LANG;
  return `/${lang}/fixture-not-served`;
}

export function proxy(req: NextRequest, event: NextFetchEvent) {
  const { pathname } = req.nextUrl;
  const gone = fixtureNotFound(pathname);
  if (gone) return NextResponse.rewrite(new URL(gone, req.url));
  if (APP_PATH.test(pathname)) return withClerk(req, event);
  return route(req);
}

export const config = {
  /**
   * Skip Next internals, the files that actually exist in public/, and the
   * generated image routes. Everything else, dotted or not, goes through the
   * locale rewrite, so `/llms.txt.bak` or `/wp-login.php` lands on the
   * catch-all and gets the site's own 404. The matcher used to skip every
   * path with a dot, which let `/foo.png` reach `[lang]/page.tsx` with a
   * locale of "foo.png" and answer 500 to every bot probe.
   *
   * `opengraph-image` is load bearing. The link cards live at
   * `/opengraph-image/<lang>/...`, and the homepage's old address,
   * `/en/opengraph-image`, is a rewrite to its card in next.config.ts; caught
   * here, the `/en/*` redirect would 308 it to a path that does not exist and
   * mangle the cache-busting query while doing it. Scrapers do not reliably
   * follow a redirect for an `og:image`, so the card would come out blank.
   * `/en/p/<id>/opengraph-image` (the Patra's card) needs the same.
   *
   * `email/` holds the two images every reminder loads by absolute URL, and
   * `brand-1024.png` the Facebook avatar: files in public/ that a locale
   * rewrite would answer with the site's 404.
   *
   * `sounds/` holds the sitting's bell, soft tone and six river beds
   * (src/lib/web/sound.ts), fetched and streamed as the files they are.
   *
   * `.well-known/` holds the app association files (src/app/.well-known), which
   * Apple and Google fetch without following a redirect or a rewrite.
   *
   * The 32-hex `.txt` is the IndexNow key file (public/<key>.txt). Search
   * engines fetch it to verify a submission and want the bare key back, so it
   * is served as the static file it is, like robots.txt.
   *
   * The `149e9513-…` prefix is BotID's. `withBotId` in next.config.ts rewrites
   * it to Vercel's bot check, but the proxy runs before those rewrites: caught
   * here, the challenge script got the locale rewrite and a 404, the browser
   * never sent the server action, and saving setup and paying both failed.
   * tests/unit/proxy-matcher.test.ts reads the prefix from the installed
   * package, so an upgrade that moves it fails there first.
   */
  matcher: [
    "/((?!_next/|api/|waters/|sounds/|email/|149e9513-01fa-4fb0-aad4-566afd725d1b/|favicon\\.ico|icon\\.svg|icon-\\d+\\.png|brand-\\d+\\.png|apple-touch-icon\\.png|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml|llms\\.txt|llms-full\\.txt|\\.well-known/|[0-9a-f]{32}\\.txt|.*opengraph-image|.*twitter-image).*)",
  ],
};
