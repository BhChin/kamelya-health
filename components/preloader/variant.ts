import type { ComponentType, RefObject } from 'react';
import type gsap from 'gsap';

export type VariantId = 'c';

export const DEFAULT_VARIANT: VariantId = 'c';
export const VARIANT_KEY = 'kamelya:preloader-variant';

/** Every lotus petal grows from this point of the LotusMark viewBox. */
export const ORIGIN = '455 470';

export const PETALS = [
  'petal-low-left',
  'petal-low-right',
  'petal-mid-left',
  'petal-mid-right',
  'petal-upper-left',
  'petal-upper-right',
  'petal-top',
] as const;

export interface LockupRefs {
  lotus: RefObject<SVGSVGElement | null>;
  name: RefObject<HTMLDivElement | null>;
}

export interface BuildContext {
  /** The overlay itself. */
  root: HTMLElement;
  /** The centred column holding the lotus and the name. */
  lockup: HTMLElement;
  lotus: SVGSVGElement;
  /** The name block: the letter wrapper. */
  name: HTMLElement;
}

export interface PreloaderVariant {
  id: VariantId;
  /** When the name starts to appear: the font gate pauses here if Instrument Sans is still loading. */
  nameAt: number;
  /** When the exit starts: `preloader:done` fires here, and the hero image hold happens here. */
  exitAt: number;
  Lockup: ComponentType<LockupRefs>;
  /** Builds the whole paused timeline, exit included. */
  build(ctx: BuildContext): gsap.core.Timeline;
}

function isVariant(v: string | null | undefined): v is VariantId {
  return v === 'c';
}

export function readSavedVariant(): VariantId | null {
  try {
    const v = localStorage.getItem(VARIANT_KEY);
    return isVariant(v) ? v : null;
  } catch {
    return null;
  }
}

export function saveVariant(v: VariantId) {
  try {
    localStorage.setItem(VARIANT_KEY, v);
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
}

/** URL parameter first (and saved), then the saved choice, then the default. */
export function resolveVariant(): VariantId {
  try {
    const fromUrl = new URLSearchParams(location.search).get('preloader')?.toLowerCase();
    if (isVariant(fromUrl)) {
      saveVariant(fromUrl);
      return fromUrl;
    }
  } catch {
    /* no location: fall through */
  }
  return readSavedVariant() ?? DEFAULT_VARIANT;
}

/**
 * How far below its lockup position the lotus starts so that it sits at the
 * optical centre of the screen: half of everything under it in the column,
 * the gap and the name block. Read from layout, never from transforms, so a
 * rebuilt timeline (React strict mode) measures the same.
 */
export function lotusStartOffset(lockup: HTMLElement, name: HTMLElement): number {
  const gap = parseFloat(getComputedStyle(lockup).rowGap) || 0;
  return (gap + name.offsetHeight) / 2;
}
