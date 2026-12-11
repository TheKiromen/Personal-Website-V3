/**
 * Fallback when the logo SVG cannot be loaded or read: the text is drawn centred on an offscreen canvas
 * of the banner size and its RGBA data returned. Only the alpha channel is used by the sampler.
 */
export function rasterizeText(
  text: string,
  width: number,
  height: number,
  fitW: number,
): Uint8ClampedArray {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return new Uint8ClampedArray(width * height * 4);

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 100px Verdana, sans-serif';
  const measured = ctx.measureText(text).width || 1;
  const size = Math.min(height * 0.52, ((width * fitW) / measured) * 100);
  ctx.font = `bold ${size}px Verdana, sans-serif`;
  ctx.fillText(text, width / 2, height / 2);
  return ctx.getImageData(0, 0, width, height).data;
}
