import { site } from '../content/site.ts';

/**
 * Markup of the footer, which is also the contact section. Used by vite.config.ts at build time.
 * The email address is not in this markup; initFooter puts it in (see site.ts).
 */

const escape = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const icon = (d: string, className: string): string =>
  `<svg class="${className}" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;

const ICONS = {
  linkedin:
    'M0 1.15C0 .51.53 0 1.18 0h13.65C15.47 0 16 .51 16 1.15v13.7c0 .64-.53 1.15-1.18 1.15H1.18C.53 16 0 15.49 0 14.85V1.15zm4.94 12.24V6.17h-2.4v7.22h2.4zm-1.2-8.21c.84 0 1.36-.55 1.36-1.25-.02-.71-.52-1.25-1.34-1.25s-1.36.54-1.36 1.25c0 .7.52 1.25 1.33 1.25h.01zm4.91 8.21V9.36c0-.22.02-.43.08-.59.17-.43.57-.88 1.23-.88.87 0 1.22.66 1.22 1.64v3.86h2.4V9.25c0-2.22-1.18-3.25-2.76-3.25-1.27 0-1.85.7-2.17 1.19v.03h-.01l.01-.03V6.17h-2.4c.03.68 0 7.22 0 7.22h2.4z',
  github:
    'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z',
  mail: 'M1 3h14v10H1zm1.8 1L8 8.2 13.2 4zM2 4.7V12h12V4.7L8 9.5z',
  link: 'M6.5 9.5l3-3 M7.5 4.5l1.5-1.5a2.8 2.8 0 0 1 4 4l-1.5 1.5 M8.5 11.5L7 13a2.8 2.8 0 0 1-4-4l1.5-1.5',
  envelope: 'M2 3.5h12v9H2z M2 4l6 5 6-5',
  copy: 'M5.5 5.5h8v8h-8z M10.5 2.5h-8v8',
  check: 'M3 8.5l3.5 3.5L13 4.5',
};

/** Loose pixels at a row's end: offset from their gathered place and colour. Each row differs. */
type Pixel = [x: number, y: number, colour: 't' | 'g' | 'c'];

const PIXELS: Record<'linkedin' | 'github' | 'email', Pixel[]> = {
  linkedin: [
    [-34, 6, 't'],
    [-58, -3, 'g'],
    [-16, 4, 'c'],
    [-47, 8, 't'],
    [-25, -7, 'g'],
    [-60, 2, 't'],
    [-10, -4, 'c'],
    [-40, -8, 'g'],
  ],
  github: [
    [-52, -5, 'g'],
    [-20, 7, 'c'],
    [-44, 3, 't'],
    [-12, -8, 'g'],
    [-62, 6, 't'],
    [-30, -2, 'c'],
    [-38, 8, 'g'],
    [-22, -6, 't'],
  ],
  email: [
    [-18, -7, 'c'],
    [-46, 5, 't'],
    [-60, -4, 'g'],
    [-28, 8, 't'],
    [-8, -3, 'c'],
    [-54, 7, 'g'],
    [-36, -8, 't'],
    [-14, 3, 'g'],
  ],
};

const COLOURS = { t: 'var(--detail)', g: 'var(--green)', c: 'var(--highlight)' };

const pixels = (row: keyof typeof PIXELS): string =>
  `<span class="gather" aria-hidden="true">${PIXELS[row]
    .map(([x, y, c]) => `<i style="--x:${x}px;--y:${y}px;background:${COLOURS[c]}"></i>`)
    .join('')}</span>`;

const marker = (d: string): string =>
  `<span class="go" aria-hidden="true">${icon(d, 'stroke-icon')}<span class="arr">→</span></span>`;

function linkRow(
  row: 'linkedin' | 'github',
  label: string,
  { url, handle }: { url: string; handle: string },
): string {
  return `<div class="slot">
<a class="tile" href="${escape(url)}" target="_blank" rel="noopener noreferrer">
<span class="glyph">${icon(ICONS[row], 'fill-icon')}</span>
<span class="txt"><span class="label">${label}</span><span class="handle">${escape(handle).replaceAll('/', '/<wbr>')}</span><span class="visually-hidden"> (opens in a new tab)</span></span>
${marker(ICONS.link)}
</a>
${pixels(row)}
</div>`;
}

export function footerHtml(): string {
  const { title, intro, linkedin, github, emailNoScript } = site.footer;
  const year = new Date().getFullYear();
  return `<div class="wrap">
<div class="close">
<div class="close-intro">
<h2 class="section-title text-grad">${escape(title)}</h2>
<p>${escape(intro)}</p>
</div>
<div class="tiles">
${linkRow('linkedin', 'LinkedIn', linkedin)}
${linkRow('github', 'GitHub', github)}
<div class="slot">
<div class="tile">
<span class="glyph">${icon(ICONS.mail, 'fill-icon')}</span>
<span class="txt"><span class="label">Email</span><span class="mailline">
<span class="handle" data-mail>${escape(emailNoScript)}</span>
<button class="copy-btn" type="button" aria-label="Copy email address" title="Copy address" hidden>${icon(ICONS.copy, 'stroke-icon cp')}${icon(ICONS.check, 'stroke-icon ok')}</button>
</span></span>
${marker(ICONS.envelope)}
</div>
${pixels('email')}
</div>
</div>
<div class="sign">
<a class="sign-logo" href="#top" tabindex="-1" aria-hidden="true"><img class="brand-logo" src="logo.svg" alt="" width="75" height="30" /></a>
<div class="sign-text">
<a class="sign-name" href="#top"><b>${escape(site.name)}</b><span class="sign-sep" aria-hidden="true">|</span><span class="sign-role">${escape(site.role)}</span></a>
<div class="strip" aria-hidden="true">${'<span></span>'.repeat(20)}</div>
<small>© <span data-year>${year}</span> ${escape(site.name)}</small>
</div>
</div>
</div>
</div>`;
}
