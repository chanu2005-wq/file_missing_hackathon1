<div align="center">

<img src="https://github.com/chanu2005-wq/file_missing_hackathon1/blob/main/banner.svg" alt="ASTRA-97 Recovery OS: Insert Disk 404" width="100%">

<br>

![Dependencies](https://img.shields.io/badge/dependencies-0-FFB000?style=for-the-badge&labelColor=11110D)
![Stack](https://img.shields.io/badge/HTML_·_CSS_·_JS-vanilla-FFB000?style=for-the-badge&labelColor=11110D)
![No JS needed](https://img.shields.io/badge/works_without_JS-yes-FFB000?style=for-the-badge&labelColor=11110D)
![Hackathon](https://img.shields.io/badge/haX.baby-404_Hackathon-FF654F?style=for-the-badge&labelColor=11110D)

**An interactive 404 page styled after a 1997 family desktop computer.**

[Features](#-features) · [Terminal](#-recovery-terminal) · [Files](#-file-structure) · [Run & test](#-local-run--http-404-verification) · [Deploy](#-github-pages-deployment) · [Accessibility](#-accessibility)

</div>

---

## 💾 What is this?

When a visitor requests an address that doesn't exist (including arbitrary nested routes), the system boots into the **ASTRA-97 Recovery Environment** on drive `C:\`. It shows the requested path and lets visitors:

<table>
<tr>
<td width="25%" align="center">🔍<br><b>Inspect</b><br>surviving files</td>
<td width="25%" align="center">🔗<br><b>Restore</b><br><code>OLD_SHORTCUT.LNK</code></td>
<td width="25%" align="center">🖼️<br><b>Discover</b><br><code>FAMILY_97.BMP</code></td>
<td width="25%" align="center">🏠<br><b>Return</b><br>safely home</td>
</tr>
</table>

Built with **zero external dependencies**: vanilla HTML, CSS and JavaScript.

```text
┌─ ASTRA-97 RECOVERY OS ──────────────────────── C:\ ─┐
│                                                     │
│  ERROR 404: FILE NOT FOUND                          │
│  Requested: /archive/deleted/family-photo-xyz       │
│                                                     │
│  NAME              TYPE     STATUS                  │
│  README.TXT        TXT      OK                      │
│  DIALUP.LOG        LOG      OK                      │
│  OLD_SHORTCUT.LNK  LNK      MISPLACED               │
│  CORRUPT.SYS       SYS      DAMAGED                 │
│                                                     │
│  [ Abort ]   [ Retry ]   [ Fail ]                   │
│                                                     │
│  C:\> _                                             │
└─────────────────────────────────────────────────────┘
```

---

## ✨ Features

| | Feature | Details |
|:-:|---|---|
| ⏩ | **Skippable boot sequence** | Animated POST/boot progress bar with an instant **Skip Boot** button. Bypassed automatically under `prefers-reduced-motion: reduce`. |
| 📁 | **Interactive file explorer** | Fixed-width `NAME \| TYPE \| STATUS` listing of surviving files (`README.TXT`, `DIALUP.LOG`, `OLD_SHORTCUT.LNK`, `CORRUPT.SYS`) and working pages (`ABOUT.HTM`, `NOTES.HTM`, `ARCHIVE.HTM`). Click, double-click, or use arrow keys + Enter. |
| 🔗 | **Shortcut restoration & hidden discovery** | Inspect `OLD_SHORTCUT.LNK` or run `RESTORE` to recover the shortcut. Run `SECRET` to uncover `FAMILY_97.BMP`. |
| 💻 | **Interactive recovery terminal** | Command shell with repeat-visit (`localStorage`) and retry (`sessionStorage`) counters. |
| 🔊 | **WebAudio PC speaker beeps** | Silent by default. Optional square-wave beeps, gated behind a user gesture, with an `aria-pressed` toggle. |
| 🚫 | **Complete without JavaScript** | Error diagnosis, surviving links and Abort/Retry/Fail actions stay usable with JS disabled. |

---

## 💻 Recovery Terminal

| Command | What it does |
|---|---|
| `DIR` | List surviving files |
| `TYPE <file>` | Print a file's contents |
| `FIND <term>` | Search the file system |
| `RESTORE` | Recover `OLD_SHORTCUT.LNK` |
| `UNDELETE` | Recover deleted items |
| `SECRET` | Uncover `FAMILY_97.BMP` |
| `HOME` | Return to the home page |
| `HELP` | Show all commands |
| `CLS` | Clear the screen |
| `SOUND ON\|OFF` | Toggle PC speaker beeps |

---

## 🗂️ File Structure

```text
C:\
├── 404.html        Recovery Environment: boot screen, error panel,
│                   file explorer, file inspector, terminal console
├── index.html      Working C:\HOME\ desktop directory listing
├── about.html      ABOUT.HTM    family PC profile
├── notes.html      NOTES.HTM    family PC reminders
├── archive.html    ARCHIVE.HTM  archived records
├── style.css       Unified 1997 design system, CRT scanlines, vignette,
│                   responsive layout (360px to 1440px)
├── script.js       Recovery shell, virtual filesystem, explorer controller,
│                   keyboard navigation, WebAudio synthesizer
├── robots.txt      Search crawler directives (Allow: /)
└── .nojekyll       Disables Jekyll processing on GitHub Pages
```

### 🎨 Design tokens

| Role | Hex | Swatch |
|---|---|---|
| Background | `#11110D` | ![#11110D](https://img.shields.io/badge/%20%20%20%20%20%20-11110D-11110D?style=flat-square) |
| Amber (primary) | `#FFB000` | ![#FFB000](https://img.shields.io/badge/%20%20%20%20%20%20-FFB000-FFB000?style=flat-square) |
| Error | `#FF654F` | ![#FF654F](https://img.shields.io/badge/%20%20%20%20%20%20-FF654F-FF654F?style=flat-square) |
| Borders | `#8C6A24` | ![#8C6A24](https://img.shields.io/badge/%20%20%20%20%20%20-8C6A24-8C6A24?style=flat-square) |

---

## 🧪 Local Run & HTTP 404 Verification

> [!NOTE]
> Standard `python3 -m http.server` does not serve `404.html` with an HTTP `404` status code for arbitrary nested URLs.

To test true HTTP 404 behavior locally, run a custom server that serves `404.html` with status `404` for nonexistent routes (such as `/tmp/server.py` used during development), then verify with `curl`:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8000/
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8000/about.html
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8000/nope
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8000/archive/deleted/family-photo-xyz
```

| Request | Expected |
|---|:-:|
| `/` | ✅ `200` |
| `/about.html` | ✅ `200` |
| `/nope` | ❌ `404` |
| `/archive/deleted/family-photo-xyz` | ❌ `404` |

**Example broken URLs to try:** `/nope` · `/archive/deleted/family-photo-xyz` · `/games/missing-save-file` · `/missing.html?utm_source=email`

---

## 🚀 GitHub Pages Deployment

For this project site, publish the repository's `main` branch from `/(root)` in **Settings → Pages → Build and deployment**. GitHub Pages serves the root `404.html` with an HTTP `404` status for arbitrary missing and nested routes. Project assets and navigation use the `/file_missing_hackathon1/` prefix, so the stylesheet and scripts load from nested missing URLs. `script.js` defines the shared `BASE` value; `.nojekyll` remains in the repository root.

---

## ♿ Accessibility

### Color contrast (verified, on `#11110D`)

| Color | Hex | Ratio | Target |
|---|---|:-:|:-:|
| Primary amber | `#FFB000` | 10.33:1 | ✅ |
| Secondary amber | `#D99500` | 7.43:1 | ✅ |
| Muted text | `#A88430` | 5.41:1 | ✅ ≥ 4.5:1 |
| Warm text | `#F5DFA3` | 14.39:1 | ✅ |
| Error | `#FF654F` | 6.51:1 | ✅ |
| UI borders | `#8C6A24` | 3.79:1 | ✅ ≥ 3:1 |

### Other choices

- **Complete without JavaScript:** core recovery messaging, working page links and Abort/Retry/Fail paths work with JS off.
- **Tap targets:** buttons, inputs and links enforce a `44×44px` minimum.
- **Reduced motion:** CRT/boot animations and cursor blinks are gated inside `@media (prefers-reduced-motion: no-preference)`, and `script.js` skips the boot timer immediately when reduced motion is preferred.
- **Assistive technology:** terminal output uses `role="log"` and `aria-live="polite"`, with explicit labels and `aria-pressed` state on the sound toggle.

---

## 🤖 AI Disclosure

All HTML, CSS and JavaScript files in this repository were generated and iteratively refined with AI assistance (Claude and Gemini) under user direction, with the user providing project direction, hackathon requirements and verification oversight. No external fonts, images or audio assets are used.
