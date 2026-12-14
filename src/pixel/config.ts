/**
 * All tuning numbers of the banner engine live here. They are ported from the approved wireframe,
 * so change them only on purpose. Distances are in CSS pixels, times in milliseconds.
 */

/** How the attractor behaves; one profile for desktop and tablet, one for phones (600 px and below). */
export interface AttractorProfile {
  /** Attractor radius R = clamp(radiusMin, radiusMax, basis * radiusShare). */
  radiusMin: number;
  radiusMax: number;
  radiusShare: number;
  radiusBasis: 'minSide' | 'width';
  /** Pixels farther than sqrt(releaseR2) * R from the pointer are let go (R squared multiples). */
  releaseR2: number;
  /** How firmly caught pixels are pulled in towards their inner ring. */
  pullK: number;
  /** Spin speed multiplier. */
  spin: number;
  /** Phones: speeds scale with the radius (sc = R / scaleRef) because the radius is small. */
  scaleWithRadius: boolean;
}

export const bannerConfig = {
  /**
   * Particle budget: the sampling step grows until the count fits. Auto uses desktop or phone, scaled up
   * with the banner area (autoAreaRef is the area where scale 1 applies, autoAreaMaxScale the cap). The
   * density buttons use the fixed numbers.
   */
  budget: {
    desktop: 3500,
    phone: 1500,
    autoAreaRef: 800 * 400,
    autoAreaMaxScale: 2.5,
    density: { low: 1500, med: 3500, high: 7000 },
  },

  /** Readout of particle count and frame rate. */
  stats: { everyMs: 250 },

  /**
   * Adaptive budget (internal only): if the average frame time stays high, the budget drops.
   * 40 ms is 25 fps, so a browser capped at 30 fps (battery saving) keeps its pixels.
   */
  adaptive: { frameMsLimit: 40, afterMs: 2500, shrink: 0.75, minBudget: 800, smoothing: 0.95 },

  /**
   * Sampling grid. The step is whole device pixels (so spacing and square size are uniform, no moire)
   * and grows until the count fits the budget; with a logo it is also locked to the squares' lattice
   * (see sampling.ts), which may resize the logo by up to maxNudge (share of its fitted size). A path
   * cell is filled when its centre or two of its four quarter points hit.
   */
  sampling: { startStep: 2, maxStep: 30, sizeFactor: 0.78, minSize: 1.5, maxNudge: 0.15 },

  /**
   * The drawn logo (its shapes' bounding box, not the SVG canvas with its empty margins) is scaled to
   * fit inside this share of the banner, then nudged by up to sampling.maxNudge to fit the lattice.
   * alphaThreshold applies only to the fallback text.
   */
  logo: { fitW: 0.8, fitH: 0.7, alphaThreshold: 128 },

  /**
   * Colour: buckets from teal to green, left to right across the logo. The window is the part of the
   * page gradient used (more blue than the buttons). curveMid is the colour midpoint of that gradient.
   */
  color: { buckets: 16, windowFrom: 0.15, windowTo: 0.7, curveMid: 0.65 },

  /**
   * Frame time handling. maxK and maxDtMs cap a long frame so one hiccup cannot make pixels jump.
   * maxMeasuredMs caps what a run of long frames adds to the measured frame rate.
   */
  frame: { baseMs: 16.67, maxK: 2.5, maxDtMs: 100, resetDtMs: 16.67, maxMeasuredMs: 1000 },

  /** Assembly on load (and after a vanish). Fixed duration, whatever the frame rate. */
  intro: { ms: 2000, maxLag: 0.3, maxFrameMs: 34, scatterMinR: 0.5, scatterSpanR: 0.5 },

  /** Per-pixel randomness: individual inner ring (ring) and individual speed factor (gain). */
  random: { ringMin: 24, ringMax: 150, ringShareOfSide: 0.3, gainMin: 0.7, gainSpan: 0.6 },

  attractor: {
    /** Pixels within reachFactor * R of the pointer are caught. */
    reachFactor: 1.1,
    /** Phones: spin and speeds scale with R / scaleRef. */
    scaleRef: 112,
    /** Inner ring where a caught pixel circles: R * (ringMin + ringSpan * its random share). */
    ringMin: 0.1,
    ringSpan: 0.45,
    desktop: {
      radiusMin: 88,
      radiusMax: 187,
      radiusShare: 0.33,
      radiusBasis: 'minSide',
      releaseR2: 4.67,
      pullK: 0.12,
      spin: 1,
      scaleWithRadius: false,
    } as AttractorProfile,
    phone: {
      radiusMin: 44,
      radiusMax: Infinity,
      radiusShare: 0.15,
      radiusBasis: 'width',
      releaseR2: 7.84,
      pullK: 0.15,
      spin: 0.8,
      scaleWithRadius: true,
    } as AttractorProfile,
    /** Spiral speed: min(maxSpeed, min(baseSpeed, speedK / (d / sc + speedOffset)) * boost * gain). */
    spiral: {
      maxSpeed: 12,
      baseSpeed: 9,
      speedK: 170,
      speedOffset: 10,
      inwardShare: 0.8,
      /** Pull is 1x at the rim and boostMax x a third of the way in. */
      boostNearFactor: 3,
      boostMax: 1,
      /** Grip: 1 - (gripBase - gripNear * near * boost) ^ k. Weak at the rim, firm near the centre. */
      gripBase: 0.95,
      gripNear: 0.1,
      /** Orbit bend keeps orbits from flinging wide. */
      bendMinDist: 12,
      bendMax: 8,
    },
  },

  /** Gliding home after release. No oscillation or overshoot, ever. */
  home: {
    snapDist: 2.5,
    snapSpeed2: 30,
    maxSpeed: 22,
    distK: 0.14,
    baseSpeed: 1.2,
    farBlend: 0.92,
    nearDist: 40,
    nearBlend: 0.7,
    maxStepShare: 0.3,
    maxStepBase: 0.4,
  },

  /** Small outward burst on release. */
  release: { kickMin: 2.5, kickSpan: 4.5 },

  /** Vanish: everything caught and held for holdMs shrinks and spirals into the pointer. */
  vanish: {
    holdMs: 1000,
    chargeDecayMs: 33,
    shrinkMin: 0.8,
    shrinkShare: 0.05,
    endDist: 2,
    spinBase: 0.05,
    spinK: 2,
    spinOffset: 14,
    /** Pixel size on the way in: min(1, sizeMin + distance / sizeDist). */
    sizeMin: 0.25,
    sizeDist: 45,
    glintRadius: 17,
    glintFadeMs: 350,
    ringPeriodMs: 420,
  },

  /** Soft glow under the pointer while holding. */
  glow: { inner: 'rgba(0,244,255,.28)', mid: 'rgba(0,173,181,.10)', outer: 'rgba(0,173,181,0)' },
};

export type BannerConfig = typeof bannerConfig;
