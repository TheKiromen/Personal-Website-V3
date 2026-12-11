import { bannerConfig, type AttractorProfile, type BannerConfig } from './config';
import { rasterizeLogo } from './logo';
import { queries } from '../util/media';

export interface BannerOptions {
  canvas: HTMLCanvasElement;
  /** Text drawn as pixels when the logo cannot be loaded or read. */
  fallbackText: string;
  config?: BannerConfig;
  /** Called on every press, used to fade out the hint. */
  onPress?: () => void;
  /** Called a few times per second with the particle count and frame rate (fps is null without animation). */
  onStats?: (stats: BannerStats) => void;
}

export interface BannerStats {
  pixels: number;
  fps: number | null;
}

/** Auto picks the particle budget itself; the others are fixed budgets from the config. */
export type DensityMode = 'auto' | 'low' | 'med' | 'high';

/** Interactive pixel logo. Own canvas, no framework. Call setLogo() once the logo has loaded (or failed). */
export class PixelBanner {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly cfg: BannerConfig;
  private readonly fallbackText: string;
  private readonly onPress?: () => void;
  private readonly onStats?: (stats: BannerStats) => void;
  private readonly abort = new AbortController();
  private readonly phoneMq = window.matchMedia(queries.phone);
  private readonly reduce = window.matchMedia(queries.reducedMotion).matches;
  private readonly colors: string[] = [];
  private readonly resizeObserver?: ResizeObserver;
  private readonly intersectionObserver?: IntersectionObserver;

  private logo: HTMLImageElement | null = null;
  private ready = false;
  private mode: DensityMode = 'auto';
  private adaptive = 1; // Auto only: multiplier that drops when frames stay slow

  // geometry
  private W = 0;
  private H = 0;
  private size = 3;
  private N = 0;

  // per particle state (typed arrays, allocated once per build)
  private X = new Float32Array(0);
  private Y = new Float32Array(0);
  private VX = new Float32Array(0);
  private VY = new Float32Array(0);
  private SX = new Float32Array(0); // start of the assembly
  private SY = new Float32Array(0);
  private OX = new Float32Array(0); // home position in the logo
  private OY = new Float32Array(0);
  private RO = new Float32Array(0); // individual inner ring
  private SG = new Float32Array(0); // individual speed factor
  private BK = new Uint8Array(0); // colour bucket
  private CAP = new Uint8Array(0); // caught by the attractor
  private DEAD = new Uint8Array(0); // swallowed
  private bucketStart = new Uint32Array(0);

  // interaction state
  private holding = false;
  private px = 0;
  private py = 0;
  private downAt = 0;
  private phase = 0; // 0 normal, 1 collapsing into the pointer, 2 gone
  private charge = 0;
  private goneAt = 0;
  private introT = -1; // ms into the assembly, -1 when not running

  // loop state
  private running = false;
  private visible = true;
  private manuallyPaused = false;
  private frameAvg = 16;
  private lastBuild = 0;
  private t0 = 0;
  private resizeTimer = 0;
  private statsAt = 0;

  constructor(options: BannerOptions) {
    this.canvas = options.canvas;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas is not available');
    this.ctx = ctx;
    this.cfg = options.config ?? bannerConfig;
    this.fallbackText = options.fallbackText;
    this.onPress = options.onPress;
    this.onStats = options.onStats;

    const col = this.cfg.color;
    const exponent = Math.log(0.5) / Math.log(col.curveMid);
    for (let b = 0; b < col.buckets; b++) {
      const t = col.windowFrom + ((col.windowTo - col.windowFrom) * (b + 0.5)) / col.buckets;
      const u = Math.pow(t, exponent);
      this.colors.push(`rgb(0,${Math.round(173 + 27 * u)},${Math.round(181 - 181 * u)})`);
    }

    const signal = this.abort.signal;
    const c = this.canvas;
    c.addEventListener('pointerdown', this.onPointerDown, { signal });
    c.addEventListener('pointermove', this.onPointerMove, { signal });
    c.addEventListener('pointerup', this.release, { signal });
    c.addEventListener('pointercancel', this.release, { signal });
    c.addEventListener('lostpointercapture', this.release, { signal });
    // after a short still press, dragging steers the attractor instead of scrolling the page
    c.addEventListener('touchmove', this.onTouchMove, { passive: false, signal });
    c.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });
    document.addEventListener('visibilitychange', this.updateRunning, { signal });

    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(this.onResize);
      this.resizeObserver.observe(c);
    }
    if ('IntersectionObserver' in window) {
      this.intersectionObserver = new IntersectionObserver((entries) => {
        this.visible = entries[entries.length - 1]?.isIntersecting ?? true;
        this.updateRunning();
      });
      this.intersectionObserver.observe(c);
    }
  }

  /** Gives the engine its logo (null = use the fallback text) and starts it. */
  setLogo(image: HTMLImageElement | null): void {
    this.logo = image;
    this.ready = true;
    this.build();
    this.updateRunning();
  }

  /** Rebuilds for the current canvas size. */
  resize(): void {
    if (this.ready) this.build();
  }

  /** Switches the pixel density and rebuilds. */
  setDensity(mode: DensityMode): void {
    this.mode = mode;
    this.adaptive = 1;
    if (this.ready) this.build();
  }

  pause(): void {
    this.manuallyPaused = true;
    this.updateRunning();
  }

  resume(): void {
    this.manuallyPaused = false;
    this.updateRunning();
  }

  destroy(): void {
    this.abort.abort();
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    clearTimeout(this.resizeTimer);
    this.running = false;
  }

  // ---------------------------------------------------------------- build

  /**
   * Particle budget now. Fixed modes use their number. Auto starts from the device default and grows with
   * the banner area (a big banner would otherwise get large pixels), then the adaptive factor lowers it
   * if frames stay slow.
   */
  private currentBudget(): number {
    const b = this.cfg.budget;
    if (this.mode !== 'auto') return b.density[this.mode];
    const base = this.phoneMq.matches ? b.phone : b.desktop;
    const areaScale = Math.min(b.autoAreaMaxScale, Math.max(1, (this.W * this.H) / b.autoAreaRef));
    return Math.round(base * areaScale * this.adaptive);
  }

  private build(): void {
    const W = this.canvas.clientWidth;
    const H = this.canvas.clientHeight;
    if (!W || !H) return;
    this.W = W;
    this.H = H;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const data = rasterizeLogo(this.logo, W, H, this.cfg.logo, this.fallbackText);
    const alphaAt = (x: number, y: number): boolean => {
      x |= 0;
      y |= 0;
      return x < W && y < H && data[(y * W + x) * 4 + 3] > this.cfg.logo.alphaThreshold;
    };

    const s = this.cfg.sampling;
    const budget = this.currentBudget();
    // the step grows in whole device pixels, so every square and gap has the same size on screen
    let stepDev = Math.ceil(s.startStep * dpr);
    let step: number;
    let pts: number[] = [];
    for (; ; stepDev++) {
      step = stepDev / dpr;
      pts = [];
      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          // a cell is filled when its centre, or at least two of its four quarter points, fall inside
          // the logo, so thin corners are not dropped by an unlucky grid alignment
          let hit = 0;
          const h = step / 2;
          const q = step / 4;
          if (alphaAt(x + h, y + h)) hit += 2;
          if (alphaAt(x + q, y + q)) hit++;
          if (alphaAt(x + 3 * q, y + q)) hit++;
          if (alphaAt(x + q, y + 3 * q)) hit++;
          if (alphaAt(x + 3 * q, y + 3 * q)) hit++;
          if (hit >= 2) pts.push(x, y);
        }
      }
      if (pts.length / 2 <= budget || step > s.maxStep) break;
    }
    const sizeDev = Math.max(1, Math.min(stepDev - 1, Math.round(stepDev * s.sizeFactor)));
    this.size = Math.min(step - 1 / dpr, Math.max(s.minSize, sizeDev / dpr)); // whole device pixels: crisp squares

    const N = pts.length / 2;
    this.N = N;
    this.X = new Float32Array(N);
    this.Y = new Float32Array(N);
    this.VX = new Float32Array(N);
    this.VY = new Float32Array(N);
    this.SX = new Float32Array(N);
    this.SY = new Float32Array(N);
    this.OX = new Float32Array(N);
    this.OY = new Float32Array(N);
    this.RO = new Float32Array(N);
    this.SG = new Float32Array(N);
    this.BK = new Uint8Array(N);
    this.CAP = new Uint8Array(N);
    this.DEAD = new Uint8Array(N);

    // sorted left to right so the colour buckets run across the logo
    const order = Array.from({ length: N }, (_, i) => i);
    order.sort((a, b) => pts[a * 2] - pts[b * 2]);
    const r = this.cfg.random;
    const NB = this.cfg.color.buckets;
    for (let j = 0; j < N; j++) {
      const src = order[j];
      this.OX[j] = Math.round(pts[src * 2] * dpr) / dpr; // resting spots on the device pixel grid
      this.OY[j] = Math.round(pts[src * 2 + 1] * dpr) / dpr;
      this.BK[j] = Math.min(NB - 1, ((j / N) * NB) | 0);
      this.RO[j] =
        r.ringMin + Math.random() * Math.min(r.ringMax, Math.min(W, H) * r.ringShareOfSide);
      this.SG[j] = r.gainMin + Math.random() * r.gainSpan;
    }
    this.bucketStart = new Uint32Array(NB + 1);
    let c = 0;
    for (let b = 0; b < NB; b++) {
      this.bucketStart[b] = c;
      while (c < N && this.BK[c] === b) c++;
    }
    this.bucketStart[NB] = N;

    this.scatter();
    this.lastBuild = performance.now();
    this.statsAt = 0;
    if (this.reduce) {
      this.draw();
      this.onStats?.({ pixels: this.N, fps: null });
    }
  }

  /** Puts every pixel outside the banner; they then assemble into the logo. */
  private scatter(): void {
    const it = this.cfg.intro;
    this.phase = 0;
    this.charge = 0;
    for (let i = 0; i < this.N; i++) {
      const a = Math.random() * 6.283;
      const r = Math.max(this.W, this.H) * (it.scatterMinR + Math.random() * it.scatterSpanR);
      this.X[i] = this.reduce ? this.OX[i] : this.W / 2 + Math.cos(a) * r;
      this.Y[i] = this.reduce ? this.OY[i] : this.H / 2 + Math.sin(a) * r;
      this.VX[i] = 0;
      this.VY[i] = 0;
      this.CAP[i] = 0;
      this.DEAD[i] = 0;
      this.SX[i] = this.X[i];
      this.SY[i] = this.Y[i];
    }
    this.introT = this.reduce ? -1 : 0;
  }

  // ---------------------------------------------------------------- physics

  private radius(p: AttractorProfile): number {
    const base = p.radiusBasis === 'width' ? this.W : Math.min(this.W, this.H);
    return Math.max(p.radiusMin, Math.min(p.radiusMax, base * p.radiusShare));
  }

  private collapse(k: number): void {
    const v = this.cfg.vanish;
    let alive = 0;
    for (let i = 0; i < this.N; i++) {
      if (this.DEAD[i]) continue;
      const dx = this.X[i] - this.px;
      const dy = this.Y[i] - this.py;
      const d = Math.sqrt(dx * dx + dy * dy);
      const nd = d - Math.max(v.shrinkMin, d * v.shrinkShare) * this.SG[i] * k;
      if (nd <= v.endDist) {
        this.DEAD[i] = 1;
        continue;
      }
      const ang = Math.atan2(dy, dx) + (v.spinBase + v.spinK / (d + v.spinOffset)) * k;
      this.X[i] = this.px + Math.cos(ang) * nd;
      this.Y[i] = this.py + Math.sin(ang) * nd;
      alive++;
    }
    if (!alive) {
      this.phase = 2;
      this.goneAt = performance.now();
    }
  }

  private step(dt: number): void {
    const cfg = this.cfg;
    const at = cfg.attractor;
    const sp = at.spiral;
    const hm = cfg.home;
    const k = Math.min(dt / cfg.frame.baseMs, cfg.frame.maxK);
    const blend = 1 - Math.pow(hm.farBlend, k);
    const prof = this.phoneMq.matches ? at.phone : at.desktop;
    const R = this.radius(prof);
    const reach = R * at.reachFactor;
    const reach2 = reach * reach;
    // phones have a smaller radius: speeds scale with it (sc), pull is firmer and pixels are let go later
    const sc = prof.scaleWithRadius ? R / at.scaleRef : 1;
    const spin = prof.spin;
    const lose2 = R * R * prof.releaseR2;
    const pullK = prof.pullK;
    const { X, Y, VX, VY, OX, OY, RO, SG, CAP } = this;
    let dx = 0;
    let dy = 0;
    let d: number;
    let caught = 0;

    if (this.phase) {
      if (this.phase === 1) this.collapse(k);
      return;
    }
    if (this.holding) this.introT = -1; // grabbing the banner hands control to the normal physics

    if (this.introT >= 0) {
      // timed assembly: the clock only runs while frames are drawn, and one long frame cannot skip ahead
      const it = cfg.intro;
      this.introT += Math.min(dt, it.maxFrameMs);
      const u = Math.min(1, this.introT / it.ms);
      const lagSpan = cfg.random.gainSpan;
      for (let i = 0; i < this.N; i++) {
        const lag = ((SG[i] - cfg.random.gainMin) / lagSpan) * it.maxLag; // each pixel starts a bit later
        const v = Math.min(1, Math.max(0, (u - lag) / (1 - it.maxLag)));
        const e = 1 - Math.pow(1 - v, 3);
        X[i] = this.SX[i] + (OX[i] - this.SX[i]) * e;
        Y[i] = this.SY[i] + (OY[i] - this.SY[i]) * e;
        VX[i] = 0;
        VY[i] = 0;
      }
      if (u >= 1) this.introT = -1;
      return;
    }

    for (let i = 0; i < this.N; i++) {
      if (this.holding) {
        dx = X[i] - this.px;
        dy = Y[i] - this.py;
        const d2 = dx * dx + dy * dy;
        if (d2 < reach2) CAP[i] = 1;
        else if (d2 > lose2) CAP[i] = 0;
      } else CAP[i] = 0;

      if (CAP[i]) {
        caught++;
        // the attractor only changes velocity, never position, so pixels keep their momentum when it moves
        d = Math.sqrt(dx * dx + dy * dy) + 0.001;
        const ux = dx / d;
        const uy = dy / d;
        const ring =
          R * (at.ringMin + (at.ringSpan * RO[i]) / (cfg.random.ringMin + cfg.random.ringMax));
        const near = 1 - Math.min(1, d / reach);
        const boost = 1 + Math.min(sp.boostMax, near * sp.boostNearFactor);
        const speed =
          Math.min(
            sp.maxSpeed,
            Math.min(sp.baseSpeed, sp.speedK / (d / sc + sp.speedOffset)) * boost * SG[i],
          ) *
          sc *
          spin;
        const inward = Math.min((speed * sp.inwardShare) / (sc * spin), (d - ring) * pullK * boost);
        const grip = 1 - Math.pow(sp.gripBase - sp.gripNear * near * boost, k);
        const vt = VY[i] * ux - VX[i] * uy; // current speed around the attractor
        const bend =
          Math.min((vt * vt) / Math.max(d, sp.bendMinDist * sc), sp.bendMax * sc) *
          (d < reach ? 1 : 0);
        VX[i] += (-ux * inward - uy * speed - VX[i]) * grip - ux * bend * k;
        VY[i] += (-uy * inward + ux * speed - VY[i]) * grip - uy * bend * k;
        X[i] += VX[i] * k;
        Y[i] += VY[i] * k;
      } else {
        // steer home: speed eases with distance, no overshoot, then snap
        dx = OX[i] - X[i];
        dy = OY[i] - Y[i];
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < hm.snapDist && VX[i] * VX[i] + VY[i] * VY[i] < hm.snapSpeed2) {
          X[i] = OX[i];
          Y[i] = OY[i];
          VX[i] = 0;
          VY[i] = 0;
        } else {
          const homeSpeed = Math.min(hm.maxSpeed, d * hm.distK + hm.baseSpeed) / (d + 0.001);
          // close to home the velocity follows its target faster, so it cannot lag behind and swing past
          const b2 = d < hm.nearDist ? 1 - Math.pow(hm.nearBlend, k) : blend;
          VX[i] += (dx * homeSpeed - VX[i]) * b2;
          VY[i] += (dy * homeSpeed - VY[i]) * b2;
          // never travel more than a fraction of the remaining distance in one frame: no overshoot possible
          const vm = Math.sqrt(VX[i] * VX[i] + VY[i] * VY[i]);
          const vmax = (d * hm.maxStepShare + hm.maxStepBase) / k;
          if (vm > vmax) {
            VX[i] *= vmax / vm;
            VY[i] *= vmax / vm;
          }
          X[i] += VX[i] * k;
          Y[i] += VY[i] * k;
        }
      }
    }

    // everything gathered and held long enough: swallow it
    const vn = cfg.vanish;
    if (this.holding && this.N && caught === this.N) this.charge += k * cfg.frame.baseMs;
    else this.charge = Math.max(0, this.charge - k * vn.chargeDecayMs);
    if (this.charge >= vn.holdMs) this.phase = 1;
  }

  // ---------------------------------------------------------------- drawing

  private draw(): void {
    const ctx = this.ctx;
    const vn = this.cfg.vanish;
    ctx.clearRect(0, 0, this.W, this.H);
    if (this.holding && !this.phase) {
      const R = this.radius(
        this.phoneMq.matches ? this.cfg.attractor.phone : this.cfg.attractor.desktop,
      );
      const glow = this.cfg.glow;
      const g = ctx.createRadialGradient(this.px, this.py, 0, this.px, this.py, R);
      g.addColorStop(0, glow.inner);
      g.addColorStop(0.35, glow.mid);
      g.addColorStop(1, glow.outer);
      ctx.fillStyle = g;
      ctx.fillRect(this.px - R, this.py - R, R * 2, R * 2);
    }
    const NB = this.cfg.color.buckets;
    for (let b = 0; b < NB; b++) {
      ctx.fillStyle = this.colors[b];
      for (let i = this.bucketStart[b]; i < this.bucketStart[b + 1]; i++) {
        if (this.DEAD[i]) continue;
        let sz = this.size;
        // shrink on the way in
        if (this.phase) {
          sz *= Math.min(
            1,
            vn.sizeMin + Math.hypot(this.X[i] - this.px, this.Y[i] - this.py) / vn.sizeDist,
          );
        }
        ctx.fillRect(this.X[i], this.Y[i], sz, sz);
      }
    }
    if (this.holding && this.phase) this.sink(performance.now());
  }

  /** Small glint where the pixels slip away; fades out once the last one is gone. */
  private sink(t: number): void {
    const ctx = this.ctx;
    const vn = this.cfg.vanish;
    const r = vn.glintRadius;
    const fade = this.phase === 2 ? 1 - (t - this.goneAt) / vn.glintFadeMs : 1;
    if (fade <= 0) return;
    const g = ctx.createRadialGradient(this.px, this.py, 0, this.px, this.py, r);
    g.addColorStop(0, `rgba(0,0,0,${fade})`);
    g.addColorStop(0.45, `rgba(0,0,0,${0.85 * fade})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(this.px - r, this.py - r, r * 2, r * 2);
    const closing = this.phase === 2 ? 1 - fade : (t % vn.ringPeriodMs) / vn.ringPeriodMs; // ring closing in on the point
    ctx.strokeStyle = `rgba(0,0,0,${0.85 * fade * (0.3 + 0.7 * closing)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(this.px, this.py, 2.4 + 19.2 * (1 - closing), 0, 6.2832);
    ctx.stroke();
  }

  // ---------------------------------------------------------------- loop

  private readonly loop = (t: number): void => {
    if (!this.running) return;
    const fr = this.cfg.frame;
    const ad = this.cfg.adaptive;
    let dt = t - this.t0;
    this.t0 = t;
    if (dt > fr.maxDtMs) dt = fr.resetDtMs;
    this.step(dt);
    this.draw();
    this.frameAvg = this.frameAvg * ad.smoothing + dt * (1 - ad.smoothing);
    // adaptive budget (Auto only): slow frames lower the particle count
    if (
      this.mode === 'auto' &&
      t - this.lastBuild > ad.afterMs &&
      this.frameAvg > ad.frameMsLimit &&
      this.currentBudget() > ad.minBudget
    ) {
      this.adaptive *= ad.shrink;
      this.build();
    }
    if (this.onStats && t - this.statsAt > this.cfg.stats.everyMs) {
      this.statsAt = t;
      this.onStats({ pixels: this.N, fps: Math.round(1000 / Math.max(this.frameAvg, 1)) });
    }
    requestAnimationFrame(this.loop);
  };

  private readonly updateRunning = (): void => {
    const should =
      this.ready && !this.reduce && this.visible && !document.hidden && !this.manuallyPaused;
    if (should && !this.running) {
      this.running = true;
      this.t0 = performance.now();
      requestAnimationFrame(this.loop);
    } else if (!should && this.running) {
      this.running = false;
    }
  };

  // ---------------------------------------------------------------- input

  private setPointer(e: PointerEvent): void {
    const r = this.canvas.getBoundingClientRect();
    this.px = e.clientX - r.left;
    this.py = e.clientY - r.top;
  }

  private readonly onPointerDown = (e: PointerEvent): void => {
    this.onPress?.();
    if (this.reduce) return;
    this.setPointer(e);
    this.holding = true;
    this.downAt = performance.now();
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // capture is a convenience only
    }
  };

  private readonly onPointerMove = (e: PointerEvent): void => this.setPointer(e);

  private readonly onTouchMove = (e: TouchEvent): void => {
    if (this.holding && e.cancelable && performance.now() - this.downAt > 200) e.preventDefault();
  };

  private readonly release = (): void => {
    if (!this.holding) return;
    this.holding = false; // CAP flags stay set until the next step so the kick below can use them
    if (this.phase) {
      this.scatter(); // swallowed: reassemble the way the page loads
      return;
    }
    this.charge = 0;
    const rel = this.cfg.release;
    for (let i = 0; i < this.N; i++) {
      if (!this.CAP[i]) continue;
      const dx = this.X[i] - this.px;
      const dy = this.Y[i] - this.py;
      const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
      const kick = rel.kickMin + Math.random() * rel.kickSpan;
      this.VX[i] += (dx / d) * kick;
      this.VY[i] += (dy / d) * kick;
    }
  };

  private readonly onResize = (): void => {
    clearTimeout(this.resizeTimer);
    this.resizeTimer = window.setTimeout(() => {
      if (!this.ready) return;
      if (this.canvas.clientWidth === this.W && this.canvas.clientHeight === this.H) return;
      this.adaptive = 1;
      this.build();
    }, 200);
  };
}
