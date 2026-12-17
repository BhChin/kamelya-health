'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { groundStops } from '@/styles/tokens';
import { MOTION_ANY, qaReduced } from '@/lib/motion';

/**
 * Move 2: daylight moves down the page. Scrubs one CSS variable, --ground,
 * through four stops: morning ivory at the top, warmer cream by the care
 * cards, soft peach near the pier, ending on the sunset photograph.
 * Reduced motion: stays ivory.
 */
export function GroundDrift() {
  useEffect(() => {
    if (qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger);
    const root = document.documentElement;
    const [morning, cream, peach, sunset] = groundStops;

    const mm = gsap.matchMedia();
    mm.add(MOTION_ANY, () => {
      const care = document.getElementById('care');
      const pier = document.getElementById('pier');
      if (!care || !pier) return;

      const drift = (trigger: Element, from: string, to: string, start: string, end: string) =>
        gsap.fromTo(
          root,
          { '--ground': from },
          {
            '--ground': to,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: { trigger, start, end, scrub: true },
          },
        );

      drift(care, morning, cream, 'top bottom', 'center center');
      drift(pier, cream, peach, 'top bottom', 'top center');
      drift(pier, peach, sunset, 'top center', 'bottom center');

      return () => root.style.removeProperty('--ground');
    });

    return () => mm.revert();
  }, []);

  return null;
}
