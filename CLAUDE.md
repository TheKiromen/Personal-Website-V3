# Pixel Portfolio: project guide

This file is always loaded. It holds what every part of the page needs to know. Details for building each part live in project skills in `.claude/skills/` and are loaded only when that part is being worked on (see the skills table below). The read-only wireframe lives in `reference/` (`reference/wireframe.html` and `reference/CLAUDE.wireframe.md`) and is the source of truth for structure, theme, copy placeholders and motion. Do not edit the files in `reference/`.

The wireframe is **finished and approved**, and the page is built from it (see the progress table). Where a skill records that the owner changed the wireframe, the skill wins. Where both are silent, ask before inventing, and record the answer where it belongs (below).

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
| `workflow` | `.claude/skills/workflow/SKILL.md` | Starting or finishing any piece, final polish | The per-piece loop (read, ask, build, verify, record, hand over) and the step 9 checklist (responsive pass, real phone, accessibility, performance, SEO, domain, final deploy). |
| `site-shell` | `.claude/skills/site-shell/SKILL.md` | Scaffold, global CSS, navbar | Vite + TS project setup, `index.html` and meta, base and layout CSS, shared buttons and section tags, util helpers, GitHub Actions deploy, the sticky navbar and brand mark. Everything other areas build on. |
| `banner-engine` | `.claude/skills/banner-engine/SKILL.md` | 01 banner | The interactive pixel logo: sampling, particles, attractor, vanish, touch, hint, phone tuning numbers. The heaviest spec, so it loads only when touched. |
| `about-skills` | `.claude/skills/about-skills/SKILL.md` | 02 About, 03 Skills | Portrait and row layout, years figure, chips, the skills stack, layer hover and "Across every layer". |
| `portrait-pixel-noise` | `.claude/skills/portrait-pixel-noise/SKILL.md` | About portrait effect | The effect where the photo resolves from pixel noise. |
| `process-picture` | `.claude/skills/process-picture/SKILL.md` | 04 Process | The 44 x 20 pixel canvas with the `</>` logo, five stage animations, rail, card, logo swap-in. |
| `footer-contact` | `.claude/skills/footer-contact/SKILL.md` | Footer and contact links | Footer band, link rows, hover and touch pixel effects, copy button, email scraper protection. |
| `page-review` | `.claude/skills/page-review/SKILL.md` | Whole-page consistency check | Read-only checklist for looking at all pieces together (anchors, headings, spacing, tokens, motion, placeholders). Run when asked, or after a piece that changed shared things. |

### Do not forget

- **Custom domain switch (step 9):** when `dkrucze.com` goes live, in one step: add `public/CNAME` containing `dkrucze.com`, change `base` in `vite.config.ts` from `/Personal-Website-V3/` back to `/`, set the DNS records at Porkbun (apex plus `www` CNAME), enable "Enforce HTTPS" in Pages settings, and check both `dkrucze.com` and `www.dkrucze.com`. If `base` is not changed, the site loads without CSS and JS.
- **Portrait photo:** `src/assets/portrait.webp` (1080 x 1620) and `portrait-540.webp` are the owner's photo, converted to sRGB with all metadata removed; alt text is `about.portraitAlt`. The full-size original is in `originals/`, which git ignores. For a new photo, do the same and commit only the web versions.
- **Banner logo (step 9, finalization):** `public/logo.svg` is the owner's SVG (800 x 320, 2.5 : 1). The engine reads its shapes (rects become pixel blocks, paths are filled), so the SVG must have explicit `width`, `height` and `viewBox`, plain paths and rects only, and no background rectangle (the original export had an opaque `#222831` full-size rect, which was removed; the engine now ignores such a rect with a warning, but check new exports anyway). In step 9: confirm this is the final logo, and test it in Safari.

### Build order and progress

Work piece by piece in this order. Update the status here when a piece is done, with what was verified and what was not.

| # | Piece | Skill | Status |
|---|-------|-------|--------|
| 1 | Scaffold, global styles, deploy | `site-shell` | Done. Favicon set and link preview added in finalization. |
| 2 | Navbar | `site-shell` | Done, owner approved. |
| 3 | Banner | `banner-engine` | Built, layout approved. Without JavaScript it shows the static logo. Reduced motion checked; press and hold with a mouse checked in headless Firefox. Not checked: vanish effect, touch, real frame rate. |
| 4 | About | `about-skills`, `portrait-pixel-noise` | Done, owner approved (copy, layout, portrait effect). Real photo added in finalization, owner approved. |
| 5 | Skills | `about-skills` | Done, owner approved. |
| 6 | Process | `process-picture` | Done, owner approved. |
| 7 | Footer and contact | `footer-contact` | Done, owner approved. Not checked: real clipboard copy, touch press. |
| 8 | Extras: years counting up, portrait pixel noise | `about-skills`, `portrait-pixel-noise` | Done (built in step 4). |
| 9 | Polish, accessibility, real-phone test, final deploy | `workflow` | In progress: favicon, review fixes, doc tidy, section labels done. Accessibility and performance pass done in headless Edge (keyboard order and focus rings, anchors, reduced motion, 320 to 1920 px plus landscape and 200% zoom without horizontal scroll, layout shift at most 0.03, no frames requested when idle). Accessible names checked in Edge. Headless Firefox (1280 and 500 px): banner, press and hold, Process and footer render with no errors. Banner checked up to 3000 px. Not checked: screen reader, real phone, Safari, hands-on use in Firefox. |

Still to check for every piece in step 9: real phone and Safari, and a hands-on look in Firefox. First deploy works at `https://thekiromen.github.io/Personal-Website-V3/`.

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
- The `Interaction` notes (`.note`) under each section are documentation. The numbered section labels stay [DECIDED] (restyled bigger than the wireframe, see `site-shell`): "02 About", "03 Skills", "04 Process". The banner tag reads "01 Playground" (see below).
- Dashed placeholder boxes (`.ph`) and grey placeholder bars (`.bar`): replace with real content.
- The banner's "prototype control" caption. [DECIDED by the owner, overrides the wireframe] The pixel-density buttons (Low, Medium, High, Auto) and the pixel count and FPS readout stay on the page, with the label "Pixel density".

### Cross-cutting decisions and open items

- Banner tag [DECIDED]: "01 Playground" (replaces the wireframe's "01 Banner").
- Page `h1` [DECIDED]: in the navbar, wrapping the brand link: logo, name, a muted `|` separator (aria-hidden) and the role (muted, regular weight). There is no second `h1` in the banner. At 400 px and below the name and role stack beside the logo (separator hidden). Bar height: 57 px on desktop, up to about 108 px on phones.
- Page title and description [DECIDED]: `site.meta` in `src/content/site.ts`.
- Favicon [DECIDED]: the owner's round logo, `public/favicon.svg` (512 x 512, dark circle, teal to green). `public/favicon-32.png` (fallback for browsers without SVG icons) and `public/apple-touch-icon.png` (180 px, opaque `#222831`, 10 px margin) are rendered from it, so re-render both if the SVG changes.
- Link preview [DECIDED]: Open Graph tags and a large Twitter card in `index.html`, using the page title and description. `public/og-image.png` (1200 x 630) is the logo, name and role on `#222831` with the page gradient along the bottom, no photo. It is a rendered picture, so re-render it if the logo, name or role changes. The tags point at `https://dkrucze.com/`, so check the preview after go-live.
- 404 page [DECIDED]: `404.html`, a second Vite input, with no scripts: the brand bar, "404" built from pixels, a short message and a button home (text in `site.notFound`, styles in `notfound.css`). GitHub Pages shows it for unknown addresses; `vite preview` answers those with an empty 404, so open `404.html` directly to check it.
- Licence [DECIDED]: no licence file (all rights reserved).
- Density buttons at 480 px and below [DECIDED]: at least 40 px tall, each as wide as its own label (equal-width columns looked packed).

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
| <= 720 px | About: the portrait shrinks and sits beside the headline and "What I do"; the other rows run full width below. |
| <= 600 px | Banner canvas is shorter (height about half its width, minimum 160 px) and the attractor is smaller. |
| <= 480 px | Body font 13px; About rows and Skills layers stack label over content; smaller nav padding. |
| <= 400 px | Navbar name and role on two lines; About portrait becomes a full-width crop above the text. |
| <= 360 px | Nav buttons get smaller padding and font so all four stay on one row down to 320 px (was 340 px in the wireframe, moved up because the Contact button wrapped between 340 and 360 px). |

Support from 320 px up with no horizontal page scroll. Real-phone checks are part of step 9; say plainly what was and was not checked.

### Folder structure

```
repo-root/
  CLAUDE.md                     this file (always loaded)
  .claude/skills/               project skills, one folder each with SKILL.md (committed)
  reference/                    wireframe.html, CLAUDE.wireframe.md (read-only reference)
  index.html                    page skeleton with %PLACEHOLDERS% for content
  404.html                      page for unknown addresses
  package.json, tsconfig.json, vite.config.ts, eslint/prettier config
  .github/workflows/deploy.yml  build, upload artifact, deploy to Pages
  public/                       logo.svg, favicon set, og-image.png, robots.txt, later CNAME
  src/
    main.ts                     imports the styles, starts each section
    content/site.ts             all real text, links, handles, stage texts
    assets/                     portrait
    styles/                     tokens, base, layout and one file per section
    sections/
      *-html.ts                 build-time markup (page, skills, process, footer, notfound)
      escape.ts                 HTML escaping for the above
      nav, banner, about, portrait, process, footer .ts   runtime behaviour
    pixel/                      banner engine (framework-free): engine, config, shapes, sampling, logo
    process/                    Process picture: logoShape, stages, renderer
    util/                       media queries, reduced-motion helper
```

### Content and configuration [DECIDED]

Real contact details, names, handles, copy and stage texts live in one content file (`src/content/site.ts`), not scattered through markup or code. `index.html` holds `%PLACEHOLDERS%` that `vite.config.ts` fills from it at build time, so the page is complete without JavaScript (section labels such as "What I do" stay in `index.html`). Do not put personal details in code comments, commit messages, or requests to outside services unless the owner asks. The email address is stored encoded, never in plain text (see `footer-contact`).

Content still missing: none.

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
