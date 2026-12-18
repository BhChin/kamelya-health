'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { MOTION_ANY, MOTION_POINTER, qaReduced } from '@/lib/motion';

const REACH = 60; // px around the button where the pull starts
const PULL = 6; // px the button moves toward the cursor
const PULL_LABEL = 3; // px more for the label

type Pull = { x: gsap.QuickToFunc; y: gsap.QuickToFunc; lx: gsap.QuickToFunc; ly: gsap.QuickToFunc; near: boolean };

/**
 * One document-level driver for every [data-btn] on the page (Button.tsx), so
 * buttons stay server components. Pointer devices: magnetic pull within 60px
 * (quickTo, 0.4s power3). Every device with motion: press to 0.97 over 0.1s,
 * release with back.out(2) over 0.35s. Reduced motion: nothing.
 */
export function ButtonMotion() {
  useEffect(() => {
    if (qaReduced()) return;
    const mm = gsap.matchMedia();

    mm.add(MOTION_ANY, () => {
      const down = (e: PointerEvent) => {
        const btn = (e.target as Element).closest<HTMLElement>('[data-btn]');
        if (!btn || e.button !== 0) return;
        gsap.to(btn, { scale: 0.97, duration: 0.1, ease: 'power2.out', overwrite: 'auto' });
        const up = () => {
          gsap.to(btn, { scale: 1, duration: 0.35, ease: 'back.out(2)', overwrite: 'auto' });
          window.removeEventListener('pointerup', up);
          window.removeEventListener('pointercancel', up);
        };
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
      };
      document.addEventListener('pointerdown', down);
      return () => document.removeEventListener('pointerdown', down);
    });

    mm.add(MOTION_POINTER, () => {
      const pulls = new WeakMap<HTMLElement, Pull>();
      const near = new Set<HTMLElement>();
      let raf = 0;
      let px = 0;
      let py = 0;

      const pullFor = (btn: HTMLElement): Pull => {
        let p = pulls.get(btn);
        if (!p) {
          const label = btn.querySelector<HTMLElement>('.btn-label') ?? btn;
          const o = { duration: 0.4, ease: 'power3' };
          p = { x: gsap.quickTo(btn, 'x', o), y: gsap.quickTo(btn, 'y', o), lx: gsap.quickTo(label, 'x', o), ly: gsap.quickTo(label, 'y', o), near: false };
          pulls.set(btn, p);
        }
        return p;
      };

      const update = () => {
        raf = 0;
        const buttons = document.querySelectorAll<HTMLElement>('[data-btn]');
        buttons.forEach((btn) => {
          const r = btn.getBoundingClientRect();
          if (r.bottom < -REACH || r.top > innerHeight + REACH) return; // off screen
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const dx = px - cx;
          const dy = py - cy;
          const inside = Math.abs(dx) < r.width / 2 + REACH && Math.abs(dy) < r.height / 2 + REACH;
          const p = pullFor(btn);
          if (inside) {
            const fx = Math.max(-1, Math.min(1, dx / (r.width / 2 + REACH)));
            const fy = Math.max(-1, Math.min(1, dy / (r.height / 2 + REACH)));
            p.x(fx * PULL);
            p.y(fy * PULL);
            p.lx(fx * PULL_LABEL);
            p.ly(fy * PULL_LABEL);
            p.near = true;
            near.add(btn);
          } else if (p.near) {
            p.x(0);
            p.y(0);
            p.lx(0);
            p.ly(0);
            p.near = false;
            near.delete(btn);
          }
        });
      };

      const move = (e: PointerEvent) => {
        px = e.clientX;
        py = e.clientY;
        if (!raf) raf = requestAnimationFrame(update);
      };
      const leave = () => {
        near.forEach((btn) => {
          const p = pullFor(btn);
          p.x(0);
          p.y(0);
          p.lx(0);
          p.ly(0);
          p.near = false;
        });
        near.clear();
      };
      window.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerleave', leave);
      window.addEventListener('scroll', leave, { passive: true });
      return () => {
        window.removeEventListener('pointermove', move);
        document.removeEventListener('pointerleave', leave);
        window.removeEventListener('scroll', leave);
        if (raf) cancelAnimationFrame(raf);
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
