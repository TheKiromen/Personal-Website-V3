import { site } from '../content/site';

/** About is static HTML (readable without JS); this fills the text from content. */
export function initAbout(): void {
  const a = site.about;
  const set = (key: string, text: string): void => {
    const el = document.querySelector<HTMLElement>(`[data-about="${key}"]`);
    if (el) el.textContent = text;
  };
  set('headline', a.headline);
  set('whatIDo', a.whatIDo);
  set('howIWork', a.howIWork);
  set('years', `${a.years}+`);
  set('yearsCaption', a.yearsCaption);

  const list = document.querySelector<HTMLElement>('[data-about="interests"]');
  if (list) {
    list.replaceChildren(
      ...a.interests.map((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        return li;
      }),
    );
  }
  document.querySelector('.portrait')?.setAttribute('aria-label', a.portraitAlt);
}
