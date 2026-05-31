# Calendar App

A simple month-view calendar built with **vanilla HTML, CSS, and JavaScript** —
no frameworks, no build step, no installed dependencies. Events are stored in the
browser's `localStorage` as JSON, so they persist across reloads on the same device.

## Features

- **Month grid** with the current month rendered, today highlighted.
- **Navigation** — previous / next month and a "Today" shortcut (handles year boundaries).
- **Add / edit / delete events** via a modal dialog.
- **Persistence** — events saved to `localStorage` (key `calendar.events`) as JSON,
  resilient to corrupt data.
- **Validation** — title and date required; optional time must be valid `HH:MM` (24-hour).
- **Responsive UI** — adapts from desktop down to ~360px mobile widths.

## Running

It's a static site, so any of these work:

**Option 1 — open the file directly**

Double-click `index.html`, or open it in your browser.

**Option 2 — serve locally** (recommended for a clean URL)

```bash
npm start
```

This runs `npx serve` and hosts the app at a local URL (e.g. http://localhost:3000).
No dependencies are installed into the project; `npx` fetches `serve` on demand.

## Project structure

```
calendar-app-demo/
├── index.html      # markup: header, weekday row, grid, add/edit modal
├── styles.css      # responsive styles (CSS grid + mobile media query)
├── app.js          # all logic: rendering, storage, CRUD, validation
├── package.json    # npm "start" script for local serving
├── tasks/
│   └── todo.md     # task checklist, acceptance criteria, and review notes
└── README.md
```

## Data model

Each event is a plain object:

```json
{
  "id": "generated-uuid",
  "date": "2026-05-31",
  "title": "Team sync",
  "time": "14:30",
  "notes": "Optional details"
}
```

`time` and `notes` may be empty strings. All events are stored together as a JSON
array under the `calendar.events` localStorage key.

## Notes

- User-entered text is inserted with `textContent` (never `innerHTML`), so titles
  and notes cannot inject HTML.
- Events are per-browser/per-device; there is no backend or sync.
