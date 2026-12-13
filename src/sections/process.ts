/**
 * 04 Process: connects the stage tabs to the picture, the rail decorations and the card. The stages
 * play through by themselves once, until the visitor picks a tab.
 */
import { site } from '../content/site';
import { createPicture } from '../process/renderer';
import { matches, onMediaChange, prefersReducedMotion } from '../util/media';

/** How much wider the current tab is at 800 px and below; matches flex-grow in process.css. */
const NARROW_GROW = 2.2;
/** Pause on a finished picture before the next stage starts by itself. */
const ADVANCE_DELAY_MS = 0;
/** Share of the picture and rail that must be on screen: to start, and to keep advancing. */
const START_SHARE = 0.95;
const CONTINUE_SHARE = 0.5;

export function initProcess(): void {
  const root = document.querySelector<HTMLElement>('.process');
  if (!root || !('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;

  const find = <T extends HTMLElement>(selector: string): T => root.querySelector<T>(selector)!;
  let onFinished = (): void => undefined;
  const picture = createPicture(find<HTMLCanvasElement>('canvas'), () => onFinished());
  if (!picture) return;

  const fill = find('.process-fill');
  const pointer = find('.process-pointer');
  const wash = find('.process-wash');
  const number = find('.process-number');
  const heading = find('.process-heading');
  const text = find('.process-text');
  const card = find('.process-stage');
  const rail = find('.process-rail');
  const live = find('.process-card');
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
    number.textContent = String(index + 1);
    heading.textContent = stage.name;
    text.textContent = stage.text;
  };

  const goTo = (index: number): void => {
    show(index);
    picture.play(index);
    card.classList.remove('is-new');
    void card.offsetWidth; // restarts the fade
    card.classList.add('is-new');
  };

  let auto = !prefersReducedMotion();
  let started = false;
  let inView = false;
  let waiting = false; // the pause ran out while the rail was off screen
  let timer: number | undefined;

  const stopAuto = (): void => {
    auto = false;
    window.clearTimeout(timer);
    live.setAttribute('aria-live', 'polite');
  };

  const advance = (): void => {
    if (!auto) return;
    waiting = !inView;
    if (inView) goTo(current + 1);
  };

  onFinished = () => {
    if (!auto) return;
    if (current === stages.length - 1) stopAuto();
    else timer = window.setTimeout(advance, ADVANCE_DELAY_MS);
  };

  // Changes the visitor did not ask for are not announced
  if (auto) live.setAttribute('aria-live', 'off');

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      started = true;
      stopAuto();
      goTo(i);
    });
  });

  // Keyboard users on the rail choose for themselves
  rail.addEventListener('focusin', () => {
    stopAuto();
    if (!started) picture.play(current);
    started = true;
  });

  // The first stage starts only when the picture and rail are both on screen, below the sticky
  // navbar. Screens too short for both (phones on their side) need the screen filled instead.
  const navHeight = document.querySelector<HTMLElement>('.nav')?.offsetHeight ?? 0;
  new IntersectionObserver(
    ([entry]) => {
      if (!entry) return;
      const screen = entry.rootBounds?.height ?? window.innerHeight - navHeight;
      const most = Math.min(entry.boundingClientRect.height, screen);
      const share = entry.isIntersecting ? entry.intersectionRect.height / most : 0;
      inView = share >= CONTINUE_SHARE;
      if (!started && share >= START_SHARE) {
        started = true;
        picture.play(current);
      } else if (inView && waiting) {
        advance();
      }
    },
    {
      rootMargin: `-${navHeight}px 0px 0px 0px`,
      threshold: Array.from({ length: 51 }, (_, i) => i / 50),
    },
  ).observe(find('.process-view'));
  onMediaChange('narrow', () => show(current));

  document.querySelector('.process-fallback')?.remove();
  root.hidden = false;
  show(0);
}
