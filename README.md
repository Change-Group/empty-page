# Kuddos website

The public website for [kuddos.me](https://kuddos.me). This is a static site: no build step or runtime dependencies are required. Changes pushed to `main` are published through the existing deployment setup.

## Local preview

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173/.

## Homepage

- `index.html` — homepage content and accessible markup.
- `css/kuddos.css` — responsive midnight, gold, and parchment theme.
- `js/kuddos.js` — mobile menu, tool filters, screenshot dialog, motion controls, and scroll reveals.
- `images/kuddos/` — app artwork, App Store screenshots, and wizard animation. `sources.json` records their origins.
- `fonts/kuddos/` — self-hosted Alegreya and Alegreya Sans, with their OFL licenses.

The palette and typography come from `actx_react/src/Components/Games/hud/tokens.ts` and `actx_react/src/styles/calmTheme.ts`. Store screenshots were retrieved from the public Kuddos iOS listing on December 5, 2026. Images are served locally rather than hotlinked.

The animation toggle pauses ambient CSS motion and swaps the animated wizard for a still. System reduced-motion preferences are respected. The wizard only animates near the viewport while the page is visible. Main content and download links remain available without JavaScript.

Legal, contact, account deletion, and password reset routes retain their existing implementation. Homepage styles are isolated from the legacy stylesheets used by those pages.

## Verification

Check the homepage at narrow phone, tablet, and desktop widths; open and close the mobile menu; exercise all tool filters; open screenshot previews and navigate with buttons and arrow keys; close with Escape; expand FAQs; toggle animation playback; and verify store and legal links. JavaScript syntax can be checked with `node --check js/kuddos.js`.
