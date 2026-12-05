# Kuddos website

The public website for [kuddos.me](https://kuddos.me). This is a static site: no server or runtime dependencies are required. Changes pushed to `main` are published through the existing deployment setup.

## Local preview

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173/.

## Homepage

- `en/index.html` — English homepage content and accessible markup; Polish and default entry pages are generated.
- `css/kuddos.css` — responsive midnight, gold, and parchment theme.
- `js/site.js` — shared mobile menu and footer year.
- `js/kuddos.js` — tool filters, partner tabs, mission previews, screenshot dialog, motion controls, and scroll reveals.
- `images/kuddos/` — app artwork, App Store screenshots, and wizard animation. `sources.json` records their origins.
- `fonts/kuddos/` — self-hosted Alegreya and Alegreya Sans, with their OFL licenses.

The palette and typography come from `actx_react/src/Components/Games/hud/tokens.ts` and `actx_react/src/styles/calmTheme.ts`. Store screenshots were retrieved from the public Kuddos iOS listing on December 5, 2026. Images are served locally rather than hotlinked.

The animation toggle pauses ambient CSS motion and swaps the animated wizard for a still. System reduced-motion preferences are respected. The wizard only animates near the viewport while the page is visible. Main content and download links remain available without JavaScript.

Contact, privacy, and terms share the homepage header, footer, fonts, and navigation through `css/kuddos.css` and `js/site.js`. `css/kuddos-pages.css` adds the parchment document layout and contact cards. Privacy and terms text and their existing modification dates are preserved. Account deletion uses the same shell and preserves its instructions. The separate password-reset flow retains its existing implementation.

The accountability section is an illustrative partner-room preview with check-in, focus, and task tabs. The missions section uses the app’s actual first two dragon islands, locked gate island, and ocean animation; its island buttons explain the journey without changing user progress. The locked island opens an invitation to download the app and explore. The ocean video is loaded near the viewport and paused when offscreen, when the page is hidden, or when animations are paused.

## Verification

Check the homepage at narrow phone, tablet, and desktop widths; open and close the mobile menu; exercise all tool filters; open screenshot previews and navigate with buttons and arrow keys; close with Escape; expand FAQs; toggle animation playback; and verify store and legal links. JavaScript syntax can be checked with `node --check js/kuddos.js`.

## English and Polish

Polish is the default: visiting `/` (or an existing unprefixed support URL) redirects to `/pl/` and preserves the query string and section hash. English lives at `/en/`. The EN / PL control in every public page header switches to the equivalent page and section. Internal links retain the selected language. A fresh visit to the bare domain always opens Polish, regardless of earlier English visits.

The five public pages — homepage, contact, privacy, terms, and account deletion — have complete static HTML in both languages, including page titles, metadata, image descriptions, navigation, and legal text. The original App Store screenshots remain in English; the Polish gallery identifies this. Interactive mission copy, animation labels, and screenshot captions are also localized. Existing legal content and dates are preserved in the English source; Polish translates that content without adding new policy terms.

Edit English source pages in `en/` and translations in `localization/pl.json`, then regenerate the committed static pages:

```sh
python3 -m venv .venv-locales
.venv-locales/bin/pip install -r scripts/requirements.txt
.venv-locales/bin/python scripts/build_locales.py
.venv-locales/bin/python scripts/check_locales.py
```

The generator fails on missing translations. There are no translation services or locale cookies, and switching languages works without JavaScript (section preservation is enhanced by JavaScript). Root aliases include a no-JavaScript redirect and fully translated Polish content. `js/kuddos-pl.js` is generated from the interactive-copy portion of the catalog.
