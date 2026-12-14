---
name: about-skills
description: Use when building or changing the 02 About section (portrait column, labelled rows, years figure, hobby chips, Contact links button) or the 03 Skills section (layered stack, chips, main skills, Across every layer, layer hover). Covers build steps 4 and 5. The pixel-noise portrait effect has its own skill.
---

# About and Skills (steps 4 and 5)

Read `CLAUDE.md` first (tokens, breakpoints, shared `.btn--solid` and section tag from the `site-shell` skill). Port the wireframe, do not redesign.

## Step 4: About (02)

What it is: a portrait beside a column of labelled rows that introduces the developer. Reference: `#about` and `.about`, `.rows`, `.row` in `reference/wireframe.html`.

Layout

- Section tag "02 About". Two-column grid: portrait column 240 px, text column `1fr`, 28 px gap, both the same height.
- Portrait: a photo of the owner from the thighs up [DECIDED, replaces the full-body photo] in a real `<img>`, `object-fit: cover`, with descriptive alt text. Above 400 px it is at least 9:16 and stretches to the text column height, cropping the sides, so there is never a gap under it; the photo needs the person centred with empty margin left and right. It is 2:3, served as WebP at 540 and 1080 px wide.
- Text column (`.rows`), in order:
  1. `h2` headline, all of it in `--grad` stretched (`background-size: 175%`) so the green end stays off the text. It eases from 20 px to 18 px between about 760 and 721 px so it does not wrap.
  2. "What I do": short paragraph.
  3. "How I work": short paragraph about approach and problem solving, not a list of process steps (the Process section covers those).
  4. "Experience": large teal figure (34 px) with the caption "years building software" beside it, in body text size and colour.
  5. "Outside work" [DECIDED, replaces the wireframe's "Off the keyboard"]: interests as soft filled tags (teal 16% fill, no border) so they do not look like buttons.
  6. Solid gradient button "Contact links ↓" (`.btn--solid`, left aligned) linking to `#links`.
- Each row: 1 px `--line` top border, grid `150px 1fr`, 6 x 16 px gap, 14 px padding above and below. Rows share spare height equally, so content is centred between dividers. Labels are 13 px bold teal uppercase (bigger than the wireframe).

Responsiveness

- At 720 px and below [DECIDED, overrides the wireframe's stacked portrait]: the portrait shrinks (`clamp(110px, 34vw, 220px)`) and stays on the left, with the headline and "What I do" (`.intro`) to its right, label above text. The other rows and the button run full width below. `.rows` becomes `display: contents`; on desktop `.intro` is `display: contents` instead.
- At 400 px and below: the portrait is a full-width crop on top (`aspect-ratio: 4 / 5`, centred, so the head and hands both stay in), then the text.
- At 480 px and below: each row stacks (label above content); the button gets more padding.

Behaviour

- Button hover and focus: cyan overlay (see shared button). Reduced motion: no transition.
- The years figure counts from 0 up to the number once, when fully in view (duration scales with the number, capped at 1.8 s). Reduced motion: the final value, no counting.
- The portrait resolves from pixel noise: see the `portrait-pixel-noise` skill.

Content

- All About text is in `site.about` in `src/content/site.ts`, approved by the owner. `vite.config.ts` puts it into the static HTML. Copy reflects a focus on backend and architecture, with some DevOps and client requirements.

Done when: the layout matches at 1280, 768 and 375 px, the text column aligns with the portrait height on desktop, and the button scrolls to the footer links.

## Step 5: Skills (03) [done, owner approved 2026-12-13]

What it is: a "stack" of six layers with the skills used in each, then a block of things that apply to every layer. The wireframe (`#skills`, `.stack`, `.layer`, `.across`) is the origin, but the owner changed the layers, content and the block's styling; this file records the final state and wins over the wireframe.

Layout

- Section tag "03 Skills", `h2` "My toolbox" (kept although it repeats the tag) in the same gradient as the About headline (`.section-title` and `.text-grad` in `layout.css`).
- Stack: six layers, 6 px gaps, in this order: **Services** (logic and APIs), **Messaging** (events and streams), **Data** (storage), **Testing** (check it works), **Delivery** (ship and run), **Observability** (logs, traces, metrics). The wireframe's Interface layer was dropped (the focus is not frontend).
- Each layer: 1 px `--line` border, 16 px padding, a 170 px label column and a chip area. The background is teal at 20%, 17%, 14%, 11%, 8%, 5% from top to bottom, set by `nth-child` (a seventh layer needs its own rule).
- Layer names are `#00c2cb` and sub-labels 68% white, lighter than the shared colours so they reach 4.5:1 contrast on the darkest fill (measured 4.9 to 6.4).
- Chips: 12 px text, 1 px `--line` border, padding 6 x 12 px, `--primary` background, 8 px gap. Main skills have a teal border (`rgba(0,173,181,.7)`) and a 2 px teal inset underline. No gradient fill (it looked like the Contact button).
- "Across every layer": its own `.across-label`, bold uppercase 13 px, 85% white, with a line running to its right, 28 px above. It must read as neither a section heading nor a layer name.
- Below it a list, `repeat(auto-fit, minmax(200px, 1fr))`, 24 px gaps; each item has a 2 px teal left edge (55%), a 15 px `#00c2cb` title and a 13 px description at 75% white.

Behaviour

- Layer hover (mouse only): border turns teal and the layer widens (`margin-inline: -6px`, `padding-inline: 22px`), 0.2 s; no transition with reduced motion.
- Chips are static: no links and no hover effect. A pixel shimmer around the hovered chip was built and dropped, because it suggested the chips can be clicked.
- At 480 px and below each layer stacks (label above chips). The list reflows to one column by itself.

Implementation

- All text is in `site.skills` in `src/content/site.ts`; each layer has `main` and `other` chip lists (main ones are shown first and underlined).
- `src/sections/skills-html.ts` turns it into static HTML at build time (the `<!-- skills -->` marker in `index.html`, replaced in `vite.config.ts`), so the section has no runtime script.
- Layer names are `h3`, chips are list items, main chips also carry a hidden "(main skill)".

Content decisions

- Chips come from the owner's profile and corrections. Main: C#, .NET, EF Core (kept in Services, as it is how code reaches the data), Kafka, PostgreSQL, xUnit, NSubstitute, Docker, GitHub Actions, OpenTelemetry, Serilog.
- Azure Service Bus, Event Grid and Event Hubs share one chip, "Azure messaging". The metrics store is Mimir. Microsoft Orleans stays in Services (a model for writing service logic, not a broker).
- AI work has no layer of its own [DECIDED, the owner found there were enough layers]: MCP sits in Services (the owner has used MCP servers, not built one; do not claim building), and Agentic coding, Context engineering and Agent workflows sit in Delivery.
- Do not add chips without asking; some general entries were left out on purpose.
- Across every layer: Architecture, Quality, Planning, Communication (one-word titles). Quality is about behaviour-driven tests; do not claim TDD.
