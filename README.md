# My Digital Junk Drawer — custom 404 page

A tiny retro personal site with a custom 404 page. When a friend follows an old or broken link, the page they wanted "fell out of the drawer," and they can help put it back.

## What's in the repo

- `index.html` — the drawer homepage with 5 placeholder links (each doubles as a 404 test case).
- `404.html` — the recovery screen served by GitHub Pages for any unknown path.
- `style.css` — currently empty (browser defaults only).
- `script.js` — IIFE, strict mode, runs 404 logic only on `data-page="404"`.
- `.nojekyll` — tells GitHub Pages not to run Jekyll.

## Running locally

Open `index.html` directly in your browser, or serve the folder with any static server:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000/
```

### Important caveat

Local static servers usually do **not** serve `404.html` for unknown paths the way GitHub Pages does. If you click `/about.html` locally, you'll likely get the server's own 404 or a directory listing instead of your custom `404.html`. Test the real 404 behavior after deploying to GitHub Pages, or use a local server that can be configured to rewrite unknown paths to `404.html`.

## GitHub Pages project sites

If this is a project site at `YOURNAME.github.io/REPO-NAME/`:

1. Set the repo's GitHub Pages source to the root folder.
2. For a project site at `YOURNAME.github.io/REPO-NAME/`, prefix every absolute path in the six HTML files with `/REPO-NAME/`: `/style.css`, `/script.js`, `/about.html`, `/notes.html`, `/archive.html`, `/projects.html`, `/links.html`, and every `href="/"` or `src="/"` in `index.html`, `about.html`, `notes.html`, `archive.html`, and `404.html`.

## Test cases

Visit any of these to trigger the custom 404:
- `/about.html`
- `/projects.html`
- `/notes.html`
- `/links.html`
- `/archive.html`
- `/anything/at/all` (nested path)
