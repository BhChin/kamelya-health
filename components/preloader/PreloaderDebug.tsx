'use client';

import { useEffect, useState } from 'react';
import { currentVariant, replayPreloader } from './controller';
import type { VariantId } from './variant';

const DEBUG_KEY = 'kamelya:preloader-debug';

/**
 * Whether to show the panel. Always in local development. On deployed builds
 * only with `?debug=preloader`, remembered in localStorage so it stays on
 * later visits from that browser; `?debug=off` forgets it.
 */
function shouldShow(): boolean {
  if (process.env.NODE_ENV === 'development') return true;
  try {
    const flag = new URLSearchParams(location.search).get('debug');
    if (flag === 'preloader') localStorage.setItem(DEBUG_KEY, '1');
    else if (flag === 'off') localStorage.removeItem(DEBUG_KEY);
    return localStorage.getItem(DEBUG_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * The preloader test control: a dark pill, bottom-right, with a Replay
 * button (variant C is the only preloader). It
 * sits above the page and below the preloader overlay (z 9000 < 9999).
 * Never shown to ordinary visitors.
 */
export function PreloaderDebug() {
  const [variant, setVariant] = useState<VariantId | null>(null);

  useEffect(() => {
    if (shouldShow()) setVariant(currentVariant());
  }, []);

  if (!variant) return null;

  return (
    <div className="preloader-debug" role="group" aria-label="Preloader test control">
      <span className="preloader-debug-label">Preloader</span>
      <button type="button" className="preloader-debug-btn preloader-debug-replay" onClick={() => replayPreloader(variant)}>
        Replay
      </button>
    </div>
  );
}
