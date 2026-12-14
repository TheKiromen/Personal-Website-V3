import { site } from '../content/site.ts';
import { escape } from './escape.ts';

/**
 * Fills the %PLACEHOLDERS% of index.html from content. Used by vite.config.ts at build time, so the
 * page holds the real text without JavaScript and site.ts is the only place to edit it.
 */
export function fillPage(html: string): string {
  const { name, role, meta, banner, about, notFound } = site;
  const values: Record<string, string> = {
    TITLE: meta.title,
    DESCRIPTION: meta.description,
    SHARE_IMAGE_ALT: `Pixel logo with the name ${name} and the title ${role}`,
    NAME: name,
    ROLE: role,
    NOT_FOUND_TITLE: notFound.title,
    NOT_FOUND_TEXT: notFound.text,
    NOT_FOUND_BUTTON: notFound.button,
    CANVAS_LABEL: banner.canvasLabel,
    HINT: banner.hint,
    ABOUT_HEADLINE: about.headline,
    ABOUT_WHAT_I_DO: about.whatIDo,
    ABOUT_HOW_I_WORK: about.howIWork,
    ABOUT_YEARS: String(about.years),
    ABOUT_YEARS_CAPTION: about.yearsCaption,
    PORTRAIT_ALT: about.portraitAlt,
  };
  return html
    .replace(/%([A-Z_]+)%/g, (found: string, key: string) =>
      key in values ? escape(values[key]!) : found,
    )
    .replace(
      '<!-- interests -->',
      about.interests.map((text) => `<li>${escape(text)}</li>`).join(''),
    );
}
