/** 04 Process: connects the stage tabs to the picture, the rail decorations and the card. */
import { site } from '../content/site';
import { createPicture } from '../process/renderer';
import { matches, onMediaChange } from '../util/media';

/** How much wider the current tab is at 800 px and below; matches flex-grow in process.css. */
const NARROW_GROW = 2.2;

export function initProcess(): void {
  const root = document.querySelector<HTMLElement>('.process');
  if (!root || !('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;

  const find = <T extends HTMLElement>(selector: string): T => root.querySelector<T>(selector)!;
  const picture = createPicture(find<HTMLCanvasElement>('canvas'));
  if (!picture) return;

  const fill = find('.process-fill');
  const pointer = find('.process-pointer');
  const wash = find('.process-wash');
  const caption = find('.process-caption');
  const number = find('.process-number');
  const heading = find('.process-heading');
  const text = find('.process-text');
  const card = find('.process-stage');
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('.process-rail button')];
  const { stages } = site.process;
  let current = 0;

  const show = (index: number): void => {
    current = index;

    // Equal tabs, except on narrow screens where the current one is wider
    const grow = matches('narrow') ? NARROW_GROW : 1;
    const total = tabs.length - 1 + grow;
    const share = (value: number): string => `${(value / total) * 100}%`;
    fill.style.clipPath = `inset(0 ${share(total - index - grow)} 0 0)`;
    pointer.style.left = share(index + grow / 2);
    wash.style.left = share(index);
    wash.style.width = share(grow);
    // The wash shows the slice of the bar gradient that lies under the current tab
    wash.style.backgroundSize = `${(total / grow) * 100}% 100%`;
    wash.style.backgroundPosition = `${(index / (total - grow)) * 100}% 0`;

    tabs.forEach((tab, i) => {
      tab.classList.toggle('is-current', i === index);
      tab.classList.toggle('is-past', i < index);
      if (i === index) tab.setAttribute('aria-current', 'step');
      else tab.removeAttribute('aria-current');
    });

    const stage = stages[index]!;
    caption.textContent = `STAGE ${index + 1} OF ${stages.length}`;
    number.textContent = String(index + 1);
    heading.textContent = stage.name;
    text.textContent = stage.text;
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      show(i);
      picture.play(i);
      card.classList.remove('is-new');
      void card.offsetWidth; // restarts the fade
      card.classList.add('is-new');
    });
  });
  onMediaChange('narrow', () => show(current));

  document.querySelector('.process-fallback')?.remove();
  root.hidden = false;
  show(0);
}
