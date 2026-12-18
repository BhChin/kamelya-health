'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ribbonServices } from '@/content/care';
import { getLenis } from '@/lib/smooth';
import { MOTION_ANY, qaReduced } from '@/lib/motion';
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

const BASE_SECONDS = 60; // one copy's width per minute, as the CSS fallback

/**
 * A slow sideways line of services as texture. Without JS (or motion) it is
 * the CSS keyframe; with motion the ticker drives it so scroll velocity speeds
 * it up (to 3x), scrolling up reverses it, and it skews up to 4deg with the
 * velocity, all easing back when the page settles. Paused on hover, on focus
 * of its control, or by the toggle (WCAG 2.2.2). The text is aria-hidden; the
 * footer lists the same services as links.
 */
export function Ribbon() {
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  pausedRef.current = paused;
  useEffect(() => setReady(true), []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track || qaReduced()) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_ANY, () => {
      root.setAttribute('data-js', '');
      let x = 0;
      let factor = 1; // 1..3
      let dir = 1; // 1 forward, -1 reversed
      let skew = 0;
      let lastY = window.scrollY;
      let hover = false;
      const onEnter = () => (hover = true);
      const onLeave = () => (hover = false);
      root.addEventListener('pointerenter', onEnter);
      root.addEventListener('pointerleave', onLeave);
      root.addEventListener('focusin', onEnter);
      root.addEventListener('focusout', onLeave);

      const tick = (_t: number, dt: number) => {
        const half = track.scrollWidth / 2;
        if (!half) return;
        const lenis = getLenis();
        const y = window.scrollY;
        const v = lenis ? lenis.velocity : (y - lastY) / Math.max(1, dt / 16.7); // px per frame
        lastY = y;
        const speed = Math.min(Math.abs(v), 40) / 40; // 0..1
        const targetFactor = 1 + speed * 2;
        if (v < -0.5) dir = -1;
        else if (v > 0.5) dir = 1;
        const still = pausedRef.current || hover;
        factor += ((still ? 0 : targetFactor) - factor) * 0.08;
        skew += (Math.max(-4, Math.min(4, v / 6)) - skew) * 0.08;
        x -= (half / BASE_SECONDS) * (dt / 1000) * factor * dir;
        x = ((x % half) + half) % half; // 0..half, moving left
        gsap.set(track, { x: -x, skewX: skew });
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        root.removeEventListener('pointerenter', onEnter);
        root.removeEventListener('pointerleave', onLeave);
        root.removeEventListener('focusin', onEnter);
        root.removeEventListener('focusout', onLeave);
        root.removeAttribute('data-js');
        gsap.set(track, { clearProps: 'transform' });
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className="ribbon" data-paused={paused ? '' : undefined}>
      <div ref={trackRef} className="ribbon-track" aria-hidden="true">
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
