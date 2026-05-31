# Calendar App

A simple month-view calendar you can run straight in your browser — no frameworks, no build step, no installed dependencies. Events are saved in your browser's local storage, so they survive page reloads on the same device.

## Features

- **Month grid** — renders the current month with correct weekday alignment; today's date is highlighted.
- **Prev / Next / Today navigation** — step through months in either direction, including across year boundaries.
- **Sidebar mini calendar** — a compact month view in the left panel mirrors the main navigation and lets you click any day to open the "Add event" form for that date.
- **Show / hide weekends** — a toggle in the view menu collapses Saturday and Sunday columns from the grid.
- **Add events** — open the form from the blue "+ Create" button or by clicking any day cell (the date is pre-filled). Fill in a title (required), date (required), optional time (24-hour HH:MM), and optional notes.
- **Edit events** — click any event chip on the grid to reopen the form with all fields filled in; save to update.
- **Delete events** — the "Delete" button appears in the edit form; clicking it removes the event immediately.
- **Form validation** — title and date are required; an invalid date or a malformed time value shows an inline error and blocks saving.
- **localStorage persistence** — events are saved as JSON under the key `calendar.events` and reloaded automatically; corrupt data is silently discarded so the app never crashes on startup.
- **Responsive layout** — the grid and modal adapt from a full desktop layout down to roughly 360 px mobile widths.
- **View-switcher dropdown** — lets you select Day, Week, Month, Year, Schedule, or 4-day view. Only Month is implemented; choosing another displays a brief toast notification.
- **Sidebar hamburger toggle** — the hamburger button in the top-left hides or shows the sidebar panel.

## Prerequisites

| Requirement | Notes |
|---|---|
| A modern web browser | Chrome, Firefox, Edge, or Safari — any recent version works. |
| Node.js (optional) | Only needed if you want to run a local development server with `npm start`. Any Node.js version that supports `npx` (v8+) is fine. |

You do **not** need to install any npm packages. The project has no `node_modules`.

## Setup / Installation

### Option 1 — Open directly in your browser (simplest)

1. Download or clone the repository.

```bash
git clone https://github.com/IbkWilliams1/calendar-app-demo.git
```

2. Open the project folder.
3. Double-click `index.html`, or drag it into your browser window.

The app opens immediately. No server required.

### Option 2 — Serve locally with npm (recommended for a clean `localhost` URL)

1. Clone the repository (if you haven't already).

```bash
git clone https://github.com/IbkWilliams1/calendar-app-demo.git
cd calendar-app-demo
```

2. Start the local server.

```bash
npm start
```

3. Open the URL printed in your terminal — typically `http://localhost:3000`.

> `npm start` runs `npx serve .` under the hood. The `serve` package is fetched on demand by `npx`; nothing is installed into the project folder.

## Example Usage — Add your first event

1. Open the app (either method above).
2. Click the blue **+ Create** button in the top-left sidebar.
   - The "Add event" form opens with today's date pre-filled.
   - Alternatively, click any day cell on the grid to open the form with that date pre-filled.
3. Type a title in the **Title** field, for example: `Team sync`.
4. Confirm or change the **Date** (format `YYYY-MM-DD`, e.g. `2026-06-10`).
5. Optionally add a **Time** in 24-hour format, e.g. `14:30`.
6. Optionally add **Notes**, e.g. `Zoom link in email`.
7. Click **Save**.

The event chip now appears on the correct day in the grid. Reload the page — the event is still there (it was saved to local storage).

**To edit or delete the event:** click the chip on the grid. The form reopens with all fields filled. Update the fields and click **Save** to edit, or click **Delete** to remove it.

## Project Structure

```
calendar-app-demo/
├── index.html      # page markup: toolbar, sidebar, month grid, add/edit modal
├── styles.css      # all styles: CSS grid layout, responsive breakpoints, modal
├── app.js          # all logic: rendering, storage, CRUD, validation, navigation
├── package.json    # defines the "npm start" script (no runtime dependencies)
├── tasks/
│   └── todo.md     # task checklist, acceptance criteria, and review notes
└── README.md       # this file
```

## Data Model

Each event is a plain JavaScript object stored as JSON:

```json
{
  "id": "generated-uuid",
  "date": "2026-06-10",
  "title": "Team sync",
  "time": "14:30",
  "notes": "Zoom link in email"
}
```

`time` and `notes` may be empty strings. All events live together as a JSON array under the `calendar.events` key in `localStorage`.

## Notes

- User-entered text is set with `textContent` (never `innerHTML`), so event titles and notes cannot inject HTML or scripts into the page.
- Events are stored per browser and per device. There is no backend or cross-device sync.
- The view-switcher options other than Month (Day, Week, Year, Schedule, 4 days) are placeholders; selecting them shows a toast and returns to the month grid.
