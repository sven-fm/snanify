import { verifyToken } from "@clerk/nextjs/server";
import { db } from "@/db";
import { handleBackup } from "@/lib/app-backup";

/* The phone app's backup. The app signs in through the website's own Clerk
   instance, so one person is one Clerk user on the web and on the phone, and
   the token verifies against CLERK_SECRET_KEY. Without that secret the route
   answers 503 and the app keeps its account card hidden. */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function handle(request: Request): Promise<Response> | Response {
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) return Response.json({ error: "accounts are off" }, { status: 503 });
  // authorizedParties and iss go unchecked: the JWKS is this instance's own, keyed on the instance's secret, and native tokens may carry no azp.
  const verify = async (token: string) => (await verifyToken(token, { secretKey })).sub || null;
  return handleBackup(request, { db, verify });
}

export const GET = handle;
export const PUT = handle;
export const DELETE = handle;
