'use client';

import { useEffect, useState } from 'react';
import { ribbonServices } from '@/content/care';
import { PauseIcon, PlayIcon } from './icons';

function Copy() {
  return (
    <span className="ribbon-copy">
      {ribbonServices.map((s, i) => (
        <span key={s} className="ribbon-item">
          <span className={i % 3 === 2 ? 'ribbon-fill' : 'ribbon-outline'}>{s}</span>
          <span className="ribbon-outline"> · </span>
        </span>
      ))}
    </span>
  );
}

/**
 * Move 4: a slow sideways line of services as texture. Pure CSS animation,
 * paused on hover, on focus of its control, or by the toggle (WCAG 2.2.2).
 * The text is aria-hidden; the footer lists the same services as links.
 */
export function Ribbon() {
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <div className="ribbon" data-paused={paused ? '' : undefined}>
      <div className="ribbon-track" aria-hidden="true">
        <Copy />
        <Copy />
      </div>
      {ready && (
        <button
          type="button"
          className="ribbon-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
          <span className="sr-only">Pause the moving list of services</span>
        </button>
      )}
    </div>
  );
}
