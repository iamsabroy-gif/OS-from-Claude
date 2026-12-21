# Claude OS: keep the repo and the artifact in sync

The app files (`index.html`, `os.css`, and every script in `js/` and `apps/`) also live in the
Claude artifact "Claude OS" (slug `6f1b24ba-ab0b-42fe-9846-d1ed44bf3417`). Both copies must stay
identical. `.artifact-sync.json` lists every synced file with its hash, and the artifact version
from the last sync.

## How the code is laid out
- `js/` holds the system (core, Claude, desktop, sync…); `apps/` holds one file per app.
- They are classic scripts that share top-level names. `index.html` loads them in a fixed
  order and `js/boot.js` must stay last. Code that runs while a file loads (not inside a
  function) may only use names from files loaded before it.
- A new file needs a `<script>` tag in `index.html` and an entry in `.artifact-sync.json`.
  `npm test` fails if a file in `js/` or `apps/` is not loaded.

## At the start of every session
1. `get_artifact` on the slug. If its version differs from `synced_version`, the artifact
   was changed elsewhere: use `list_files` and read every file with `read_file` (`paths`), copy them into the
   repo, run `scripts/sync-record.sh <version>`, commit and push.
2. Run `scripts/sync-status.sh`. "changed" files are repo edits not yet published to the artifact.

## After changing app files
1. Run `npm test`. Do not commit or publish while it fails.
2. Commit and push to git.
3. Publish the changed files to the artifact with `publish_files`
   (slug above, `base_version` = `synced_version`, `as` = the path, e.g. `apps/files.js`;
   list deleted files in `remove`).
   On a version conflict, pull the artifact first (step 1 above), merge, then publish.
4. Run `scripts/sync-record.sh <new version>` (it writes the version and every file's hash into
   `.artifact-sync.json`), then commit and push.

Never publish an artifact version that is not also committed, and never leave a pulled
artifact version uncommitted.
