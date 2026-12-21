#!/usr/bin/env bash
# Record a sync with the artifact: write the artifact version and the sha256 of every synced file
# into .artifact-sync.json. Run it right after a publish or a pull, with the version that returned.
#   scripts/sync-record.sh 1797848400-fdda
# Files to sync are the ones already listed, plus every .js in js/ and apps/ and index.html and os.css;
# a listed file that no longer exists is dropped.
set -euo pipefail
cd "$(dirname "$0")/.."
version=${1:?usage: scripts/sync-record.sh <artifact version>}
tmp=$(mktemp)
{
  jq -r '.files | keys_unsorted[]' .artifact-sync.json
  printf '%s\n' index.html os.css
  find js apps -maxdepth 1 -name '*.js' -print
} | awk '!seen[$0]++' | while IFS= read -r f; do
  [ -f "$f" ] && printf '%s\t%s\n' "$f" "$(sha256sum -- "$f" | cut -d' ' -f1)"
done | jq -R -s --arg v "$version" --slurpfile old .artifact-sync.json '
  ($old[0]) + {synced_version: $v,
    files: (split("\n") | map(select(length > 0) | split("\t") | {(.[0]): .[1]}) | add)}
' > "$tmp"
mv "$tmp" .artifact-sync.json
echo "recorded $(jq '.files | length' .artifact-sync.json) files at artifact version $version"
