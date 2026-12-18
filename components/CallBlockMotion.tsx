'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MOTION_ANY, dur, ease, qaReduced, stagger } from '@/lib/motion';

/** Once, as the call block enters: it settles from 0.96 and the digits roll up one by one. */
export function CallBlockMotion() {
  useEffect(() => {
    if (qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const mm = gsap.matchMedia();
    mm.add(MOTION_ANY, () => {
      const block = document.querySelector<HTMLElement>('[data-call-block]');
      const text = block?.querySelector<HTMLElement>('[data-call-number] .btn-text');
      if (!block || !text) return;
      const split = SplitText.create(text, { type: 'chars', charsClass: 'call-digit', aria: 'none' });
      const tl = gsap.timeline({ scrollTrigger: { trigger: block, start: 'top 75%', toggleActions: 'play none none none' } });
      tl.fromTo(block, { scale: 0.96, transformOrigin: '50% 50%' }, { scale: 1, duration: dur.slow, ease: ease.out }, 0);
      tl.fromTo(split.chars, { yPercent: 110 }, { yPercent: 0, duration: dur.base, ease: ease.out, stagger: stagger.tight }, 0.1);
      return () => split.revert();
    });
    return () => mm.revert();
  }, []);
  return null;
}
