# ASTRA-97 Recovery OS

An interactive 404 recovery experience styled after a **1997 family desktop computer** (`ASTRA-97`), built with zero external dependencies (vanilla HTML, CSS, and JavaScript) for the **haX.baby 404 Hackathon**.

When a visitor requests an address that does not exist (including arbitrary nested routes), the system boots into the ASTRA-97 Recovery Environment on drive `C:\`, surfaces the requested path, lets visitors inspect surviving files, restore a misplaced shortcut (`OLD_SHORTCUT.LNK`), uncover a hidden family PC discovery (`SECRET` / `FAMILY_97.BMP`), or return safely home.

## Features

- **Skippable Boot Sequence:** Animated POST/boot progress bar with an instant **Skip Boot** button and automatic bypass under `prefers-reduced-motion: reduce`.
- **Interactive File Explorer:** Fixed-width `NAME | TYPE | STATUS` listing of surviving files (`README.TXT`, `DIALUP.LOG`, `OLD_SHORTCUT.LNK`, `CORRUPT.SYS`) and working pages (`ABOUT.HTM`, `NOTES.HTM`, `ARCHIVE.HTM`), supporting click, double-click, and arrow-key + Enter inspection.
- **Shortcut Restoration & Hidden Discovery:** Inspect `OLD_SHORTCUT.LNK` or run `RESTORE` to recover the misplaced shortcut; run `SECRET` to uncover `FAMILY_97.BMP`.
- **Interactive Recovery Terminal:** Supports `DIR`, `TYPE <file>`, `FIND <term>`, `RESTORE`, `UNDELETE`, `HOME`, `HELP`, `CLS`, `SOUND ON|OFF`, and `SECRET`, plus repeat-visit (`localStorage`) and retry (`sessionStorage`) counters.
- **WebAudio PC Speaker Beeps:** Silent by default; optional square-wave beeps gated behind an `aria-pressed` toggle.
- **Complete Without JavaScript:** Full error diagnosis, surviving links, and Abort/Retry/Fail paths remain usable with JS disabled.

## File Structure

- `404FileMissing.html`: Consolidated ASTRA-97 Recovery Environment — all HTML, CSS, and JavaScript inlined. Merges content from the original `index.html`, `404.html`, `about.html`, `notes.html`, and `archive.html`. Serves as the custom 404 page for the site.
- `style.css`: Unified 1997 amber-on-charcoal design system (`#11110D` background, `#FFB000` amber, `#FF654F` error, `#8C6A24` borders), CRT scanlines, vignette, and responsive layout (360px–1440px). CSS is inlined into `404FileMissing.html`.
- `script.js`: Zero-dependency recovery shell, virtual filesystem, explorer controller, keyboard navigation, and WebAudio synthesizer. JavaScript is inlined into `404FileMissing.html`.
- `robots.txt`: Search crawler directives (`Allow: /`).
- `.nojekyll`: Disables Jekyll processing on GitHub Pages. Ensures `404FileMissing.html` is served with HTTP 404 status for arbitrary missing and nested routes.

## Local Run & HTTP 404 Verification

> [!NOTE]
> Standard `python3 -m http.server` does not serve `404FileMissing.html` with an HTTP `404` status code for arbitrary nested URLs.

To test true HTTP 404 behavior locally, run a custom server that serves `404FileMissing.html` with status `404` for nonexistent routes (such as `dev-server.js` included in this repository), then verify with `curl`:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8000/
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8000/about.html
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8000/nope
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8000/archive/deleted/family-photo-xyz
```

Expected status codes: `200`, `200`, `404`, `404`.

### Example Broken URLs to Try

- `/nope`
- `/archive/deleted/family-photo-xyz`
- `/games/missing-save-file`
- `/missing.html?utm_source=email`

## GitHub Pages Deployment

GitHub Pages automatically serves root `404FileMissing.html` with an HTTP `404` status for arbitrary missing and nested routes, provided `.nojekyll` is present and no SPA catch-all rewrite masks it. All asset references use root-absolute paths (`/style.css`, `/script.js`, `/`) so nested missing paths load CSS and JS reliably. The `.nojekyll` flag ensures clean static serving without Jekyll processing.

> [!NOTE]
> The consolidated `404FileMissing.html` contains all inlined CSS and JavaScript, so no external asset requests are needed. The HTTP 404 status is determined by the server serving the file for unmatched routes, not by the HTML content itself.

## Accessibility Choices

- **Complete Without JavaScript:** Core recovery messaging, working page links, and Abort/Retry/Fail paths work with JS off.
- **Color Contrast (Verified):** On `#11110D`: primary amber `#FFB000` is `10.33:1`, secondary `#D99500` is `7.43:1`, muted `#A88430` is `5.41:1` (≥4.5:1), warm text `#F5DFA3` is `14.39:1`, error `#FF654F` is `6.51:1`, and UI borders `#8C6A24` are `3.79:1` (≥3:1).
- **Tap Targets:** Interactive buttons, inputs, and links enforce `44×44px` minimum targets.
- **Reduced Motion:** All CRT/boot animations and cursor blinks are gated inside `@media (prefers-reduced-motion: no-preference)`, and `script.js` skips the boot timer immediately when reduced motion is preferred.
- **Assistive Technology:** Terminal output uses `role="log"` and `aria-live="polite"`, with explicit labels and `aria-pressed` state on the sound toggle.

## AI Disclosure

All HTML, CSS, and JavaScript files in this repository were generated and iteratively refined with AI assistance under user direction, with the user providing project direction, hackathon requirements, and verification oversight. No external fonts, images, or audio assets are used.

## Repository History

| Status | File |
| --- | --- |
| **Removed from working tree** | `index.html`, `404.html`, `about.html`, `notes.html`, `archive.html`, `style.css`, `script.js` |
| **Consolidated into** | `404FileMissing.html` (all markup, style, and logic in a single file) |
| **Preserved** | `README.md`, `PROJECT_AUDIT.md`, `IMPLEMENTATION_PROGRESS.md`, `PROJECT_RULES.md`, `.nojekyll`, `robots.txt` |

## Verification Results

- `node --check 404FileMissing.html` (syntax check): JS OK
- HTML tag balance: `OK`
- 35/35 passing real-DOM jsdom tests (original test suite)
- `check_live.sh http://127.0.0.1:8000/`: 13 URL checks, 30 body checks, 3 reported (0 failures)