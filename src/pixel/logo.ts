import type { BannerConfig } from './config';

const warn = (message: string): void => console.warn(`[banner] ${message}`);

/**
 * Loads the logo and checks that the browser lets us read its pixels (same origin, not opened from disk).
 * Resolves to null on any failure, in which case the engine draws the fallback text instead.
 */
export function loadLogo(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      // SVG files without width and height report a size of 0 in some browsers
      if (!img.naturalWidth || !img.naturalHeight) {
        warn('logo has no intrinsic size (give an SVG explicit width, height and viewBox)');
        resolve(null);
        return;
      }
      try {
        const probe = document.createElement('canvas');
        probe.width = probe.height = 1;
        const pctx = probe.getContext('2d');
        pctx?.drawImage(img, 0, 0);
        pctx?.getImageData(0, 0, 1, 1); // throws when the image is blocked (tainted)
      } catch {
        warn('the browser blocked reading the logo pixels (open the page through a web server)');
        resolve(null);
        return;
      }
      resolve(img);
    };
    img.onerror = () => {
      warn(`could not load the logo at ${src}`);
      resolve(null);
    };
    img.src = src;
  });
}

/**
 * Draws the logo (or the fallback text) centred on an offscreen canvas of the banner size and returns its
 * RGBA data. Only the alpha channel is used by the sampler.
 */
export function rasterizeLogo(
  img: HTMLImageElement | null,
  width: number,
  height: number,
  fit: BannerConfig['logo'],
  fallbackText: string,
): Uint8ClampedArray {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return new Uint8ClampedArray(width * height * 4);

  if (img) {
    const scale = Math.min(
      (width * fit.fitW) / img.naturalWidth,
      (height * fit.fitH) / img.naturalHeight,
    );
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
  } else {
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 100px Verdana, sans-serif';
    const measured = ctx.measureText(fallbackText).width || 1;
    const size = Math.min(height * 0.52, ((width * fit.fitW) / measured) * 100);
    ctx.font = `bold ${size}px Verdana, sans-serif`;
    ctx.fillText(fallbackText, width / 2, height / 2);
  }
  return ctx.getImageData(0, 0, width, height).data;
}
