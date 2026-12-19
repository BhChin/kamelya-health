import { resolveVariant, saveVariant, type VariantId } from './variant';

export interface ReplayRequest {
  seq: number;
  variant: VariantId;
}

type Listener = (request: ReplayRequest) => void;

let listener: Listener | null = null;
let seq = 0;
let current: VariantId | null = null;

/** The variant the page is using: resolved once, then whatever was last chosen. */
export function currentVariant(): VariantId {
  if (!current) current = resolveVariant();
  return current;
}

/** The mounted Preloader registers here; there is only ever one. */
export function onReplay(fn: Listener): () => void {
  listener = fn;
  return () => {
    if (listener === fn) listener = null;
  };
}

/**
 * Plays the preloader again, from the start, without reloading: kills the
 * running one, ignores the once-per-session flag, scrolls to the top, and
 * asks the hero (`preloader:replay`) to rewind so its entrance runs again on
 * `preloader:done`. With a variant, it also becomes the saved choice.
 */
export function replayPreloader(variant?: VariantId) {
  const v = variant ?? currentVariant();
  current = v;
  saveVariant(v);
  listener?.({ seq: ++seq, variant: v });
}

declare global {
  interface Window {
    replayPreloader?: typeof replayPreloader;
  }
}
if (typeof window !== 'undefined') window.replayPreloader = replayPreloader;
