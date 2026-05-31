---
name: project-calendar-app-tech-stack
description: Tech stack, entry point, run commands, and verified feature set for the calendar-app-demo project
metadata:
  type: project
---

The calendar-app-demo is a vanilla HTML/CSS/JS single-page app with no framework and no runtime dependencies.

- **Entry point:** `index.html` — open directly in a browser, no build step needed.
- **Package manager:** npm is present only for the `start` / `serve` scripts (`npx serve .`). No `node_modules` is installed; `npx` fetches `serve` on demand.
- **Run command:** `npm start` (or `npx serve .`) serves at `http://localhost:3000`.
- **Storage:** `localStorage` key `calendar.events`, JSON array, wrapped in try/catch for resilience.

**Verified features (from app.js + index.html, 2026-05-31):**
- Month grid with today highlight and correct weekday alignment
- Prev/Next/Today navigation (year-boundary safe via Date constructor)
- Sidebar mini calendar (mirrors main nav; clicking a day pre-fills the add-event form)
- Show/hide weekends toggle (collapses Sun/Sat columns)
- Add event modal: title (required), date (required), time (optional, 24-hour HH:MM), notes (optional)
- Modal opens from "+ Create" button or clicking any day cell (date pre-filled)
- Edit events by clicking an event chip
- Delete events via Delete button in edit mode
- Form validation with inline errors
- localStorage persistence with corrupt-data fallback
- Responsive layout (~360px mobile)
- View-switcher dropdown: only Month is functional; Day/Week/Year/Schedule/4-days show a toast
- Hamburger button toggles sidebar visibility
- Text inserted via textContent only (no XSS risk)

**Why:** Needed this scan to write an accurate, beginner-friendly README without inventing features.
**How to apply:** Any future documentation or feature work should start from this verified feature list and confirm against current code before claiming a feature exists.
