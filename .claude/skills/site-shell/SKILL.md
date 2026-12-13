---
name: site-shell
description: Use when scaffolding the project (Vite, TypeScript, ESLint, Prettier, GitHub Actions deploy), writing index.html, meta tags, base/layout CSS, shared buttons and section tags, util helpers, or building or changing the sticky navbar and its brand mark. Covers build steps 1 and 2.
---

# Site shell: scaffold, global styles, navbar (steps 1 and 2)

Read `CLAUDE.md` first (stack, tokens, breakpoints, page structure, quality bar). Wireframe reference: `.nav` and the global CSS in `reference/wireframe.html`. Port faithfully, do not redesign.

## Step 1: Scaffold, general layout and styles

Goal: an empty but real page skeleton with all styles hooked up, deployable, before any section is built.

1. Confirm the [OPEN] and [DEFAULT] items from `CLAUDE.md` that block this step (Node version from the locally installed LTS, title and description wording, whether to keep the numbered section tags: kept). Then update `CLAUDE.md`.
2. Create the Vite + TypeScript (strict) project with the folder structure in `CLAUDE.md`. Add ESLint and Prettier (no test framework). `.gitignore` already covers `node_modules/`, `dist/`, caches, env files and `.claude/settings.local.json`; only add to it if the scaffold creates something new.
3. `index.html`: `<html lang="en">`, `viewport` meta with `viewport-fit=cover`, `theme-color`, title and description, favicon links, canonical `https://dkrucze.com/`, Open Graph tags (placeholders until content exists). Skeleton in this order: skip link, `<nav>`, `<main id="top">` with one empty `<section>` per part (banner, `#about`, `#skills`, `#how`), then `<footer id="links">`.
4. Styles: import `tokens.css`, then `base.css`, then `layout.css`, then one CSS file per section (imported from `main.ts` or per section module).
   - `base.css`: `* { box-sizing: border-box }`, margin reset for `h1, h2, h3, p`, `img { max-width: 100% }`, `[hidden] { display: none !important }`, body font and colours, `a { color: inherit }`, focus-visible ring, `color-scheme: dark`.
   - Body horizontal padding is `max(16px, env(safe-area-inset-left/right))` so content clears notches.
   - `layout.css`: `.wrap { max-width: clamp(1040px, 62vw, 1440px); margin: 0 auto }` (the wireframe's fixed 1040px was widened on big screens at the owner's request; check banner height and About line length at 1440px); sections have `margin-top: 56px`; anchor jumps clear the sticky nav through `scroll-padding-top` on `html` (in `nav.css`: `--nav-height` plus 13 px; `nav.ts` measures the bar, which wraps to 57 to 108 px, and CSS values are the no-JS fallback; do not add per-section `scroll-margin-top`, it would add up); the first section (banner) has `margin-top: 0; padding-top: 28px`; the footer is full-bleed (see the `footer-contact` skill). Also shared there: `.section-title` (section `h2`), `.text-grad` (gradient text, used by the About and Skills headings) and `.row-label` (small teal uppercase label).
   - The small section tag component: `display:inline-block; font-size:10px; letter-spacing:.14em; text-transform:uppercase; color:var(--detail); border:1px solid var(--detail); padding:1px 8px; margin-bottom:14px`.
   - Smooth scrolling only under `prefers-reduced-motion: no-preference`.
   - Shared button styles live here too: `.btn` base (Verdana, 12px, letter-spacing .06em, 1px teal border) and a `.btn--solid` variant (gradient fill, dark text, no border, hover turns into a cyan overlay at 88% via `inset box-shadow`, text stays `#0d1117`).
5. Shared helpers in `src/util/`: `matchMedia` wrappers for `(max-width: 800px)`, `(max-width: 600px)`, `(prefers-reduced-motion: reduce)`, `(hover: hover) and (pointer: fine)`.
6. `.github/workflows/deploy.yml` with the official Pages actions. Triggers: `push` to `main` and `workflow_dispatch`. Build with `npm ci` and `npm run build`, upload `dist/`, deploy. The repo's Pages source must be set to "GitHub Actions" in its settings (the owner does this once). The workflow needs `permissions: contents: read, pages: write, id-token: write`, a `build` job and a `deploy` job using the `github-pages` environment, and `concurrency` so two deploys do not overlap.
   Testing the workflow (it cannot run fully on the owner's machine, and Claude does not touch git or push):
   1. Locally, run exactly what CI runs: `npm ci`, `npm run lint`, `npm run build`, then `npm run preview` and open the page. If this passes, the build job will almost certainly pass.
   2. Re-read the YAML once for indentation and the `on:` triggers (`push` to `main`, `workflow_dispatch`). Optional: `actionlint` if the owner has it.
   3. The owner sets Settings > Pages > Source to "GitHub Actions" once, before the first run. Without this the deploy job fails.
   4. The owner pushes the empty skeleton to `main` (git is theirs), or uses "Run workflow" on the Actions tab once the file is on `main`.
   5. Watch the run in the Actions tab: `build` (install, build, upload artifact) then `deploy`. Open the Pages URL. If a job fails, the owner pastes the log and Claude fixes the workflow.
   Common first-run failures: Pages source not set to GitHub Actions, missing `pages: write` or `id-token: write` permission, wrong artifact `path` (must be `dist`), Node version mismatch with `.nvmrc`, lockfile not committed.
   Optional, ask first: a build-only run on pull requests so a broken build is caught before merging.
   Build and deploy the empty skeleton once to prove assets and workflow work.
7. Done when: the skeleton builds, deploys to the Pages URL, the nav anchors scroll correctly under the sticky offset, there is no horizontal scroll at 320 px, and lint passes.

## Step 2: Navbar

What it is: the sticky top bar with the logo mark and name on the left and four buttons on the right. Reference: `.nav` in the wireframe.

Content and behaviour

- Left: the brand link to `#top`: the owner's SVG logo (`/logo.svg`, the same file as the banner, 2.5 : 1) shown as a decorative `<img>` 30 px tall (75 px wide, `alt=""` because the brand text names the link), followed by the wordmark text, bold, letter spacing .08em, 13 px (12 px at 480 px and below). [DECIDED, replaced the wireframe's 4 x 3 pixel mark in the nav; the footer signature can reuse the same image.] The `.mark` pixel-grid CSS is kept in `nav.css` only in case the footer still wants it.
- Right: four buttons in this order: About (`#about`), Skills (`#skills`), Process (`#how`), Contact (`#links`).
  - About, Skills, Process: 12 px text, letter spacing .06em, padding 6 x 14 px, 1 px teal border, transparent background. Hover and keyboard focus: border turns cyan, background teal at 25%.
  - Contact: the gradient fill (`--grad`), no border, bold dark text, padding 6 x 15 px. Hover and focus: cyan overlay at 88%, text stays dark. It must stay exactly as tall as the bordered buttons at any zoom (make the `li` items flex and stretch).
- Sticky at the top with `position: sticky; top: env(safe-area-inset-top)`, `z-index: 20`, [DECIDED, overrides the wireframe] spanning the full page width like the footer, background `rgba(27,32,39,.94)` (the footer's colour), with `backdrop-filter: blur(6px)`, 1 px bottom border in `--line`; the content stays in `.wrap`.
- Inner wrapper uses the page `.wrap`, flex, space-between, 16 px gap, vertical padding 12 px (10 px at 480 px and below), allowed to wrap.
- Clicking a button smooth-scrolls to the section (native anchor scroll plus the `scroll-padding-top` from step 1). Keep real `<a href="#...">` links so it works without JS.

Responsiveness

- No hamburger menu: four short buttons fit on one row down to 320 px. At 340 px and below, shrink the font to 11.5 px and padding to about 6 x 9 px (Contact 6 x 10 px), gap 5 px, so all four stay on one row. The brand text may wrap onto its own row above the buttons on narrow phones; that is acceptable (the wireframe allows wrapping).
- Check at 320, 360, 375 and 768 px.

Open

- [OPEN] Highlight the link of the section currently in view (not in the wireframe)? Default: no.
- [OPEN] Brand text and the page `h1`: see "Page `h1`" under cross-cutting open items in `CLAUDE.md`. The brand text next to the logo mark may become the `h1`, so build it so the element can be a heading without changing its look.

Done when: nav matches the wireframe at all widths, every link works with and without JS, focus rings are visible, and Contact height matches the other buttons.
