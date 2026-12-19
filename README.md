# DARKO-DEVELOPMENT — Project Hub

A central project directory for Darko Development. The hub introduces each project, embeds its existing interactive preview, and sends visitors to the official project website for the complete feature tour, releases, documentation and downloads.

## Included projects

- **DWUT** — embeds the official V11 main renderer from `DWUT-WEBSITE/renderer.html`.
- **DARKCORD** — embeds the official installer preview from `DARKCORD-WEBSITE/#installer-preview`.

Both previews are served by their original project websites. The hub does not copy, recreate, or replace those applications.

## Exact DWUT slime mascot

`slime.js` and `slime.css` are copied unchanged from the DWUT website package. The hub mounts the original `window.Slime.create()` mascot implementation; the slime is not redrawn or approximated.

## Run locally

Open a terminal in this folder and start a static server:

```bash
python -m http.server 8080
```

Then visit <http://localhost:8080>.

You can also use the Live Server extension in VS Code. For normal preview operation, keep internet access available because the two interactive project previews are embedded from their official GitHub Pages sites.

## Add another project

Open `projects.js` and add one object to `window.DARKO_PROJECTS`:

```js
{
  id: 'your-project',
  number: '03',
  category: 'PROJECT CATEGORY',
  title: 'Your project name',
  shortName: 'PROJECT',
  descriptor: 'A short memorable line.',
  description: 'A concise explanation of what the project does.',
  details: 'A short note explaining what the visitor can explore on the official page.',
  features: ['Feature one', 'Feature two', 'Feature three'],
  previewUrl: 'https://example.com/your-live-preview',
  previewTitle: 'Accessible title for the preview',
  previewNote: 'Explain clearly what the browser preview does and does not access.',
  exploreUrl: 'https://example.com/your-project-page',
  sourceUrl: 'https://github.com/your-organisation/your-repository',
  previewKind: 'browser',
  brandKind: 'wordmark'
}
```

Use the actual interactive preview URL, not a screenshot. When a preview sits inside a page section, link to its real anchor (for example, `https://example.com/#interactive-preview`). `brandKind: 'slime'` uses the original DWUT slime; `brandKind: 'wordmark'` uses a neutral monogram. If you add a new brand style, add its markup in `app.js` and styling in `styles.css`.

The hub automatically creates the project card, feature tags, preview frame, Expand control, Explore link and source link from the project data.

## Deploy with GitHub Pages

1. Create a repository for the hub and upload the contents of this directory to its root.
2. In repository settings, set Pages to deploy using **GitHub Actions**.
3. Push to the configured branch. The workflow in `.github/workflows/deploy-pages.yml` publishes the static site.
4. Set the custom domain in the Pages settings if you have one; add the appropriate DNS records at your domain provider.

## Preview behavior and privacy

- DWUT's original renderer describes itself as a safe browser demo with illustrative system data. It does not read or change the visitor's computer.
- DARKCORD's original installer preview describes itself as a browser-only simulation; its folder picker does not access local files.
- The mini previews are scaled to fit the cards. The **Expand** control opens the same iframe instance at a larger size and preserves its current state. The **Explore** action opens the official project page in a new tab.

## Project files

- `index.html` — hub page and layout.
- `styles.css` — DWUT-inspired responsive design system.
- `projects.js` — project directory data; add future tools here.
- `app.js` — project rendering, original slime mounting, preview scaling, expand dialog and navigation.
- `slime.js`, `slime.css` — original DWUT mascot source, unchanged.
- `assets/` — local fonts and DWUT dashboard image used in the hero.
- `IMPLEMENTATION_PLAN.txt`, `handoff.md` — persistent development state and next-step notes.
