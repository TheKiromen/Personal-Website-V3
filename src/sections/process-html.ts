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
  return `<span class="tag">04 Process</span>
<h2 class="section-title text-grad">${escape(title)}</h2>
<ol class="process-fallback">${list.join('')}</ol>
<div class="process" hidden>
<canvas class="process-canvas" role="img" aria-label="${escape(canvasLabel)}"></canvas>
<div class="process-rail">
<div class="process-wash"></div><div class="process-track"></div><div class="process-fill"></div><div class="process-pointer"></div>
${tabs.join('')}
</div>
<div class="process-card" aria-live="polite">
<div class="process-stage">
<div class="process-caption"></div>
<h3 class="process-title"><span class="process-number"></span> · <span class="process-heading"></span></h3>
<p class="process-text"></p>
</div>
</div>
</div>`;
}
