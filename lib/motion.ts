/** Shared gate for every GSAP move: motion allowed, any width. */
export const MOTION_ANY = '(prefers-reduced-motion: no-preference)';

/** Pointer-driven extras (hover, magnetic pull, cursor label): motion allowed on a mouse/trackpad device. */
export const MOTION_POINTER = '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)';

/** `?motion=reduce` QA switch, set pre-paint in app/layout.tsx. */
export function qaReduced(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('qa-reduce');
}

/** Touch-first device: no hover, no magnetic pull, no cursor label. */
export function isTouch(): boolean {
  return typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/* Motion tokens. CSS mirrors live in app/globals.css (--ease-soft, --dur-fast). */
export const ease = { out: 'expo.out', inOut: 'power3.inOut', soft: 'power2.out' } as const;
export const dur = { fast: 0.25, base: 0.6, slow: 1.0, reveal: 1.2 } as const;
export const stagger = { tight: 0.04, base: 0.08, loose: 0.14 } as const;
