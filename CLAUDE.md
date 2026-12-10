# Pixel Portfolio: implementation guide

This file is the project's `CLAUDE.md`. The read-only wireframe lives in `reference/` (`reference/wireframe.html` and `reference/CLAUDE.wireframe.md`) and is the source of truth for structure, theme, copy placeholders and motion. Do not edit the files in `reference/`.

The wireframe is **finished and approved** (all five sections, nav and footer). Copy, images and real links are still placeholders. Port the wireframe faithfully, do not redesign. Where the wireframe is silent, ask before inventing, and record the answer in this file.

How to read this guide:

- **[DECIDED]** comes from the owner or the wireframe. Do not change it without asking.
- **[DEFAULT]** is a suggested starting point. Confirm it at the start of step 1, then update this file.
- **[OPEN]** is not answered anywhere yet. Ask the owner during implementation and write the answer here.

---

## Part 1: General overview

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
- The `Interaction` notes (`.note`) under each section and the section number tags are documentation. The small numbered tags are part of the look and stay [DECIDED, keep for now]: "02 About", "03 Skills", "04 Process". The banner tag "01 Banner" must be renamed to something more fitting [OPEN: pick the word]. It should describe the interactive pixel logo, not be a generic "Home" or "Intro", for example Pixels, Playground, Interact or Play. Ask when building step 3.
- Dashed placeholder boxes (`.ph`) and grey placeholder bars (`.bar`): replace with real content.
- The banner's pixel-density buttons, FPS/pixel readout, "prototype control" caption.
- The `Auto/Low/Medium/High` density logic can stay as an internal adaptive budget, not as UI.

### Stack and delivery

| Topic | Status | Notes |
|-------|--------|-------|
| Language | [DECIDED] TypeScript, strict mode | Single static page, no backend. |
| Build tool | [DECIDED] Vite | Static output in `dist/`, fast dev server. Config stays tiny. Ask before adding anything heavier. |
| UI framework | [DECIDED] none | Plain TypeScript modules and CSS. Add one only if a real need appears, and ask first. |
| Styling | [DECIDED] plain CSS with custom properties | No CSS framework. Design tokens below. |
| Hosting | [DECIDED] GitHub Pages, public repo, deployed by GitHub Actions | Pages source is set to "GitHub Actions" (not "Deploy from a branch"). The workflow builds, uploads `dist/` as the Pages artifact and deploys it. Built files are never committed. |
| Deploy triggers | [DECIDED] push to `main` plus manual `workflow_dispatch` | Workflow file `.github/workflows/deploy.yml`. Free plan and public repo: no minute limits apply. |
| Repository name and URL | [DECIDED] `TheKiromen.github.io` (user site) | GitHub account: https://github.com/TheKiromen. The repo must be named exactly `TheKiromen.github.io`. |
| User site vs project site | [DECIDED] user site | Vite `base` is `/`. |
| Custom domain | [DECIDED] `dkrucze.com` (registrar and DNS: Porkbun), hooked up later | Needs `public/CNAME` containing `dkrucze.com`, DNS records at Porkbun pointing to GitHub Pages, "Enforce HTTPS" in the Pages settings, and canonical URL and Open Graph tags set to `https://dkrucze.com/`. Until then the site lives at `TheKiromen.github.io`. [DECIDED] both `dkrucze.com` and `www.dkrucze.com` must work: `public/CNAME` holds `dkrucze.com` (canonical), GitHub redirects `www` to it automatically once DNS has a `www` CNAME record pointing to `TheKiromen.github.io` plus the apex records from GitHub's current docs (check them at setup time, do not copy IPs from memory). |
| Package manager | [DECIDED] npm | Commit `package-lock.json`, use `npm ci` in CI. |
| Node version | [DECIDED] current LTS | Pin the major version in `.nvmrc` and `engines`, and use the same in CI. Check the locally installed version in step 1. |
| Lint and format | [DECIDED] ESLint + Prettier | Keep config small. |
| Tests | [DECIDED] none | No test framework and no `tests/` folder. Verify by running the page and by `tsc` + lint passing. Do not add tests unless asked. |
| Repository visibility | [DECIDED] public | Anything committed is public: real contact details live only in `src/content/site.ts`, and no secrets, drafts or unused personal photos go in the repo. |
| Browser support target | [DECIDED] Chrome, Firefox, Safari (desktop and iOS), Opera and Edge, last two versions of each, plus iOS Safari 15+ | Edge and Opera are Chromium-based, so they need no extra work. Not supported: Internet Explorer and old browsers. Uses `:has()`, `backdrop-filter`, CSS `clamp()`, `ResizeObserver`, `IntersectionObserver`, `matchMedia`, `env(safe-area-inset-*)`. |
| Page language and locale | [DECIDED] English only | `<html lang="en">`. No language switcher. |
| Analytics, cookies, third-party scripts | [DECIDED] none | Do not add any unless asked. |
| Page title and description | [OPEN, discuss when starting implementation] | Wording of `<title>` and the meta description. Ask in step 1, do not invent. |
| Canonical URL | [DECIDED] `https://dkrucze.com/` | Use it from the start, so search engines treat the custom domain as the real address. |
| Open Graph and Twitter card, share image | [OPEN, discuss and do before finalization] | Tags plus an image of about 1200 x 630 px (idea: banner logo on the dark background). Put placeholder tags in step 1 and finish them in step 8. |
| `theme-color` | [DEFAULT] `#222831` | Verify in step 8 how it looks on a real phone's address bar and adjust if needed. |
| `robots.txt` | [DECIDED] allow all | It is only a polite request: spam scrapers ignore it, and neither GitHub Pages nor Porkbun (registrar and DNS only) filters bots. Other bots are not a real risk for a static page: there is nothing to exploit and GitHub absorbs the traffic. The real protection against email harvesting is the email protection below. Do not add a CDN or proxy to filter bots unless asked. No `Disallow` entries for AI-training crawlers [DECIDED, skipped]. |
| Sitemap | [DECIDED] none | One page. |
| Favicon / app icon | [DEFAULT, may change] derived from the logo mark | Start with the 4 x 3 pixel mark. Ask the owner about it again in step 8 (finalization), it may change once the real logo exists. |
| Custom 404 page | [OPEN, decide before step 8 ends] | GitHub Pages serves `404.html`; single page so low priority. Ask the owner during step 8. |
| License | [OPEN, decide before step 8 ends] | Public repo: choose a licence or "all rights reserved". Ask the owner during step 8. |

Hosting rules [DECIDED]: Vite `base` is `/` (user site, later a custom domain). Still use base-aware asset paths (logo, images, favicon) so a path change would not break anything, and **check the built output** with `vite preview`, not only the dev server. The banner logo image must be same-origin with the page, because the pixel sampler reads its pixels from a canvas (cross-origin images taint the canvas).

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
| <= 340 px | Nav buttons get smaller padding and font so all four stay on one row at 320 px. |

Support from 320 px up with no horizontal page scroll. Nothing here was verified on a real phone yet. Do that during the polish step and say plainly what was and was not checked.

### Suggested folder structure [DEFAULT, confirm in step 1]

```
repo-root/
  CLAUDE.md                     (this file, renamed)
  reference/                    wireframe.html, CLAUDE.wireframe.md (read-only reference)
  index.html                    page skeleton, landmarks, meta tags
  package.json, tsconfig.json, vite.config.ts, eslint/prettier config
  .github/workflows/deploy.yml  build, upload artifact, deploy to Pages
  public/                       favicon set, logo.png (banner logo), og-image, robots.txt
  src/
    main.ts                     bootstraps each section module
    content/site.ts             ALL real text, links, handles, stage texts (single place)
    styles/
      tokens.css  base.css  layout.css
      nav.css  banner.css  about.css  skills.css  process.css  footer.css
    sections/
      nav.ts  about.ts  process.ts  footer.ts   (each exports an init function)
    pixel/                      banner engine (framework-free module)
      engine.ts  config.ts  logo.ts
    process/                    Process picture
      logoShape.ts  stages.ts  renderer.ts
    util/                       media queries, reduced-motion helper, clipboard
```

### Content and configuration [DECIDED approach, details OPEN]

Real contact details, names, handles, copy and stage texts live in one content file (`src/content/site.ts`), not scattered through markup or code. Do not put personal details in code comments, commit messages, or requests to outside services unless the owner asks.

Content not provided yet [OPEN, ask the owner]:

- Display name and the `LOGO / NAME` wordmark text.
- Banner logo image (PNG, transparent background) and its alt text.
- About: headline, "What I do", "How I work" paragraphs, years of experience figure, hobbies and interests, portrait photo.
- Skills: the real chip lists per layer, which chips are "main", the four "Across every layer" items and their one-line descriptions (the wireframe has placeholders `Language`, `Framework`, ...).
- Process: real stage texts for Understand, Plan, Build, Test, Ship.
- Footer: intro text, LinkedIn URL and handle, GitHub URL and handle, email address, display name for the copyright line.
- Email protection [DECIDED]: the address never appears in plain text in the HTML or in the repo. `site.ts` stores it encoded or split (for example base64 or parts), and the footer script assembles it at runtime into the visible text, the `mailto:` link and the copy button. Reason: the repo is public and scrapers read both pages and GitHub. Without JS the Email row shows a short note instead of the address. This stops simple harvesters only, not scrapers that run JavaScript. The owner can still [OPEN] give the address when real content is filled in.
- Process picture logo [DECIDED]: keep the drawn `</>` for now. The owner has not settled on a final logo and will swap it in later with a new deploy, so keep the shape generator easy to replace (one module, `logoShape.ts`).
- Three extras [DECIDED, will be built, NOT fully prototyped]: portrait resolving from pixel noise on scroll (About), the years figure counting up (About), chip hover lighting nearby pixels (Skills). They were only described in the wireframe notes, never built or designed in detail. Build them last, after their section works without them, and approach each one iteratively: propose a first simple version, show it, and refine with the owner until the final effect is agreed. Each must degrade to the final static state with reduced motion and without JS, stay cheap (one canvas, paused off screen), and never block reading the content.

### Quality bar [DECIDED]

- Responsive from about 320 px. No horizontal page scroll. Comfortable tap targets.
- Accessible: semantic landmarks and one `h1`, sensible heading order, visible focus states, keyboard access for every link and button, accessible names for both canvases, sufficient contrast, no information conveyed only by colour.
- All content is readable and usable with animation disabled. Respect `prefers-reduced-motion` everywhere (banner shows the finished logo, Process shows each stage's final picture, hover motion removed, no smooth scroll).
- Keep every animation cheap: one canvas per picture, cap `devicePixelRatio` at 2, pause when off screen or when the tab is hidden.
- Small bundle. No analytics or third-party scripts.
- Test on a real phone before calling it done.

### Working agreement

- Work in the steps below, and commit after each one.
- Start each step by reading this file and the matching part of the wireframe, and restate the plan in a few lines before large changes.
- Verify by running the dev server and the built output, and checking the page in a browser at about 320, 375, 768 and 1280 px. Say plainly what was and was not checked.
- Ask when the wireframe is silent or unclear. Do not guess content, links or copy.

---

## Part 2: Implementation steps

### Step 1: Scaffold, general layout and styles

Goal: an empty but real page skeleton with all styles hooked up, deployable, before any section is built.

1. Confirm the [OPEN] and [DEFAULT] items in Part 1 that block this step: package manager, Node version, repository name and Pages base path, content file location, whether to keep numbered section tags.
2. Create the Vite + TypeScript (strict) project with the folder structure above. Add ESLint and Prettier (no test framework).
3. `index.html`: `<html lang>`, `viewport` meta with `viewport-fit=cover`, `theme-color`, title and description, favicon links, Open Graph tags (placeholders until content exists). Skeleton in this order: skip link, `<nav>`, `<main id="top">` with one empty `<section>` per part (banner, `#about`, `#skills`, `#how`), then `<footer id="links">`.
4. Styles: import `tokens.css`, then `base.css`, then `layout.css`, then one CSS file per section (imported from `main.ts` or per section module).
   - `base.css`: `* { box-sizing: border-box }`, margin reset for `h1, h2, h3, p`, `img { max-width: 100% }`, `[hidden] { display: none !important }`, body font and colours, `a { color: inherit }`, focus-visible ring, `color-scheme: dark`.
   - Body horizontal padding is `max(16px, env(safe-area-inset-left/right))` so content clears notches.
   - `layout.css`: `.wrap { max-width: 1040px; margin: 0 auto }`; sections have `margin-top: 56px` and `scroll-margin-top: 70px` (clears the sticky nav); the first section (banner) has `margin-top: 0; padding-top: 28px`; the footer is full-bleed (see step 7).
   - The small section tag component: `display:inline-block; font-size:10px; letter-spacing:.14em; text-transform:uppercase; color:var(--detail); border:1px solid var(--detail); padding:1px 8px; margin-bottom:14px`.
   - Smooth scrolling only under `prefers-reduced-motion: no-preference`.
   - Shared button styles live here too: `.btn` base (Verdana, 12px, letter-spacing .06em, 1px teal border) and a `.btn--solid` variant (gradient fill, dark text, no border, hover turns into a cyan overlay at 88% via `inset box-shadow`, text stays `#0d1117`).
5. Shared helpers in `src/util/`: `matchMedia` wrappers for `(max-width: 800px)`, `(max-width: 600px)`, `(prefers-reduced-motion: reduce)`, `(hover: hover) and (pointer: fine)`.
6. `.github/workflows/deploy.yml` with the official Pages actions. Build and deploy the empty skeleton once to prove the base path, assets and workflow work.
7. Done when: the skeleton builds, deploys to the Pages URL, the nav anchors scroll correctly under the sticky offset, there is no horizontal scroll at 320 px, and lint passes.

### Step 2: Navbar

What it is: the sticky top bar with the logo mark and name on the left and four buttons on the right. Reference: `.nav` in the wireframe.

Content and behaviour

- Left: the brand link to `#top`: a small logo mark made of a 4 x 3 grid of 5 px squares with 2 px gaps (the wireframe's pattern: on/on/off/on, on/on/on/off, off/on/on/on; squares are teal, every third one green; `off` squares are transparent) followed by the wordmark text, bold, letter spacing .08em, 13 px (12 px at 480 px and below). The same mark is reused in the footer, so build it once as a small component or SVG.
- Right: four buttons in this order: About (`#about`), Skills (`#skills`), Process (`#how`), Contact (`#links`).
  - About, Skills, Process: 12 px text, letter spacing .06em, padding 6 x 14 px, 1 px teal border, transparent background. Hover and keyboard focus: border turns cyan, background teal at 25%.
  - Contact: the gradient fill (`--grad`), no border, bold dark text, padding 6 x 15 px. Hover and focus: cyan overlay at 88%, text stays dark. It must stay exactly as tall as the bordered buttons at any zoom (make the `li` items flex and stretch).
- Sticky at the top with `position: sticky; top: env(safe-area-inset-top)`, `z-index: 20`, background `rgba(34,40,49,.92)` with `backdrop-filter: blur(6px)`, 1 px bottom border in `--line`.
- Inner wrapper uses the page `.wrap`, flex, space-between, 16 px gap, vertical padding 12 px (10 px at 480 px and below), allowed to wrap.
- Clicking a button smooth-scrolls to the section (native anchor scroll plus the `scroll-margin-top` from step 1). Keep real `<a href="#...">` links so it works without JS.

Responsiveness

- No hamburger menu: four short buttons fit on one row down to 320 px. At 340 px and below, shrink the font to 11.5 px and padding to about 6 x 9 px (Contact 6 x 10 px), gap 5 px, so all four stay on one row. The brand text may wrap onto its own row above the buttons on narrow phones; that is acceptable (the wireframe allows wrapping).
- Check at 320, 360, 375 and 768 px.

Open

- [OPEN] Highlight the link of the section currently in view (not in the wireframe)? Default: no.
- [OPEN] Brand text and the page `h1`: see "Page `h1`" in step 3. The brand text next to the logo mark may become the `h1`, so build it so the element can be a heading without changing its look.

Done when: nav matches the wireframe at all widths, every link works with and without JS, focus rings are visible, and Contact height matches the other buttons.

### Step 3: Banner (01)

What it is: a full-width framed canvas where pixels assemble into the real logo and react to press and hold. Reference: `.hero`, `#px` and the first IIFE in `wireframe.html`, plus "Banner behavior (agreed, keep)" and the phone tuning paragraph in `CLAUDE.wireframe.md`. The wireframe's `step()` function holds the working numbers: **port them, do not re-derive them.**

Structure

- Section tag, then a frame (`.stage`): 1 px teal border, background a soft teal radial gradient (`radial-gradient(ellipse at 50% 40%, rgba(0,173,181,.12), transparent 65%)` over `#1c2128`), `overflow: hidden`, user-select and long-press menu disabled.
- Inside: the canvas and a hint in the bottom-left corner: a small pulsing gradient square (8 px, 1.8 s pulse) and the text "Press and hold to attract the pixels" (11 px, muted). The hint fades out (0.4 s) on the first press, and the pulse stops with reduced motion.
- Canvas height: `clamp(300px, 56vh, 520px)` on desktop and tablet. At 600 px and below: `max(160px, calc((100vw - 34px) * .5))`. `touch-action: pan-y`, cursor `crosshair`.
- Do not ship the readout, density buttons, density caption or the interaction note.

Engine (own module, small public API: create with a canvas and a config, then `setLogo(image)`, `resize()`, `pause()`, `resume()`, `destroy()`)

- Logo: a PNG with a transparent background, same origin as the page (e.g. `public/logo.png` referenced with the base path). Only the alpha channel is read (transparent = no pixel). Draw it centred to an offscreen canvas, scaled to fit inside 80% of the banner width and 70% of its height with the aspect ratio kept. A grid cell is filled if its centre, or at least two of its four quarter points, fall on the logo (stops thin corners being dropped). If loading or pixel reading fails, show a visible fallback (for example the logo image or wordmark text) and keep the page usable.
- Particles: one per sampled point; the sampling step grows until the count fits the budget. Budgets: about 1500, 3500 and 7000; default about 3500 on desktop, lower on phones. If the average frame time stays above 24 ms, lower the budget by 25% (adaptive "Auto" mode).
- Colour: 16 gradient buckets from teal to green, left to right across the logo, using the window of the page gradient at 15% to 70% (more blue than the buttons). Draw batched by colour bucket.
- Assembly on load: pixels start scattered outside the banner and assemble in a fixed 2000 ms regardless of load time or frame rate.
- Attractor (press and hold with mouse or touch): radius `R = max(88, min(187, min(W,H) * 0.33))` on desktop and tablet. On phones (600 px and below): `R = max(44, 0.15 * W)`, spin speed scaled with the radius (`sc = R / 112`, `spin = 0.8`), pull `pullK = 0.15`, release at `2.8 * R`. Desktop release distance is `2.16 * R` and pull gain `0.12`. Pixels within `1.1 * R` are caught. The attractor only changes velocity, never position, so moving it makes pixels lag and curve, never follow rigidly.
- Caught pixels spiral inward and speed up near the centre, then circle on individual inner rings (10% to 55% of R). They are never swallowed by normal holding. Pixels outside reach do not move (no stretch zone).
- Release: caught pixels get a small outward burst, then glide home with eased speed and snap into place under 2.5 px. No oscillation or overshoot, ever.
- Vanish: if every pixel is caught and held for 1 second, they shrink and spiral into the pointer with a small black glint (about 17 px radius, closing thin ring) that fades about 0.35 s after the last pixel. Releasing reassembles them as on load.
- Touch: after a still press of about 200 ms, `touchmove` default is prevented so dragging in any direction steers the attractor; before that, vertical swipes scroll the page. Disable text selection and the long-press menu on the banner.
- Performance: typed arrays, no per-frame allocation, one canvas, `devicePixelRatio` capped at 2. Pause with an `IntersectionObserver` when the banner is off screen and on `visibilitychange`.
- Reduced motion: draw the finished logo once and add no motion.
- Keep every tuning number in one named, commented config object.

Accessibility: the canvas gets an accessible name ("Interactive pixel logo. Press and hold to attract the pixels."). The hint text is real DOM text.

Open

- [OPEN] Final logo file (PNG, transparent, recommended size and aspect) and the fallback you want.
- [OPEN] Starting particle budget on phones.
- Page `h1` [OPEN, decide by trying it during steps 2 and 3]: the content is "Name + Role" [DECIDED], but the role wording is not chosen (for example Software Developer, or something more specific) and the owner wants to try options and pick the best fit. Two placements to compare:
  1. In the navbar, as the brand text next to the logo mark (visible). Check that it fits: at 320 px the brand may wrap onto its own row above the buttons, which is allowed, but it must not make the sticky bar too tall. A heading inside `<nav>` is valid HTML.
  2. Visually hidden inside the banner section, with the same text also used as the visible fallback if the logo image fails to load.
  Whichever is picked, there must be exactly one `h1`, and the nav and banner tags must not duplicate it. If the `h1` ends up in the navbar, the "01" banner tag is renamed then (see the banner tag item in Part 1).

Done when: behaviour matches the wireframe on mouse and touch, a real phone has been tried (hold, drag, release, page scroll), reduced motion shows the finished logo, and the banner pauses off screen.

### Step 4: About (02)

What it is: a portrait beside a column of labelled rows that introduces the developer. Reference: `#about` and `.about`, `.rows`, `.row`.

Layout

- Section tag "02 About". Two-column grid: portrait column 240 px wide, text column `1fr`, 28 px gap, both stretch to the same height.
- Portrait: a tall 9:16 photo (full body). Use a real `<img>` with `aspect-ratio: 9 / 16`, `object-fit: cover`, descriptive alt text, responsive sizes (`srcset`, modern formats). Until the photo exists use a neutral placeholder, not the wireframe's dashed box.
- Text column (`.rows`): flex column, items spread over the full portrait height (`justify-content: space-between`, 14 px gap):
  1. `h2` short intro headline.
  2. Row "What I do": label on the left, a short paragraph.
  3. Row "How I work": label, short paragraph.
  4. Row "Experience": label, then a large teal figure (34 px, `--detail`) with a small muted caption "years building software".
  5. Row "Off the keyboard": label, then small chips (hobbies and interests): 12 px text, 1 px border `rgba(0,173,181,.55)`, padding 2 x 10 px. Deliberately small and muted, supplementary to the main intro.
  6. A solid gradient button "Contact links ↓" (the shared `.btn--solid`, padding 10 x 19 px, aligned to the left) linking to `#links` with smooth scroll.
- Each row: top border 1 px `--line`, padding-top 14 px; grid `150px 1fr` with a 6 x 16 px gap. The label is 11 px, uppercase, letter spacing .1em, teal. The "Experience" and "Off the keyboard" rows are vertically centred.

Responsiveness

- At 720 px and below: single column. Portrait first, max 240 px wide and centred, then the text column.
- At 480 px and below: each row stacks (label above content); the button gets more padding (12 x 19 px) for a bigger tap target.

Behaviour

- Button hover and focus: cyan overlay (see shared button). Reduced motion: no transition.
- Not built in the wireframe, only described, and [DECIDED] to build iteratively after the plain section works (see "Three extras" in Part 1): the portrait resolving from pixel noise as it scrolls into view, and the years figure counting up once. Start from a first simple version, show it, refine with the owner. They must degrade to the final state with reduced motion and without JS.

Open: [OPEN] all copy, the photo, the years figure, hobby and interest list.

Done when: the layout matches at 1280, 768 and 375 px, the text column aligns with the portrait height on desktop, and the button scrolls to the footer links.

### Step 5: Skills (03)

What it is: a "stack" of four layers, each with the skills used there, then a block of skills that apply to every layer. Reference: `#skills`, `.stack`, `.layer`, `.across`.

Layout

- Section tag "03 Skills", `h2` "From screen to server" with 16 px below.
- Stack: a grid of four layers with 6 px gaps. In order: **Interface** (what people see), **Services** (logic and APIs), **Data** (storage), **Delivery** (ship and run). Each layer: 1 px `--line` border, 16 px padding, grid with a 170 px label column (label uses the small teal uppercase style plus a 11 px muted sub-label) and a chip area; the background is teal at 20%, 15%, 10%, 5% from the top layer to the bottom one, so the stack fades out.
- Chips: 12 px text, 1 px `--line` border, padding 6 x 12 px, `--primary` background, wrapped with 8 px gap. **Main skills** (daily drivers) get a quiet teal border (`rgba(0,173,181,.7)`) and a 2 px teal inset underline. Do not use a gradient fill (it looked like the Contact button).
- Below the stack: "Across every layer" (small teal label) with a top border and 24 px margin above. A list laid out as `repeat(auto-fit, minmax(200px, 1fr))` with 16 x 24 px gaps; each item has a 2 px teal left edge (55%), 12 px left padding, a bold title and a muted one-line description. Items: Planning, Architecture, Design, Communication.

Behaviour

- Layer hover (pointer devices): border turns teal and the layer widens slightly (`margin-inline: -6px`, `padding-inline: 22px`) with a 0.2 s transition. Apply it only for `(hover: hover) and (pointer: fine)`, and keep it from causing horizontal page scroll. No transition with reduced motion.
- Chips are static (not links) unless the owner wants them to link somewhere [OPEN].
- Chip hover lighting nearby pixels: [DECIDED] to build, not designed yet. Build iteratively after the plain Skills section works (see "Three extras" in Part 1). Pointer devices only; no effect on touch or with reduced motion.

Responsiveness

- At 480 px and below each layer stacks (label above chips). The "Across every layer" list reflows to one column automatically.

Open: [OPEN] real chip lists, which are "main", sub-labels, the four cross-cutting items and their descriptions. The wireframe uses placeholder words.

Done when: the stack, fade, main-chip style and hover match the wireframe, and there is no horizontal scroll at 320 px.

### Step 6: Process (04)

What it is: one framed block showing a pixel logo that builds up as the user moves through five stages, plus a stage rail and a text card. Reference: `#how`, the `.hw-*` CSS and the "04 Process" IIFE in `wireframe.html`, and "Section 4 Process: final decisions" in `CLAUDE.wireframe.md`. This section is fully done in the wireframe: port it exactly.

Structure

- Section tag "04 Process", `h2` "From problem to production".
- One frame (1 px `--line` border, background `rgba(57,62,70,.25)`) containing, top to bottom: the picture canvas, the stage rail, the text card.

Picture (canvas, no DOM cells)

- A grid of 44 x 20 cells, each 10 x 10 logical px with 2 px of gap (cell drawn 8 x 8), plus 10 px of padding: logical size 460 x 220, scaled to the container width by CSS (`width: 100%; height: auto`), backing store resized with a `ResizeObserver` and `devicePixelRatio` capped at 2. Cells outside the logo are drawn in a quiet grey (`rgba(57,62,70,.45)`).
- The `</>` logo is drawn cell by cell, 18 rows by 42 columns, with exactly one empty cell on every side. Brackets run at 45 degrees with a flat two-row tip and 4-cell strokes; the slash steps one cell every two rows, also 4 cells wide; gaps of 3 cells between the three symbols. The exact generator is in the wireframe script (`LH = 18, LT = 4, LGAP = 3, LML = 1, LMT = 1`). Port it as a pure function (no tests; check bounding box and symmetry by eye against the wireframe).
- The gradient runs across the logo columns (not across the whole grid) using the page gradient formula.
- Seven "bug" spots are marked in the shape: six 2 x 2 blocks (four spread over the logo and two on the right bracket) and one single cell low on the slash (4th row from the bottom). Positions come from fixed quantiles, so they are identical every time.
- Each stage animates, and later stages draw over the finished earlier ones (stage 2 draws over stage 1's final outline; stage 3 over stages 1 and 2; stages 4 and 5 redraw every logo cell so nothing underneath shows through). Durations in seconds are 2.4, 2.2 / 1.2 (about 1.83), 2.6, 4.1 and 3.0.
  1. **Understand:** a soft white beam sweeps left to right and leaves a white outline lit behind it.
  2. **Plan:** every cell is tinted in the colour it will get in the Build stage and outlined, drawn row by row from the top (20% faster than first drafted).
  3. **Build:** gradient pixels pop in at random, first oversized and cyan, then settling into their colour. The seven bug spots pop in red.
  4. **Test:** the red bugs glint twice (white flash, grow, red halo), then each wobbles, shrinks away and leaves an empty tile; a new gradient pixel grows with an expanding green ring.
  5. **Ship:** a diagonal white shine sweeps across the logo, then the whole logo lights up with a soft glow.
- The first stage plays when the section scrolls into view. Clicking a stage replays that stage from its start. Pause drawing when off screen. With reduced motion, show each stage's finished picture with no animation.

Rail (the picture's bottom edge)

- Five equal tabs: Understand, Plan, Build, Test, Ship. Each shows its number (no leading zero, bold) and a plain-weight name. Colours: upcoming stage grey, passed stage teal number with white name, current stage bright cyan (`--highlight`) number and name.
- One bar (4 px) with the page gradient stretched over the full width, revealed with a clip animation (0.6 s) up to the end of the current stage; the track behind it is `--secondary`.
- A small cyan pointer under the current tab slides between tabs (0.6 s).
- A soft wash sits behind the current tab: the slice of the bar's gradient under that tab, fading upward (opacity 45%, vertical mask), moving with the pointer.
- At 800 px and below: the current tab grows to 2.2 times the width and shows its name; the other four shrink to just their number. Bar, pointer and wash follow those widths. If this ever fails on a real phone, fall back to a vertical rail there.

Card

- Below the rail, separated by a 1 px line, 16 px padding. A 3 px vertical gradient line on its left, a small spaced caption "STAGE n OF 5", the title "n · Name" with the number in teal, and the description. Text fades in (0.35 s) when the stage changes. It is an `aria-live="polite"` region. No "what I avoid" line.

Accessibility: the canvas gets an accessible name; the tabs are real `<button>`s with `aria-current` on the current one; the text content must be readable without the canvas.

Open

- [OPEN] Real stage texts (all five are placeholders).
- [DECIDED] Keep the drawn `</>` for now; the owner may swap in a final logo later.
- [OPEN] A second look on a real phone and tablet (the rail was only checked in an emulator at 375 and 320 px).

Done when: all five stage animations, the rail, wash, pointer and card match the wireframe at 1280, 768 and 375 px, and reduced motion shows static finished pictures.

### Step 7: Footer and contact links

What it is: the closing band that is also the contact section. Reference: `<footer id="links">`, `.close`, `.tile`, `.gather`, `.sign`.

Layout

- Full-bleed band: background `#1b2027`, 1 px top border, 56 px margin above, padding 28 px (plus `env(safe-area-inset-bottom)` at the bottom). It cancels the body's side padding so it spans the viewport, with the content in the normal `.wrap`.
- Two columns, `minmax(0, 1fr)` and `minmax(0, 1.1fr)`, 24 x 28 px gap. Left: the intro on top and the signature at the bottom; right: the link rows spanning both rows. At 900 px and below: one column in the order intro, link rows, signature.
- Intro: `h2` "Find me online" and a short line of text (replace the placeholder bars).
- Signature: the logo mark and wordmark (the same component as the nav), a strip of 10 small squares (6 px, 3 px gap; every third green, every fifth at 25% opacity), and "© YEAR Name" where the year is set by script from the current date.

Link rows, in this order: **LinkedIn, GitHub, Email.**

- Each row: a `.slot` wrapper (the hover area) containing a tile. The tile: 1 px `--line` border, `--secondary` background, padding 12 x 14 px, flex with a 14 px gap: a 28 px icon box (use real LinkedIn, GitHub and mail icons, inline SVG, not the wireframe's dashed "icon" box), the text block (label in the small teal uppercase style, handle at 13 px with `overflow-wrap: anywhere`), then the trailing marker.
- Trailing marker: an icon followed by an arrow `→`. LinkedIn and GitHub use a link icon, Email uses an envelope. It is muted and turns cyan on hover.
- LinkedIn and GitHub rows are whole-row links. The Email row is also fully clickable as a `mailto:` link (use a stretched-link pseudo element), and a small copy icon button sits right after the address. The copy button is 22 x 20 px with an enlarged hit area (about 8 px extra), sits above the stretched link, copies the address to the clipboard, swaps to a check mark for about 1.5 s and updates its `aria-label` to "Copied" and back. Keep the address visible as text in case `mailto:` is blocked.

Hover (only for `(hover: hover) and (pointer: fine)`)

- At rest the tile is 72 px shorter than the slot (`width: calc(100% - 72px)`). On hover or keyboard focus within the row it stretches to full width over about 0.35 s, the border turns teal, and the trailing marker turns cyan: the arrow scales to 2x (origin on the right edge) and the icon slides 12 px left to make room.
- In the gap at the end of each row sit 8 loose 5 px pixels, at 55% opacity at rest, scattered at fixed offsets. On hover they go to full opacity and gather into a single vertical line at the row's end (a 0.4 s transform).
- The pixels are three colours only (teal, green, cyan), and **each of the three rows has its own arrangement** of scatter offsets and colours. Copy the exact per-row offsets and colours from the wireframe markup.
- Touch and non-hover devices: rows are always full width and the loose pixels are hidden; they appear (and gather) only while a row is pressed (`:active`). No tap-to-hover traps.
- Reduced motion: no width, arrow, icon or pixel transitions.

Accessibility: each row is a link with a clear name (for example "LinkedIn, linkedin.com/in/..."); decorative pixels and icons are `aria-hidden`; visible focus ring on the row.

Open: [OPEN] real URLs and handles, intro line, display name for the copyright line, whether the email should be protected from scrapers, optional extra rows (none wanted so far).

Done when: hover, focus and touch behaviours match the wireframe, the copy button works (and fails quietly when the clipboard API is missing), and the layout collapses correctly at 900 px and 320 px.

### Step 8: Polish, accessibility and deploy

- Run the full responsive pass at about 320, 375, 768, 1024 and 1280 px, plus landscape phone and browser zoom. Fix any horizontal scroll or wrapping.
- Test on a real phone: banner hold and drag, vertical page scroll over the banner, banner height with browser bars, the Process rail at 375 px and 320 px, footer pressed state, copy button.
- Accessibility pass: keyboard-only walkthrough, focus order, headings, landmarks, contrast, reduced motion for every animation, screen reader names for both canvases.
- Performance: bundle size, frame rate on a mid-range phone, no layout shift from canvases, images sized and lazy where appropriate.
- Meta and SEO: title, description, Open Graph and Twitter images, canonical URL, favicon set, `robots.txt`, sitemap if wanted.
- Open Graph and Twitter card: agree the wording and share image with the owner, then check the link preview (for example by pasting it into LinkedIn's post inspector or a chat app). Check `theme-color` `#222831` on a real phone and adjust if needed.
- Ask the owner, before finalizing: (1) is the favicon still the right one, or should it change to match the final logo; (2) custom 404 page, yes or no; (3) licence for the public repo.
- Final deploy to GitHub Pages and a check of the live URL (custom domain if it is hooked up by then).
- Record in this file what was verified and what was not.

---

## Privacy

Keep the owner's name, email and other personal details out of code comments, commit messages and requests to outside services unless they ask. Real contact details come from the single content file.
