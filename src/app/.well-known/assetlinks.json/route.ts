import { assetlinks, jsonOr404 } from "@/lib/association";

export const dynamic = "force-dynamic";

export function GET(): Response {
  return jsonOr404(assetlinks(process.env.ANDROID_CERT_SHA256));
}
