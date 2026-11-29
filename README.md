# Insert Disk 404

A retro personal website styled after a 1985 IBM-compatible PC running DOS on an amber monochrome CRT display.

When a visitor requests an address that does not exist, the machine remembers the filename of the missing cluster from its directory entry and launches an interactive recovery console on drive `A:\`.

## File Structure

- `404.html`: 1985 PC error console with live DOS prompt, survivor DIR listing, and Abort/Retry/Fail actions.
- `index.html`: Drive `A:\` root directory listing.
- `about.html`: `ABOUT.HTM` operator workstation profile.
- `notes.html`: `NOTES.HTM` operating system and diskette maintenance notes.
- `archive.html`: `ARCHIVE.HTM` historic program archive and cluster logs.
- `style.css`: CRT amber monochrome theme (`#FFB000` on `#1B1B1B`), scanlines, vignette, and responsive layout.
- `script.js`: Progressive enhancement DOS shell (`DIR`, `TYPE`, `FIND`, `UNDELETE`, `HOME`, `CLS`, `SOUND`).
- `robots.txt`: Search crawler directions.
- `.nojekyll`: Disables Jekyll processing on GitHub Pages.

## Local Run

> [!NOTE]
> Standard `python -m http.server` does not serve `404.html` with an HTTP 404 status code for unknown paths.

To test true HTTP 404 behavior locally, run the custom Python server in `/tmp/server.py`:

```bash
python3 /tmp/server.py
```

Then verify status codes using curl:
```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/about.html
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/nope
```

## GitHub Pages Deployment

Pushing to GitHub Pages automatically serves `404.html` on missing routes with an HTTP 404 status. The `.nojekyll` file ensures files starting with underscores or standard web assets are not ignored.

## Accessibility Choices

- **Complete without JavaScript**: With JavaScript disabled, the full directory structure, links, and Abort/Retry/Fail recovery paths remain fully usable.
- **Color Contrast**: Main amber (`#FFB000`) achieves 9.4:1 contrast on charcoal (`#1B1B1B`). Dim amber (`#CC8800`) achieves 5.8:1, well above WCAG AA 4.5:1 requirements.
- **Tap Targets**: All buttons, command inputs, and links enforce minimum 44×44px dimensions.
- **Reduced Motion**: All CRT animations and cursor blinks are strictly contained within `@media (prefers-reduced-motion: no-preference)`. Under reduced motion preferences, cursors are solid and text is immediately static.
- **Assistive Technology**: Live console output uses `role="log"` and `aria-live="polite"`. Command buttons and inputs feature explicit ARIA and label associations.
