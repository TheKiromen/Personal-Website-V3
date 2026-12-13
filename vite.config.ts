import { defineConfig } from 'vite';
import { site } from './src/content/site.ts';
import { skillsHtml } from './src/sections/skills-html.ts';
import { processHtml } from './src/sections/process-html.ts';
import { footerHtml } from './src/sections/footer-html.ts';

// Project site at https://thekiromen.github.io/Personal-Website-V3/.
// Switch to '/' when the custom domain (public/CNAME) goes live.
export default defineConfig({
  base: '/Personal-Website-V3/',
  plugins: [
    {
      // Puts content values into the static HTML, so it is right without JS too
      name: 'site-content',
      transformIndexHtml: (html) =>
        html
          .replaceAll('%ABOUT_YEARS%', String(site.about.years))
          .replace('<!-- skills -->', skillsHtml)
          .replace('<!-- process -->', processHtml)
          .replace('<!-- footer -->', footerHtml),
    },
  ],
});
