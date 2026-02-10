# Team Calendar 2026

A lightweight, browser-based team calendar for 2026. No build tools or dependencies required — just open `index.html` in a browser.

## Features

- **Month view** with full event display and day-cell navigation
- **Year overview** with mini-month grids and event indicators
- **Team members**: 6 pre-configured members (Alice, Bob, Carol, Dave, Eve, Frank) with color-coded events
- **Event management**: Add, edit, and delete events via modal form
- **Multi-day events**: Support for date ranges (PTO, conferences, etc.)
- **Event types**: Meeting, Deadline, PTO, Milestone, Other
- **Filter by member**: Quickly isolate one person's schedule
- **Sidebar detail panel**: Click any day to see full event details
- **Local storage persistence**: Events survive page reloads
- **Responsive design**: Works on desktop and mobile
- **Keyboard shortcuts**: Escape to close panels

## Getting Started

```
open index.html
```

Or serve it with any static file server:

```
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project Structure

```
index.html   - Main HTML page
styles.css   - All styling
app.js       - Application logic, state, and rendering
```