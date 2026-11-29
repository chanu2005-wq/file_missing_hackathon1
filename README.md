# ASTRA-97 Recovery OS — Insert Disk 404

An interactive 404 recovery experience styled after a **1997 family desktop computer** (`ASTRA-97`), built with zero external dependencies (vanilla HTML, CSS, and JavaScript) for the **haX.baby 404 Hackathon**.

When a visitor requests an address that does not exist (including arbitrary nested routes), the system boots into the ASTRA-97 Recovery Environment on drive `C:\`, surfaces the requested path, lets visitors inspect surviving files, restore a misplaced shortcut (`OLD_SHORTCUT.LNK`), uncover a hidden family PC discovery (`SECRET` / `FAMILY_97.BMP`), or return safely home.

## Features

- **Skippable Boot Sequence:** Animated POST/boot progress bar with an instant **Skip Boot** button and automatic bypass under `prefers-reduced-motion: reduce`.
- **Interactive File Explorer:** Fixed-width `NAME | TYPE | STATUS` listing of surviving files (`README.TXT`, `DIALUP.LOG`, `OLD_SHORTCUT.LNK`, `CORRUPT.SYS`) and working pages (`ABOUT.HTM`, `NOTES.HTM`, `ARCHIVE.HTM`), supporting click, double-click, and arrow-key + Enter inspection.
- **Shortcut Restoration & Hidden Discovery:** Inspect `OLD_SHORTCUT.LNK` or run `RESTORE` to recover the misplaced shortcut; run `SECRET` to uncover `FAMILY_97.BMP`.
- **Interactive Recovery Terminal:** Supports `DIR`, `TYPE <file>`, `FIND <term>`, `RESTORE`, `UNDELETE`, `HOME`, `HELP`, `CLS`, `SOUND ON|OFF`, and `SECRET`, plus repeat-visit (`localStorage`) and retry (`sessionStorage`) counters.
- **WebAudio PC Speaker Beeps:** Silent by default; optional square-wave beeps gated behind user gesture with an `aria-pressed` toggle.
- **Complete Without JavaScript:** Full error diagnosis, surviving links, and Abort/Retry/Fail actions remain usable with JS disabled.

## File Structure

- `404.html`: ASTRA-97 Recovery Environment with boot screen, error panel, interactive file explorer, file inspector, and terminal console.
- `index.html`: Working `C:\HOME\` desktop directory listing.
- `about.html`: `ABOUT.HTM` family PC profile in unified OS window chrome.
- `notes.html`: `NOTES.HTM` family PC reminders in unified OS window chrome.
- `archive.html`: `ARCHIVE.HTM` archived records in unified OS window chrome.
- `style.css`: Unified 1997 amber-on-charcoal design system (`#11110D` background, `#FFB000` amber, `#FF654F` error, `#8C6A24` borders), CRT scanlines, vignette, and responsive layout (360px–1440px).
- `script.js`: Zero-dependency recovery shell, virtual filesystem, explorer controller, keyboard navigation, and WebAudio synthesizer.
- `robots.txt`: Search crawler directives (`Allow: /`).
- `.nojekyll`: Disables Jekyll processing on GitHub Pages.

## Local Run & HTTP 404 Verification

> [!NOTE]
> Standard `python3 -m http.server` does not serve `404.html` with an HTTP `404` status code for arbitrary nested URLs.

To test true HTTP 404 behavior locally, run a custom server that serves `404.html` with status `404` for nonexistent routes (such as `/tmp/server.py` used during development), then verify with `curl`:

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

GitHub Pages automatically serves root `404.html` with an HTTP `404` status for arbitrary missing and nested routes. All asset references (`/style.css`, `/script.js`, `/`) are root-absolute so nested missing paths load styles and scripts reliably, and `.nojekyll` ensures clean static serving.

## Accessibility Choices

- **Complete Without JavaScript:** Core recovery messaging, working page links, and Abort/Retry/Fail paths work with JS off.
- **Color Contrast (Verified):** On `#11110D`: primary amber `#FFB000` is `10.33:1`, secondary `#D99500` is `7.43:1`, muted `#A88430` is `5.41:1` (≥4.5:1), warm text `#F5DFA3` is `14.39:1`, error `#FF654F` is `6.51:1`, and UI borders `#8C6A24` are `3.79:1` (≥3:1).
- **Tap Targets:** Interactive buttons, inputs, and links enforce `44×44px` minimum targets.
- **Reduced Motion:** All CRT/boot animations and cursor blinks are gated inside `@media (prefers-reduced-motion: no-preference)`, and `script.js` skips the boot timer immediately when reduced motion is preferred.
- **Assistive Technology:** Terminal output uses `role="log"` and `aria-live="polite"`, with explicit labels and `aria-pressed` state on the sound toggle.

## AI Disclosure

All HTML, CSS, and JavaScript files in this repository were generated and iteratively refined with AI assistance (Claude and Gemini) under user direction, with the user providing project direction, hackathon requirements, and verification oversight. No external fonts, images, or audio assets are used.
