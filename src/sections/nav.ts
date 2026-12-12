import { site } from '../content/site';

/** The nav is static HTML (links work without JS); this fills the brand text and tracks its height. */
export function initNav(): void {
  const name = document.querySelector<HTMLElement>('.brand-name');
  const role = document.querySelector<HTMLElement>('.brand-role');
  if (name) name.textContent = site.name;
  if (role) role.textContent = site.role;

  // The bar wraps to different heights, so anchor jumps need its real one
  const nav = document.querySelector<HTMLElement>('.nav');
  if (nav && 'ResizeObserver' in window) {
    new ResizeObserver(() => {
      document.documentElement.style.setProperty('--nav-height', `${nav.offsetHeight}px`);
    }).observe(nav);
  }
}
