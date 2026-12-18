'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { qaReduced } from '@/lib/motion';

const MOTION_COLUMNS = '(min-width: 1100px) and (prefers-reduced-motion: no-preference)';

/**
 * Move 3. Folds the three care cards into a closed bud (centre on top, outer
 * two tucked behind at ±6°) and opens them once, 0.9s power3.out, when the row
 * enters the viewport. Desktop + motion only; otherwise the row is left as rendered.
 */
export function CareFan() {
  useEffect(() => {
    const row = document.querySelector<HTMLElement>('[data-care-row]');
    if (!row || qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add(MOTION_COLUMNS, () => {
      const items = Array.from(row.children) as HTMLElement[];
      const [left, centre, right] = items;
      if (!left || !centre || !right) return;

      const toCentreFromLeft = centre.offsetLeft - left.offsetLeft;
      const toCentreFromRight = centre.offsetLeft - right.offsetLeft;

      gsap.set(centre, { zIndex: 3 });
      gsap.set([left, right], { zIndex: 1, transformOrigin: '50% 100%' });

      const tl = gsap.timeline({ paused: true, defaults: { duration: 0.9, ease: 'power3.out' } });
      tl.fromTo(left, { x: toCentreFromLeft, rotation: -6, scale: 0.94 }, { x: 0, rotation: 0, scale: 1 }, 0).fromTo(
        right,
        { x: toCentreFromRight, rotation: 6, scale: 0.94 },
        { x: 0, rotation: 0, scale: 1 },
        0,
      );

      ScrollTrigger.create({ trigger: row, start: 'top 72%', once: true, onEnter: () => tl.play() });

      // Keyboard users never wait on the fan: focusing a card opens it at once.
      const onFocus = () => tl.progress(1);
      row.addEventListener('focusin', onFocus);
      return () => row.removeEventListener('focusin', onFocus);
    });

    return () => mm.revert();
  }, []);

  return null;
}
