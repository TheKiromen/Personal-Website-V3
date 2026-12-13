---
name: footer-contact
description: Use when building or changing the footer and contact links: the full-bleed band, intro, signature with logo mark and pixel strip, LinkedIn, GitHub and Email link rows, hover and touch pixel effects, the copy-to-clipboard button, or the email scraper protection. Covers build step 7.
---

# Footer and contact links (step 7)

Read `CLAUDE.md` first (tokens, breakpoints). What it is: the closing band that is also the contact section (`<footer id="links">`, the Contact nav target). Reference: `<footer id="links">`, `.close`, `.tile`, `.gather`, `.sign` in `reference/wireframe.html`. The logo mark component is shared with the navbar (see the `site-shell` skill).

## Layout

- Full-bleed band: background `#1b2027`, 1 px top border, 56 px margin above, padding 28 px (plus `env(safe-area-inset-bottom)` at the bottom). It cancels the body's side padding so it spans the viewport, with the content in the normal `.wrap`.
- Two columns, `minmax(0, 1fr)` and `minmax(0, 1.1fr)`, 24 x 28 px gap. Left: the intro on top and the signature at the bottom; right: the link rows spanning both rows. At 900 px and below: one column in the order intro, link rows, signature.
- Intro: `h2` "Find me online" and a short line of text (replace the placeholder bars).
- Signature: the logo and wordmark (the same SVG image and text as the nav; ask the owner whether the footer keeps the pixel mark), a strip of 10 small squares (6 px, 3 px gap; every third green, every fifth at 25% opacity), and "© YEAR Name" where the year is set by script from the current date.

## Link rows, in this order: LinkedIn, GitHub, Email

- Each row: a `.slot` wrapper (the hover area) containing a tile. The tile: 1 px `--line` border, `--secondary` background, padding 12 x 14 px, flex with a 14 px gap: a 28 px icon box (use real LinkedIn, GitHub and mail icons, inline SVG, not the wireframe's dashed "icon" box), the text block (label in the small teal uppercase style, handle at 13 px with `overflow-wrap: anywhere`), then the trailing marker.
- Trailing marker: an icon followed by an arrow `→`. LinkedIn and GitHub use a link icon, Email uses an envelope. It is muted and turns cyan on hover.
- LinkedIn and GitHub rows are whole-row links. The Email row is also fully clickable as a `mailto:` link (use a stretched-link pseudo element), and a small copy icon button sits right after the address. The copy button is 22 x 20 px with an enlarged hit area (about 8 px extra), sits above the stretched link, copies the address to the clipboard, swaps to a check mark for about 1.5 s and updates its `aria-label` to "Copied" and back. Keep the address visible as text in case `mailto:` is blocked (the artifact host and some browsers block it). The copy button fails quietly when the clipboard API is missing.

## Email protection [DECIDED]

The address never appears in plain text in the HTML or in the repo. `src/content/site.ts` stores it encoded or split (for example base64 or parts), and the footer script assembles it at runtime into the visible text, the `mailto:` link and the copy button. Reason: the repo is public and scrapers read both pages and GitHub. Without JS the Email row shows a short note instead of the address. This stops simple harvesters only, not scrapers that run JavaScript. The real address is given by the owner when real content is filled in [OPEN].

## Hover (only for `(hover: hover) and (pointer: fine)`)

- At rest the tile is 72 px shorter than the slot (`width: calc(100% - 72px)`). On hover or keyboard focus within the row it stretches to full width over about 0.35 s, the border turns teal, and the trailing marker turns cyan: the arrow scales to 2x (origin on the right edge) and the icon slides 12 px left to make room.
- In the gap at the end of each row sit 8 loose 5 px pixels, at 55% opacity at rest, scattered at fixed offsets. On hover they go to full opacity and gather into a single vertical line at the row's end (a 0.4 s transform).
- The pixels are three colours only (teal, green, cyan), and **each of the three rows has its own arrangement** of scatter offsets and colours. Copy the exact per-row offsets and colours from the wireframe markup.
- Touch and non-hover devices: rows are always full width and the loose pixels are hidden; they appear (and gather) only while a row is pressed (`:active`). No tap-to-hover traps.
- Reduced motion: no width, arrow, icon or pixel transitions.

Removed in the wireframe, do not bring back: the dotted pixel corner on hover, footer pixels drifting toward the cursor, footer columns with phone, CV and repeated links.

## Accessibility

Each row is a link with a clear name (for example "LinkedIn, linkedin.com/in/..."); decorative pixels and icons are `aria-hidden`; visible focus ring on the row.

## Built

Markup is generated at build time (`src/sections/footer-html.ts`, content in `site.ts` `footer`), script in `src/sections/footer.ts`, styles in `src/styles/footer.css`. The heading uses the shared gradient text like the other headings. [DECIDED, overrides the wireframe] Signature: the navbar's SVG logo, larger (52 px), on the left; beside it "Name | Software Engineer", a strip of 20 pixels and the copyright line. At 480 px and below name and role stack (logo 44 px). The email is base64 in `site.ts` (`footer.emailBase64`). Handles may wrap only at slashes where possible. [DECIDED, overrides the wireframe] The shortened, sliding rows apply only above 480 px (the owner found them odd and wrapping on narrow screens); at 360 px and below the rows are tighter and the handle is 12 px. [DECIDED, overrides the wireframe] On touch devices and at 480 px and below, the copy button is a full-height 56 px button at the right end of the email row and replaces the envelope marker (the small button next to the address was hard to tap). LinkedIn, GitHub, the email address and the intro line are real, owner approved. [DECIDED] All three contact links open in a new tab, the email one too.

## Open

[OPEN] real URLs and handles (GitHub account is `TheKiromen`), intro line, display name for the copyright line, the real email address, optional extra rows (none wanted so far).

## Done when

Hover, focus and touch behaviours match the wireframe, the copy button works (and fails quietly when the clipboard API is missing), and the layout collapses correctly at 900 px and 320 px.
