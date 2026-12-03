import { getLiveSnapshot } from "@/lib/riverdata";
import { appRivers } from "@/lib/app-rivers";

/** The six waters as the phone app reads them. Public, and cached at the edge. */
export const runtime = "nodejs";

export async function GET(): Promise<Response> {
  const body = appRivers(await getLiveSnapshot());
  return Response.json(body, {
    headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400" },
  });
}
