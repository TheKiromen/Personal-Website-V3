/** All real text, links and handles live here. */
const name = 'Dominik Kruczek';
const role = 'Software Engineer';

export const site = {
  /** Brand text next to the logo mark in the navbar, also drawn as pixels if the banner logo fails. */
  name,
  /** Role, read by screen readers as part of the page h1. */
  role,
  /** Browser tab title and search result description. */
  meta: {
    title: `${name} | ${role}`,
    description: `Hi, I'm ${name}, a software engineer. Here's my toolbox, how I tackle problems and how to get in touch.`,
  },
  banner: {
    /** Logo file in public/, loaded same-origin so its pixels can be read (SVG or PNG). */
    logoSrc: 'logo.svg',
    /** Accessible name of the banner canvas. */
    canvasLabel: 'Interactive pixel logo. Press and hold to attract the pixels.',
    /** Accessible name with reduced motion, where the logo cannot be pressed. */
    staticLabel: 'Pixel logo',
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
  /** The 404 page (404.html). */
  notFound: {
    title: "This page doesn't exist",
    text: 'The address may be mistyped, or the page has moved.',
    button: 'Back to the home page',
  },
  /** Turned into static HTML at build time (src/sections/skills-html.ts). */
  skills: {
    title: 'My toolbox',
    /**
     * Top to bottom. "main" are the daily drivers, shown first with the teal underline:
     * move a name from "other" to "main" to mark it.
     */
    layers: [
      {
        name: 'Services',
        sub: 'logic and APIs',
        main: ['C#', '.NET', 'EF Core'],
        other: [
          'ASP.NET',
          'Microsoft Orleans',
          '.NET Aspire',
          'OpenAPI',
          'OAuth 2.0',
          'Keycloak',
          'OpenFGA',
          'MCP',
        ],
      },
      {
        name: 'Messaging',
        sub: 'events and streams',
        main: ['Kafka'],
        other: ['RabbitMQ', 'Azure messaging', 'Apache Avro', 'Protobuf'],
      },
      {
        name: 'Data',
        sub: 'storage',
        main: ['PostgreSQL'],
        other: ['MongoDB', 'Azure Cosmos DB', 'Azure Blob Storage', 'Redis', 'SeweedFS'],
      },
      {
        name: 'Testing',
        sub: 'check it works',
        main: ['xUnit', 'NSubstitute'],
        other: ['NUnit', 'Moq', 'Testcontainers'],
      },
      {
        name: 'Delivery',
        sub: 'ship and run',
        main: ['Docker', 'GitHub Actions'],
        other: [
          'Azure',
          'Kubernetes',
          'Helm',
          'Terraform',
          'Flux',
          'Agentic coding',
          'Context engineering',
          'Agent workflows',
        ],
      },
      {
        name: 'Observability',
        sub: 'logs, traces, metrics',
        main: ['OpenTelemetry', 'Serilog'],
        other: ['Grafana', 'Loki', 'Tempo', 'Mimir'],
      },
    ],
    acrossTitle: 'Across every layer',
    across: [
      { title: 'Architecture', text: 'service boundaries and how the parts grow' },
      { title: 'Quality', text: 'behaviour-driven tests that prove it works' },
      { title: 'Planning', text: 'scoping work and breaking it down' },
      { title: 'Communication', text: 'clear updates, reviews and pairing' },
    ],
  },
  /** Turned into static HTML at build time (src/sections/process-html.ts). */
  process: {
    title: 'From problem to production',
    canvasLabel: 'Pixel logo that builds up as the stages advance',
    /** In order. The picture has one animation per stage (src/process/stages.ts). */
    stages: [
      {
        name: 'Understand',
        text: "I ask a lot of questions at the start. What people ask for and what they need aren't always the same thing.",
      },
      {
        name: 'Plan',
        text: "I work out how the pieces fit together and split the job into small steps. From there it's much easier to set priorities and realistic deadlines.",
      },
      {
        name: 'Build',
        text: "I build in small pieces and ask for reviews early, while things are still easy to change. I add logs and traces along the way, so I'm not left guessing when something breaks.",
      },
      {
        name: 'Test',
        text: "I write tests around behaviour, meaning what the system should do and not how it's built. That way I can change the inside without breaking them.",
      },
      {
        name: 'Ship',
        text: 'I release in small, automated steps that are easy to roll back. Then I watch how it behaves and fix what needs fixing.',
      },
    ],
  },
  /** Closing band and contact links. Turned into static HTML at build time (footer-html.ts). */
  footer: {
    title: 'Find me online',
    intro: 'Got a question or something to build? Email is the best way to reach me.',
    linkedin: { url: 'https://www.linkedin.com/in/dkrucze/', handle: 'linkedin.com/in/dkrucze' },
    github: { url: 'https://github.com/TheKiromen', handle: 'github.com/TheKiromen' },
    /**
     * The address in base64, so it is never in plain text in the repo or the HTML.
     * In a browser console: btoa('you@example.com')
     */
    emailBase64: 'ZGtydWN6ZUBnbWFpbC5jb20=',
    emailNoScript: 'Enable JavaScript to see the address',
  },
} as const;
