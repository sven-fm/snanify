import { verifyToken } from "@clerk/nextjs/server";
import { db } from "@/db";
import { handleBackup } from "@/lib/app-backup";

/* The phone app's backup. Signed in with the app's own Clerk application:
   its secret is CLERK_APP_SECRET_KEY, never the website's CLERK_SECRET_KEY.
   Until that secret is set the route answers 503 and the app keeps its
   account card hidden. */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function handle(request: Request): Promise<Response> | Response {
  const secretKey = process.env.CLERK_APP_SECRET_KEY;
  if (!secretKey) return Response.json({ error: "accounts are off" }, { status: 503 });
  // authorizedParties and iss go unchecked: the JWKS is this instance's own, keyed on the app's secret, and native tokens may carry no azp.
  const verify = async (token: string) => (await verifyToken(token, { secretKey })).sub || null;
  return handleBackup(request, { db, verify });
}

export const GET = handle;
export const PUT = handle;
export const DELETE = handle;
