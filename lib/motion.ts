/** Shared gate for every GSAP move. */
export const MOTION_DESKTOP = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';
export const MOTION_ANY = '(prefers-reduced-motion: no-preference)';

/**
 * Move 1 eases the hero photo in from HERO_ZOOM to 1. The photo is never drawn
 * larger than HERO_MAX_DRAW times its natural size (in CSS pixels), so a
 * 1920px source is not visibly upscaled: the zoom shrinks, down to none, on
 * screens where object-cover is already enlarging it.
 */
export const HERO_ZOOM = 1.12;
export const HERO_MAX_DRAW = 1.25;

/** Start scale for the hero media at this viewport. Same formula as the pre-paint gate. */
export function heroZoom(vw: number, vh: number, natural: { width: number; height: number } | null): number {
  if (!natural) return HERO_ZOOM;
  const cover = Math.max(vw / natural.width, vh / natural.height);
  return Math.max(1, Math.min(HERO_ZOOM, HERO_MAX_DRAW / cover));
}

/** `?motion=reduce` QA switch, set pre-paint in app/layout.tsx. */
export function qaReduced(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('qa-reduce');
}
