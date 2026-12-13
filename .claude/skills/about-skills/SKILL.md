---
name: about-skills
description: Use when building or changing the 02 About section (portrait column, labelled rows, years figure, hobby chips, Contact links button) or the 03 Skills section (layered stack, chips, main skills, Across every layer, layer hover, chip hover effect). Covers build steps 4 and 5. The pixel-noise portrait effect has its own skill.
---

# About and Skills (steps 4 and 5)

Read `CLAUDE.md` first (tokens, breakpoints, shared `.btn--solid` and section tag from the `site-shell` skill). Port the wireframe, do not redesign.

## Step 4: About (02)

What it is: a portrait beside a column of labelled rows that introduces the developer. Reference: `#about` and `.about`, `.rows`, `.row` in `reference/wireframe.html`.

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

- At 720 px and below [DECIDED by the owner, overrides the wireframe's stacked and centred portrait, which left an empty strip beside it]: the portrait shrinks (`clamp(110px, 34vw, 220px)`, still 9:16) and stays on the left, with the headline and "What I do" (wrapped in `.intro`) to its right, label above text. The other rows and the button run full width below. `.rows` becomes `display: contents` and `.intro` is `display: contents` on desktop, so the desktop layout is unchanged.
- At 400 px and below: not enough room beside the portrait, so it becomes a full-width crop on top (`aspect-ratio: 4 / 5`, about 56% of the 9:16 photo, `object-position: top`; a ratio and not a fixed height so the same slice shows at every width; the page may grow taller, owner is fine with that), then the text. [OPEN] Tune the ratio and anchor with the real photo.
- At 480 px and below: each row stacks (label above content); the button gets more padding (12 x 19 px) for a bigger tap target.

Behaviour

- Button hover and focus: cyan overlay (see shared button). Reduced motion: no transition.
- [DECIDED, built] The years figure counts from 0 up to the number once, when fully in view. `about.years` in `site.ts` is the only place to edit: `vite.config.ts` puts it into the static HTML (`%ABOUT_YEARS%`, so it reads without JS) and `about.ts` counts to it, with a duration that scales with the number (capped at 1.8 s). Reduced motion: the final value, no counting.
- [DECIDED, will be built, not fully prototyped] The portrait resolving from pixel noise: see the `portrait-pixel-noise` skill.

Content: years 4+, interests Fantasy books, Cooking, 3D printing; headline text kept. Headline colour [DECIDED]: the whole headline in `--grad`, stretched (`background-size: 175%`) so the green end stays off the text. Experience caption sits beside the figure, vertically centred, in body text size and colour (the small muted caption was easy to miss); if the row still does not work, the owner is fine with dropping it. Above 400 px the portrait is at least 9:16 and stretches to the text column height, cropping the sides (`object-fit: cover`), so there is never a gap under it; the real photo needs the person centred with empty margin left and right. The headline eases from 20 px to 18 px between about 760 and 721 px so it does not wrap just before the layout changes. Interest chips [DECIDED] are soft filled tags (teal 16% fill, no border) so they do not look like buttons (teal squares were also tried). Row labels are 13 px bold (owner decision, bigger than the wireframe). Rows share spare height equally with 14 px padding above and below, so content is centred between dividers (replaces `space-between`). Interests order: Cooking first, then Fantasy books, 3D printing, Games, Engineering (civil, steel machining), Popular science. The hobbies row label is "Outside work" [DECIDED, replaces "Off the keyboard"]. "How I work" is about approach and problem solving, not a list of process steps (the Process section covers those). The owner works mostly on backend and architecture, some DevOps, client requirements, frontend rarely; copy must reflect that. "What I do" and "How I work" copy approved by the owner. [OPEN] the real photo (placeholder is `src/assets/portrait.png`).

Copy idea saved by the owner [DECIDED to keep, placement open]: "Assembling software, piece by piece" as a possible About headline or line.

Done when: the layout matches at 1280, 768 and 375 px, the text column aligns with the portrait height on desktop, and the button scrolls to the footer links.

## Step 5: Skills (03)

What it is: a "stack" of six layers (owner's own layers, replacing the wireframe's; see below), each with the skills used there, then a block of skills that apply to every layer. Reference: `#skills`, `.stack`, `.layer`, `.across`.

Layout

- Section tag "03 Skills", `h2` "My toolbox" [DECIDED, kept although it repeats the tag] with 16 px below, in the same gradient as the About headline (shared `.text-grad` in `layout.css`).
- Stack: a grid of six layers with 6 px gaps. In order [DECIDED 2026-12-13]: **Services** (logic and APIs), **Messaging** (events and streams), **Data** (storage), **Testing** (check it works), **Delivery** (ship and run), **Observability** (logs, traces, metrics). The wireframe's Interface layer was dropped (the owner rarely does frontend). Each layer: 1 px `--line` border, 16 px padding, grid with a 170 px label column (label uses the small teal uppercase style plus a 11 px muted sub-label) and a chip area; the background is teal at 20%, 17%, 14%, 11%, 8%, 5% from the top layer to the bottom one, so the stack fades out.
- Chips: 12 px text, 1 px `--line` border, padding 6 x 12 px, `--primary` background, wrapped with 8 px gap. **Main skills** (daily drivers) get a quiet teal border (`rgba(0,173,181,.7)`) and a 2 px teal inset underline. Do not use a gradient fill (it looked like the Contact button).
- Below the stack: "Across every layer" (small teal label) with a top border and 24 px margin above. A list laid out as `repeat(auto-fit, minmax(200px, 1fr))` with 16 x 24 px gaps; each item has a 2 px teal left edge (55%), 12 px left padding, a bold title and a muted one-line description. Items [DECIDED 2026-12-13]: Architecture, Quality (behaviour-driven tests), Planning, Communication, one-word titles. Quality replaces the wireframe's Design; do not claim TDD, the owner rarely does real test-first work. Testing tools are their own layer.

Behaviour

- Layer hover (pointer devices): border turns teal and the layer widens slightly (`margin-inline: -6px`, `padding-inline: 22px`) with a 0.2 s transition. Apply it only for `(hover: hover) and (pointer: fine)`, and keep it from causing horizontal page scroll. No transition with reduced motion.
- Chips are static (not links) unless the owner wants them to link somewhere [OPEN].
- [DECIDED, will be built, not designed yet] Chip hover lighting nearby pixels. Build iteratively after the plain Skills section works. Pointer devices only; no effect on touch or with reduced motion. One cheap canvas, paused off screen, never blocks reading.

Responsiveness

- At 480 px and below each layer stacks (label above chips). The "Across every layer" list reflows to one column automatically.

Implementation (layout built 2026-12-12, content is the wireframe's placeholders): all text is in `site.skills` in `site.ts` (per layer `main` and `other` chip lists). `src/sections/skills-html.ts` turns it into static HTML at build time (the `<!-- skills -->` marker in `index.html`, replaced by `vite.config.ts`), so the section needs no script. Layer names are `h3`, chips are list items, main chips also carry a hidden "(main skill)" for screen readers. The four background strengths are set by `nth-child`, so a seventh layer would need its own.

Content [DECIDED 2026-12-13, to be fine-tuned]: chip lists are in `site.ts`, taken from the owner's profile and corrections; no frontend basics or general entries. Main chips [DECIDED]: C#, .NET, EF Core (kept in Services, as it is how code reaches the data), Kafka, PostgreSQL, xUnit, NSubstitute, Docker, GitHub Actions, OpenTelemetry, Serilog. The metrics store is Mimir. Azure Service Bus, Event Grid and Event Hubs share the one chip "Azure messaging". Left out on purpose: REST (a convention), Nginx, Traefik and SonarQube (only surface use), Linux (dropped by the owner). Quality wording approved. [OPEN] final fine-tuning.

Done when: the stack, fade, main-chip style and hover match the wireframe, and there is no horizontal scroll at 320 px.
