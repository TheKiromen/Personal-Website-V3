---
name: process-picture
description: Use when building or changing the 04 Process section: the 44 x 20 pixel canvas with the </> logo, the five stage animations (Understand, Plan, Build, Test, Ship), the stage rail with bar, pointer and wash, the stage card, or swapping in a final logo. Covers build step 6 and src/process/.
---

# Process (04) (step 6)

Read `CLAUDE.md` first (tokens, gradient formula, breakpoints). What it is: one framed block showing a pixel logo that builds up as the user moves through five stages, plus a stage rail and a text card.

Reference: `#how`, the `.hw-*` CSS and the "04 Process" IIFE in `reference/wireframe.html`, and "Section 4 Process: final decisions" in `reference/CLAUDE.wireframe.md`. The section is built from it; [DECIDED] notes below record where the owner changed it.

## Structure

- Section tag "04 Process", `h2` "From problem to production". [DECIDED, overrides the wireframe] The heading uses the shared gradient text (`.section-title.text-grad`), like About and Skills.
- Built: the markup is generated at build time (`src/sections/process-html.ts`, content in `site.ts` `process`), script in `src/sections/process.ts`, styles in `src/styles/process.css`. Without JS the stages show as a plain list, which the script removes.
- One frame (1 px `--line` border, background `rgba(57,62,70,.25)`) containing, top to bottom: the picture canvas, the stage rail, the text card.

## Picture (canvas, no DOM cells)

Code lives in `src/process/` (`logoShape.ts`, `stages.ts`, `renderer.ts`).

- A grid of 44 x 20 cells, each 10 x 10 logical px with 2 px of gap (cell drawn 8 x 8), plus 10 px of padding: logical size 460 x 220, scaled to the container width by CSS (`width: 100%; height: auto`), backing store resized with a `ResizeObserver` and `devicePixelRatio` capped at 2. Cells outside the logo are drawn in a quiet grey (`rgba(57,62,70,.45)`).
- The `</>` logo is drawn cell by cell, 18 rows by 42 columns, with exactly one empty cell on every side. Brackets run at 45 degrees with a flat two-row tip and 4-cell strokes; the slash steps one cell every two rows, also 4 cells wide; gaps of 3 cells between the three symbols. The exact generator is in the wireframe script (`LH = 18, LT = 4, LGAP = 3, LML = 1, LMT = 1`). Port it as a pure function (no tests; check bounding box and symmetry by eye against the wireframe).
- [DECIDED] Keep the drawn `</>` for now. The owner has not settled on a final logo and will swap it in later with a new deploy, so keep the shape generator easy to replace (one module, `logoShape.ts`, one function returning the cell mask; stages must not assume `</>` specifics beyond that mask and the bug spots).
- The gradient runs across the logo columns (not across the whole grid) using the page gradient formula.
- Seven "bug" spots are marked in the shape: six 2 x 2 blocks (four spread over the logo and two on the right bracket) and one single cell low on the slash (4th row from the bottom). Positions come from fixed quantiles, so they are identical every time.
- Each stage animates, and later stages draw over the finished earlier ones (stage 2 draws over stage 1's final outline; stage 3 over stages 1 and 2; stages 4 and 5 redraw every logo cell so nothing underneath shows through). Durations in seconds are 2.4, 2.2 / 1.2 (about 1.83), 2.6, 4.1 and 3.0.
  1. **Understand:** a soft white beam sweeps left to right and leaves a white outline lit behind it.
  2. **Plan:** every cell is tinted in the colour it will get in the Build stage and outlined, drawn row by row from the top (20% faster than first drafted).
  3. **Build:** gradient pixels pop in at random, first oversized and cyan, then settling into their colour. The seven bug spots pop in red.
  4. **Test:** the red bugs glint twice (white flash, grow, red halo), then each wobbles, shrinks away and leaves an empty tile; a new gradient pixel grows with an expanding green ring.
  5. **Ship:** a diagonal white shine sweeps across the logo, then the whole logo lights up with a soft glow.
- [DECIDED, overrides the wireframe] The first stage starts when the picture and rail together are on screen below the navbar (95%, `START_SHARE`; on screens too short for both, when they fill it; the grid is empty until then), and keeps advancing while at least half is visible, and the stages play through once by themselves, each starting as soon as the previous animation ends (`ADVANCE_DELAY_MS` in `process.ts`), stopping at Ship. Picking a tab, or keyboard focus on the rail, ends this for good; otherwise it waits; with reduced motion there is none. The card is not announced (`aria-live="off"`) while it advances by itself. This is also how visitors see that the tabs do something (a pulsing hint and a "Next stage" button were tried and rejected). Tabs get a light hover background with a mouse.
- Clicking a stage replays that stage from its start. Pause drawing when off screen. With reduced motion, show each stage's finished picture with no animation.

## Rail (the picture's bottom edge)

- Five equal tabs: Understand, Plan, Build, Test, Ship. Each shows its number (no leading zero, bold) and a plain-weight name. Colours: upcoming stage grey, passed stage teal number with white name, current stage bright cyan (`--highlight`) number and name.
- One bar (4 px) with the page gradient stretched over the full width, revealed with a clip animation (0.6 s) up to the end of the current stage; the track behind it is `--secondary`.
- A small cyan pointer under the current tab slides between tabs (0.6 s).
- A soft wash sits behind the current tab: the slice of the bar's gradient under that tab, fading upward (opacity 45%, vertical mask), moving with the pointer.
- At 800 px and below: the current tab grows to 2.2 times the width and shows its name; the other four shrink to just their number. Bar, pointer and wash follow those widths. [DECIDED, overrides the wireframe] On these widths the text is smaller than in the wireframe (number 13 to 15 px, name 12 to 14 px, less padding; rail about 63 to 68 px tall), because the owner found the tabs too big beside the shrunken picture. If this ever fails on a real phone, fall back to a vertical rail there.

## Card

- Below the rail, separated by a 1 px line, 16 px padding. A 3 px vertical gradient line on its left, the title "n · Name" with the number in teal, and the description. Text fades in (0.35 s) when the stage changes. It is an `aria-live="polite"` region. [DECIDED, overrides the wireframe] The title and description grow a little with the screen (title 16 to 17 px, description 14 to 15 px), kept below the 20 px section heading; 17 px text was tried and was too big. [DECIDED] Its height follows the content, so it differs between stages (a fixed height was tried and rejected because of the empty space). No "what I avoid" line.

## Accessibility

The canvas gets an accessible name; the tabs are real `<button>`s with `aria-current` on the current one; the text content must be readable without the canvas.

## Open

- [DECIDED] Stage texts are written and approved by the owner (`src/content/site.ts`), in the owner's first person; do not reword without asking.
- The rail and card keep one height through every stage [DECIDED, after the page jumped on a real phone]: the narrow tabs have a `min-height` for number plus name, and hidden copies of all stages (`.process-ghost`) size the card to the longest text.
- [OPEN] A second look on a real tablet.

## Done when

All five stage animations, the rail, wash, pointer and card match the wireframe at 1280, 768 and 375 px, and reduced motion shows static finished pictures.
