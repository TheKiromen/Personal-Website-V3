---
name: banner-engine
description: Use when building or changing the 01 banner: the interactive pixel canvas, logo sampling from the SVG shapes, particles, press-and-hold attractor, vanish effect, touch handling, the hint, banner height or banner performance tuning. Covers build step 3 and src/pixel/.
---

# Banner: interactive pixel logo (step 3)

Read `CLAUDE.md` first (tokens, breakpoints, quality bar). What it is: a full-width framed canvas where pixels assemble into the real logo and react to press and hold.

Reference: `.hero`, `#px` and the first IIFE in `reference/wireframe.html`, plus "Banner behavior (agreed, keep)" and the phone tuning paragraph in `reference/CLAUDE.wireframe.md`. The wireframe's `step()` function holds the working numbers: **port them, do not re-derive them.**

## Structure

- Section tag, then a frame (`.stage`): 1 px teal border, background a soft teal radial gradient (`radial-gradient(ellipse at 50% 40%, rgba(0,173,181,.12), transparent 65%)` over `#1c2128`), `overflow: hidden`, user-select and long-press menu disabled.
- The section tag reads "01 Playground".
- Inside: the canvas and a hint in the bottom-left corner: a small pulsing gradient square (8 px, 1.8 s pulse) and the text "Press and hold to attract the pixels" (12 px, muted). The hint fades out (0.4 s) on the first press, and the pulse stops with reduced motion.
- Canvas height: `clamp(300px, 56vh, 520px)` on desktop and tablet. At 600 px and below: `max(160px, calc((100vw - 34px) * .5))`. `touch-action: pan-y`, cursor `crosshair`.
- The density buttons (Low, Medium, High, Auto, labelled "Pixel density") and the pixel and FPS readout sit under the frame [DECIDED, they stay on the page].
- Without JavaScript [DECIDED] the canvas, hint, readout and buttons are hidden and `logo.svg` is shown in the frame as a plain image, at the canvas height (`.banner-static`, both in `index.html` inside `<noscript>`).

## Engine

Own module in `src/pixel/` (`engine.ts`, `config.ts`, `shapes.ts`, `sampling.ts`, `logo.ts`), framework-free, small public API: create with a canvas and a config, then `setLogo(shapes)`, `resize()`, `pause()`, `resume()`, `destroy()`.

- Logo [DECIDED 2026-12-11, replaces reading the image's pixels]: the SVG is read as geometry, not as an image. `shapes.ts` fetches it (same origin, base-aware path), mounts it out of sight so the browser resolves every transform, and returns its `rect`s and `path`s in the SVG's own pixel units, plus the lattice the squares sit on (smallest spacing between squares in a row). Only fill geometry counts: colours, gradients, opacity, strokes and rounded corners are ignored. Rects must not be rotated. Other elements (circle, polygon, text, ...) are ignored with a console warning, and so is a rect covering 90% or more of the SVG (an exported background).
- Sampling (`sampling.ts`): the drawn logo (bounding box of its shapes, measured in `shapes.ts`; the SVG canvas has a 10% empty margin on each side) is fitted inside 80% of the banner width and 70% of its height and centred [DECIDED 2026-12-11, owner wanted the logo about 25% bigger; fitting the canvas instead left it at 64% / 56%]. Then its scale is nudged (at most `maxNudge`, 15%) so a whole number of grid cells (n) spans one lattice step, and the grid's cell centres sit on the square centres. Every rect becomes a kx x ky block centred on it, or a single pixel of the rect's own (smaller) size when it is under one cell. Paths fill the cells whose centre, or two of four quarter points, are inside them (exact `isPointInPath`, test points nudged 0.001 px towards the logo centre so edge ties break the same way on both sides).
- Pixel size and placement: every block and path pixel has the same size (whole device pixels, close to 78% of the step, at least 1 device pixel of gap), so spacing is even everywhere; never shrink block pixels per square (that made some squares look sparser). The size gets the parity that centres every grid cell exactly, so chevron pixels never move (moving them half a pixel towards the logo centre once closed the gap between the two rows either side of the middle). With an odd step, only pixels of even-width blocks (centred on cell edges) cannot be exact: each such block moves as a whole, half a device pixel towards the logo centre, so its inner spacing stays even and mirrored blocks move alike. A grid where no allowed size has the needed parity (only the tiniest steps) is skipped. Grids are tried from coarse to fine, stopping at the first one over budget.
- Checked on 2026-12-11 over widths 320 to 3000 px, devicePixelRatio 1 to 2 and Low, Medium, High (372 cases): no non-square or inconsistent squares, no smaller pixels inside blocks, every gap between neighbouring pixels (horizontal and vertical) the same, exactly mirror symmetric both ways, never over budget. Re-run such a sweep after any sampling change, and include the even-gap check. Without a lattice (no squares in a row) the grid is centred on the logo and nothing is nudged.
- Fallback: if the SVG cannot be fetched or read, the name (`site.name`) is drawn as text on an offscreen canvas and sampled on a plain grid (alpha threshold 128). Always test through the Vite dev server or `vite preview` (fetch does not work from `file://`).
- Particles: one per sampled point, each with its own size; the grid gets coarser until the count fits the budget. Budgets: Low 1500, Medium 3500, High 7000. Auto starts at 3500 on desktop (1500 on phones), scaled up with the banner area (reference 800 x 400 px, capped at 2.5x) so a big banner does not get large pixels, and drops by 25% each time the average frame time stays above 40 ms, which is under 25 fps [DECIDED, replaces the wireframe's 24 ms: a browser capped at 30 fps was losing most of its pixels]. The pixel count depends only on n, so it comes in fixed steps (174, 428, 692, 1084, 1522, 2044, 3364, 5184, 6146, 7276, ...), whatever the screen size. Measured (banner 504 px tall): 1040 px at ratio 1 gives 1084, 3364, 5184 for Low, Medium, High; 1440 px at ratio 1 gives 1084, 3364, 6146; 1440 px at ratio 2 gives 1084, 3364, 6146. Because each density picks a different n, the logo size changes a little between densities (at 1040 px: 80%, 71%, 88% of the width). [OPEN] On a 375 px phone (canvas 342 x 171, ratio 2) every density gives 1084, because the minimum step of 2 CSS px leaves no finer symmetric grid; decide with the owner whether that matters. On that phone the hint text sits only 4 px below the lowest logo pixels (no overlap; the hint fades on the first press).
- Colour: 16 gradient buckets from teal to green, left to right across the logo, using the window of the page gradient at 15% to 70% (more blue than the buttons). Draw batched by colour bucket.
- Assembly on load: pixels start scattered outside the banner and assemble in a fixed 2000 ms regardless of load time or frame rate.
- Attractor (press and hold with mouse or touch): radius `R = max(88, min(187, min(W,H) * 0.33))` on desktop and tablet. On phones (600 px and below): `R = max(44, 0.15 * W)`, spin speed scaled with the radius (`sc = R / 112`, `spin = 0.8`), pull `pullK = 0.15`, release at `2.8 * R`. Desktop release distance is `2.16 * R` and pull gain `0.12`. Pixels within `1.1 * R` are caught. The attractor only changes velocity, never position, so moving it makes pixels lag and curve, never follow rigidly.
- Caught pixels spiral inward and speed up near the centre, then circle on individual inner rings (10% to 55% of R). They are never swallowed by normal holding. Pixels outside reach do not move (no stretch zone).
- Release: caught pixels get a small outward burst, then glide home with eased speed and snap into place under 2.5 px. No oscillation or overshoot, ever.
- Vanish: if every pixel is caught and held for 1 second, they shrink and spiral into the pointer with a small black glint (about 17 px radius, closing thin ring) that fades about 0.35 s after the last pixel. Releasing reassembles them as on load.
- Touch: after a still press of about 200 ms, `touchmove` default is prevented so dragging in any direction steers the attractor; before that, vertical swipes scroll the page. Disable text selection and the long-press menu on the banner.
- Performance: typed arrays, no per-frame allocation, one canvas, `devicePixelRatio` capped at 2. Pause with an `IntersectionObserver` when the banner is off screen and on `visibilitychange`.
- Frame time: the physics replaces a gap over 100 ms with one normal step. The measured frame rate (readout and Auto) ignores a single long gap but counts a run of them, so very slow devices are not reported as 60 fps.
- Reduced motion: draw the finished logo once and add no motion. Pressing does nothing then, so the hint is hidden, the cursor stays normal and the canvas is named `site.banner.staticLabel`.
- Keep every tuning number in one named, commented config object.

Rejected in the wireframe, do not bring back: a large black hole sprite, accretion disc, trails, shockwave, a charging indicator, a 95% vanish threshold.

## Accessibility

The canvas gets an accessible name ("Interactive pixel logo. Press and hold to attract the pixels."). The hint text is real DOM text.

## Open

- [DECIDED] Logo file: `public/logo.svg` (owner's design: two chevrons around a grid of squares, 800 x 320, aspect 2.5). It must be an SVG built from plain `path`s and `rect`s with explicit `width`, `height` and `viewBox`, and no background rectangle. A PNG does not work. The path is `site.banner.logoSrc` in `src/content/site.ts`.
- [OPEN] The fallback if the logo fails to load (currently the name drawn as pixels).
- [OPEN] Starting particle budget on phones.

## Done when

Behaviour matches the wireframe on mouse and touch, a real phone has been tried (hold, drag, release, page scroll), reduced motion shows the finished logo, and the banner pauses off screen.
