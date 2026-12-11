import { site } from '../content/site';
import { PixelBanner, type BannerStats, type DensityMode } from '../pixel/engine';
import { loadLogoShapes } from '../pixel/shapes';

/** Starts the pixel banner: reads the logo SVG's shapes (same origin), then hands them to the engine. */
export function initBanner(): PixelBanner | null {
  const canvas = document.querySelector<HTMLCanvasElement>('.banner-canvas');
  const hint = document.querySelector<HTMLElement>('.hint');
  const readout = document.querySelector<HTMLElement>('.readout-text');
  const buttons = document.querySelectorAll<HTMLButtonElement>('.controls .btn');
  if (!canvas) return null;

  canvas.setAttribute('aria-label', site.banner.canvasLabel);
  const hintText = hint?.querySelector('.hint-text');
  if (hintText) hintText.textContent = site.banner.hint;

  const onStats = ({ pixels, fps }: BannerStats): void => {
    if (!readout) return;
    const count = `${pixels.toLocaleString('en-US')} pixels`;
    readout.textContent = fps === null ? count : `${count} · ${fps} fps`;
  };

  const banner = new PixelBanner({
    canvas,
    fallbackText: site.name,
    onPress: () => hint?.classList.add('gone'),
    onStats,
  });

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      banner.setDensity(button.dataset.d as DensityMode);
      buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    });
  });

  void loadLogoShapes(`${import.meta.env.BASE_URL}${site.banner.logoSrc}`).then((shapes) =>
    banner.setLogo(shapes),
  );
  return banner;
}
