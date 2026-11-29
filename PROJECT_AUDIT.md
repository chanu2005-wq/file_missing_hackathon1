# Project Audit — Insert Disk 404

**Audit Date:** 2026-11-29  
**Repository:** `/Users/chanu2005/Desktop/goal/hackathons/file_missing`  
**Target Event:** haX.baby 404 Hackathon — *Insert Disk 404 (Old Computer)*

---

## 1. Project Structure

```text
.
├── .nojekyll          # Disables Jekyll on GitHub Pages
├── 404.html           # Custom 404 error page (1985 DOS 3.30 terminal)
├── README.md          # Project documentation
├── about.html         # Operator profile page (ABOUT.HTM)
├── archive.html       # Historic records page (ARCHIVE.HTM)
├── index.html         # Root directory page (A:\)
├── notes.html         # Operating reminders page (NOTES.HTM)
├── robots.txt         # Search crawler directives (Allow: /)
├── script.js          # Vanilla JS DOS shell & 404 console logic
└── style.css          # Monochrome amber CRT stylesheet
```

*(Auxiliary tooling directories `.agent/`, `.agents/`, `.gemini/`, `.gsd/`, `conductor/` are excluded locally via `.git/info/exclude`.)*

---

## 2. HTML File Inventory

| File | Purpose | Main Sections | Unique Components | Interactions | Status |
|---|---|---|---|---|---|
| `index.html` | Root directory (`A:\`) | Header, Boot lines, `<h1>A:\</h1>`, Directory `<table>`, Footer | Fixed-width `dir-table`, F-key bar | Static links to `/about.html`, `/notes.html`, `/archive.html` | Functional, but static; lacks interactive explorer, file inspection, and 1997 desktop frame |
| `404.html` | Missing-file handler (`data-page="404"`) | Header, Boot lines, `<h1>Page not found (error 404)</h1>`, Survivor table, Action row, Terminal console, Footer | `role="log"` terminal output, `A:\>` `<form>` prompt, command button bar, Abort/Retry/Fail links | DOS commands (`DIR`, `TYPE`, `FIND`, `UNDELETE`, `HOME`, `CLS`, `SOUND`), Retry counter, Back button, keyboard shortcuts (`/`, `Esc`, `F1`, `F3`, `F10`) | Functional MVP, but uses 1985 DOS 3.30 theme instead of 1997 family desktop; lacks skip-boot, interactive file explorer, directory navigation, shortcut restoration, and modal/dialog inspection |
| `about.html` | Static text file (`ABOUT.HTM`) | Header, `TYPE A:\ABOUT.HTM`, `<h1>ABOUT.HTM</h1>`, paragraph, `Back to A:\` link, Footer | Minimal terminal chrome | Single home link | Disconnected static subpage |
| `notes.html` | Static text file (`NOTES.HTM`) | Header, `TYPE A:\NOTES.HTM`, `<h1>NOTES.HTM</h1>`, paragraph, `Back to A:\` link, Footer | Minimal terminal chrome | Single home link | Disconnected static subpage |
| `archive.html` | Static text file (`ARCHIVE.HTM`) | Header, `TYPE A:\ARCHIVE.HTM`, `<h1>ARCHIVE.HTM</h1>`, paragraph, `Back to A:\` link, Footer | Minimal terminal chrome | Single home link | Disconnected static subpage |

---

## 3. CSS and JavaScript Inventory

### `style.css` (5,716 bytes)
- **Tokens:** `--bg: #1B1B1B`, `--amber: #FFB000`, `--amber-dim: #CC8800`, `--amber-glow`, `--font-mono`.
- **Strengths:** Clean `color-scheme: dark`, high contrast (9.40:1 primary, 5.81:1 secondary), 44x44px `.btn`/`.link-btn` tap targets, `@media (prefers-reduced-motion: no-preference)` gating, skip-link, CRT scanlines and radial vignette.
- **Gaps:**
  - `.cursor` class is defined in CSS (`style.css:281-294`) but **unused** in any HTML or JS.
  - Missing 1997 desktop OS components: desktop window frame, title bar, status bar, file explorer selection states, modal/inspection dialog, boot progress indicator, pixel-style headings, and error accent token (`#FF654F`).
  - Palette uses `#1B1B1B` / `#CC8800` rather than the richer 1997 family desktop palette (`#11110D`, `#171710`, `#FFB000`, `#D99500`, `#8C6A24`, `#F5DFA3`, `#FF654F`, `#6F5019`).

### `script.js` (13,008 bytes)
- **Architecture:** Vanilla ES5-style IIFE (`"use strict"`), `defer`-loaded, zero external dependencies.
- **Strengths:** Safe `readPath()` with `decodeURIComponent` try/catch and `Array.from` 60-code-point truncation; `sessionStorage`/`localStorage` guarded by try/catch; WebAudio square-wave beeps gated behind user gesture and off by default; `role="log"` capped at 50 lines.
- **Gaps & Issues:**
  - Only runs on `data-page="404"` (returns early on `index.html`, `about.html`, `notes.html`, `archive.html`).
  - Uses the organizer's `mixtape` example (`TRACK01.WAV`–`TRACK10.WAV`, `LINER.TXT`) instead of an original 1997 family computer narrative.
  - `window.history.back()` uses `href="javascript:history.back()"` on dynamically injected `#btn-back` (bad practice; should be a `<button type="button">` or intercepted anchor without `javascript:` URI).
  - `btnRetry` is an `<a href="">` link — clicking it triggers a full page reload to the same URL in a real browser unless `e.preventDefault()` is called, meaning the `sessionStorage` retry messages (`Drive not ready. Retrying.`, `Blow on disk`) are immediately wiped by navigation!
  - `F1`/`F3`/`F10` keydown handlers call `e.preventDefault()` on `F1`/`F3` which can conflict with browser Help/Find shortcuts.
  - No interactive file explorer (selecting files, opening subdirectories, navigating back, inspecting file contents, restoring a recoverable `.LNK` shortcut).

---

## 4. Features Discovered

1. Progressive-enhancement JS-off baseline (all links and Abort/Retry/Fail work without JS).
2. `readPath()` safe URL-to-DOS-path converter handling malformed URIs, unicode, and emoji.
3. Interactive `A:\>` command prompt (`DIR`, `TYPE`, `FIND`, `UNDELETE`, `HOME`, `CLS`, `SOUND`).
4. WebAudio retro PC speaker beep synthesizer (off by default, `aria-pressed` toggle).
5. `localStorage` repeat-visit counter and `sessionStorage` retry counter.
6. CRT scanlines, vignette, and `prefers-reduced-motion` compliance.
7. 44x44px accessible touch targets and `focus-visible` outlines.

---

## 5. Features Worth Preserving

- Vanilla HTML/CSS/JS zero-dependency stack (fast, <40 KB total).
- JS-off fallback completeness.
- Safe `readPath()` implementation.
- WebAudio user-gesture beep generator (off by default).
- High-contrast amber-on-charcoal accessibility & `prefers-reduced-motion` discipline.
- Working `/about.html`, `/notes.html`, `/archive.html` routes so existing links never break.

---

## 6. Duplicate Implementations

- `index.html` and `404.html` duplicate the directory table markup and boot-sequence header manually rather than sharing a unified 1997 Desktop OS shell.
- `about.html`, `notes.html`, and `archive.html` duplicate the exact same page wrapper around a single paragraph of content that is also partially summarized in `script.js`'s `REAL_PAGES` array.

---

## 7. Existing Bugs

1. **Retry button reloads page (`404.html:56`, `script.js:169`):** `<a href="" id="btn-retry">` lacks `e.preventDefault()` in JS, so clicking Retry reloads the page and discards the printed retry feedback (`Drive not ready. Retrying.`, `Blow on disk`).
2. **`javascript:` URI (`script.js:186`):** `backBtn.href = "javascript:history.back()"` violates clean DOM/CSP practices; should be a `<button type="button">`.
3. **Unused `.cursor` CSS (`style.css:281`):** Defined in CSS but never rendered in HTML.
4. **Organizer's `mixtape` example (`script.js:199`):** Uses the hackathon prompt's `mixtape` example instead of an original narrative.
5. **Browser shortcut conflict (`script.js:343-351`):** `F1` and `F3` hijack standard browser shortcuts.

---

## 8. Missing Functionality (vs. Hackathon Requirements)

1. **1997 Family Desktop Computer Concept:** Current copy/chrome is 1985 DOS 3.30. Needs a 1997 family PC recovery OS (e.g., *PENDRAGON OS / FAMILY-PC 97 Recovery Console*).
2. **Interactive Boot Sequence with Skip:** Animated/staged POST + boot progress bar with a working **Skip Boot** button (and immediate display under `prefers-reduced-motion: reduce`), never blocking essential content.
3. **Interactive File Explorer:** Fixed-width `NAME | TYPE | STATUS` explorer supporting file selection, arrow-key + click navigation, subdirectory traversal (`SYSTEM`, `FAMILY`, `GAMES`, `PHOTOS`), file detail inspection, and **restoring a recoverable shortcut** (`OLD_SHORTCUT.LNK` -> `RESTORED`).
4. **Original Hidden Discovery:** An original 1997 family story hidden in `README.TXT`, `.BAK` / `CORRUPT.LOG`, and secret terminal commands.
5. **Unified Multi-Page Experience:** `index.html` (working desktop/home) and `404.html` (recovery mode) sharing the full desktop OS frame, status bar, file explorer, and terminal; `about.html`, `notes.html`, `archive.html` styled in the exact same OS window chrome with direct return to the desktop.
6. **Recovery Dialog & Modal:** Accessible dialog (`Escape` to close, focus management) for inspecting files and confirming shortcut recovery.

---

## 9. Recommended Final Architecture

Maintain the clean, zero-dependency vanilla HTML/CSS/JS architecture tailored for GitHub Pages:

- `index.html` — 1997 Family Desktop Home (`C:\HOME\`) with full File Explorer, Status Bar, File Inspector, and Terminal.
- `404.html` — 1997 Recovery Environment (`FATAL ERROR 404: CLUSTER / FILE NOT FOUND`) with skippable Boot Screen, Missing File Diagnostics (showing the requested URL), Interactive File Explorer, Recoverable Shortcut action, Terminal Console, and safe Home exit.
- `about.html`, `notes.html`, `archive.html` — Preserved valid routes styled inside the same 1997 OS window chrome with navigation back to `index.html`.
- `style.css` — Unified 1997 amber-on-charcoal design system (`#11110D`, `#171710`, `#FFB000`, `#D99500`, `#8C6A24`, `#F5DFA3`, `#FF654F`, `#6F5019`), window frames, status bar, explorer table, recovery dialog, chunky cursor, boot progress bar, responsive down to 360px.
- `script.js` — Unified modular IIFE powering Boot Sequence + Skip, Virtual 1997 Family File System (`C:\`), File Explorer (click + arrow keys + Enter), File Inspector / Recovery Dialog, Shortcut Restoration, Terminal Shell (`DIR`, `CD`, `TYPE`, `FIND`, `RESTORE`, `UNDELETE`, `HELP`, `CLS`, `HOME`, `SOUND`), and WebAudio PC speaker beeps.
- `robots.txt`, `.nojekyll`, `README.md`, `PROJECT_AUDIT.md`, `IMPLEMENTATION_PROGRESS.md`.

---

## 10. Deployment Risks

- **GitHub Pages 404 Routing:** GitHub Pages automatically serves root `404.html` with HTTP `404` for unknown paths, provided `.nojekyll` is present and no SPA catch-all rewrite masks it.
- **Local Testing Trap:** `python3 -m http.server` returns HTTP 200 or default plain-text 404 instead of serving `404.html` with HTTP 404. Local verification must use a custom server (e.g. `/tmp/server.py`) that serves `404.html` with status `404` for any missing or nested path.
- **Root-Absolute Paths:** All assets (`/style.css`, `/script.js`, `/`) must remain root-absolute so nested nonexistent URLs (e.g. `/archive/deleted/family-photo-xyz`) load CSS and JS properly.
