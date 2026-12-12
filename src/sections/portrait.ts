/**
 * The About portrait resolves from pixel noise: a band sweeps from top to bottom, turning
 * pixels sharp. Pixels not yet reached borrow a colour from nearby in the same picture.
 * The <img> is always there; the canvas lies over it and is removed when done.
 */
import { bannerConfig } from '../pixel/config';
import { prefersReducedMotion } from '../util/media';

const CELL = 6; // CSS px
// Follows the banner assembly (same frame clock), a touch shorter because the banner looks
// finished before its last stragglers land. Each still starts on its own.
const DURATION = bannerConfig.intro.ms - 100;
const MAX_FRAME_MS = bannerConfig.intro.maxFrameMs;
const SCATTER = 24; // how far (CSS px) a pixel may borrow its colour from
const MAX_DPR = 2;

interface Cell {
  x: number;
  y: number;
  /** Point in the sharp picture whose colour is shown until the band arrives. */
  fromX: number;
  fromY: number;
  /** Progress (0 to 1) at which the cell turns sharp. */
  at: number;
}

export function initPortrait(): void {
  const box = document.querySelector<HTMLElement>('.portrait');
  const img = box?.querySelector('img');
  if (!box || !img || prefersReducedMotion() || !('IntersectionObserver' in window)) return;

  img.decode().then(
    () => run(box, img),
    () => undefined, // image failed: leave the plain <img> with its alt text
  );
}

function run(box: HTMLElement, img: HTMLImageElement): void {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const sharp = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const sharpCtx = sharp.getContext('2d');
  if (!ctx || !sharpCtx) return;

  let cells: Cell[] = [];
  let size = 0;
  let progress = 0;
  let frame = 0;

  /** Matches the canvas to the box, cropping the picture exactly like the <img> does. */
  const prepare = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const width = Math.round(box.clientWidth * dpr);
    const height = Math.round(box.clientHeight * dpr);
    if (!width || !height || (width === canvas.width && height === canvas.height)) return;
    canvas.width = sharp.width = width;
    canvas.height = sharp.height = height;

    const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    const [px = 0.5, py = 0.5] = getComputedStyle(img)
      .objectPosition.split(' ')
      .map((value) => parseFloat(value) / 100);
    sharpCtx.drawImage(img, (width - w) * px, (height - h) * py, w, h);

    size = Math.round(CELL * dpr);
    const reach = SCATTER * dpr;
    const near = (v: number, max: number): number =>
      Math.min(max - 1, Math.max(0, Math.floor(v + (Math.random() - 0.5) * 2 * reach)));
    cells = [];
    for (let y = 0; y < height; y += size) {
      for (let x = 0; x < width; x += size) {
        cells.push({
          x,
          y,
          fromX: near(x, width),
          fromY: near(y, height),
          at: (y / height) * 0.86 + Math.random() * 0.14, // the last one lands at the very end
        });
      }
    }
  };

  const draw = (): void => {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
    ctx.drawImage(sharp, 0, 0);
    for (const cell of cells) {
      if (progress >= cell.at) continue;
      // Cells far ahead of the band are dimmed against the page background
      ctx.clearRect(cell.x, cell.y, size, size);
      ctx.globalAlpha = cell.at - progress > 0.25 ? 0.45 : 1;
      ctx.drawImage(sharp, cell.fromX, cell.fromY, 1, 1, cell.x, cell.y, size, size);
      ctx.globalAlpha = 1;
    }
  };

  const finish = (): void => {
    cancelAnimationFrame(frame);
    seen.disconnect();
    resized.disconnect();
    canvas.remove();
    img.style.opacity = '';
  };

  const resized = new ResizeObserver(() => {
    prepare();
    draw();
  });

  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      seen.disconnect(); // plays once
      let last: number | undefined;
      let elapsed = 0;
      const step = (now: number): void => {
        elapsed += Math.min(now - (last ?? now), MAX_FRAME_MS);
        last = now;
        progress = Math.min(1, elapsed / DURATION);
        if (progress === 1) return finish();
        draw();
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    },
    { threshold: 0.4 },
  );

  prepare();
  draw();
  box.append(canvas);
  img.style.opacity = '0'; // so dimmed cells show the page; alt text stays readable
  resized.observe(box);
  seen.observe(box);
}
