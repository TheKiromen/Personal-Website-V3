# Pixel Portfolio: wireframe notes

Reference only: this file sits next to `wireframe.html` in `reference/`. The project's working instructions are in the root `CLAUDE.md`.

This is a personal single-page portfolio site for a software developer. The wireframe is one self-contained file, `wireframe.html`. It is a working prototype of the banner and a placeholder layout for everything else. Real implementation comes later (see the root `CLAUDE.md`).

## Where it lives

- Source of truth: `wireframe.html` (single file, inline CSS and JS, no dependencies).
- Published copy: https://claude.ai/artifact/GMnkJuVAvvawEf95HxSb26 (private, owner only). Slug `7c6025d0-184d-4c73-95c9-2fcd6f822a5f`.
- To update the published page: call `get_artifact` for the live version id, then `publish_files` with that slug, `base_version`, and `wireframe.html` as `index.html`. Do not create a second artifact.
- The artifact host adds a wrapper stylesheet and prints a harmless warning about it. Ignore it.

## How to work on it

- The user iterates in small steps and judges by feel. Make the change, check it, publish, then say briefly what changed and what is untested.
- Check script syntax before publishing, for example by extracting the `<script>` body and loading it with `new Function(...)` in node.
- For motion changes, simulate first: pull the `step()` code out into a node script with typed arrays and a stub canvas, run a few hundred frames, and print distances and speeds. This caught several bugs.
- Nothing here has been verified on a real phone. Say so rather than claiming mobile works.
- The artifact host may block `mailto:` links. Keep the visible address and the copy icon button as a fallback.

## Status: wireframing is complete

The wireframe is fully approved: every section, including section 4 (Process), is finished. The other open work is the implementation (see the root `CLAUDE.md`) and the open items at the end of this file.

## Finished sections (do not change)

Wireframing is done for these. Do not change them unless the user specifically asks.

- Top ribbon (the sticky nav): logo mark and the About, Skills, Process and Contact buttons, including their hover styles. "Process" (links to `#how`) was chosen over "How I work", which wrapped Contact onto a second row at 375 px. Below 340 px the nav buttons get smaller padding and font so all four stay on one row at 320 px (emulated; 360 px and up needed no change).
- The whole banner section (01 Banner): pixel canvas, behavior, hint, readout, density control and note.
- The whole About section (02 About): 9:16 portrait, labelled rows, "Contact links" button including its hover style, and note.
- The whole Skills section (03 Skills): layered stack, main-skill underline style, layer hover, "Across every layer" block and note.
- The whole Process section (04 Process): the pixel picture with its five stage animations, the tab rail, the stage card and the note. Fully done, see "Section 4 Process: final decisions" below for what was chosen.
- The whole footer (`<footer id="links">`): intro, signature, link rows, copy icon, row-end icons (icon, then arrow), hover and touch effects, and note. The former section 4 (04 Links) and the old footer were combined into this.

Phone tuning of the banner, made on request and approved as perfect (keep exactly as is): at 600 px viewport width and below the canvas height is about half its width (minimum 160 px) instead of the `clamp`, and the attractor radius is `max(44, 0.15 * W)` instead of the 88 px minimum. Tablet and desktop are unchanged. The attractor on phones also scales its spin speed with the smaller radius and a further 20% slower (`sc = R / 112`, `spin = 0.8`), pulls about 50% firmer (`pullK` 0.15) and lets pixels go at 2.8 x R instead of 1.8 x R. Tablet and desktop were later made to hold pixels about 20% longer on request: release distance 2.16 x R (was 1.8 x R) and pull gain 0.12 (was 0.1). Everything else there is unchanged.

Later touch-ups made on request (keep): both Contact buttons (nav and "Contact links") have no border, and the nav one keeps the same height as About and Skills; density buttons hover like About and Skills; the footer copyright shows the current year, set by script.

## Section 4 Process: final decisions

Section 4 (`#how`) was refined step by step with the user and is now FULLY DONE: do not change it unless the user specifically asks. Decisions, all described in "Page structure" item 5 and "Fixed design inputs":

- Section label renamed from "04 How I work" to "04 Process" to match the nav button (the heading "From problem to production" is unchanged).
- Picture: 44 x 20 pixel grid with the `</>` logo drawn cell by cell (18 rows by 42 columns, one empty cell of padding on every side): brackets at 45 degrees with a flat two-row tip, slash stepping one cell every two rows, 4-cell strokes, gaps of 3. Chosen as "G1" after comparing many shapes (odd/even rows, strokes, lean). Stand-in until the final logo.
- Rail attached to the picture in one frame; tabs, expanding current tab at 800 px and below, tab colours, no leading zeros, plain-weight names.
- Gradient bar uncovered with an animation; pointer and wash follow the current tab.
- Stage card: vertical gradient line, "STAGE n OF 5" caption, teal number in the title, no "Avoid" line.
- Page gradient changed to the weighted one (see Fixed design inputs). It also changed finished sections as approved touch-ups: both Contact buttons and the banner logo now show only a window of the gradient (buttons 30% to 85%, banner logo 15% to 70%).
- Picture is now drawn on a canvas (was a grid of DOM cells) with the chosen "Flow C" effects, 1B scan beam, 2 plan (cells tinted in their final gradient colour with matching outlines, drawn row by row, 20% faster than first drafted), 3C pop in (seven red bug spots stay: six 2 x 2 blocks, two of them on the right bracket, plus one single cell low on the slash), 4C squash the bug (red, wobble, new pixel with green ring), 5A diagonal shine then glow. Each stage animates on click and draws over the finished earlier ones. Needs tweaking. The demo files were deleted.
- Wash behind the current tab is now the bar's gradient slice fading upward; footer hover pixels use teal, green and cyan, each row with its own arrangement.
- Bug spots (Build and Test): seven red spots: the original four 2 x 2 blocks, two more 2 x 2 blocks on the right bracket and one single cell low on the slash (4th row from the bottom of the logo). Chosen as layout "A" plus the single cell.
- Not part of the wireframe, left for the implementation: the final logo, real stage texts, and a check on a real phone and tablet.

## Fixed design inputs

- Font: `font-family: Verdana, sans-serif`.
- Colors: `--primary #222831`, `--secondary #393E46`, `--text #EEEEEE`, `--detail #00ADB5` (main accent), `--highlight #00f4ff`. Gradients and extra accents combine `--detail` with `rgb(0,200,0)`; `--detail` stays primary.
- Gradient (final, chosen as "C" from eight proposals): teal `#00ADB5` to green `rgb(0,200,0)` with the colour midpoint moved to 65% (CSS `linear-gradient(90deg, #00ADB5 0%, 65%, rgb(0,200,0) 100%)`, 180deg for vertical), so teal and green look about equally present although green is more intense. The section 4 bar and card line use it in full. `--grad` (both Contact buttons, the banner hint square) uses only the middle part of it (30% to 85% of the curve) and the banner logo a window further left, with more blue (15% to 70%); the saturated ends lie outside the element so the colour change is gentler and the transition itself is what you see. The pixel pictures use the same curve in JS: section 4 `U(t) = t^(ln 0.5 / ln 0.65)` and the banner logo in 16 colour steps (was 4). The nav and footer logo marks and strips are fixed two-colour patterns and were left alone.
- Feel: sleek and elegant, themed around interactive pixels where it makes sense. One dark theme only, by design.
- Must work on mobile.

## Page structure (current)

1. Sticky nav: logo mark, About, Skills, Process (scrolls to section 4, Process), Contact (scrolls to the links section).
2. Banner: interactive pixel canvas. A small density control (Low, Medium, High, Auto) sits under it. It is prototype-only and must not ship.
3. About: tall 9:16 portrait placeholder (full-body photo) beside a text column spread over the photo's full height: headline, then ruled rows with a label on the left ("What I do", "How I work", "Experience" with the "years building software" figure, "Off the keyboard" with hobby and interest chips), then a "Contact links" button that smooth-scrolls to section 4 and shares the nav Contact button's styling. Rows stack label over content on narrow phones. Removed on request: "projects shipped" and "current focus area" stats, and a tiled layout variant.
4. Skills: "From screen to server" stack of four layers (Interface, Services, Data, Delivery) with chips; main skills have a quiet teal edge and underline (not a gradient fill, which looked like the Contact button). Below it, an "Across every layer" block for planning, architecture, design and communication. Removed on request: the green corner pixel and cards under the stack.
5. Process (`#how`, labelled "04 Process" (formerly "04 How I work"), added after the Skills section, final): "From problem to production". Layout: full-width 44 x 20 pixel grid (see the picture decision in "In progress") showing a `</>` stand-in shape on top, then, attached to the picture inside one frame, a rail of five equal tabs (Understand, Plan, Build, Test, Ship) that is the picture's bottom edge: one bar carries a single teal-to-green gradient stretched over the full width (the page gradient, see Fixed design inputs) and is uncovered with an animation up to the end of the current stage (a version where the gradient squeezed into the bar was compared and dropped), a pointer slides under the current tab and a soft wash glides behind its label (chosen as "C3" from six proposals, edge-to-edge variants dropped); on tablets and phones (800 px and below, one layout, no in-between stacked layout) the current tab grows to 2.2 times the width and shows its name while the other four shrink to a number (numbers never have a leading zero, also in the card title on every screen size) (chosen from three drafts: big numbers only, expanding tab, two rows), and the bar, pointer and wash follow those widths; tab colours: upcoming grey, passed teal number with white name, current bright cyan (`--highlight`) number and name with the wash (names are plain weight everywhere: bold Verdana looked stretched sideways and would clip at 320 px; the numbers stay bold), and the number in the card title is teal; then the card (fades in on change): a vertical line on its left in the page gradient, a small spaced caption "STAGE n OF 5", the title "n · Name" (teal number) and the description. The "what I avoid" line was dropped; the card style was chosen as "3" from six drafts. The same rail is used on phones (checked in the emulated browser at 375 and 320 px: label font shrinks at 480 px and 360 px and everything fits on one line, no horizontal scroll). If it ever fails on a real phone, fall back to a vertical rail there. Layout chosen by combining "hero logo + tabs" and "stage rail" from six drafts. Each stage adds to the picture: outline, cell layout, teal-to-green fill with four wrong cells, flash and fix, then full gradient with glow. Going back removes what a stage added. All text is placeholder. The picture would become the final logo. Chosen from five drafts (scroll pipeline, build the logo, board path, accordion with bar, slider); the others and the Stack explorer and Career scrubber ideas were dropped. All classes are prefixed `hw-`. Linked from the nav as "Process". Not checked on a real phone.
6. Footer, which is also the links section (`<footer id="links">`, no numbered label): "Find me online" intro and signature (logo mark, pixel strip, copyright) on the left, link rows on the right in this order: LinkedIn, GitHub, Email. On narrow screens: intro, rows, signature. The Email row is fully clickable as `mailto:` and has a small copy icon button right after the address (a check mark confirms). Each row ends with an icon and arrow: a link icon for LinkedIn and GitHub, an envelope for Email. The arrow grows to 2x when its row is highlighted and the icon slides left to make room. Hover (mouse): the row, 72 px short at rest, stretches to full width while loose pixels gather into its end. Touch: rows full width, pixels show only while pressed. Two columns collapse below 900 px. Removed on request: the dotted pixel corner on hover (it obscured content), and the footer columns with phone, CV and repeated links.

Considered and dropped: a hidden-pixel hunt, a setup/desk section, a "This or that" quiz, and a "Do not press" button that ran away and made the page fall apart (built, then removed on request).

Removed on request, do not bring back: Work/projects cards, Experience timeline, pixel-engine notes block, a separate call-to-action band, the headline and buttons box under the banner, a CV tile.

## Banner behavior (agreed, keep)

Logo: stand-in text `</DEV>` in bold Verdana, centered, no subtitle. The final logo is read from an image.

Logo loading and sampling (built in the wireframe, untested with a real file)
- Source is `logo.png` next to the HTML file (`LOGO_SRC`). Use a PNG with a transparent background. Only the alpha channel is read: transparent means no pixel, anything visible means a pixel. The image's own colors are ignored; particles take the teal-to-green buckets left to right.
- The image is drawn to an offscreen canvas, centered and scaled to fit inside 80% of the banner width and 70% of its height, aspect ratio kept (`LOGO_FIT`). Sampling is the same grid as before.
- A grid cell is filled when its center, or at least two of its four quarter points, fall on the logo. This stops thin corners being dropped by grid alignment (this fixed a missing pixel on the E).
- If the file is missing, fails to load, or the browser blocks reading its pixels, the text stand-in is used. When the image loads, the banner rebuilds and the pixels reassemble into it.
- Same-origin rule: reading pixels works when the page and the image come from the same origin, as on GitHub Pages with the PNG beside the page. It does not work when the HTML is opened straight from disk (`file://`), so the text fallback shows there, including in the Claude preview pane. To preview a real PNG, serve the folder over http (for example `python -m http.server`) or use the Vite dev server. A logo on another domain would need CORS headers, so keep it in the same folder.

Particles
- Sampled from the logo on a grid. The step grows until the count fits the budget (about 1.5k, 3.5k, 7k). Auto lowers the budget by 25% if the average frame time stays above 24 ms.
- Four color buckets from teal to green, left to right across the logo.
- Start scattered outside the banner and assemble on load.
- Loop pauses when the banner is off screen or the tab is hidden. With reduced motion, the finished logo is shown and nothing animates.

Attractor (press and hold with mouse or touch)
- Radius `R = max(88, min(187, min(W,H) * 0.33))`. Pixels within `1.1 * R` of the pointer are caught. A caught pixel is let go beyond `1.8 * R`.
- The attractor only changes velocity, never position. Moving it must not drag pixels along rigidly; they lag, curve and catch up.
- Caught pixels spiral inward and speed up the closer they get, then circle on their own inner ring (10% to 55% of R). They are never swallowed by normal holding.
- The pull is gentle at the edge and about twice as strong a third of the way in.
- No stretch or tether zone outside the radius. Pixels outside reach do not move.
- Release: caught pixels get a small outward burst, then glide home with eased speed and snap into place under 2.5 px. No oscillation or overshoot, ever.

Vanish effect
- If every pixel is caught and held for 1 second, they spiral into the pointer, shrinking as they go.
- A small black glint (about 17 px radius) with a closing thin ring shows where they go. It fades out about 0.35 s after the last pixel, then nothing is drawn even if the user keeps holding.
- On release they scatter and reassemble exactly as on page load.
- Rejected: a large black hole sprite, accretion disc, trails, shockwave, a charging indicator, and a 95% threshold.

Touch
- The canvas uses `touch-action: pan-y`. Horizontal drags steer the attractor at once. Vertical swipes scroll the page.
- After a still press of about 200 ms, `touchmove` default is prevented, so dragging in any direction steers the attractor instead of scrolling.
- Text selection and the long-press menu are disabled on the banner.

## Open items

- All text, stats, tags and handles are placeholders.
- Described in notes but not built: portrait resolving from pixel noise on scroll, the years figure counting up. Removed on request: footer pixels drifting toward the cursor.
- Real logo image, portrait and copy are still to come.
- Final check on a real phone, especially the vertical-drag-after-hold behavior and banner height.

## Privacy

Keep the user's name, email and other personal details out of the files and out of requests to outside services unless they ask for them.
