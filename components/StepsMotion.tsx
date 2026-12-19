'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_ANY, dur, ease, qaReduced } from '@/lib/motion';

/**
 * Each row once, when it is 15% into view: its rule draws left to right, then
 * its title rises from the mask and its number fades in. One trigger per row,
 * not one for the section: on a phone the section is taller than the screen,
 * and rows still below the fold would otherwise be caught mid-rise.
 */
export function StepsMotion() {
  useEffect(() => {
    if (qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add(MOTION_ANY, () => {
      const rows = Array.from(document.querySelectorAll<HTMLElement>('#steps [data-step]'));
      rows.forEach((row) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 85%', toggleActions: 'play none none none' } });
        const at = 0;
        const rule = row.querySelector('.step-rule');
        const title = row.querySelector('.line-rise');
        const num = row.querySelector('.step-num');
        const line = row.querySelector('.step-line');
        if (rule) tl.fromTo(rule, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: dur.slow, ease: ease.out }, at);
        if (title) tl.fromTo(title, { yPercent: 110 }, { yPercent: 0, duration: dur.slow, ease: ease.out }, at + 0.1);
        if (num) tl.fromTo(num, { opacity: 0 }, { opacity: 1, duration: dur.base, ease: ease.soft }, at + 0.2);
        if (line) tl.fromTo(line, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: dur.base, ease: ease.soft }, at + 0.25);
      });
    });

    return () => mm.revert();
  }, []);

  return null;
}
