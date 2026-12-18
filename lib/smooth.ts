import type Lenis from 'lenis';

/**
 * Lenis runs only on desktop pointer devices that allow motion. Scrubbed
 * ScrollTriggers use `scrub: true` (no catch-up), so the two smoothings never
 * stack into lag.
 */
export const SMOOTH_QUERY = '(pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)';

let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}
export function getLenis(): Lenis | null {
  return instance;
}
