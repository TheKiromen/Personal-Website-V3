/** Footer: puts in the email address and the year, and runs the copy button. */
import { site } from '../content/site';

const COPIED_MS = 1500;

export function initFooter(): void {
  const footer = document.querySelector<HTMLElement>('#links');
  if (!footer) return;

  const year = footer.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  // iOS Safari shows :active (the pressed pixels) only when a touch listener exists
  footer.addEventListener('touchstart', () => undefined, { passive: true });

  const placeholder = footer.querySelector<HTMLElement>('[data-mail]');
  const copy = footer.querySelector<HTMLButtonElement>('.copy-btn');
  if (!placeholder || !copy) return;

  const address = atob(site.footer.emailBase64);
  const link = document.createElement('a');
  link.className = 'stretch handle';
  link.href = `mailto:${address}`;
  link.target = '_blank'; // a webmail handler would otherwise replace this page
  link.rel = 'noopener noreferrer';
  link.textContent = address;
  placeholder.replaceWith(link);

  let reset: number | undefined;
  const label = (copied: boolean): void => {
    copy.classList.toggle('is-done', copied);
    copy.setAttribute('aria-label', copied ? 'Copied' : 'Copy email address');
  };
  copy.addEventListener('click', () => {
    // Missing on insecure pages; the address stays visible, so fail quietly
    navigator.clipboard?.writeText(address).then(
      () => {
        label(true);
        window.clearTimeout(reset);
        reset = window.setTimeout(() => label(false), COPIED_MS);
      },
      () => undefined,
    );
  });
  copy.hidden = false;
}
