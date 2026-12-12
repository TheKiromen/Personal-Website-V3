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
  about: {
    headline: 'Assembling software, piece by piece',
    whatIDo:
      "I mostly work on backend systems and software architecture, with a bit of DevOps. Sometimes I'm the one talking to clients and turning their needs into requirements we can actually build.",
    howIWork:
      "I look at how the pieces fit together before changing one. I ask questions, share my thinking early and pick what fits the job over what's fashionable. Once a problem is mine, I see it through.",
    /** The only place to edit the figure: the page and the count-up both read it. Shown as "4+". */
    years: 4,
    yearsCaption: 'years building software',
    interests: [
      'Cooking',
      'Fantasy books',
      '3D printing',
      'Games',
      'Engineering',
      'Popular science',
    ],
    /** PLACEHOLDER, replace together with src/assets/portrait.png. */
    portraitAlt: 'Placeholder silhouette for a full-body portrait of Dominik Kruczek',
  },
  /** Turned into static HTML at build time (src/sections/skills-html.ts). */
  skills: {
    title: 'From screen to server',
    /** Top to bottom. "main" are the daily drivers, shown first with the teal underline. */
    /** PLACEHOLDER chip names. */
    layers: [
      {
        name: 'Interface',
        sub: 'what people see',
        main: ['Language', 'Framework'],
        other: ['Styling'],
      },
      {
        name: 'Services',
        sub: 'logic and APIs',
        main: ['Language'],
        other: ['Framework', 'API style'],
      },
      { name: 'Data', sub: 'storage', main: ['Database'], other: ['Cache'] },
      { name: 'Delivery', sub: 'ship and run', main: [], other: ['Cloud', 'CI / CD', 'Testing'] },
    ],
    acrossTitle: 'Across every layer',
    /** PLACEHOLDER items and descriptions, from the wireframe. */
    across: [
      { title: 'Planning', text: 'scoping work and breaking it down' },
      { title: 'Architecture', text: 'how the parts fit and grow' },
      { title: 'Design', text: 'interfaces people understand' },
      { title: 'Communication', text: 'reviews, docs and clear updates' },
    ],
  },
} as const;
