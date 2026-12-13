/** Draws the picture on its canvas and runs the animation of the chosen stage. */
import { prefersReducedMotion } from '../util/media';
import { COLS, ROWS, createLogoShape } from './logoShape';
import { CELL, PAD, createStages } from './stages';

const WIDTH = COLS * CELL + 2 * PAD;
const HEIGHT = ROWS * CELL + 2 * PAD;
const MAX_DPR = 2;
const EMPTY = 'rgba(57,62,70,.45)';

export interface ProcessPicture {
  /** Plays a stage from its start. */
  play: (stage: number) => void;
}

/** onFinished is called once each time a stage's animation reaches its end. */
export function createPicture(
  canvas: HTMLCanvasElement,
  onFinished: () => void,
): ProcessPicture | undefined {
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;

  const shape = createLogoShape();
  const stages = createStages(ctx, shape);
  let current = 0;
  let startedAt: number | undefined; // unset until the first play; the grid stays empty
  let finished = false;
  let visible = false;
  let frame = 0;

  const draw = (t: number): void => {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = EMPTY;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!shape.has.has(r * COLS + c)) {
          ctx.fillRect(PAD + c * CELL, PAD + r * CELL, CELL - 2, CELL - 2);
        }
      }
    }
    // Plan and Build show the finished earlier stages; Test and Ship redraw every cell
    if (current === 1 || current === 2) stages[0]!.draw(stages[0]!.duration);
    if (current === 2) stages[1]!.draw(stages[1]!.duration);
    const stage = stages[current]!;
    stage.draw(Math.min(t, stage.duration));
  };

  const tick = (): void => {
    frame = 0;
    if (!visible) return;
    const { duration } = stages[current]!;
    let t = startedAt === undefined ? 0 : performance.now() / 1000 - startedAt;
    if (prefersReducedMotion()) t = duration;
    draw(t);
    if (t >= duration) {
      if (!finished) onFinished();
      finished = true;
    } else if (startedAt !== undefined) {
      frame = requestAnimationFrame(tick);
    }
  };

  const kick = (): void => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  /** Matches the backing store to the displayed width. */
  const fit = (): void => {
    const width = canvas.clientWidth || WIDTH;
    const scale = (width * Math.min(window.devicePixelRatio || 1, MAX_DPR)) / WIDTH;
    canvas.width = Math.round(WIDTH * scale);
    canvas.height = Math.round(HEIGHT * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    kick();
  };

  canvas.width = WIDTH; // keeps the aspect ratio before the first resize report
  canvas.height = HEIGHT;
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    kick();
  }).observe(canvas);

  return {
    play(stage) {
      current = stage;
      startedAt = performance.now() / 1000;
      finished = false;
      kick();
    },
  };
}
