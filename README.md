# Claude OS

A desktop operating system in the browser with Claude built in. Apps include Claude chat and agent, Automations, Docs and Sheets, Mail, Calendar, Files, Notes, Tasks, Terminal, Code, Games, a whiteboard, Recorder, App Store and a Developer kit.

## Files

- `index.html`: page shell (top bar, widgets, boot screen)
- `os.css`: styles
- `os.js`: the whole OS and its apps

## Source

Imported from the Claude artifact "Claude OS", version `1797836069-bc32`.

Open `index.html` in a browser to run it. Features that call Claude or connectors work only inside Claude.

## Tests

`npm install && npx playwright install chromium && npm test` boots the OS in headless Chromium,
opens every app, and checks undo/redo in Paint, Sheets, Files and the Text Editor.
The same tests run on GitHub on every push (`.github/workflows/test.yml`).
