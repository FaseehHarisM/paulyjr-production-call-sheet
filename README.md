# Pauly Jr. Pictures | Production Call Sheet

> Everything for your shoot day, in one place.

A lightweight, client-side web application built for **Pauly Jr. Pictures** to create, organize, preview, print, and share daily film-production call sheets without requiring accounts or a backend server.

## Overview

A call sheet is a daily production document informing cast and crew of the shoot date, filming location, general call time, chronological scene schedule, and individual cast reporting times. This application provides:

- **Editor Workspace**: Manage shoot details, scenes, and cast members alongside a live production document preview.
- **Public Read-Only View**: Anyone opening a shared link sees a clean, print-ready production call sheet with all editing controls hidden.

## Implemented Features

- **Shoot Details**: Local calendar date picker (formatted without UTC timezone shifting), shoot location, and general call time with inline validation.
- **Scene Schedule**: Add, edit, and delete scenes (stored with string scene numbers such as `01`, `02`, `03A`), with two-step delete confirmation and automatic chronological sorting (stable ordering when times match).
- **Cast & Call Times**: Add, edit, and delete cast members and characters with automatic chronological sorting by individual call time (stable ordering when times match).
- **Live Call Sheet Preview & Mobile Switcher**: Balanced 58/42 two-column desktop workspace with sticky preview, plus an `EDIT | PREVIEW` view switcher on tablet and mobile viewports.
- **Automatic Local Persistence**: Drafts automatically save to browser `localStorage` (`paulyjr.call-sheet.v1`) with graceful handling for corrupted or unavailable storage.
- **URL Hash Sharing**: Encodes the call sheet as UTF-8 JSON into URL-safe Base64 inside the `#sheet=` hash parameter—supporting Unicode characters (including Malayalam script) and never overwriting the viewer's local draft. Includes URL size checks, Clipboard API copying with selectable fallback, and invalid-link recovery.
- **Print-Ready Layout**: Dedicated `@media print` styling hides editor controls and formats the call sheet as a clean, dark-on-white production document.
- **Example & Draft Reset**: Starts blank on first visit, with optional **Load Example** and **Clear** actions.

## Technology Stack

- **React 19** + **TypeScript** + **Vite**
- **CSS3** (CSS Variables, Grid, Flexbox, responsive media queries, `@media print`)
- **Lucide React** for interface icons
- **Browser `localStorage`** and **Web Encoding / URL APIs** (`TextEncoder`, `TextDecoder`, `URLSearchParams`, `btoa`, `atob`)
- **Vitest** for unit tests

## Installation & Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

You can preview the production bundle locally with:

```bash
npm run preview
```

## Testing & Linting

Run the Vitest unit test suite (covers chronological sorting, stable tie-breaking, UTF-8/Unicode URL sharing, invalid payload rejection, URL size limits, input validation, and local date/time formatting):

```bash
npm test
```

Run linting:

```bash
npm run lint
```

## Technical Decisions

- **Why `localStorage`**: Call sheets are drafted by a single production coordinator on their device before distribution. `localStorage` provides instant, zero-setup draft persistence across browser refreshes without accounts or infrastructure.
- **How chronological sorting works**: `sortScenes` and `sortCast` derive new sorted arrays from React state using `HH:MM` minute offsets and preserve original array indices when two entries share the exact same time.
- **How shareable URLs work**: The `CallSheet` object is serialized to JSON, encoded to UTF-8 bytes via `TextEncoder`, converted to URL-safe Base64, and placed in the `#sheet=` hash fragment. Because the payload lives in the hash, it is never sent to a server and works across browsers and devices without a backend.
- **Why a backend is unnecessary for this version**: Static frontend hosting on Vercel plus hash-encoded read-only links covers drafting, sharing, mobile viewing, and printing with zero server maintenance or authentication friction.

## Limitations

- Drafts saved to `localStorage` belong only to the browser and device where they were created.
- Shared links embed the call sheet snapshot directly in the URL; anyone with the link can view it.
- Editing a local draft after generating a link does not update previously shared links—a new link must be shared after changes.
- Very large call sheets that exceed the safe URL length limit (`16,000` characters) cannot be shared via URL hash and should be printed or saved as a PDF instead.
