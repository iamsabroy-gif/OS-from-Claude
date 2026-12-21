# Claude OS: keep the repo and the artifact in sync

The app files `index.html`, `os.css` and `os.js` also live in the Claude artifact
"Claude OS" (slug `6f1b24ba-ab0b-42fe-9846-d1ed44bf3417`). Both copies must stay identical.
`.artifact-sync.json` records the artifact version and file hashes from the last sync.

## At the start of every session
1. `get_artifact` on the slug. If its version differs from `synced_version`, the artifact
   was changed elsewhere: read all three files with `read_file` (`paths`), copy them into the
   repo, update `.artifact-sync.json` (version + sha256 of each file), commit and push.
2. Run `scripts/sync-status.sh`. "changed" files are repo edits not yet published to the artifact.

## After changing app files
1. Commit and push to git.
2. Publish the changed files to the artifact with `publish_files`
   (slug above, `base_version` = `synced_version`, `as` = the file name).
   On a version conflict, pull the artifact first (step 1 above), merge, then publish.
3. Write the new version and the new hashes into `.artifact-sync.json`, commit and push.

Never publish an artifact version that is not also committed, and never leave a pulled
artifact version uncommitted.
