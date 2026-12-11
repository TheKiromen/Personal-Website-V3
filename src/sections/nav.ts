import { site } from '../content/site';

/** The nav is static HTML (links work without JS); this only fills the brand text from content. */
export function initNav(): void {
  const name = document.querySelector<HTMLElement>('.brand-name');
  const role = document.querySelector<HTMLElement>('.brand-role');
  if (name) name.textContent = site.name;
  if (role) role.textContent = site.role;
}
