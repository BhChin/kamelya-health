'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_ANY, qaReduced } from '@/lib/motion';

/**
 * Word screens, when motion is allowed (every width):
 *  - the word rises from behind its clipping mask once, when its screen is 35%
 *    into view;
 *  - the photo eases from 1.12 to 1 as the screen crosses the viewport, tied
 *    directly to the scroll position (scrub: true, no catch-up to lag behind
 *    Lenis). No pin, no snap.
 */
export function WordScreensMotion() {
  useEffect(() => {
    if (qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add(MOTION_ANY, () => {
      document.querySelectorAll<HTMLElement>('[data-word-screen]').forEach((screen) => {
        gsap.fromTo(
          screen.querySelector('[data-word-rise]'),
          { yPercent: 100 },
          { yPercent: 0, duration: 0.9, ease: 'power4.out', scrollTrigger: { trigger: screen, start: 'top 65%', once: true } },
        );
        gsap.fromTo(
          screen.querySelector('img'),
          { scale: 1.12 },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: screen, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      });
    });

    return () => mm.revert();
  }, []);

  return null;
}
