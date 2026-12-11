/** All real text, links and handles live here. */
export const site = {
  /** Brand text next to the logo mark in the navbar, also drawn as pixels if the banner logo fails. */
  name: 'Dominik Kruczek',
  /** Role, read by screen readers as part of the page h1. */
  role: 'Software Engineer',
  banner: {
    /** Logo file in public/, loaded same-origin so its pixels can be read (SVG or PNG). */
    logoSrc: 'logo.svg',
    /** Accessible name of the banner canvas. */
    canvasLabel: 'Interactive pixel logo. Press and hold to attract the pixels.',
    hint: 'Press and hold to attract the pixels',
  },
} as const;
