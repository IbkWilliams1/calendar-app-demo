# Calendar App — Tasks

A simple month-view calendar (vanilla HTML/CSS/JS, no build step, no dependencies).
Open `index.html` in a browser to run.

## Checklist

- [x] **1. Scaffold files** — `index.html`, `styles.css`, `app.js`, `tasks/todo.md`.
  - AC: opening `index.html` shows a page with no console errors.
- [x] **2. Month grid render** — compute and draw the current month; label month/year; highlight today.
  - AC: correct day count & weekday alignment for any month; today is visibly marked.
- [x] **3. Month navigation** — prev / next / "Today" buttons.
  - AC: navigating changes the grid & label correctly across year boundaries.
- [x] **4. localStorage layer** — load/save events as JSON, resilient to corrupt data.
  - AC: events survive page reload; manually corrupting the key doesn't crash the app.
- [x] **5. Add-event modal** — open via day cell or "+" button; form with title, date, time, notes.
  - AC: modal opens/closes (button, backdrop, Esc); date prefilled from clicked day.
- [x] **6. Validation** — required title & date; valid time format.
  - AC: empty title or invalid date shows an inline error and blocks save.
- [x] **7. Edit & delete** — click an event to edit; delete button removes it.
  - AC: edits persist after reload; delete removes the chip and the stored record.
- [x] **8. Responsive UI** — grid + modal adapt to mobile widths.
  - AC: usable at ~360px wide; no horizontal overflow; modal readable on mobile.
- [x] **9. Review section** — summarize changes below.
- [x] **10. Project scaffolding** — add `README.md`, `.gitignore`, `package.json`.
  - AC: README documents features & how to run; `npm start` serves locally; git ignores `node_modules`/editor cruft.
- [x] **11. Git repository** — `git init`, initial commit on `main`.
  - AC: all project files committed; clean working tree.
- [x] **12. Publish to GitHub** — create public repo and push `main`.
  - AC: repo live at a public URL with `main` tracking `origin/main`.

## Review

Built a self-contained month-view calendar with three files (`index.html`,
`styles.css`, `app.js`) plus this task file. No frameworks, no build step.

What was implemented:

- **Month grid** (`renderCalendar` in `app.js`): computes leading blanks from the
  first weekday and the day count via `new Date(y, m+1, 0).getDate()`. Today's cell
  is highlighted.
- **Navigation**: Prev / Next / Today buttons update the displayed month, correctly
  rolling over year boundaries (handled by the `Date` constructor with month ±1).
- **Storage**: `loadEvents` / `saveEvents` read/write `localStorage` key
  `calendar.events` as a JSON array, wrapped in try/catch so corrupt data falls back
  to an empty list instead of crashing.
- **Modal**: a `div.modal` overlay opens from the "+ Add event" button or by clicking
  a day cell (which prefills the date). Closes via the close button, backdrop click,
  or the Escape key.
- **Validation** (`validateForm`): title required and non-empty, date required and a
  valid calendar date, optional time must match `HH:MM`. Errors show inline and block
  saving.
- **Edit & delete**: clicking an existing event chip opens the modal prefilled; saving
  updates the record, and the Delete button (shown only when editing) removes it. Both
  persist across reloads.
- **Responsive**: CSS grid for the 7-column month; a media query at 600px shrinks cells,
  hides full weekday names in favor of short ones, and makes the modal near-fullscreen.

Security note: user-entered text is inserted with `textContent` (never `innerHTML`),
so titles/notes cannot inject markup.

To verify: open `index.html`, add an event, reload (it persists), edit it, delete it,
navigate months across a year boundary, submit an empty form (error shown), and resize
to a narrow width (layout adapts). Console should be error-free.

### Update — README rewrite plan

## README Rewrite — Plan

- [x] **A. Scan codebase** — read index.html, app.js, styles.css, package.json to confirm features and tech stack.
- [x] **B. Rewrite README.md** — replace current README with a beginner-friendly version containing:
  1. Title + one-line description
  2. Features (only what the code supports)
  3. Prerequisites (Node.js optional; plain browser works)
  4. Setup / Installation (two options: open file directly vs. npm start)
  5. Example Usage (add an event walkthrough)
  6. Project Structure (short table of key files)
- [x] **C. Update todo.md** — mark items done, add review section for this task.

### Update — README rewrite (completed 2026-05-31)

Scanned `index.html`, `app.js`, `styles.css`, and `package.json`. Rewrote `README.md` with:

- **Title + one-line description** reworded for clarity.
- **Features** section expanded to cover sidebar mini calendar, show/hide weekends toggle, hamburger sidebar toggle, view-switcher dropdown (with toast behavior), chip styling differences for timed vs. untimed events, and corrupt-data resilience — all verified directly in `app.js`/`index.html`.
- **Prerequisites table** distinguishing browser (required) from Node.js (optional).
- **Setup / Installation** with two numbered paths: open-file-directly and `npm start`, with a plain-English note explaining what `npx` does.
- **Example Usage** walkthrough covering create, save, reload, edit, and delete.
- **Project Structure** fenced directory tree (kept from prior README, lightly updated).
- **Data Model** and **Notes** sections preserved accurately from the prior README.

No source files (`app.js`, `index.html`, `styles.css`) were changed — documentation only.

### Update — project scaffolding & publishing

After the app was working, the project was rounded out and published:

- **Scaffolding**: added `README.md` (features, run instructions, data model),
  `.gitignore` (node_modules, logs, editor/OS files), and `package.json` (a `start`
  script running `npx serve .` — no dependencies installed into the project).
- **Git**: initialized a repo and committed all files to `main`.
- **GitHub**: installed GitHub CLI, authenticated as `IbkWilliams1`, and created a
  public repo. The initial push was rejected by GitHub's email-privacy protection
  (commit used a real `@gmail.com` address), so the commit was re-authored with the
  GitHub noreply email and pushed successfully.
  - Live at: https://github.com/IbkWilliams1/calendar-app-demo
  - `main` tracks `origin/main`; the repo's local git identity uses the noreply email.
