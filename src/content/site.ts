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
  /** PLACEHOLDER copy, replace with the real text. */
  about: {
    headline: 'Assembling software, piece by piece',
    whatIDo:
      'Placeholder: a short paragraph about what I build and the kind of problems I enjoy solving.',
    howIWork:
      'Placeholder: a short paragraph about how I approach a task, from first question to shipped result.',
    years: 5,
    yearsCaption: 'years building software',
    interests: ['Hobby one', 'Hobby two', 'Interest one', 'Interest two'],
    portraitAlt: 'Placeholder portrait photo',
  },
} as const;
