'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MOTION_ANY, dur, ease, qaReduced, stagger } from '@/lib/motion';

/** Once, as the footer enters: the wordmark line rises from a mask, the links stagger in. */
export function FooterMotion() {
  const pathname = usePathname();
  useEffect(() => {
    if (qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const mm = gsap.matchMedia();
    mm.add(MOTION_ANY, () => {
      const footer = document.querySelector<HTMLElement>('footer');
      const mark = footer?.querySelector<HTMLElement>('[data-footer-mark]');
      if (!footer || !mark) return;
      const links = footer.querySelectorAll<HTMLElement>('nav li');
      gsap.set(links, { y: 16, opacity: 0 });
      const split = SplitText.create(mark, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        linesClass: 'split-line',
        onSplit(self) {
          (self.masks?.length ? self.masks : self.lines.map((l) => l.parentElement as HTMLElement)).forEach((m) => m.classList.add('split-mask'));
          const tl = gsap.timeline({ scrollTrigger: { trigger: footer, start: 'top 85%', toggleActions: 'play none none none' } });
          tl.from(self.lines, { yPercent: 110, duration: dur.slow, ease: ease.out, stagger: stagger.base }, 0);
          tl.to(links, { y: 0, opacity: 1, duration: dur.base, ease: ease.soft, stagger: stagger.tight }, 0.2);
          return tl;
        },
      });
      return () => split.revert();
    });
    return () => mm.revert();
  }, [pathname]);
  return null;
}
