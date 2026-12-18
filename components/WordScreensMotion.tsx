'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_ANY, dur, ease, qaReduced } from '@/lib/motion';

/**
 * Word screens, when motion is allowed (every width):
 *  - the word rises from behind its clipping mask once, when its screen is 35%
 *    into view;
 *  - the photo eases from 1.12 to 1 as the screen crosses the viewport, tied
 *    directly to the scroll position (scrub: true, no catch-up to lag behind
 *    Lenis);
 *  - from 768px, a screen being covered by the next panel (CSS sticky, no pin,
 *    no added scroll length) settles from scale 1 to 0.94 and rounds to 32px,
 *    about its top centre. Phones keep the stacking and skip the scale.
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
          { yPercent: 110 },
          { yPercent: 0, duration: dur.slow, ease: ease.out, scrollTrigger: { trigger: screen, start: 'top 65%', toggleActions: 'play none none none' } },
        );
        gsap.fromTo(
          screen.querySelector('img'),
          { scale: 1.12 },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: screen, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      });
    });
    mm.add(`${MOTION_ANY} and (min-width: 768px)`, () => {
      document.querySelectorAll<HTMLElement>('[data-word-screen]').forEach((screen) => {
        const next = screen.nextElementSibling as HTMLElement | null;
        if (!next) return;
        gsap.fromTo(
          screen,
          { scale: 1, borderRadius: '0px', transformOrigin: '50% 0%' },
          { scale: 0.94, borderRadius: '32px', ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } },
        );
      });
    });

    return () => mm.revert();
  }, []);

  return null;
}
