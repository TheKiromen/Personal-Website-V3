# Pixel Portfolio: project guide

This file is always loaded. It holds what every part of the page needs to know. Details for building each part live in project skills in `.claude/skills/` and are loaded only when that part is being worked on (see the skills table below). The read-only wireframe lives in `reference/` (`reference/wireframe.html` and `reference/CLAUDE.wireframe.md`) and is the source of truth for structure, theme, copy placeholders and motion. Do not edit the files in `reference/`.

The wireframe is **finished and approved** (all five sections, nav and footer). Copy, images and real links are still placeholders. Port the wireframe faithfully, do not redesign. Where the wireframe is silent, ask before inventing, and record the answer where it belongs (below).

How to read this guide:

- **[DECIDED]** comes from the owner or the wireframe. Do not change it without asking.
- **[DEFAULT]** is a suggested starting point. Confirm it with the owner when it first matters, then update this file.
- **[OPEN]** is not answered anywhere yet. Ask the owner when it first matters and write the answer down.

Where facts live: anything used by more than one area is here; anything about one area is in that area's skill. Never in both.

**Git: the owner does all git operations (add, commit, push, branches, merges, tags, everything).** Never run a git command, not even a read-only one, and never offer a commit or PR button, unless the owner specifically asks for it in that message. If you need to know the repository state, ask. When a piece is done you may suggest a commit message in text.

---

## Skills

Before working on an area, load its skill (use the Skill tool or `/skill-name`). The descriptions in the skill files make them load automatically when the task matches; this table is the backup and the overview.

| Skill | File | What for | What it contains and why |
|-------|------|----------|--------------------------|
| `workflow` | `.claude/skills/workflow/SKILL.md` | Starting or finishing any piece, final polish | The per-piece loop (read, ask, build, verify, record, commit) and the step 8 checklist (responsive pass, real phone, accessibility, performance, SEO, domain, final deploy). Keeps every piece done the same way. |
| `site-shell` | `.claude/skills/site-shell/SKILL.md` | Scaffold, global CSS, navbar | Vite + TS project setup, `index.html` and meta, base and layout CSS, shared buttons and section tags, util helpers, GitHub Actions deploy, the sticky navbar and brand mark. Everything other areas build on. |
| `banner-engine` | `.claude/skills/banner-engine/SKILL.md` | 01 banner | The interactive pixel logo: sampling, particles, attractor, vanish, touch, hint, phone tuning numbers. The heaviest spec, so it loads only when touched. |
| `about-skills` | `.claude/skills/about-skills/SKILL.md` | 02 About, 03 Skills | Portrait and row layout, years figure, chips, the skills stack, layer hover and "Across every layer". |
| `portrait-pixel-noise` | `.claude/skills/portrait-pixel-noise/SKILL.md` | About portrait effect | The not yet prototyped effect where the photo resolves from pixel noise. Built iteratively, only after the plain About works. |
| `process-picture` | `.claude/skills/process-picture/SKILL.md` | 04 Process | The 44 x 20 pixel canvas with the `</>` logo, five stage animations, rail, card, logo swap-in. |
| `footer-contact` | `.claude/skills/footer-contact/SKILL.md` | Footer and contact links | Footer band, link rows, hover and touch pixel effects, copy button, email scraper protection. |
| `page-review` | `.claude/skills/page-review/SKILL.md` | Whole-page consistency check | Read-only checklist for looking at all pieces together (anchors, headings, spacing, tokens, motion, placeholders). Run when asked, or after a piece that changed shared things. |

### Do not forget

- **Website loading (step 9, before finalization):** the owner wants page loading fixed. [OPEN] Ask what is seen (for example unstyled flash, content jumping, slow first paint), on which build (dev server or built site) and device, before changing anything.
- **Custom domain switch (step 9):** when `dkrucze.com` goes live, in one step: add `public/CNAME` containing `dkrucze.com`, change `base` in `vite.config.ts` from `/Personal-Website-V3/` back to `/`, set the DNS records at Porkbun (apex plus `www` CNAME), enable "Enforce HTTPS" in Pages settings, and check both `dkrucze.com` and `www.dkrucze.com`. If `base` is not changed, the site loads without CSS and JS.
- **Portrait photo and alt text (step 9, finalization):** `src/assets/portrait.png` is a generated placeholder silhouette (1080 x 1920) and `about.portraitAlt` in `src/content/site.ts` (also the `alt` in `index.html`) describes the placeholder. Once the owner's photo is in: replace the file, write real alt text in both places, add responsive sizes and a modern format, and check the 400 px crop.
- **Navbar styling (step 9, finalization):** once the footer exists, compare the navbar with it and decide with the owner: keep the navbar as it is, or make it span the full page width with the same background colour as the footer band. Look at both together before choosing.
- **Banner logo (step 9, finalization):** `public/logo.svg` is the owner's SVG (800 x 320, 2.5 : 1). The engine reads its shapes (rects become pixel blocks, paths are filled), so the SVG must have explicit `width`, `height` and `viewBox`, plain paths and rects only, and no background rectangle (the original export had an opaque `#222831` full-size rect, which was removed; the engine now ignores such a rect with a warning, but check new exports anyway). In step 9: confirm this is the final logo, test it in Chrome, Firefox and Safari, and re-check the banner from 320 to 3000 px.

### Build order and progress

Work piece by piece in this order. Update the status here when a piece is done, with what was verified and what was not.

| # | Piece | Skill | Status |
|---|-------|-------|--------|
| 1 | Scaffold, global styles, deploy | `site-shell` | done apart from favicon and Open Graph (deferred to finalization by the owner). Node 26, Vite 8, TypeScript 6.0, ESLint 10, Prettier; folder structure; `index.html`; tokens, base, layout CSS; shared `.wrap`, `.tag`, `.btn`, `.btn--solid`, `src/util/media.ts`; `deploy.yml`. First deploy works at `https://thekiromen.github.io/Personal-Website-V3/` (project site, Vite `base` is `/Personal-Website-V3/`, see "Do not forget"). Content width grows from 1040 px to 1440 px on big screens (`clamp(1040px, 62vw, 1440px)`), owner confirmed it looks good. |
| 2 | Navbar | `site-shell` | done, owner approved. Static nav in `index.html` (works without JS); the brand is the page `h1`: SVG logo (30 x 75 px, `/logo.svg`), name, `|`, role; text from `site.ts`. Two-line brand (name above role) at 400 px and below; buttons shrink at 360 px and below so all four stay on one row down to 320 px (wireframe said 340 px). Bar height: 57 px desktop, about 99 px at 420 px, about 108 px at 400 px and below. Checked in the dev server at 320, 360, 375, 400, 420 and desktop widths. Not checked: 768 px, keyboard focus and hover visuals, anchor scrolling (sections empty), real phone. Open: current-section highlight (default none). |
| 3 | Banner | `banner-engine` | working. Built: `src/pixel/` (config, shapes, sampling, logo fallback, engine), `src/sections/banner.ts`, `banner.css`, tag "01 Playground", hint, density buttons and pixel/FPS readout (owner decision, they ship), logo `public/logo.svg` (owner's SVG, background rect removed). Layout under the banner approved by the owner (centred and stacked at 600 px and below, one button size down to 320 px). 2026-12-11: sampling reworked, owner chose reading the SVG shapes (squares become even pixel blocks, grid locked to the logo's lattice) over the image-pixel grid, which made identical squares come out different. Measured in the page from 320 to 3000 px, devicePixelRatio 1 to 2, all densities: no broken squares and exactly mirror symmetric. Checked in a throttled preview pane (about 2 fps, so timing is not representative): assembly, press and hold, release, 375 px layout. Not checked: vanish effect, touch (hold, drag, page scroll), reduced motion, real frame rate, real phone, Firefox and Safari. Open: fallback look if the logo fails (currently the name drawn as pixels), phone particle budget (starts at 1500). |
| 4 | About | `about-skills` | **layout and content complete**, owner approved (2026-12-12); only the real photo is missing. Layout done, owner approved (2026-12-11), with placeholder copy from `site.ts` (`about` block) and a neutral portrait box. Owner decisions that override the wireframe: at 720 px and below the portrait stays on the left beside the headline and "What I do" (`.intro` wrapper), and at 400 px and below it becomes a full-width 4:5 crop on top (anchor top). Checked in the dev server at 320, 401, 500 and desktop widths, no horizontal scroll; the 4:5 crop was not looked at in the browser. Not checked: 768 px, real phone. 2026-12-12: owner's years figure (4+) and interests are in, "What I do" and "How I work" are drafts to confirm, placeholder portrait PNG added, years count-up built (checked: reaches 4+ at desktop width; not checked: reduced motion, the animation by eye). 2026-12-12: all copy, headline colour and interests approved by the owner. Waiting for: real portrait photo (then tune the crop, see "Do not forget"). 2026-12-12: pixel-noise portrait built (`src/sections/portrait.ts`), checked at desktop width in the preview and box sizes from 320 to 900 px; owner approved it (1.9 s, 0.1 s under the banner assembly); not checked: reduced motion, real phone, the real photo. About is finished. |
| 5 | Skills | `about-skills` | **complete**, owner approved (2026-12-13): content, layout, layer hover and styling (details in the skill, which records where the owner changed the wireframe). Checked in the dev server at 320, 375, 768 and 1024 px (no horizontal overflow), layer hover by the owner, text contrast of the layer labels measured; build and lint pass. Left for finalization (step 9): real phone, Firefox and Safari, reduced motion, the built output in `vite preview`; possibly bigger section tags (owner idea). |
| 6 | Process | `process-picture` | **complete**, owner approved (2026-12-13): animations, auto-advance, own stage texts and card styling (details in the skill, which records where the owner changed the wireframe). Checked in the browser pane and `vite preview` at 320 to 1280 px (no horizontal scroll), tabs by click and keyboard; lint and build pass. Left for finalization (step 9): real phone, Firefox and Safari, reduced motion, the no-JS list. |
| 7 | Footer and contact | `footer-contact` | **complete**, owner approved (2026-12-13): real contact details, links open in a new tab, large copy button on touch, own signature layout (details in the skill). Checked in the browser pane at 320 to 1024 px; lint and build pass. Left for finalization (step 9): real clipboard copy, keyboard focus, touch press, reduced motion, real phone, Firefox and Safari. |
| 8 | Extras: years counting up and portrait pixel noise (both done in step 4) | `about-skills`, `portrait-pixel-noise` | done. The third extra, chip hover, was tried and dropped by the owner (2026-12-13). |
| 9 | Polish, accessibility, real-phone test, final deploy | `workflow` | not started |

---

## General overview

### Goal

A personal single-page website that introduces a software developer and links to their profiles. The page is themed around interactive "pixels": the banner shows pixels assembling into a logo read from an image and reacting to press and hold, and the Process section builds a pixel logo stage by stage. Sleek and elegant. One dark theme. It must work well on phones. [DECIDED]

### Page structure [DECIDED]

One page, in this order (the nav links scroll to the ids):

| # | Part | Element | Nav link |
|---|------|---------|----------|
| - | Navbar (sticky) | `<nav>` | - |
| 01 | Banner | `<section class="hero">` | - (top of page) |
| 02 | About | `<section id="about">` | About |
| 03 | Skills | `<section id="skills">` | Skills |
| 04 | Process | `<section id="how">` | Process |
| - | Footer, which is also the contact links | `<footer id="links">` | Contact |

The nav button is "Process", not "How I work" (the longer label wrapped the Contact button onto a second row at 375 px). The footer and the old "Links" section were merged: there is no separate links section.

Not wanted, ask before adding any: project or work cards, experience timeline, a separate call-to-action band, a CV tile, a headline-and-buttons box under the banner, light theme or theme toggle.

### Wireframe-only things that must NOT ship [DECIDED]

- The top legend bar ("Wireframe v0.1", placeholder/interactive keys).
- The `Interaction` notes (`.note`) under each section are documentation. The small numbered section tags are part of the look and stay [DECIDED, keep for now]: "02 About", "03 Skills", "04 Process". The banner tag "01 Banner" must be renamed (see cross-cutting open items).
- Dashed placeholder boxes (`.ph`) and grey placeholder bars (`.bar`): replace with real content.
- The banner's "prototype control" caption. [DECIDED by the owner, overrides the wireframe] The pixel-density buttons (Low, Medium, High, Auto) and the pixel count and FPS readout stay on the page, with the label "Pixel density".

### Cross-cutting open items

- Banner tag wording [DECIDED]: the banner tag is "01 Playground" (replaces the wireframe's "01 Banner").
- Page `h1` [DECIDED]: in the navbar, wrapping the brand link: logo mark, then name, a muted `|` separator (aria-hidden) and the role "Software Engineer" (muted, regular weight), all visible. The wording is in `src/content/site.ts`. There is no second `h1` in the banner. At 400 px and below the name and role stack on two lines next to the logo (separator hidden) and the bar is about 108 px tall; above that they share one line (logo 30 px tall) and the bar is about 99 px tall until the brand fits beside the buttons. Banner tag "01 Banner" can be renamed freely (it no longer has to avoid duplicating an `h1`).
- Page title and description [DECIDED, `[Name]` is filled in from `src/content/site.ts` and `index.html`]. Title: `[Name] | Software Engineer`. Description: `Hi, I'm [Name], a software engineer. Here's my toolbox, how I tackle problems and how to get in touch.`
- Open Graph and Twitter card, share image [OPEN, discuss and do before finalization].
- Favicon [DEFAULT, may change]: derived from the 4 x 3 pixel mark of the wireframe; the navbar now uses the SVG logo instead, so decide the favicon source again before finalizing.
- Custom 404 page and licence [OPEN, decide before finalization].
- Real content (see "Content and configuration").

### Stack and delivery

| Topic | Status | Notes |
|-------|--------|-------|
| Language | [DECIDED] TypeScript, strict mode | Single static page, no backend. |
| Build tool | [DECIDED] Vite | Static output in `dist/`, fast dev server. Config stays tiny. Ask before adding anything heavier. |
| UI framework | [DECIDED] none | Plain TypeScript modules and CSS. Add one only if a real need appears, and ask first. |
| Styling | [DECIDED] plain CSS with custom properties | No CSS framework. Design tokens below. |
| Hosting | [DECIDED] GitHub Pages, public repo, deployed by GitHub Actions | Pages source is set to "GitHub Actions" (not "Deploy from a branch"). The workflow builds, uploads `dist/` as the Pages artifact and deploys it. Built files are never committed. |
| Deploy triggers | [DECIDED] push to `main` plus manual `workflow_dispatch` | Workflow file `.github/workflows/deploy.yml`. Free plan and public repo: no minute limits apply. |
| Repository name and URL | [DECIDED] repo `Personal-Website-V3` (project site) | GitHub account: https://github.com/TheKiromen. Live URL until the custom domain works: `https://thekiromen.github.io/Personal-Website-V3/`. The owner chose to keep this repo name instead of `TheKiromen.github.io`. |
| User site vs project site | [DECIDED] project site | Vite `base` is `/Personal-Website-V3/` until the custom domain is live, then it must change to `/` (on `dkrucze.com` the site is served from the root). |
| Custom domain | [DECIDED] `dkrucze.com` (registrar and DNS: Porkbun), hooked up later | Needs `public/CNAME` containing `dkrucze.com`, DNS records at Porkbun pointing to GitHub Pages, "Enforce HTTPS" in the Pages settings, and canonical URL and Open Graph tags set to `https://dkrucze.com/`. Until then the site lives at `TheKiromen.github.io`. Both `dkrucze.com` and `www.dkrucze.com` must work: `public/CNAME` holds `dkrucze.com` (canonical), GitHub redirects `www` to it automatically once DNS has a `www` CNAME record pointing to `TheKiromen.github.io` plus the apex records from GitHub's current docs (check them at setup time, do not copy IPs from memory). |
| Package manager | [DECIDED] npm | Commit `package-lock.json`, use `npm ci` in CI. |
| Node version | [DECIDED] current LTS | Pin the major version in `.nvmrc` and `engines`, and use the same in CI. Check the locally installed version during the scaffold. |
| Lint and format | [DECIDED] ESLint + Prettier | Keep config small. |
| Tests | [DECIDED] none | No test framework and no `tests/` folder. Verify by running the page and by `tsc` + lint passing. Do not add tests unless asked. |
| Repository visibility | [DECIDED] public | Anything committed is public: real contact details live only in `src/content/site.ts`, and no secrets, drafts or unused personal photos go in the repo. |
| Browser support target | [DECIDED] Chrome, Firefox, Safari (desktop and iOS), Opera and Edge, last two versions of each, plus iOS Safari 15+ | Edge and Opera are Chromium-based, so they need no extra work. Not supported: Internet Explorer and old browsers. Uses `:has()`, `backdrop-filter`, CSS `clamp()`, `ResizeObserver`, `IntersectionObserver`, `matchMedia`, `env(safe-area-inset-*)`. |
| Page language and locale | [DECIDED] English only | `<html lang="en">`. No language switcher. |
| Analytics, cookies, third-party scripts | [DECIDED] none | Do not add any unless asked. |
| Canonical URL | [DECIDED] `https://dkrucze.com/` | Use it from the start, so search engines treat the custom domain as the real address. |
| `theme-color` | [DEFAULT] `#222831` | Verify in the final polish how it looks on a real phone's address bar and adjust if needed. |
| `robots.txt` | [DECIDED] allow all | It is only a polite request: spam scrapers ignore it, and neither GitHub Pages nor Porkbun (registrar and DNS only) filters bots. Other bots are not a real risk for a static page. The real protection against email harvesting is the email protection in the `footer-contact` skill. Do not add a CDN or proxy to filter bots unless asked. No `Disallow` entries for AI-training crawlers [DECIDED, skipped]. |
| Sitemap | [DECIDED] none | One page. |

Hosting rules [DECIDED]: Vite `base` is `/Personal-Website-V3/` for now (project site) and becomes `/` when the custom domain is hooked up (change it in `vite.config.ts` in the same step as adding `public/CNAME`). Always use base-aware asset paths (`import.meta.env.BASE_URL` in TS, relative or Vite-processed paths in HTML and CSS; never a hard-coded leading `/`), because the base changes, and **check the built output** with `vite preview`, not only the dev server. The banner logo SVG must be same-origin with the page, because the engine fetches it to read its shapes.

### Design tokens [DECIDED]

Put these in one `tokens.css` as custom properties.

```
--primary:   #222831   page background
--secondary: #393E46   raised surfaces, rail track, link rows
--text:      #EEEEEE
--detail:    #00ADB5   main accent (teal)
--highlight: #00f4ff   hover, focus ring, current stage (cyan)
--green:     rgb(0,200,0)
--muted:     rgba(238,238,238,.58)
--line:      rgba(238,238,238,.22)
--font:      Verdana, sans-serif      (system font, nothing to load)
```

- Page gradient: teal to green with the colour midpoint at 65%: `linear-gradient(90deg, #00ADB5 0%, 65%, rgb(0,200,0) 100%)` (use 180deg for vertical). Teal and green look about equally present although green is more intense.
- `--grad` (for the two Contact buttons and the banner hint square) uses only the middle part of that curve so the colour change is gentler: `linear-gradient(90deg, rgb(0,177,155) 0%, rgb(0,179,138) 20%, rgb(0,182,118) 40%, rgb(0,186,95) 60%, rgb(0,190,70) 80%, rgb(0,194,42) 100%)`.
- The pixel pictures use the same curve in JS: `u(t) = t^(ln 0.5 / ln 0.65)`, then `rgb(0, 173 + 27u, 181 - 181u)`.
- Dark text on gradient buttons: `#0d1117`.
- Base type: 14px body, 13px at 480 px and below, line-height 1.6. `h2` 20px, `h3` 15px. Small labels are 10 to 12px with letter spacing.
- Focus: `:focus-visible { outline: 2px solid var(--highlight); outline-offset: 2px }`.
- `color-scheme: dark`, `scroll-behavior: smooth` only inside `@media (prefers-reduced-motion: no-preference)`.

### Responsive breakpoints used by the wireframe [DECIDED]

| Width | What changes |
|-------|--------------|
| > 900 px | Footer two columns. |
| <= 900 px | Footer collapses to one column (intro, link rows, signature). |
| <= 800 px | Process rail: current tab grows and shows its name, others show only the number. |
| <= 720 px | About stacks: portrait on top (max 240 px, centred), then text. |
| <= 600 px | Banner canvas is shorter (height about half its width, minimum 160 px) and the attractor is smaller. |
| <= 480 px | Body font 13px; About rows and Skills layers stack label over content; smaller nav padding. |
| <= 360 px | Nav buttons get smaller padding and font so all four stay on one row down to 320 px (was 340 px in the wireframe, moved up because the Contact button wrapped between 340 and 360 px). |

Support from 320 px up with no horizontal page scroll. Nothing here was verified on a real phone yet. Do that during the polish step and say plainly what was and was not checked.

### Folder structure [DEFAULT, confirm during the scaffold]

```
repo-root/
  CLAUDE.md                     this file (always loaded)
  .claude/skills/               project skills, one folder each with SKILL.md (committed)
  reference/                    wireframe.html, CLAUDE.wireframe.md (read-only reference)
  index.html                    page skeleton, landmarks, meta tags
  package.json, tsconfig.json, vite.config.ts, eslint/prettier config
  .github/workflows/deploy.yml  build, upload artifact, deploy to Pages
  public/                       favicon set, logo.svg (banner logo), og-image, robots.txt, CNAME (later)
  src/
    main.ts                     bootstraps each section module
    content/site.ts             ALL real text, links, handles, stage texts (single place)
    styles/
      tokens.css  base.css  layout.css
      nav.css  banner.css  about.css  skills.css  process.css  footer.css
    sections/
      nav.ts  about.ts  process.ts  footer.ts   (each exports an init function)
    pixel/                      banner engine (framework-free module)
      engine.ts  config.ts  shapes.ts  sampling.ts  logo.ts
    process/                    Process picture
      logoShape.ts  stages.ts  renderer.ts
    util/                       media queries, reduced-motion helper, clipboard
```

### Content and configuration [DECIDED approach, details OPEN]

Real contact details, names, handles, copy and stage texts live in one content file (`src/content/site.ts`), not scattered through markup or code. Do not put personal details in code comments, commit messages, or requests to outside services unless the owner asks. The email address is stored encoded, never in plain text (see `footer-contact`).

Content not provided yet [OPEN, ask the owner when the piece is built]:

- Display name and the wordmark text.
- Banner logo image (PNG, transparent background) and its alt text.
- About: headline, "What I do", "How I work" paragraphs, years of experience figure, hobbies and interests, portrait photo.
- Process: stage texts are done.
- Footer: intro text, LinkedIn URL and handle, GitHub URL and handle, email address, display name for the copyright line.

### Quality bar [DECIDED]

- Responsive from about 320 px. No horizontal page scroll. Comfortable tap targets.
- Accessible: semantic landmarks and one `h1`, sensible heading order, visible focus states, keyboard access for every link and button, accessible names for both canvases, sufficient contrast, no information conveyed only by colour.
- All content is readable and usable with animation disabled. Respect `prefers-reduced-motion` everywhere (banner shows the finished logo, Process shows each stage's final picture, hover motion removed, no smooth scroll).
- Keep every animation cheap: one canvas per picture, cap `devicePixelRatio` at 2, pause when off screen or when the tab is hidden.
- Small bundle. No analytics or third-party scripts.
- Test on a real phone before calling it done.

### Working agreement

- Work piece by piece in the build order above. The owner commits after each one (see the Git rule at the top).
- Start each piece by reading this file, the piece's skill and the matching part of the wireframe, and restate the plan in a few lines before large changes. The `workflow` skill has the full loop.
- Verify by running the dev server and the built output, and checking the page in a browser at about 320, 375, 768 and 1280 px. Say plainly what was and was not checked.
- Ask when the wireframe is silent or unclear. Do not guess content, links or copy.
- Record answers immediately: shared facts here, area facts in the area's skill, and update the progress table.

---

## Privacy

Keep the owner's name, email and other personal details out of code comments, commit messages and requests to outside services unless they ask. Real contact details come from the single content file.
