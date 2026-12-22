# Claude OS

A desktop operating system in the browser with Claude built in. Apps include Claude chat and agent, Automations, Docs and Sheets, Mail, Calendar, Files, Notes, Tasks, Terminal, Code, Games, a whiteboard, Recorder, App Store and a Developer kit.

## Files

- `index.html`: page shell (top bar, widgets, boot screen) and the script load order
- `os.css`: styles
- `js/`: the system: `core.js` (helpers, storage, window manager), `claude.js`, `desktop.js`,
  `sync.js`, `languages.js`, `boot.js` (loads last) and smaller pieces
- `apps/`: one file per app, e.g. `files.js`, `docs.js`, `sheets.js`, `paint.js`, `mail.js`

The scripts are plain classic scripts that share top-level names, loaded in order by `index.html`.
Code that runs while a file loads may only use names from files loaded before it.
No name may be declared at the top level of two files; a test checks this.

## Source

Imported from the Claude artifact "Claude OS", version `1797836069-bc32`.

Open `index.html` in a browser to run it. Features that call Claude or connectors work only inside Claude.

## Tests

`npm ci && npx playwright install chromium && npm test` boots the OS in headless Chromium,
opens every app, and checks undo/redo in Paint, Sheets, Files and the Text Editor.
The same tests run on GitHub on every push (`.github/workflows/test.yml`).

## Artifact sync

The same files live in the Claude artifact. `scripts/sync-status.sh` lists files changed since the
last sync, and `scripts/sync-record.sh <version>` records a sync. See `CLAUDE.md` for the steps.

## Permissions

The artifact's manifest (`index.html`) asks Claude for full access, shortcuts, notifications and the
menu bar, so that Claude can act on the OS and reach the connectors you turn on.

## Claude and untrusted text

`js/guard.js` wraps every tool Claude gets. Once Claude has read anything, a web address or search it writes needs the
person's OK, and automations get no web at all. A new tool counts as reading unless it is listed in `GUARD_PLAIN`; one
that sends text out to the web must be added to `GUARD_WEB`.

## Copyright

Copyright © iamsabroy-gif. All rights reserved. No license is granted to copy, modify or
redistribute this code.
