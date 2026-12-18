import type Lenis from 'lenis';

/**
 * Lenis runs only on desktop pointer devices that allow motion. The same query
 * tells the GSAP scrubs to shorten while it runs, so the two smoothings do not
 * stack into lag.
 */
export const SMOOTH_QUERY = '(pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)';

/** Scrub values (seconds of catch-up) with and without Lenis smoothing the wheel. */
export const SCRUB = {
  hero: { native: 0.6, smooth: 0.3 },
  lotus: { native: 0.8, smooth: 0.3 },
} as const;

let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}
export function getLenis(): Lenis | null {
  return instance;
}

/** Jump straight to a scroll position, through Lenis when it is running. */
export function jumpTo(top: number) {
  if (instance) instance.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
}
