---
name: portrait-pixel-noise
description: Use when designing or building the About portrait effect where the photo resolves from pixel noise as it scrolls into view, including its canvas, fallback and reduced-motion behaviour. An iterative, not yet prototyped effect; started only after the plain About section works.
---

# About portrait: resolving from pixel noise

Status: built (2026-12-12) in `src/sections/portrait.ts`, approved by the owner on the page.

## Agreed behaviour [DECIDED]

- A band sweeps from top to bottom and turns pixels sharp. Pixels not yet reached borrow their colour from nearby in the same picture (never fixed teal/green), dimmed when far from the band. No low-resolution stage and no fade at the end.
- 6 px cells, lasts 0.1 s less than the banner assembly (reads `bannerConfig.intro`, same frame clamp; the trigger stays independent), borrow distance 24 px (constants at the top of the file), plays once when 40% of the portrait is visible.
- Rejected: pixels flying into place (too like the banner), block-splitting and a refining wave (odd to watch, could cause nausea), teal/green noise, fading a coarse version into the sharp one.
- The `<img>` is made transparent (not hidden, so alt text stays readable) under an aria-hidden canvas, which is removed when finished. The canvas follows the image crop (`object-position`).

## Constraints (agreed, apply to every iteration)

- The real `<img>` stays in the DOM with its alt text. The effect is an enhancement on top: without JS, with reduced motion, or if anything fails, the final photo is shown.
- One canvas, `devicePixelRatio` capped at 2, runs once when the portrait scrolls into view (`IntersectionObserver`), then stops drawing. No continuous loop after it has resolved.
- Pixel look matches the site: same pixel grid feel as the banner and Process picture, page gradient colours for the noise where it fits the design.
- Same-origin image so the canvas can read its pixels. Keep the 9:16 aspect and the 240 px column behaviour from the About layout, no layout shift while it runs.
- Reduced motion: show the final photo immediately, no animation.
- Cheap on phones: cap the pixel count, test on a real phone before calling it done.

## Open

- [OPEN] A check with the real photo, with reduced motion and on a real phone.
