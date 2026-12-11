---
name: portrait-pixel-noise
description: Use when designing or building the About portrait effect where the photo resolves from pixel noise as it scrolls into view, including its canvas, fallback and reduced-motion behaviour. An iterative, not yet prototyped effect; started only after the plain About section works.
---

# About portrait: resolving from pixel noise

Status: [DECIDED] to build, **not prototyped**. The wireframe notes only describe the idea (the portrait resolves from pixel noise as the About section scrolls into view). There is no wireframe code to port, so this is built iteratively with the owner:

1. Make sure the plain About section works first, with a real `<img>` portrait (see the `about-skills` skill).
2. Propose a first simple version in a few lines (what it looks like, trigger, duration) before coding.
3. Build it, show it, collect feedback, refine. Repeat until the owner agrees the effect is final. Record the agreed behaviour in this file.

## Constraints (agreed, apply to every iteration)

- The real `<img>` stays in the DOM with its alt text. The effect is an enhancement on top: without JS, with reduced motion, or if anything fails, the final photo is shown.
- One canvas, `devicePixelRatio` capped at 2, runs once when the portrait scrolls into view (`IntersectionObserver`), then stops drawing. No continuous loop after it has resolved.
- Pixel look matches the site: same pixel grid feel as the banner and Process picture, page gradient colours for the noise where it fits the design.
- Same-origin image so the canvas can read its pixels. Keep the 9:16 aspect and the 240 px column behaviour from the About layout, no layout shift while it runs.
- Reduced motion: show the final photo immediately, no animation.
- Cheap on phones: cap the pixel count, test on a real phone before calling it done.

## Open

- [OPEN] Everything about the look: pixel size, noise style, duration, whether it replays, whether scroll position drives it or it plays once.
- [OPEN] The real portrait photo (needed to judge the effect).
