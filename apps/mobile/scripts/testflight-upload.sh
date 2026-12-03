#!/usr/bin/env bash
# Uploads a finished EAS iOS build to App Store Connect from this Mac, with Apple's own
# altool. For when an EAS submission sits in the queue: the build is done, the upload waits.
#
#   npm run testflight:upload              # the newest finished production build
#   npm run testflight:upload -- <BUILD_ID>
#
# The key is a local App Store Connect API key (Admin or App Manager). Override with
# ASC_KEY_PATH, ASC_KEY_ID and ASC_ISSUER_ID.
set -euo pipefail

KEY_PATH="${ASC_KEY_PATH:-/Users/sven/dev/AuthKey_AA9W66RNP6.p8}"
KEY_ID="${ASC_KEY_ID:-AA9W66RNP6}"
ISSUER_ID="${ASC_ISSUER_ID:-78d0bf88-df50-46e9-9522-a38f849051ce}"

cd "$(dirname "$0")/.."
[ -f "$KEY_PATH" ] || { echo "API key not found at $KEY_PATH" >&2; exit 1; }

if [ $# -ge 1 ]; then
  BUILD_JSON=$(npx eas-cli@latest build:view "$1" --json)
else
  BUILD_JSON=$(npx eas-cli@latest build:list -p ios --status finished --build-profile production \
    --limit 1 --non-interactive --json | python3 -c "import json,sys; print(json.dumps(json.load(sys.stdin)[0]))")
fi

read -r URL NUMBER < <(printf '%s' "$BUILD_JSON" | python3 -c \
  "import json,sys; b=json.load(sys.stdin); print(b['artifacts']['buildUrl'], b['appBuildVersion'])")

WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
mkdir "$WORK/keys"
cp "$KEY_PATH" "$WORK/keys/AuthKey_${KEY_ID}.p8"

echo "Downloading build $NUMBER"
curl -sSfL -o "$WORK/snanify.ipa" "$URL"

echo "Uploading build $NUMBER to App Store Connect"
API_PRIVATE_KEYS_DIR="$WORK/keys" xcrun altool --upload-app -f "$WORK/snanify.ipa" -t ios \
  --apiKey "$KEY_ID" --apiIssuer "$ISSUER_ID"
