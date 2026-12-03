import { db } from "@/db";
import { parseLang, DEFAULT_LANG } from "@/lib/locales";
import { cleanRef, isPreviewBot, platformOf, recordClick, smartTarget } from "@/lib/smart-link";

/** The smart link. Dynamic: every open is counted and sent on. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handle(
  req: Request,
  ctx: { params: Promise<{ lang: string }> },
): Promise<Response> {
  const lang = parseLang((await ctx.params).lang) ?? DEFAULT_LANG;
  const ref = cleanRef(new URL(req.url).searchParams.get("r"));
  const platform = platformOf(req.headers.get("user-agent"));
  const country = req.headers.get("x-vercel-ip-country");
  // Previewers and HEAD probes follow the link but are not a person opening it.
  const counted = req.method !== "HEAD" && !isPreviewBot(req.headers.get("user-agent"));
  try {
    if (counted) await recordClick(db, { ref, platform, country });
  } catch (error) {
    // A failed count never stops the reader reaching the app.
    console.error("smart link: click", error);
  }
  const target = smartTarget(platform, process.env, lang, ref);
  return new Response(null, {
    status: 302,
    headers: { Location: target, "Cache-Control": "no-store" },
  });
}

export const GET = handle;
export const HEAD = handle;
