import { aasa, jsonOr404 } from "@/lib/association";

export const dynamic = "force-dynamic";

export function GET(): Response {
  return jsonOr404(aasa(process.env.APPLE_TEAM_ID));
}
