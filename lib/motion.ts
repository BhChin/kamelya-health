/** Shared gate for every GSAP move: motion allowed, any width. */
export const MOTION_ANY = '(prefers-reduced-motion: no-preference)';

/** `?motion=reduce` QA switch, set pre-paint in app/layout.tsx. */
export function qaReduced(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('qa-reduce');
}
