'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MOTION_ANY, dur, ease, qaReduced, stagger } from '@/lib/motion';

/**
 * Once, as the footer enters (15% into view): the top line rises from a
 * mask, the four columns fade up staggered, and the big name's letters rise
 * one by one from below the clip, slowly. Off under reduced motion.
 */
export function FooterMotion() {
  const pathname = usePathname();
  useEffect(() => {
    if (qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const mm = gsap.matchMedia();
    mm.add(MOTION_ANY, () => {
      const footer = document.querySelector<HTMLElement>('footer');
      const line = footer?.querySelector<HTMLElement>('[data-footer-line]');
      const name = footer?.querySelector<HTMLElement>('[data-footer-name]');
      if (!footer || !line || !name) return;
      const cols = footer.querySelectorAll<HTMLElement>('[data-footer-col]');
      gsap.set(cols, { y: 20, opacity: 0 });

      const splits: SplitText[] = [];
      splits.push(
        SplitText.create(line, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          linesClass: 'split-line',
          onSplit(self) {
            (self.masks?.length ? self.masks : self.lines.map((l) => l.parentElement as HTMLElement)).forEach((m) => m.classList.add('split-mask'));
            const tl = gsap.timeline({ scrollTrigger: { trigger: footer, start: 'top 85%', toggleActions: 'play none none none' } });
            tl.from(self.lines, { yPercent: 110, duration: dur.slow, ease: ease.out, stagger: stagger.base }, 0);
            tl.to(cols, { y: 0, opacity: 1, duration: dur.base, ease: ease.soft, stagger: stagger.base }, 0.25);
            return tl;
          },
        }),
      );

      // The big name: its wrapper is the mask (overflow hidden), so the
      // letters start fully below the clip and rise into place.
      splits.push(
        SplitText.create(name, {
          type: 'chars',
          charsClass: 'footer-char',
          onSplit(self) {
            return gsap.from(self.chars, {
              yPercent: 100,
              duration: dur.reveal,
              ease: ease.out,
              stagger: 0.05,
              scrollTrigger: { trigger: name, start: 'top 98%', toggleActions: 'play none none none' },
            });
          },
        }),
      );
      return () => splits.forEach((s) => s.revert());
    });
    return () => mm.revert();
  }, [pathname]);
  return null;
}
