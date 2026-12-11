---
name: banner-engine
description: Use when building or changing the 01 banner: the interactive pixel canvas, logo sampling from the PNG, particles, press-and-hold attractor, vanish effect, touch handling, the hint, banner height or banner performance tuning. Covers build step 3 and src/pixel/.
---

# Banner: interactive pixel logo (step 3)

Read `CLAUDE.md` first (tokens, breakpoints, quality bar). What it is: a full-width framed canvas where pixels assemble into the real logo and react to press and hold.

Reference: `.hero`, `#px` and the first IIFE in `reference/wireframe.html`, plus "Banner behavior (agreed, keep)" and the phone tuning paragraph in `reference/CLAUDE.wireframe.md`. The wireframe's `step()` function holds the working numbers: **port them, do not re-derive them.**

## Structure

- Section tag, then a frame (`.stage`): 1 px teal border, background a soft teal radial gradient (`radial-gradient(ellipse at 50% 40%, rgba(0,173,181,.12), transparent 65%)` over `#1c2128`), `overflow: hidden`, user-select and long-press menu disabled.
- The tag wording: "01 Banner" must be renamed (see cross-cutting open items in `CLAUDE.md`).
- Inside: the canvas and a hint in the bottom-left corner: a small pulsing gradient square (8 px, 1.8 s pulse) and the text "Press and hold to attract the pixels" (11 px, muted). The hint fades out (0.4 s) on the first press, and the pulse stops with reduced motion.
- Canvas height: `clamp(300px, 56vh, 520px)` on desktop and tablet. At 600 px and below: `max(160px, calc((100vw - 34px) * .5))`. `touch-action: pan-y`, cursor `crosshair`.
- Ship the density buttons (Low, Medium, High, Auto) and the pixel and FPS readout under the frame, with the label "Pixel density" (owner's decision, they stay on the page). Do not ship the "prototype control" caption or the interaction note.

## Engine

Own module in `src/pixel/` (`engine.ts`, `config.ts`, `logo.ts`), framework-free, small public API: create with a canvas and a config, then `setLogo(image)`, `resize()`, `pause()`, `resume()`, `destroy()`.

- Logo: a PNG with a transparent background, same origin as the page (e.g. `public/logo.png` referenced with a base-aware path). Only the alpha channel is read (transparent = no pixel). Draw it centred to an offscreen canvas, scaled to fit inside 80% of the banner width and 70% of its height with the aspect ratio kept. A grid cell is filled if its centre, or at least two of its four quarter points, fall on the logo (stops thin corners being dropped). If loading or pixel reading fails, show a visible fallback (for example the logo image or wordmark text) and keep the page usable. Opening the HTML from disk (`file://`) blocks pixel reading, so always test through the Vite dev server or `vite preview`.
- Particles: one per sampled point; the sampling step grows until the count fits the budget. Budgets: Low 1500, Medium 3500, High 7000. Auto starts at 3500 on desktop (1500 on phones), scaled up with the banner area (reference 800 x 400 px, capped at 2.5x) so a big banner does not get large pixels, and drops by 25% each time the average frame time stays above 24 ms. The sampling step grows in whole device pixels (so spacing and square size are uniform, no moire), which also makes the counts land close to the budget on high-DPR screens; at devicePixelRatio 1 the steps are whole CSS pixels, so the counts jump more.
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

Rejected in the wireframe, do not bring back: a large black hole sprite, accretion disc, trails, shockwave, a charging indicator, a 95% vanish threshold.

## Accessibility

The canvas gets an accessible name ("Interactive pixel logo. Press and hold to attract the pixels."). The hint text is real DOM text.

## Open

- [DECIDED] Logo file: `public/logo.svg` (owner's design: two chevrons around a grid of squares, 800 x 320, aspect 2.5). Only transparency is read, so the file must not contain a background rectangle; keep `width`, `height` and `viewBox`. The path is `site.banner.logoSrc` in `src/content/site.ts`; a PNG works too. Squares with opacity below 0.5 would be dropped by the alpha threshold (128), so keep logo shapes above that.
- [OPEN] The fallback you want if the logo fails to load.
- [OPEN] Starting particle budget on phones.
- The page `h1` is in the navbar (decided), not here. The logo image's alt text is not drawn as pixels: it only names the canvas for screen readers (`aria-label`) and, if the image fails to load, can be shown as plain text instead. [OPEN] what the fallback looks like.

## Done when

Behaviour matches the wireframe on mouse and touch, a real phone has been tried (hold, drag, release, page scroll), reduced motion shows the finished logo, and the banner pauses off screen.
