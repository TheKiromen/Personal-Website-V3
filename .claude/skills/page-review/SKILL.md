---
name: page-review
description: Use when the owner wants to look at the whole page together after working piece by piece: cross-section consistency check of spacing, section tags, tokens, nav anchors, heading order, breakpoints, motion, performance and leftover placeholders. Read-only review that reports findings and proposes adjustments.
---

# Page review: the whole-picture pass

Pieces are built one at a time, so this pass checks that they still fit together. It reviews and reports first; it changes nothing until the owner agrees on each adjustment.

Read `CLAUDE.md` first. Run the page (dev server and `vite preview`) and check at about 320, 375, 768 and 1280 px.

## Checklist

1. **Anchors and structure:** every nav link and the "Contact links" button hit an existing id (`#about`, `#skills`, `#how`, `#links`, `#top`); sections are in the order from `CLAUDE.md`; `scroll-margin-top` clears the sticky nav everywhere.
2. **Headings and landmarks:** exactly one `h1`; `h2` per section; no skipped levels; one `nav`, one `main`, one `footer`; the skip link works.
3. **Consistency:** section tag style and numbering ("02 About", "03 Skills", "04 Process" and the renamed banner tag), vertical rhythm between sections (56 px), text sizes (14/13 px body, 20 px `h2`), button styles (`.btn`, `.btn--solid`), chip styles, and borders all come from shared CSS, not copies. Colours only from `tokens.css`; no hard-coded duplicates of the gradient.
4. **Responsive:** no horizontal scroll at 320 px; the breakpoints in `CLAUDE.md` all behave; nothing wraps awkwardly in the nav; tap targets are comfortable.
5. **Motion:** every animation honours reduced motion; canvases pause off screen and on hidden tab; only one heavy animation runs at a time; no layout shift from canvases.
6. **Accessibility:** focus order and visible focus everywhere, canvas names, no information by colour only, contrast.
7. **Content:** placeholders still left (list them), real text only from `src/content/site.ts`, no email in plain text, nothing from the "must not ship" list.
8. **Performance:** bundle size, number of requests, image sizes; no third-party scripts.
9. **Docs:** `CLAUDE.md` progress log and open items match reality.

## Output

A short list: what is fine, what is inconsistent (with the file and the fix), and what needs an owner decision. Do not fix anything that changes the look without asking.
