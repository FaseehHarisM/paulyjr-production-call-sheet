<div align="center">

# PAULY JR. PICTURES
### Production Call Sheet

**Everything for your shoot day, in one place.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-191D24?style=for-the-badge&logo=vercel&logoColor=white)](https://paulyjr-production-call-sheet.vercel.app)
[![React](https://img.shields.io/badge/React-19-191D24?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-191D24?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-191D24?style=for-the-badge&logo=vite&logoColor=646CFF)](https://vite.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-14_Passing-21865C?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

A fast, zero-backend web application for film-production teams to draft, organize, print, and share daily call sheets.

[Open Live App](https://paulyjr-production-call-sheet.vercel.app) · [Features](#features) · [Architecture](#architecture) · [Getting Started](#getting-started)

</div>

---

## Overview

A call sheet is the daily production document that keeps cast and crew aligned on shoot date, filming location, general call time, chronological scene schedule, and individual cast reporting times.

**Production Call Sheet** separates the workflow into two focused experiences:

1. **Editor Workspace** — A balanced `58% / 42%` desktop layout (and `EDIT | PREVIEW` switcher on mobile) where coordinators manage shoot details, scenes, and cast alongside a live document preview.
2. **Public Read-Only View** — Opening a shared `#sheet=...` link renders a clean, print-ready production document with all editing controls hidden and zero sign-in required.

---

## Features

| Area | What It Does |
| :--- | :--- |
| **Shoot Details** | Local calendar date picker (parsed without UTC day-shift bugs), filming location, and general call time with inline validation. |
| **Scene Schedule** | Add, edit, and delete scenes with string scene numbers (`01`, `03A`, `12B`), two-step delete confirmation, and automatic chronological sorting. |
| **Cast & Call Times** | Add, edit, and delete cast members and characters, automatically sorted by individual reporting time with stable tie-breaking. |
| **Live Document Preview** | Real-time production sheet featuring a high-contrast `GENERAL CALL` callout, tabular-numeral schedules, and clean empty states. |
| **Local Draft Persistence** | Auto-saves drafts to `localStorage` (`paulyjr.call-sheet.v1`) and degrades safely if storage is unavailable or corrupted. |
| **Zero-Backend Sharing** | Encodes call sheets as UTF-8 JSON inside URL-safe Base64 (`#sheet=...`), supporting Unicode (including Malayalam) without touching the viewer's local draft. |
| **Print-Ready Output** | Dedicated `@media print` stylesheet strips UI chrome and formats the call sheet as a crisp dark-on-white production document. |
| **Quick Sample & Reset** | Starts blank on first visit, with optional **Load Example** and **Clear** (confirmation-guarded) actions. |

---

## Architecture

```mermaid
flowchart LR
    A[EditorWorkspace] -->|Auto-save| B[(localStorage\npaulyjr.call-sheet.v1)]
    A -->|Share Call Sheet| C[TextEncoder + Base64URL\n#sheet=...]
    C -->|Open Shared URL| D{parseShareHash}
    D -->|Valid Schema| E[PublicCallSheetView\nRead-only + Print]
    D -->|Corrupted / Incomplete| F[InvalidShareView\nReturn to Application]
```

### Technical Decisions

- **Local Calendar Date Parsing**: Dates (`YYYY-MM-DD`) are parsed with `new Date(year, month - 1, day)` and validated against calendar rollovers instead of `new Date(isoString)`, preventing timezone-induced off-by-one day shifts.
- **Immutable Derived Sorting**: `sortScenes` and `sortCast` derive new sorted arrays via `useMemo` using `HH:MM` minute offsets and original-index tie-breaking so equal times keep insertion order.
- **Isolated Editor vs. Public State**: `useCallSheet` is mounted only inside `EditorWorkspace`, guaranteeing that opening a shared `#sheet=` link never overwrites the user's own `localStorage` draft.
- **Unicode-Safe Hash Sharing**: `TextEncoder` / `TextDecoder('utf-8', { fatal: true })` handle non-ASCII scripts (such as Malayalam) reliably, while `buildShareUrl` enforces a `16,000`-character URL limit to prevent truncated links.

---

## Project Structure

```text
src/
├── components/
│   ├── CallSheet.tsx          # Production document (live preview, public view, print)
│   ├── CastSection.tsx        # Cast & Call Times CRUD + inline delete confirmation
│   ├── ConfirmDialog.tsx      # Accessible modal for clearing local draft
│   ├── EmptyState.tsx         # Reusable empty state for editor & document tables
│   ├── Header.tsx             # Pauly Jr. Pictures header (editor & public modes)
│   ├── SceneSection.tsx       # Scene Schedule CRUD + inline delete confirmation
│   ├── ShareDialog.tsx        # Shareable link modal with Clipboard API + fallback
│   ├── ShootDetailsForm.tsx   # Shoot date, location, and general call inputs
│   └── Toast.tsx              # Auto-dismissing status notifications
├── hooks/
│   └── useCallSheet.ts        # Draft state, CRUD actions, sorted selectors, persistence
├── lib/
│   ├── formatters.ts          # Local date formatting & 12-hour zero-padded times
│   ├── share.ts               # UTF-8 Base64URL encode/decode & hash validation
│   ├── sorting.ts             # Stable chronological sorting for scenes & cast
│   ├── storage.ts             # localStorage load/save/clear & example generator
│   └── validation.ts          # Input trimming, form validation, CallSheet guard
├── types/
│   └── index.ts               # Core TypeScript types
├── App.tsx                    # Hash routing between editor, public, and error views
├── main.tsx                   # React root entry
└── styles.css                 # Editorial palette, responsive layout, @media print
```

---

## Getting Started

### Prerequisites

- Node.js `18+` and `npm`

### Install & Run Locally

```bash
npm install
npm run dev
```

### Build & Preview Production Bundle

```bash
npm run build
npm run preview
```

### Tests & Linting

Runs the Vitest suite (14 tests covering chronological sorting, stable tie-breaking, UTF-8/Malayalam URL sharing, invalid hash rejection, URL size limits, input validation, and local date/time formatting) and `oxlint`:

```bash
npm test
npm run lint
```

---

## Limitations

- **Device-local drafts**: Drafts stored in `localStorage` stay in the browser and device where they were created.
- **Snapshot sharing**: Shared links embed the call sheet snapshot in the URL hash; anyone with the link can view it, and later edits to the local draft require generating a new link.
- **URL size ceiling**: Very large call sheets exceeding `16,000` URL characters cannot be shared via URL hash and should be printed or saved as PDF instead.

---

<div align="center">
<sub>Prepared with Pauly Jr. Pictures</sub>
</div>
