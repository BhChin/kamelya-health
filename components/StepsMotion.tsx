'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_ANY, qaReduced } from '@/lib/motion';

/** Each step row slides up 24px and fades in, 0.12s apart, once. */
export function StepsMotion() {
  useEffect(() => {
    if (qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add(MOTION_ANY, () => {
      gsap.fromTo(
        '#steps [data-step]',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '#steps', start: 'top 75%', once: true } },
      );
    });

    return () => mm.revert();
  }, []);

  return null;
}
