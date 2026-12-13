/**
 * The five stage animations, ported from the approved wireframe. Each draws its own stage at time
 * t (seconds); later stages draw over the finished earlier ones.
 */
import { COLS, ROWS, colOf, rowOf, type LogoShape } from './logoShape';

/** Logical size of one cell and of the padding around the grid. */
export const CELL = 10;
export const PAD = 10;
const SQUARE = CELL - 2;

type Rgb = readonly [number, number, number];

const WHITE: Rgb = [238, 238, 238];
const CYAN: Rgb = [0, 244, 255];
const RED: Rgb = [255, 92, 92];
const GREEN: Rgb = [0, 200, 0];
/** Colour midpoint of the page gradient. */
const CURVE = Math.log(0.5) / Math.log(0.65);

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const easeOut = (x: number): number => 1 - (1 - clamp(x)) ** 3;
/** Repeatable "random" number for a cell. */
const noise = (k: number, seed: number): number => {
  const v = Math.sin(k * 127.1 + seed * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const mix = (a: Rgb, b: Rgb, u: number): Rgb => [
  Math.round(a[0] + (b[0] - a[0]) * u),
  Math.round(a[1] + (b[1] - a[1]) * u),
  Math.round(a[2] + (b[2] - a[2]) * u),
];
const rgba = ([r, g, b]: Rgb, alpha = 1): string => `rgba(${r},${g},${b},${alpha})`;

interface SquareOptions {
  /** Size, 1 is the normal square. */
  scale?: number;
  dx?: number;
  /** Colour of a border drawn around the cell. */
  halo?: string;
}

export interface Stage {
  /** Seconds. */
  duration: number;
  draw: (t: number) => void;
}

export function createStages(ctx: CanvasRenderingContext2D, shape: LogoShape): Stage[] {
  const { cells, has, bugs } = shape;
  const columns = cells.map(colOf);
  const first = Math.min(...columns);
  const last = Math.max(...columns);

  /** Cells with a neighbour outside the logo. */
  const isEdge = (k: number): boolean => {
    const r = rowOf(k);
    const c = colOf(k);
    return [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ].some(([a, b]) => a! < 0 || b! < 0 || a! >= ROWS || b! >= COLS || !has.has(a! * COLS + b!));
  };
  const edges = new Set(cells.filter(isEdge));

  /** Page gradient across the logo's columns. */
  const gradient = (column: number): Rgb => {
    const u = clamp((column - first) / (last - first)) ** CURVE;
    return [0, Math.round(173 + 27 * u), Math.round(181 - 181 * u)];
  };

  const square = (k: number, color: string, { scale = 1, dx = 0, halo }: SquareOptions = {}) => {
    if (scale <= 0) return;
    const x = PAD + colOf(k) * CELL + dx;
    const y = PAD + rowOf(k) * CELL;
    const size = SQUARE * scale;
    const offset = (SQUARE - size) / 2;
    if (halo) {
      ctx.fillStyle = halo;
      ctx.fillRect(x - 2, y - 2, CELL + 2, CELL + 2);
    }
    ctx.fillStyle = color;
    ctx.fillRect(x + offset, y + offset, size, size);
  };

  const outline = (k: number, color: string, scale = 1) => {
    const size = SQUARE * scale;
    const offset = (SQUARE - size) / 2;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(
      PAD + colOf(k) * CELL + offset + 0.5,
      PAD + rowOf(k) * CELL + offset + 0.5,
      size - 1,
      size - 1,
    );
  };

  /** A finished cell in its gradient colour. */
  const filled = (k: number, options?: SquareOptions, white = 0) =>
    square(k, rgba(mix(gradient(colOf(k)), WHITE, white)), options);

  // Understand: a soft white beam sweeps left to right and leaves the outline lit
  const understand: Stage = {
    duration: 2.4,
    draw(t) {
      const beam = (t / 1.9) * (COLS + 6) - 3;
      const column = Math.round(beam); // can be 44, which would wrap to the next row
      if (column >= 0 && column < COLS) {
        for (let r = 0; r < ROWS; r++) {
          const k = r * COLS + column;
          if (!has.has(k)) square(k, rgba(WHITE, 0.07));
        }
      }
      for (const k of cells) {
        if (Math.abs(colOf(k) - beam) < 1.5 && !edges.has(k)) square(k, rgba(WHITE, 0.14));
      }
      for (const k of edges) {
        if (colOf(k) > beam) continue;
        square(k, rgba(WHITE, 0.6 + 0.4 * clamp(1 - (beam - colOf(k)) / 7)));
      }
    },
  };

  // Plan: every cell is tinted in the colour it gets in Build, row by row
  const plan: Stage = {
    duration: 2.2 / 1.2,
    draw(time) {
      const t = time * 1.2;
      for (const k of cells) {
        const start = rowOf(k) * 0.09;
        if (t < start) continue;
        const fresh = 1 - clamp((t - start) / 0.35);
        const color = gradient(colOf(k));
        square(k, rgba(mix(color, WHITE, fresh * 0.5), 0.2 + 0.35 * fresh));
        outline(k, rgba(color, 0.75));
      }
    },
  };

  // Build: pixels pop in at random, oversized and cyan first; the bugs pop in red
  const build: Stage = {
    duration: 2.6,
    draw(t) {
      for (const k of cells) {
        const u = clamp((t - noise(k, 6) * 1.9) / 0.4);
        if (u <= 0) continue;
        const color = bugs.has(k) ? RED : mix(CYAN, gradient(colOf(k)), easeOut(u));
        square(k, rgba(color, clamp(u * 3)), { scale: 1 + 0.7 * (1 - easeOut(u)) });
      }
    },
  };

  // Test: the bugs glint twice, wobble and shrink away; a new pixel grows with a green ring
  const test: Stage = {
    duration: 4.1,
    draw(t) {
      const glint = 1.15; // time before the squashing starts
      for (const k of cells) {
        if (!bugs.has(k)) {
          filled(k);
          continue;
        }
        if (t < glint) {
          const flash = Math.max(0, Math.sin((t * Math.PI * 2) / 0.575 - 0.6)) ** 2;
          square(k, rgba(mix(RED, WHITE, flash * 0.7)), {
            scale: 1 + 0.3 * flash,
            halo: rgba(RED, 0.55 * flash),
          });
          continue;
        }
        const squash = glint + (colOf(k) / COLS) * 1.1;
        if (t < squash) {
          square(k, rgba(RED));
        } else if (t < squash + 0.6) {
          const u = (t - squash) / 0.6;
          square(k, rgba(RED), { dx: Math.sin(t * 45) * 1.6 * (1 - u), scale: 1 - u * 0.6 });
        } else if (t >= squash + 0.75) {
          const u = clamp((t - squash - 0.75) / 0.4);
          filled(k, { scale: easeOut(u) });
          if (u < 1) outline(k, rgba(GREEN, 1 - u), 1 + u * 1.2);
        }
      }
    },
  };

  // Ship: a shine sweeps diagonally across the logo, then it lights up with a glow
  const ship: Stage = {
    duration: 3,
    draw(t) {
      const glow = easeOut((t - 1.4) / 0.8);
      const sweep = (t / 1.3) * 1.5 - 0.25;
      for (const k of cells) {
        const place = (colOf(k) + rowOf(k)) / (COLS + ROWS);
        const shine = Math.exp(-(((place - sweep) / 0.07) ** 2));
        const white = Math.min(0.95, shine * 0.95 + 0.12 * glow);
        const halo = glow > 0 ? { halo: rgba(gradient(colOf(k)), 0.3 * glow) } : undefined;
        filled(k, halo, white);
      }
    },
  };

  return [understand, plan, build, test, ship];
}
