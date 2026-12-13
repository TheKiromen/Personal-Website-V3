import { site } from '../content/site.ts';

/**
 * Markup of the 03 Skills section. Used by vite.config.ts at build time, so the
 * page holds static HTML and needs no script for it.
 */

interface Layer {
  readonly name: string;
  readonly sub: string;
  readonly main: readonly string[];
  readonly other: readonly string[];
}

const escape = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function layerHtml({ name, sub, main, other }: Layer): string {
  const chips = [
    ...main.map(
      (label) =>
        `<li class="chip chip--main">${escape(label)}<span class="visually-hidden"> (main skill)</span></li>`,
    ),
    ...other.map((label) => `<li class="chip">${escape(label)}</li>`),
  ];
  return `<div class="layer">
<div><h3 class="row-label">${escape(name)}</h3><p class="layer-sub">${escape(sub)}</p></div>
<ul class="chips">${chips.join('')}</ul>
</div>`;
}

export function skillsHtml(): string {
  const { title, layers, acrossTitle, across } = site.skills;
  const items = across.map(
    (item) =>
      `<li><b>${escape(item.title)}</b><span class="layer-sub">${escape(item.text)}</span></li>`,
  );
  return `<span class="tag">03 Skills</span>
<h2 class="section-title text-grad">${escape(title)}</h2>
<div class="stack">${layers.map(layerHtml).join('')}</div>
<div class="across">
<h3 class="across-label">${escape(acrossTitle)}</h3>
<ul>${items.join('')}</ul>
</div>`;
}
