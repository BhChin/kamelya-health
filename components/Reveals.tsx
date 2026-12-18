'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MOTION_ANY, dur, ease, qaReduced, stagger } from '@/lib/motion';

/** Headings that keep their own entrance (or none). */
const SKIP = '#hero, .word-screen, .step-row, #statement, footer, [data-no-reveal]';

/** The short body lines that follow a heading: its next <p> siblings, at most two. */
function bodyLines(h: HTMLElement): HTMLElement[] {
  const out: HTMLElement[] = [];
  let el = h.nextElementSibling;
  while (el && out.length < 2 && el.tagName === 'P') {
    out.push(el as HTMLElement);
    el = el.nextElementSibling;
  }
  return out;
}

/**
 * Once-only entrances for every page, mounted in the layout:
 *  - h1–h3 split into masked lines (SplitText) that rise when the heading is
 *    20% into view, their body lines following 0.15s later;
 *  - the statement screen assembles word by word;
 *  - every [data-photo-reveal] container opens from a 12% inset while its
 *    image settles from 1.18 to 1.
 * Start states are set here, never in CSS, so nothing is hidden without JS.
 * Re-runs on navigation; SplitText re-splits itself on resize and font load.
 */
export function Reveals() {
  const pathname = usePathname();

  useEffect(() => {
    if (qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);

    const mm = gsap.matchMedia();
    mm.add(MOTION_ANY, () => {
      const splits: SplitText[] = [];

      // Headings.
      document.querySelectorAll<HTMLElement>('main h1, main h2, main h3').forEach((h) => {
        if (h.closest(SKIP) || h.classList.contains('sr-only') || !h.textContent?.trim()) return;
        const body = bodyLines(h);
        if (body.length) gsap.set(body, { y: 16, opacity: 0 });
        splits.push(
          SplitText.create(h, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            linesClass: 'split-line',
            onSplit(self) {
              (self.masks?.length ? self.masks : self.lines.map((l) => l.parentElement as HTMLElement)).forEach((m) => m.classList.add('split-mask'));
              const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 80%', toggleActions: 'play none none none' } });
              tl.from(self.lines, { yPercent: 110, duration: dur.slow, ease: ease.out, stagger: stagger.base }, 0);
              if (body.length) tl.to(body, { y: 0, opacity: 1, duration: dur.base, ease: ease.soft, stagger: stagger.base }, 0.15);
              return tl;
            },
          }),
        );
      });

      // The statement: word by word.
      const statement = document.querySelector<HTMLElement>('#statement h2');
      if (statement) {
        splits.push(
          SplitText.create(statement, {
            type: 'words',
            autoSplit: true,
            wordsClass: 'split-word',
            onSplit(self) {
              return gsap.from(self.words, {
                y: '0.5em',
                opacity: 0,
                duration: dur.slow,
                ease: ease.out,
                stagger: stagger.tight,
                scrollTrigger: { trigger: statement, start: 'top 80%', toggleActions: 'play none none none' },
              });
            },
          }),
        );
      }

      // Photos.
      document.querySelectorAll<HTMLElement>('[data-photo-reveal]').forEach((box) => {
        const img = box.querySelector<HTMLElement>(':scope > img');
        const radius = getComputedStyle(box).borderRadius || '32px';
        // Hidden role panels have no box yet: their photos open with the section.
        const trigger = box.closest('[data-role-panel]') ? '#who' : box;
        const tl = gsap.timeline({ scrollTrigger: { trigger, start: 'top 80%', toggleActions: 'play none none none' } });
        tl.fromTo(box, { clipPath: `inset(12% round ${radius})` }, { clipPath: `inset(0% round ${radius})`, duration: dur.reveal, ease: ease.out }, 0);
        if (img) tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: dur.reveal, ease: ease.out }, 0);
      });

      ScrollTrigger.refresh();
      return () => splits.forEach((s) => s.revert());
    });

    return () => mm.revert();
  }, [pathname]);

  return null;
}
