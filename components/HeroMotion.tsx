'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_ANY, dur, qaReduced } from '@/lib/motion';

/**
 * Hero motion, when motion is allowed (every width):
 *  - Entrance, as the preloader leaves (or at once when it is skipped), and
 *    again after each `preloader:replay`:
 *    the plate (photo + cutout, one transform) settles from 1.1 to 1, the two
 *    headline lines rise out of their clipping masks behind the patient, and
 *    the ivory card drifts up into place.
 *  - Depth on scroll, tied directly to the scroll position (scrub: true, so
 *    it never lags behind Lenis). No pin, no snap.
 *    768px up the hero holds in place while the statement rises over it
 *    (CSS sticky, app/globals.css), so the plate cannot lag downwards (that
 *    would open a gap at the top): it settles from 1 to 1.04 (multiplied
 *    into the entrance's scale, one setter for both) while the headline
 *    leads (yPercent 0 to -6). Both run over
 *    the statement's rise, from first contact until the hero is covered.
 *    Phones scroll the hero away: the plate lags (yPercent 0 to 8) while the
 *    headline leads (0 to -6).
 * Start states are set here, never in CSS, so nothing is hidden without JS.
 */
export function HeroMotion() {
  useEffect(() => {
    if (qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger);

    // The plate's scale is the entrance (1.1 to 1) times the cover zoom (1 to
    // 1.04, held hero only), written by one setter so the two never fight.
    const plateEl = document.querySelector<HTMLElement>('#hero [data-hero-plate]');
    const plateScale = { entrance: 1, cover: 1 };
    const applyScale = () => {
      if (plateEl) gsap.set(plateEl, { scale: plateScale.entrance * plateScale.cover, transformOrigin: '50% 50%' });
    };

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

      plateScale.entrance = 1.1;
      applyScale();
      gsap.set(lines, { yPercent: 110 });
      gsap.set(card, { y: 24, opacity: 0 });
      const entrance = gsap
        .timeline({ paused: true })
        .to(plateScale, { entrance: 1, duration: 1.6, ease: 'power3.out', onUpdate: applyScale }, 0)
        .to(lines, { yPercent: 0, duration: dur.slow, ease: 'power4.out', stagger: 0.12 }, 0.15)
        .to(card, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0.6);
      const play = () => entrance.play();
      if (preloading) window.addEventListener('preloader:done', play, { once: true });
      else play();
      // A replayed preloader (components/preloader/controller.ts): back to the
      // start states, then the same entrance again on the next `preloader:done`.
      const rearm = () => {
        entrance.pause(0);
        window.removeEventListener('preloader:done', play);
        window.addEventListener('preloader:done', play, { once: true });
      };
      window.addEventListener('preloader:replay', rearm);

      return () => {
        window.removeEventListener('preloader:replay', rearm);
        window.removeEventListener('preloader:done', play);
        entrance.kill();
        plateScale.entrance = 1;
        gsap.set(plate, { clearProps: 'scale,transformOrigin' });
      };
    });

    // Depth. Held hero (768px up, the same gate as the CSS): measured on the
    // statement, which scrolls normally, never on the sticky hero itself.
    mm.add({ held: '(min-width: 768px)', phone: '(max-width: 767px)', motion: MOTION_ANY }, (ctx) => {
      const { held, motion } = ctx.conditions as { held: boolean; phone: boolean; motion: boolean };
      const section = document.getElementById('hero');
      const statement = document.getElementById('statement');
      const plate = section?.querySelector<HTMLElement>('[data-hero-plate]');
      const word = section?.querySelector<HTMLElement>('[data-hero-word]');
      if (!motion || !section || !plate || !word) return;
      if (held && statement) {
        const tl = gsap
          .timeline({ scrollTrigger: { trigger: statement, start: 'top bottom', end: 'top top', scrub: true } })
          .fromTo(plateScale, { cover: 1 }, { cover: 1.04, ease: 'none', onUpdate: applyScale }, 0)
          .fromTo(word, { yPercent: 0 }, { yPercent: -6, ease: 'none' }, 0);
        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
          plateScale.cover = 1;
          applyScale();
        };
      } else {
        gsap
          .timeline({ scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true } })
          .fromTo(plate, { yPercent: 0 }, { yPercent: 8, ease: 'none' }, 0)
          .fromTo(word, { yPercent: 0 }, { yPercent: -6, ease: 'none' }, 0);
      }
    });

    return () => mm.revert();
  }, []);

  return null;
}
