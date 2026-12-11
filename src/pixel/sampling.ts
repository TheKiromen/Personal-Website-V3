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
 * logo scale is nudged (by under half a device pixel per cell) to make that exact. Without one, the grid
 * is centred on the logo and the step grows in whole device pixels.
 */
function* grids(W: number, H: number, dpr: number, cfg: BannerConfig, shapes: LogoShapes) {
  const s = cfg.sampling;
  const fitScale = Math.min(
    (W * cfg.logo.fitW) / shapes.width,
    (H * cfg.logo.fitH) / shapes.height,
  );
  const minDev = Math.ceil(s.startStep * dpr);
  const lat = shapes.lattice;
  const ox = lat ? lat.ox : shapes.width / 2;
  const oy = lat ? lat.oy : shapes.height / 2;

  const make = (stepDev: number, scale: number): Grid => {
    const step = stepDev / dpr;
    let tx = (W - shapes.width * scale) / 2;
    let ty = (H - shapes.height * scale) / 2;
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
    const pitchDev = lat.pitch * fitScale * dpr;
    let last = 0;
    for (let n = Math.floor(pitchDev / minDev); n >= 1; n--) {
      const stepDev = Math.max(minDev, Math.round(pitchDev / n));
      if (stepDev === last) continue;
      last = stepDev;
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

function sampleShapes({ W, H, dpr, budget, cfg }: SampleInput, shapes: LogoShapes): SampleResult {
  const s = cfg.sampling;
  const probe = document.createElement('canvas').getContext('2d');
  let result: SampleResult = { pts: [], sizes: [] };

  for (const g of grids(W, H, dpr, cfg, shapes)) {
    const pts: number[] = [];
    const sizes: number[] = [];
    const sizeDev = Math.max(
      Math.ceil(s.minSize * dpr),
      Math.min(g.stepDev - 1, Math.round(g.stepDev * s.sizeFactor)),
    );
    const push = (cx: number, cy: number, wantDev: number): void => {
      // x and y centres always share their parity here, so one size keeps both exact
      const [x, sz] = snap(cx * dpr, wantDev);
      const y = Math.round(cy * dpr - sz / 2);
      pts.push(x / dpr, y / dpr);
      sizes.push(sz / dpr);
    };

    // paths: grid cells over the logo's box, exact point-in-path test
    if (probe && shapes.paths.length) {
      const m = new DOMMatrix([g.scale, 0, 0, g.scale, g.tx, g.ty]);
      const placed = new Path2D();
      for (const p of shapes.paths) placed.addPath(p, m);
      const inside = (x: number, y: number): boolean => probe.isPointInPath(placed, x, y);
      const x1 = Math.min(W, g.tx + shapes.width * g.scale);
      const y1 = Math.min(H, g.ty + shapes.height * g.scale);
      const iStart = Math.max(0, Math.floor((g.tx - g.gx) / g.step));
      const jStart = Math.max(0, Math.floor((g.ty - g.gy) / g.step));
      for (let j = jStart; g.gy + j * g.step < y1; j++) {
        const y = g.gy + j * g.step;
        for (let i = iStart; g.gx + i * g.step < x1; i++) {
          const x = g.gx + i * g.step;
          if (cellHit(inside, x, y, g.step)) push(x + g.step / 2, y + g.step / 2, sizeDev);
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
      // a single pixel takes the rect's own size; a block shrinks with how much of its cells it fills
      const fill = Math.min(w / kx, h / ky) / g.step;
      const want =
        kx === 1 && ky === 1
          ? Math.min(sizeDev, Math.min(w, h) * dpr)
          : Math.min(sizeDev, fill * sizeDev);
      for (let a = 0; a < kx; a++) {
        for (let b = 0; b < ky; b++) {
          push(cx + (a - (kx - 1) / 2) * g.step, cy + (b - (ky - 1) / 2) * g.step, want);
        }
      }
    }

    result = { pts, sizes };
    if (pts.length / 2 <= budget) break;
  }
  return result;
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
