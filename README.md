<div align="center">

<img src="https://github.com/chanu2005-wq/file_missing_hackathon1/blob/main/banner.svg" alt="ASTRA-97 Recovery OS: Insert Disk 404" width="100%">

<br>

![Status](https://img.shields.io/badge/HTTP-404-FF654F?style=for-the-badge&labelColor=11110D)
![Dependencies](https://img.shields.io/badge/dependencies-0-FFB000?style=for-the-badge&labelColor=11110D)
![Stack](https://img.shields.io/badge/HTML_·_CSS_·_JS-vanilla-FFB000?style=for-the-badge&labelColor=11110D)
![No JS needed](https://img.shields.io/badge/works_without_JS-yes-FFB000?style=for-the-badge&labelColor=11110D)
![Hackathon](https://img.shields.io/badge/haX.baby-404_Hackathon-FF654F?style=for-the-badge&labelColor=11110D)

**A missing page, rebuilt as the recovery screen of a 1997 family desktop computer.**

[Submission](#-submission-details) · [How it works](#-what-i-built-and-how) · [Try it](#-try-the-404) · [Features](#-features) · [Accessibility](#-accessibility) · [AI tools](#-ai-tools-used-and-what-for)

</div>

---

## 📋 Submission details

| Field | Answer |
|---|---|
| **Project title** | ASTRA-97 Recovery OS: Insert Disk 404 |
| **Live site** | [filemissinghackathon1.vercel.app](https://filemissinghackathon1.vercel.app/) |
| **Broken link that shows the 404** | [/archive/deleted/family-photo-xyz](https://filemissinghackathon1.vercel.app/archive/deleted/family-photo-xyz) (same site, returns HTTP `404`) |
| **Public repository** | [chanu2005-wq/file_missing_hackathon1](https://github.com/chanu2005-wq/file_missing_hackathon1) |
| **AI tools used** | Claude, ChatGPT, OpenCode, Antigravity, Freebuff (details [below](#-ai-tools-used-and-what-for)) |

---

## 💾 What I built and how

A 404 page that turns a dead end into something to explore. When a visitor opens an address that doesn't exist, including deeply nested ones, the site boots into the **ASTRA-97 Recovery Environment** on drive `C:\`. It shows the path they asked for, then lets them:

<table>
<tr>
<td width="25%" align="center">🔍<br><b>Inspect</b><br>surviving files</td>
<td width="25%" align="center">🔗<br><b>Restore</b><br><code>OLD_SHORTCUT.LNK</code></td>
<td width="25%" align="center">🖼️<br><b>Discover</b><br><code>FAMILY_97.BMP</code></td>
<td width="25%" align="center">🦖<br><b>Play</b><br>404 Dino Run</td>
</tr>
</table>

**How it's built:** vanilla HTML, CSS and JavaScript only. No frameworks, fonts, images or audio files. The visual style is amber `#FFB000` on charcoal `#11110D` with CRT scanlines and a vignette. A small virtual filesystem and command shell in `script.js` power the explorer, the terminal and the hidden discoveries. The server returns a real HTTP `404` status, so the page works for browsers and for crawlers.

```text
┌─ ASTRA-97 RECOVERY OS ──────────────────────── C:\ ─┐
│                                                     │
│  FATAL ERROR 404: FILE NOT FOUND                    │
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

## 🧭 Try the 404

1. Open the broken link: **[/archive/deleted/family-photo-xyz](https://filemissinghackathon1.vercel.app/archive/deleted/family-photo-xyz)**
2. Press **Skip Boot** (or let the boot sequence run).
3. In the terminal, type `DIR`, then `RESTORE`, then `SECRET`.
4. Start **404 Dino Run** and jump the broken layouts.
5. Press `F10` or run `HOME` to return.

Other missing URLs to try: `/nope` · `/games/missing-save-file` · `/missing.html?utm_source=email`

---

## ✨ Features

| | Feature | Details |
|:-:|---|---|
| ⏩ | **Skippable boot sequence** | Animated POST progress bar with an instant **Skip Boot** button. Bypassed automatically under `prefers-reduced-motion: reduce`. |
| 📍 | **Requested path shown** | The missing path is displayed on screen so the visitor sees exactly what was not found. |
| 📁 | **Interactive file explorer** | Fixed-width `NAME \| TYPE \| STATUS` listing of surviving files (`README.TXT`, `DIALUP.LOG`, `OLD_SHORTCUT.LNK`, `CORRUPT.SYS`) and working pages (`ABOUT.HTM`, `NOTES.HTM`, `ARCHIVE.HTM`). Click, double-click, or arrow keys + Enter. |
| 🔗 | **Shortcut restoration and hidden discovery** | Inspect `OLD_SHORTCUT.LNK` or run `RESTORE` to recover the shortcut. Run `SECRET` to uncover `FAMILY_97.BMP`. |
| 💻 | **Recovery terminal** | Command shell with repeat-visit (`localStorage`) and retry (`sessionStorage`) counters. |
| 🦖 | **404 Dino Run** | A small canvas game inside the page. Jump with Space, ↑, W or the Jump button. Pause with `P`, restart with `R`. Keys are ignored while typing in the terminal. |
| ⌨️ | **Keyboard shortcuts** | `F1` Help · `F3` Dir · `F5` Retry · `F10` Home · `/` focus the prompt · `Esc` clear or close. |
| 🔊 | **PC speaker beeps** | Silent by default. Optional WebAudio square-wave beeps, started only by a user gesture, with an `aria-pressed` toggle. |
| 🚫 | **Works without JavaScript** | The error diagnosis, surviving page links and Abort / Retry / Fail actions stay usable with JS off. |

### Terminal commands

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

## 🧪 Verify the HTTP 404

A good 404 page must send a real `404` status, not a `200` with an error message.

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://filemissinghackathon1.vercel.app/
curl -s -o /dev/null -w "%{http_code}\n" https://filemissinghackathon1.vercel.app/style.css
curl -s -o /dev/null -w "%{http_code}\n" https://filemissinghackathon1.vercel.app/script.js
curl -s -o /dev/null -w "%{http_code}\n" https://filemissinghackathon1.vercel.app/about.html
curl -s -o /dev/null -w "%{http_code}\n" https://filemissinghackathon1.vercel.app/nope
curl -s -o /dev/null -w "%{http_code}\n" https://filemissinghackathon1.vercel.app/archive/deleted/family-photo-xyz
```

| Request | Expected |
|---|:-:|
| `/` | ✅ `200` |
| `/style.css` | ✅ `200` |
| `/script.js` | ✅ `200` |
| `/about.html` | ✅ `200` |
| `/nope` | ❌ `404` |
| `/archive/deleted/family-photo-xyz` | ❌ `404` |

> [!NOTE]
> Plain `python3 -m http.server` does not return `404.html` with status `404` for nested URLs. To test locally, use a small custom server that sends `404.html` with status `404` for unknown routes.

---

## 🗂️ File structure

```text
file_missing_hackathon1/
├── 404.html        Recovery Environment: boot screen, error panel,
│                   file explorer, inspector, terminal and Dino Run
├── index.html      Working C:\HOME\ desktop directory listing
├── about.html      ABOUT.HTM    family PC profile
├── notes.html      NOTES.HTM    family PC reminders
├── archive.html    ARCHIVE.HTM  archived records
├── style.css       1997 design system: amber on charcoal, CRT scanlines,
│                   vignette, responsive layout (360px to 1440px)
├── script.js       Recovery shell, virtual filesystem, explorer,
│                   keyboard navigation, Dino game, WebAudio synth
├── banner.svg      README banner image
├── robots.txt      Crawler directives (Allow: /)
└── README.md       Project documentation
```

All links and assets use root-absolute paths (`/style.css`, `/script.js`, `/about.html`), so styles and scripts load on nested missing URLs.

### 🎨 Design tokens

| Role | Hex | Swatch |
|---|---|---|
| Background | `#11110D` | ![#11110D](https://img.shields.io/badge/%20%20%20%20%20%20-11110D-11110D?style=flat-square) |
| Amber (primary) | `#FFB000` | ![#FFB000](https://img.shields.io/badge/%20%20%20%20%20%20-FFB000-FFB000?style=flat-square) |
| Error | `#FF654F` | ![#FF654F](https://img.shields.io/badge/%20%20%20%20%20%20-FF654F-FF654F?style=flat-square) |
| Borders | `#8C6A24` | ![#8C6A24](https://img.shields.io/badge/%20%20%20%20%20%20-8C6A24-8C6A24?style=flat-square) |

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

- **Works without JavaScript:** recovery messaging, page links and Abort / Retry / Fail all work with JS off.
- **Keyboard first:** every action has a keyboard path, with a skip link to the main content.
- **Tap targets:** buttons, inputs and links enforce a `44×44px` minimum.
- **Reduced motion:** CRT, boot and cursor animations run only under `@media (prefers-reduced-motion: no-preference)`, and `script.js` skips the boot timer when reduced motion is preferred.
- **Assistive technology:** terminal output uses `role="log"` and `aria-live="polite"`, with explicit labels and `aria-pressed` on the sound toggle.
- **Responsive:** layout tested from 360px to 1440px.

---

## 🤖 AI tools used, and what for

| Tool | Used for |
|---|---|
| **Claude** | Writing and refining the HTML, CSS and JavaScript, and writing this README |
| **ChatGPT** | Debugging, rewriting prompts and checking logic |
| **OpenCode** | Editing project files and fixing bugs from the terminal |
| **Antigravity** | Agent-assisted coding and testing the site in a browser |
| **Freebuff** | Extra code generation and quick fixes |

I directed the project, set the hackathon requirements and checked the result: HTTP status codes with `curl`, contrast ratios, and keyboard-only use. No external fonts, images or audio assets are used.
