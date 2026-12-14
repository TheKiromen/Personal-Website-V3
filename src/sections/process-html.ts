import { site } from '../content/site.ts';

/**
 * Markup of the 04 Process section. Used by vite.config.ts at build time. Without JS the page
 * shows the plain list of stages; initProcess swaps it for the picture, rail and card.
 */

const escape = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function processHtml(): string {
  const { title, canvasLabel, stages } = site.process;
  const list = stages.map(
    ({ name, text }) => `<li><h3>${escape(name)}</h3><p>${escape(text)}</p></li>`,
  );
  const tabs = stages.map(
    ({ name }, i) =>
      `<button type="button"><small>${i + 1}</small><span class="process-name">${escape(name)}</span></button>`,
  );
  // Hidden copies of every stage hold the card at the height of the longest one
  const ghosts = stages.map(
    ({ name, text }, i) =>
      `<div class="process-stage process-ghost" aria-hidden="true"><p class="process-title">${i + 1} · ${escape(name)}</p><p class="process-text">${escape(text)}</p></div>`,
  );
  return `<span class="tag">04 Process</span>
<h2 class="section-title text-grad">${escape(title)}</h2>
<ol class="process-fallback">${list.join('')}</ol>
<div class="process" hidden>
<div class="process-view">
<canvas class="process-canvas" role="img" aria-label="${escape(canvasLabel)}"></canvas>
<div class="process-rail">
<div class="process-wash"></div><div class="process-track"></div><div class="process-fill"></div><div class="process-pointer"></div>
${tabs.join('')}
</div>
</div>
<div class="process-card" aria-live="polite">
<div class="process-stage">
<h3 class="process-title"><span class="process-number"></span> · <span class="process-heading"></span></h3>
<p class="process-text"></p>
</div>
${ghosts.join('')}
</div>
</div>`;
}
