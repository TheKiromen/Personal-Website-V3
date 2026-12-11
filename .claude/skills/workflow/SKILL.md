---
name: workflow
description: Use at the start and end of every build piece (step) and for the final polish: how to run a step, verify it, record decisions and open items, hand over to the owner for git, and the final polish checklist (piece 9) (responsive pass, real-phone test, accessibility, performance, meta and SEO, final deploy).
---

# Workflow: how to run a piece, and the final polish (piece 9)

Read `CLAUDE.md` first. Work piece by piece, in the build order listed there.

## The loop for every piece

1. Read `CLAUDE.md`, the piece's skill, and the matching part of `reference/wireframe.html`. Restate the plan in a few lines before large changes.
2. Ask the owner about the piece's [OPEN] items before inventing anything. Do not guess content, links or copy; use clearly marked placeholders from `src/content/site.ts`.
3. Build it. Keep every tuning number and every piece of real text in config or `site.ts`, not scattered.
4. Verify: lint and `tsc` pass; run the dev server and the built output (`vite preview`); look at the page in a browser at about 320, 375, 768 and 1280 px; test keyboard and reduced motion for what the piece added. Say plainly what was and was not checked (nothing counts as verified on a real phone until the owner or a real device has tried it).
5. Record decisions where they belong: facts used by more than one area go in `CLAUDE.md`, facts about one area go in that area's skill, never both. Change the status tags ([OPEN] to [DECIDED]) when something is answered, and update the progress log in `CLAUDE.md`.
6. Git is the owner's job: do not run any git command (see the Git rule in `CLAUDE.md`). When the piece is done, tell the owner what changed and suggest a short commit message in text. Remind them not to commit secrets, build output or the real email address in plain text.
7. When a piece is done, offer a whole-page look with the `page-review` skill before moving on if the piece touched shared things (tokens, layout, buttons, nav, ids).

## Piece 9: Polish, accessibility and deploy

- Run the full responsive pass at about 320, 375, 768, 1024 and 1280 px, plus landscape phone and browser zoom. Fix any horizontal scroll or wrapping.
- Test on a real phone: banner hold and drag, vertical page scroll over the banner, banner height with browser bars, the Process rail at 375 px and 320 px, footer pressed state, copy button.
- Accessibility pass: keyboard-only walkthrough, focus order, headings (exactly one `h1`), landmarks, contrast, reduced motion for every animation, screen reader names for both canvases.
- Performance: bundle size, frame rate on a mid-range phone, no layout shift from canvases, images sized and lazy where appropriate.
- Meta and SEO: title, description, Open Graph and Twitter images, canonical URL `https://dkrucze.com/`, favicon set, `robots.txt` (allow all), no sitemap.
- Open Graph and Twitter card: agree the wording and share image with the owner, then check the link preview (for example by pasting it into LinkedIn's post inspector or a chat app). Check `theme-color` `#222831` on a real phone and adjust if needed.
- Ask the owner, before finalizing: (1) is the favicon still the right one, or should it change to match the final logo; (2) custom 404 page, yes or no; (3) licence for the public repo.
- Tidy `CLAUDE.md` and the skills for a public reader: remove stale open items and chatty notes, keep them accurate.
- Custom domain: `public/CNAME` with `dkrucze.com`, DNS at Porkbun (apex records from GitHub's current docs, `www` CNAME to `TheKiromen.github.io`), "Enforce HTTPS" in Pages settings, `www` must also work.
- Final deploy to GitHub Pages and a check of the live URL (custom domain if it is hooked up by then).
- Record in `CLAUDE.md` what was verified and what was not.
