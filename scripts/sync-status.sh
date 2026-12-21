#!/usr/bin/env bash
# Compare the app files in the repo with the hashes recorded at the last sync.
# Prints "changed" files (edited in the repo since the last sync), exits 1 if any.
set -euo pipefail
cd "$(dirname "$0")/.."
status=0
while IFS=$'\t' read -r f want; do
  have=$(sha256sum -- "$f" | cut -d' ' -f1)
  if [ "$want" = "$have" ]; then echo "same     $f"; else echo "changed  $f"; status=1; fi
done < <(jq -r '.files | to_entries[] | "\(.key)\t\(.value)"' .artifact-sync.json)
echo "last synced artifact version: $(jq -r '.synced_version' .artifact-sync.json)"
exit $status
