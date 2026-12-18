'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MOTION_POINTER, dur, ease, qaReduced } from '@/lib/motion';

/**
 * Desktop pointer only: a small ivory pill that trails the pointer and names
 * what is under it over [data-cursor] targets ("View", "Play", "Tell us"). It
 * keeps the native cursor, never intercepts clicks, and hides over buttons.
 */
export function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (qaReduced()) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_POINTER, () => {
      setOn(true);
      return () => setOn(false);
    });
    return () => mm.revert();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !on) return;
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
    let current: HTMLElement | null = null;
    let placed = false;
    const show = (label: string) => {
      el.textContent = label;
      gsap.to(el, { scale: 1, opacity: 1, duration: dur.fast, ease: ease.soft, overwrite: 'auto' });
    };
    const hide = () => {
      gsap.to(el, { scale: 0, opacity: 0, duration: dur.fast, ease: ease.soft, overwrite: 'auto' });
    };
    const move = (e: PointerEvent) => {
      if (!placed) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        placed = true;
      } else {
        x(e.clientX);
        y(e.clientY);
      }
      const t = e.target as Element | null;
      const target = t?.closest<HTMLElement>('[data-cursor]') ?? null;
      const overButton = !!t?.closest('[data-btn], button, .nav');
      const next = target && !overButton ? target : null;
      if (next !== current) {
        current = next;
        if (next) show(next.dataset.cursor || '');
        else hide();
      }
    };
    const leave = () => {
      current = null;
      hide();
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', leave, { passive: true }); // the target under a still pointer changes as the page moves
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', leave);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [on]);

  if (!on) return null;
  return <div ref={ref} aria-hidden="true" className="cursor-label" />;
}
