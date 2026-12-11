import type { BannerConfig } from './config';
import { rasterizeText } from './logo';
import type { LogoShapes } from './shapes';

/**
 * Turns the logo into particle home positions, read from the SVG geometry (see shapes.ts):
 * - The grid is locked to the lattice the logo's squares sit on (cell centres on square centres), and
 *   the logo scale is nudged so a whole number of cells spans one lattice step. The grid is then mirror
 *   symmetric around the logo, whatever the banner size or density.
 * - Every rect becomes a kx x ky block centred on it, or one smaller pixel when it is under a cell, so
 *   identical squares always come out identical.
 * - Every other shape (the chevrons) fills the grid cells it covers, by an exact point-in-path test.
 * Without shapes (logo failed to load) the fallback text is rasterised and sampled on a plain grid.
 */

export interface SampleResult {
  /** Top-left corner of every particle, x and y interleaved, CSS pixels. */
  pts: number[];
  /** Size of every particle, CSS pixels. */
  sizes: number[];
}

export interface SampleInput {
  W: number;
  H: number;
  dpr: number;
  budget: number;
  cfg: BannerConfig;
  shapes: LogoShapes | null;
  fallbackText: string;
}

export function sample(input: SampleInput): SampleResult {
  return input.shapes ? sampleShapes(input, input.shapes) : sampleText(input);
}

/**
 * A cell is filled when its centre, or at least two of its four quarter points, fall inside the logo, so
 * thin corners are not dropped by an unlucky grid alignment.
 */
function cellHit(
  inside: (x: number, y: number) => boolean,
  x: number,
  y: number,
  step: number,
): boolean {
  const h = step / 2;
  const q = step / 4;
  let hit = 0;
  if (inside(x + h, y + h)) hit += 2;
  if (inside(x + q, y + q)) hit++;
  if (inside(x + 3 * q, y + q)) hit++;
  if (inside(x + q, y + 3 * q)) hit++;
  if (inside(x + 3 * q, y + 3 * q)) hit++;
  return hit >= 2;
}

// ------------------------------------------------------------------ logo shapes

interface Grid {
  stepDev: number;
  step: number;
  /** Logo units (SVG pixels) to banner pixels. */
  scale: number;
  tx: number;
  ty: number;
  /** Top-left of the first grid cell, on a device pixel, at or left of / above 0. */
  gx: number;
  gy: number;
}

/**
 * Grids from fine to coarse. With a lattice, a whole number of cells (n) spans one lattice step and the
 * logo scale is nudged (at most maxNudge) to make that exact. Without one, the grid
 * is centred on the logo and the step grows in whole device pixels.
 */
function* grids(W: number, H: number, dpr: number, cfg: BannerConfig, shapes: LogoShapes) {
  const s = cfg.sampling;
  // the drawn logo (not the SVG canvas around it) is fitted and centred
  const box = shapes.box;
  const fitScale = Math.min((W * cfg.logo.fitW) / box.w, (H * cfg.logo.fitH) / box.h);
  const minDev = Math.ceil(s.startStep * dpr);
  const lat = shapes.lattice;
  const bcx = box.x + box.w / 2;
  const bcy = box.y + box.h / 2;
  const ox = lat ? lat.ox : bcx;
  const oy = lat ? lat.oy : bcy;

  const make = (stepDev: number, scale: number): Grid => {
    const step = stepDev / dpr;
    let tx = W / 2 - bcx * scale;
    let ty = H / 2 - bcy * scale;
    // top-left of the cell around the anchor square, moved (with the logo) onto a device pixel
    let ax = ox * scale + tx - step / 2;
    let ay = oy * scale + ty - step / 2;
    const dx = Math.round(ax * dpr) / dpr - ax;
    const dy = Math.round(ay * dpr) / dpr - ay;
    tx += dx;
    ty += dy;
    ax += dx;
    ay += dy;
    return {
      stepDev,
      step,
      scale,
      tx,
      ty,
      gx: ax - Math.ceil(ax / step) * step,
      gy: ay - Math.ceil(ay / step) * step,
    };
  };

  if (lat) {
    // the pixel count depends only on n, so every n is a density option; skip those that would resize
    // the logo too much to fit a whole step
    const pitchDev = lat.pitch * fitScale * dpr;
    for (let n = Math.floor(pitchDev / (minDev - 0.5)); n >= 1; n--) {
      const stepDev = Math.max(minDev, Math.round(pitchDev / n));
      if (Math.abs((n * stepDev) / pitchDev - 1) > s.maxNudge) continue;
      yield make(stepDev, (n * stepDev) / (dpr * lat.pitch));
      if (stepDev / dpr > s.maxStep) return;
    }
  } else {
    for (let stepDev = minDev; stepDev / dpr <= s.maxStep; stepDev++) yield make(stepDev, fitScale);
  }
}

/**
 * Puts a square of about `wantDev` device pixels centred on `cDev` (device pixels) onto whole device
 * pixels without shifting it: the size takes the parity that keeps the centre exact.
 */
function snap(cDev: number, wantDev: number): [number, number] {
  const half = Math.abs(cDev - Math.round(cDev)) > 0.25; // centre on a pixel edge or a pixel middle
  let sz = Math.max(1, Math.round(wantDev));
  if ((sz % 2 === 1) !== half) sz = sz > 1 ? sz - 1 : sz + 1;
  return [Math.round(cDev - sz / 2), sz];
}

/** True when a centre (device pixels) lies in the middle of a pixel rather than on a pixel edge. */
const isHalf = (cDev: number): boolean => Math.abs(cDev - Math.round(cDev)) > 0.25;

/**
 * Top-left (device pixels) of a square of exactly `sz` device pixels centred on `cDev`. When the centre
 * cannot be exact (a pixel of an even-width block, centred on a cell edge, while the size is chosen to
 * centre the grid cells), the square moves half a device pixel towards the logo centre `mDev`. The
 * direction comes from `refDev`, the centre of the whole block, so a block moves as one (its inner
 * spacing stays even) and mirrored blocks move alike.
 */
function place(cDev: number, sz: number, mDev: number, refDev: number): number {
  const tl = cDev - sz / 2;
  if (!isHalf(tl)) return Math.round(tl);
  return refDev < mDev ? Math.ceil(tl) : Math.floor(tl);
}

/**
 * The one size (device pixels) every normal pixel gets: as close to `target` as possible, with the
 * parity that centres the grid cells exactly (odd when cell centres lie in a pixel middle). Grid pixels
 * (the chevrons, odd-width blocks, anything on a mirror axis) then never move, so rows keep an even gap
 * everywhere, including either side of the axis. Returns 0 when no size in lo..hi has that parity (only
 * on the tiniest grids).
 */
function pickSize(target: number, lo: number, hi: number, odd: boolean): number {
  const base = Math.max(lo, Math.min(hi, Math.round(target)));
  if ((base % 2 === 1) === odd) return base;
  const down = base - 1;
  const up = base + 1;
  if (down < lo) return up <= hi ? up : 0;
  if (up > hi) return down;
  return target - down <= up - target ? down : up;
}

/**
 * Picks the finest grid that fits the budget and can be drawn symmetric. Goes from coarse to fine and
 * stops at the first grid over budget, so the expensive fine grids are rarely sampled.
 */
function sampleShapes(input: SampleInput, shapes: LogoShapes): SampleResult {
  const { W, H, dpr, budget, cfg } = input;
  const probe = document.createElement('canvas').getContext('2d');
  let best: SampleResult | null = null; // finest symmetric grid within budget
  let within: SampleResult | null = null; // finest grid within budget, symmetric or not
  let last: SampleResult = { pts: [], sizes: [] };
  for (const g of [...grids(W, H, dpr, cfg, shapes)].reverse()) {
    const { result, symmetric } = sampleGrid(input, shapes, g, probe);
    last = result;
    if (result.pts.length / 2 > budget) break;
    within = result;
    if (symmetric) best = result;
  }
  return best ?? within ?? last;
}

function sampleGrid(
  { W, H, dpr, cfg }: SampleInput,
  shapes: LogoShapes,
  g: Grid,
  probe: CanvasRenderingContext2D | null,
): { result: SampleResult; symmetric: boolean } {
  const s = cfg.sampling;
  const pts: number[] = [];
  const sizes: number[] = [];
  // at least one device pixel of gap wins over the minimum size
  const maxDev = Math.max(1, g.stepDev - 1);
  const minDev = Math.min(maxDev, Math.max(1, Math.ceil(s.minSize * dpr)));
  const target = g.stepDev * s.sizeFactor;
  // logo centre, device pixels (on a cell centre or edge, so mirrored cells are mirrored exactly)
  const box = shapes.box;
  const mx = g.tx + (box.x + box.w / 2) * g.scale;
  const my = g.ty + (box.y + box.h / 2) * g.scale;
  const mxDev = mx * dpr;
  const myDev = my * dpr;
  /**
   * Normal pixels, sized and placed once all are known: centre x, y and the centre of the block they
   * belong to (ref x, y; the pixel's own centre for grid cells), device pixels.
   */
  const cells: number[] = [];
  const push = (cx: number, cy: number, rx = cx, ry = cy): void => {
    cells.push(cx * dpr, cy * dpr, rx * dpr, ry * dpr);
  };
  /** A smaller single pixel for a rect under one cell (centre x, y and wanted size, device pixels). */
  const singles: number[] = [];
  const pushSingle = (cx: number, cy: number, wantDev: number): void => {
    singles.push(cx * dpr, cy * dpr, wantDev);
  };

  // paths: grid cells over the logo's box, exact point-in-path test
  if (probe && shapes.paths.length) {
    const m = new DOMMatrix([g.scale, 0, 0, g.scale, g.tx, g.ty]);
    const placed = new Path2D();
    for (const p of shapes.paths) placed.addPath(p, m);
    // a point exactly on an edge is decided either way by the browser; nudging every point a hair
    // towards the logo centre decides mirrored points alike, so a symmetric logo stays symmetric
    const inside = (x: number, y: number): boolean =>
      probe.isPointInPath(placed, x + Math.sign(mx - x) * 1e-3, y + Math.sign(my - y) * 1e-3);
    const x1 = Math.min(W, g.tx + (box.x + box.w) * g.scale);
    const y1 = Math.min(H, g.ty + (box.y + box.h) * g.scale);
    const iStart = Math.max(0, Math.floor((g.tx + box.x * g.scale - g.gx) / g.step));
    const jStart = Math.max(0, Math.floor((g.ty + box.y * g.scale - g.gy) / g.step));
    for (let j = jStart; g.gy + j * g.step < y1; j++) {
      const y = g.gy + j * g.step;
      for (let i = iStart; g.gx + i * g.step < x1; i++) {
        const x = g.gx + i * g.step;
        if (cellHit(inside, x, y, g.step)) push(x + g.step / 2, y + g.step / 2);
      }
    }
  }

  // rects: a kx x ky block centred on each, or one smaller pixel when it is under a cell
  for (const r of shapes.rects) {
    const w = r.w * g.scale;
    const h = r.h * g.scale;
    const cx = r.cx * g.scale + g.tx;
    const cy = r.cy * g.scale + g.ty;
    const kx = Math.max(1, Math.round(w / g.step));
    const ky = Math.max(1, Math.round(h / g.step));
    // blocks use the normal pixel size, so spacing is the same everywhere; only a rect under one cell
    // becomes a single pixel of its own (smaller) size
    if (kx === 1 && ky === 1 && Math.min(w, h) * dpr < target) {
      pushSingle(cx, cy, Math.min(w, h) * dpr);
      continue;
    }
    for (let a = 0; a < kx; a++) {
      for (let b = 0; b < ky; b++) {
        push(cx + (a - (kx - 1) / 2) * g.step, cy + (b - (ky - 1) / 2) * g.step, cx, cy);
      }
    }
  }

  // one size for every normal pixel, then place them; 0 means no size keeps this grid symmetric
  // gx is on a device pixel, so cell centres are in a pixel middle exactly when the step is odd
  const picked = pickSize(target, minDev, maxDev, g.stepDev % 2 === 1);
  const sizeDev = picked || Math.max(minDev, Math.min(maxDev, Math.round(target)));
  for (let i = 0; i < cells.length; i += 4) {
    pts.push(
      place(cells[i], sizeDev, mxDev, cells[i + 2]) / dpr,
      place(cells[i + 1], sizeDev, myDev, cells[i + 3]) / dpr,
    );
    sizes.push(sizeDev / dpr);
  }
  // single pixels follow their rect's size (never above the normal size), centred exactly
  for (let i = 0; i < singles.length; i += 3) {
    const [x, sz] = snap(singles[i], Math.min(singles[i + 2], sizeDev));
    const y = Math.round(singles[i + 1] - sz / 2); // rect centres share x and y parity: exact too
    pts.push(x / dpr, y / dpr);
    sizes.push(sz / dpr);
  }

  return { result: { pts, sizes }, symmetric: picked > 0 };
}

// ------------------------------------------------------------------ fallback text

function sampleText({ W, H, dpr, budget, cfg, fallbackText }: SampleInput): SampleResult {
  const data = rasterizeText(fallbackText, W, H, cfg.logo.fitW);
  const alphaAt = (x: number, y: number): boolean => {
    x |= 0;
    y |= 0;
    return x < W && y < H && data[(y * W + x) * 4 + 3] > cfg.logo.alphaThreshold;
  };

  const s = cfg.sampling;
  // the step grows in whole device pixels, so every square and gap has the same size on screen
  let stepDev = Math.ceil(s.startStep * dpr);
  let step: number;
  let pts: number[];
  for (; ; stepDev++) {
    step = stepDev / dpr;
    pts = [];
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        if (cellHit(alphaAt, x, y, step)) pts.push(x, y);
      }
    }
    if (pts.length / 2 <= budget || step > s.maxStep) break;
  }
  const sizeDev = Math.max(1, Math.min(stepDev - 1, Math.round(stepDev * s.sizeFactor)));
  const size = Math.min(step - 1 / dpr, Math.max(s.minSize, sizeDev / dpr)); // whole device pixels: crisp squares
  return { pts, sizes: new Array<number>(pts.length / 2).fill(size) };
}
