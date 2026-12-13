import { site } from '../content/site';
import { prefersReducedMotion } from '../util/media';
import { initPortrait } from './portrait';

/** About is static HTML (readable without JS); this adds the count-up and the portrait effect. */
export function initAbout(): void {
  const figure = document.querySelector<HTMLElement>('[data-about="years"]');
  if (figure) countUp(figure, site.about.years);

  initPortrait();
}

/** Counts from 0 to the target once, when the figure first scrolls into view. */
function countUp(el: HTMLElement, target: number): void {
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) return;

  // Reserve the final width so the caption does not move while counting
  el.style.minWidth = `${el.getBoundingClientRect().width}px`;
  el.textContent = '0+';

  // Longer for bigger numbers, within limits, so any figure looks right
  const duration = Math.min(1800, 600 + target * 150);

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      let start: number | undefined;
      const step = (now: number): void => {
        start ??= now;
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - t) ** 2;
        el.textContent = `${Math.round(target * eased)}+`;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    { threshold: 1 },
  );
  observer.observe(el);
}
