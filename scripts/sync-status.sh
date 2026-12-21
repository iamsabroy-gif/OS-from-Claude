#!/usr/bin/env bash
# Compare the app files in the repo with the hashes recorded at the last sync.
# Prints "changed" files (edited in the repo since the last sync), exits 1 if any.
set -euo pipefail
cd "$(dirname "$0")/.."
status=0
for f in $(node -e 'console.log(Object.keys(require("./.artifact-sync.json").files).join(" "))'); do
  want=$(node -e "console.log(require('./.artifact-sync.json').files['$f'])")
  have=$(sha256sum "$f" | cut -d' ' -f1)
  if [ "$want" = "$have" ]; then echo "same     $f"; else echo "changed  $f"; status=1; fi
done
echo "last synced artifact version: $(node -e 'console.log(require("./.artifact-sync.json").synced_version)')"
exit $status
