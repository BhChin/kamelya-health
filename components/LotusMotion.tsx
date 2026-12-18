'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { qaReduced } from '@/lib/motion';
import { SCRUB, SMOOTH_QUERY, jumpTo } from '@/lib/smooth';

const QUERY = '(min-width: 1100px) and (prefers-reduced-motion: no-preference)';

/**
 * Opens the lotus on scroll: every petal starts at 0deg (stacked, centre on
 * top) and fans to its angle over 60vh, no pin: scrub 0.8, or 0.3 while Lenis
 * smooths the wheel. Labels stay upright
 * (counter-rotated) and fade in as the petals part. Keyboard users never wait:
 * focusing a petal scrolls to the open state.
 */
export function LotusMotion() {
  useEffect(() => {
    const stage = document.querySelector<HTMLElement>('[data-lotus]');
    if (!stage || qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add({ on: QUERY, smooth: SMOOTH_QUERY }, (ctx) => {
      if (!ctx.conditions?.on) return;
      const scrub = ctx.conditions.smooth ? SCRUB.lotus.smooth : SCRUB.lotus.native;
      const items = Array.from(stage.querySelectorAll<HTMLElement>('.lotus-item'));
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: stage, start: 'top 85%', end: '+=60%', scrub, invalidateOnRefresh: true },
      });

      items.forEach((item) => {
        const angle = parseFloat(getComputedStyle(item).getPropertyValue('--a')) || 0;
        const petal = item.querySelector('[data-petal]');
        const labelArm = item.querySelector('[data-petal-label]');
        const label = item.querySelector('[data-petal-label-inner]');
        tl.fromTo(petal, { rotation: 0 }, { rotation: angle, ease: 'power2.out' }, 0)
          .fromTo(labelArm, { rotation: 0 }, { rotation: angle, ease: 'power2.out' }, 0)
          .fromTo(label, { rotation: 0 }, { rotation: -angle, ease: 'power2.out' }, 0)
          // Opacity only: the label stays in the accessibility tree as the link's name.
          .fromTo(label, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.7);
      });

      const onFocus = () => {
        requestAnimationFrame(() => {
          const st = tl.scrollTrigger;
          if (st && st.progress < 1) jumpTo(st.end);
        });
      };
      stage.addEventListener('focusin', onFocus);
      return () => stage.removeEventListener('focusin', onFocus);
    });

    return () => mm.revert();
  }, []);

  return null;
}
