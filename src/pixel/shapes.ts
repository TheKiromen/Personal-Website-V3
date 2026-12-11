/**
 * Reads the logo SVG as geometry instead of as an image: its rects (the small squares) and paths (the
 * chevrons), in the SVG's own pixel units (width x height), with every transform already applied.
 * Only fill geometry counts: colours, gradients, opacity, strokes and rounded corners are ignored, and
 * rects must not be rotated. Resolves to null on any failure (the engine then draws the fallback text).
 */

export interface LogoRect {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

export interface LogoShapes {
  /** SVG canvas size (width and height attributes); every coordinate below uses these units. */
  width: number;
  height: number;
  rects: LogoRect[];
  /** Every non-rect shape, already transformed into the units above. */
  paths: Path2D[];
  /** Bounding box of everything drawn (the SVG canvas may have empty margins around it). */
  box: { x: number; y: number; w: number; h: number };
  /**
   * The lattice the squares sit on: their spacing and the centre of one square. Null when the logo has
   * fewer than two squares in a row.
   */
  lattice: { pitch: number; ox: number; oy: number } | null;
}

const warn = (message: string): void => console.warn(`[banner] ${message}`);

export async function loadLogoShapes(src: string): Promise<LogoShapes | null> {
  try {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const doc = new DOMParser().parseFromString(await res.text(), 'image/svg+xml');
    const parsed = doc.documentElement;
    if (!(parsed instanceof SVGSVGElement) && parsed.nodeName !== 'svg') {
      throw new Error('not an SVG');
    }
    return measure(document.importNode(parsed, true) as unknown as SVGSVGElement);
  } catch (err) {
    warn(`could not read the logo shapes (${String(err)})`);
    return null;
  }
}

/** Mounts the SVG out of sight so the browser resolves every transform for us. */
function measure(svg: SVGSVGElement): LogoShapes | null {
  const width = parseFloat(svg.getAttribute('width') ?? '');
  const height = parseFloat(svg.getAttribute('height') ?? '');
  if (!width || !height) {
    warn('logo SVG needs explicit width and height');
    return null;
  }
  const host = document.createElement('div');
  host.style.cssText =
    'position:absolute;left:-99999px;top:0;visibility:hidden;pointer-events:none;';
  svg.style.width = `${width}px`;
  svg.style.height = `${height}px`;
  host.appendChild(svg);
  document.body.appendChild(host);
  try {
    const rootInv = svg.getScreenCTM()?.inverse();
    if (!rootInv) return null;
    const vb = svg.viewBox.baseVal;
    // root user units (viewBox) to the SVG's own pixel size (width and height attributes)
    const toPx = new DOMMatrix().scale(
      vb && vb.width ? width / vb.width : 1,
      vb && vb.height ? height / vb.height : 1,
    );
    const rects: LogoRect[] = [];
    const paths: Path2D[] = [];
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    const grow = (m: DOMMatrix, b: DOMRect): void => {
      for (const [px, py] of [
        [b.x, b.y],
        [b.x + b.width, b.y],
        [b.x, b.y + b.height],
        [b.x + b.width, b.y + b.height],
      ]) {
        const p = m.transformPoint(new DOMPoint(px, py));
        x0 = Math.min(x0, p.x);
        y0 = Math.min(y0, p.y);
        x1 = Math.max(x1, p.x);
        y1 = Math.max(y1, p.y);
      }
    };
    if (svg.querySelector('circle, ellipse, line, polygon, polyline, text, image, use')) {
      warn('logo SVG has shapes other than rect and path; they are ignored');
    }
    svg.querySelectorAll('rect, path').forEach((node) => {
      const el = node as SVGGraphicsElement;
      const screen = el.getScreenCTM();
      if (!screen) return;
      const m = toPx.multiply(rootInv).multiply(DOMMatrix.fromMatrix(screen));
      if (el instanceof SVGRectElement) {
        const x = el.x.baseVal.value;
        const y = el.y.baseVal.value;
        const a = m.transformPoint(new DOMPoint(x, y));
        const b = m.transformPoint(
          new DOMPoint(x + el.width.baseVal.value, y + el.height.baseVal.value),
        );
        const w = Math.abs(b.x - a.x);
        const h = Math.abs(b.y - a.y);
        // an exported background rect would turn the whole banner into one block of pixels
        if (w >= width * 0.9 && h >= height * 0.9) {
          warn('logo SVG has a background rect; it is ignored (remove it from the file)');
          return;
        }
        rects.push({ cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, w, h });
      } else {
        const d = el.getAttribute('d');
        if (!d) return;
        const p = new Path2D();
        p.addPath(new Path2D(d), m);
        paths.push(p);
      }
      grow(m, el.getBBox());
    });
    if (!isFinite(x0)) {
      warn('logo SVG has no rect or path');
      return null;
    }
    const box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    return { width, height, rects, paths, box, lattice: findLattice(rects) };
  } finally {
    host.remove();
  }
}

/** Smallest horizontal spacing between two squares on the same row, and one square's centre. */
function findLattice(rects: LogoRect[]): LogoShapes['lattice'] {
  let pitch = Infinity;
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      if (Math.abs(rects[i].cy - rects[j].cy) > 0.01) continue;
      const dx = Math.abs(rects[i].cx - rects[j].cx);
      if (dx > 0.01 && dx < pitch) pitch = dx;
    }
  }
  if (!isFinite(pitch)) return null;
  return { pitch, ox: rects[0].cx, oy: rects[0].cy };
}
