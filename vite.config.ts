import { defineConfig } from 'vite';
import { fillPage } from './src/sections/page-html.ts';
import { skillsHtml } from './src/sections/skills-html.ts';
import { processHtml } from './src/sections/process-html.ts';
import { footerHtml } from './src/sections/footer-html.ts';
import { pixels404 } from './src/sections/notfound-html.ts';

// Project site at https://thekiromen.github.io/Personal-Website-V3/.
// Switch to '/' when the custom domain (public/CNAME) goes live.
export default defineConfig({
  base: '/Personal-Website-V3/',
  // Two real pages, so unknown addresses are not answered with index.html (as on GitHub Pages)
  appType: 'mpa',
  build: { rolldownOptions: { input: ['index.html', '404.html'] } },
  plugins: [
    {
      // Puts content values into the static HTML, so it is right without JS too
      name: 'site-content',
      transformIndexHtml: (html) =>
        fillPage(html)
          .replace('<!-- skills -->', skillsHtml)
          .replace('<!-- process -->', processHtml)
          .replace('<!-- footer -->', footerHtml)
          .replace('<!-- pixels-404 -->', pixels404),
    },
  ],
});
