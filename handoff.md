# DARKO-DEVELOPMENT Hub — developer handoff

## Objective
A clean central Darko Development website, styled after the DWUT website, that introduces available projects and gives visitors a way to try the existing live previews before visiting the official product sites.

## Source of truth
- Uploaded DWUT website archive: `/mnt/data/DWUT-WEBSITE-main.zip`
- Extracted inspection copy: `/mnt/data/dwut-inspect/DWUT-WEBSITE-main`
- Original mascot implementation: `slime.js` (`window.Slime.create()`)
- Original mascot styles: `slime.css`
- Hub output: `/mnt/data/DARKO-DEVELOPMENT-HUB`
- Hub archive: `/mnt/data/DARKO-DEVELOPMENT-HUB.zip`

The hub's `slime.js` and `slime.css` are byte-identical to the uploaded DWUT website files. Preserve them unchanged when possible; they are the source of the exact slime mascot. The hub mounts the original `Slime.create()` animation and pointer-look behavior rather than drawing a replacement.

## Live product destinations and previews
- DWUT site: `https://darko-development.github.io/DWUT-WEBSITE/`
- DWUT preview: `https://darko-development.github.io/DWUT-WEBSITE/renderer.html`
- DARKCORD site: `https://darko-development.github.io/DARKCORD-WEBSITE/`
- DARKCORD preview: `https://darko-development.github.io/DARKCORD-WEBSITE/` (the hub crops the live installer preview from the page)

The DARKCORD source confirms the `installer-preview` element is the interactive installer preview. The DWUT site's product page embeds `renderer.html` as the original V11 main renderer. Both previews are hosted by their existing official sites; this hub does not reimplement or redistribute those preview apps.

## Architecture
- `index.html`: hub page, header/navigation, hero, about section, project directory mount, closing section, footer and accessible preview dialog.
- `styles.css`: responsive DWUT-inspired theme using local Manrope, Rajdhani and IBM Plex Mono fonts; no emoji decoration or dot-grid background.
- `projects.js`: single data catalogue for every project card. Add future projects here with a preview URL, short explanation, feature tags and official destination links.
- `app.js`: data-driven project cards, exact Slime.create() mounting, iframe load states, preview scaling, DARKCORD installer-window cropping, same-node expand/restore modal, mobile navigation and reduced-motion handling.
- `slime.js`, `slime.css`: unchanged DWUT mascot source.
- `assets/dwut-dashboard.webp`: DWUT dashboard hero visual.
- `assets/fonts/`: self-hosted font files copied from the uploaded DWUT website archive.
- `.github/workflows/deploy-pages.yml`: static GitHub Pages deployment using Actions.
- `README.md`: local launch, deployment and add-project instructions.
- `IMPLEMENTATION_PLAN.txt`: persistent work log and requirements.

## User requirements preserved
- Visual direction follows DWUT: near-black canvas, DWUT pink accent, restrained cool gradient, clean typography and spacious editorial layout.
- Uses the exact DWUT Slime implementation and style; no replacement mascot and no extra ring/glow around it.
- No emojis, generic dashboard theme or decorative dot grid.
- DWUT and DARKCORD previews are embedded from the real original websites.
- Each project card includes a concise explanation, feature tags, a mini preview, an Expand control, an Explore button to the real product page, and a source link.
- Future additions are data-driven through `projects.js`.
- Full downloads, release details, legal information and complete tool pages remain on the official product sites.

## Preview behavior and limitations
- DWUT's own website documents its embedded V11 renderer as a safe browser demo using illustrative hardware/Windows data; it does not read or modify the visitor's PC.
- DARKCORD's own site labels its installer preview a browser-only simulation; its folder picker does not access local files.
- The previews are scaled to fit the cards. Expand moves the same iframe node into the dialog, then restores it to its original position on close to preserve its state.
- The iframe content is external and requires internet access. A visitor's browser/privacy settings or an upstream website outage can prevent an embedded preview from loading; the Explore link remains available.

## Verification
- `node --check app.js` — passed.
- `node --check projects.js` — passed.
- `node --check slime.js` — passed.
- CSS parsing with tinycss2: `styles.css` (163 rules) and `slime.css` (32 rules), no stylesheet or token errors.
- HTML reference audit: 13 unique IDs; 9 local references; no missing local files; all 3 script files exist.
- Local font asset and dashboard image checks — passed.
- Byte comparison of `slime.js` and `slime.css` against the uploaded DWUT archive — passed for both.
- Chromium browser test was attempted against a local HTTP server but navigation was blocked by the environment with `net::ERR_BLOCKED_BY_ADMINISTRATOR`. Browser layout, iframe interactivity and modal interaction therefore remain unverified in a real browser session.
- ZIP integrity check — passed after packaging.

## Next owner-side tasks
1. Extract the archive and run `python -m http.server 8080` from the project root; open `http://localhost:8080` in Chrome or Edge.
2. Confirm DWUT and DARKCORD previews load, the DARKCORD page opens at the installer preview, and the previews are usable at desktop and mobile widths.
3. Test Expand / Escape / close and confirm each iframe keeps its state and returns to its original card position.
4. Create the new hub repository, push the archive contents to `main`, enable GitHub Pages with GitHub Actions, and configure a custom domain if desired.

## Local run
```bash
python -m http.server 8080
```
Then open `http://localhost:8080`.
