/** Shared media query helpers. Queries live here so breakpoints are not repeated in code. */

export const queries = {
  narrow: '(max-width: 800px)',
  phone: '(max-width: 600px)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
  finePointer: '(hover: hover) and (pointer: fine)',
} as const;

export type QueryName = keyof typeof queries;

/** Current state of a named query. */
export function matches(name: QueryName): boolean {
  return window.matchMedia(queries[name]).matches;
}

/** Subscribe to changes of a named query. Returns an unsubscribe function. */
export function onMediaChange(name: QueryName, callback: (matches: boolean) => void): () => void {
  const mql = window.matchMedia(queries[name]);
  const handler = (event: MediaQueryListEvent): void => callback(event.matches);
  mql.addEventListener('change', handler);
  return () => mql.removeEventListener('change', handler);
}

export const prefersReducedMotion = (): boolean => matches('reducedMotion');
