'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_ANY, dur, qaReduced } from '@/lib/motion';

/**
 * Hero motion, when motion is allowed (every width):
 *  - Entrance, once, as the preloader lifts (or at once when it is skipped):
 *    the plate (photo + cutout, one transform) settles from 1.1 to 1, the two
 *    headline lines rise out of their clipping masks behind the patient, and
 *    the ivory card drifts up into place.
 *  - Depth on scroll: as the hero leaves, the plate lags (yPercent 0 to 8)
 *    while the headline leads (0 to -6), tied directly to the scroll position
 *    (scrub: true, so it never lags behind Lenis). No pin, no snap.
 * Start states are set here, never in CSS, so nothing is hidden without JS.
 */
export function HeroMotion() {
  useEffect(() => {
    if (qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add(MOTION_ANY, () => {
      const section = document.getElementById('hero');
      if (!section) return;
      const plate = section.querySelector<HTMLElement>('[data-hero-plate]');
      const word = section.querySelector<HTMLElement>('[data-hero-word]');
      const lines = gsap.utils.toArray<HTMLElement>('[data-hero-line]', section);
      const card = section.querySelector<HTMLElement>('[data-hero-card]');
      if (!plate || !word || !card || !lines.length) return;

      const root = document.documentElement;
      const preloading = !root.classList.contains('no-preloader') && !!document.getElementById('preloader');

      gsap.set(plate, { scale: 1.1, transformOrigin: '50% 50%' });
      gsap.set(lines, { yPercent: 110 });
      gsap.set(card, { y: 24, opacity: 0 });
      const entrance = gsap
        .timeline({ paused: true })
        .to(plate, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0)
        .to(lines, { yPercent: 0, duration: dur.slow, ease: 'power4.out', stagger: 0.12 }, 0.15)
        .to(card, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0.6);
      const play = () => entrance.play();
      if (preloading) window.addEventListener('preloader:done', play, { once: true });
      else play();

      const depth = gsap
        .timeline({ scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true } })
        .fromTo(plate, { yPercent: 0 }, { yPercent: 8, ease: 'none' }, 0)
        .fromTo(word, { yPercent: 0 }, { yPercent: -6, ease: 'none' }, 0);

      return () => {
        window.removeEventListener('preloader:done', play);
        entrance.kill();
        depth.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
