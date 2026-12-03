/* ---------------------------------------------------------------------------
   The two files that let a phone open https://www.snanify.com/a in the app:
   Apple's apple-app-site-association and Android's assetlinks.json. Each is
   null until its store identity exists, and the route answers 404.
   --------------------------------------------------------------------------- */

const BUNDLE = "com.snanify.app";

export function aasa(teamId: string | undefined) {
  if (!teamId) return null;
  return {
    applinks: {
      details: [
        {
          appIDs: [`${teamId}.${BUNDLE}`],
          components: [{ "/": "/a" }, { "/": "/hi/a" }],
        },
      ],
    },
  };
}

/** `sha256` may list several fingerprints, comma separated (Play App Signing and the upload key). */
export function assetlinks(sha256: string | undefined) {
  const prints = (sha256 ?? "").split(",").map((f) => f.trim()).filter(Boolean);
  if (prints.length === 0) return null;
  return [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: BUNDLE,
        sha256_cert_fingerprints: prints,
      },
    },
  ];
}

export function jsonOr404(body: unknown): Response {
  if (!body) return new Response("Not found", { status: 404 });
  return Response.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}
