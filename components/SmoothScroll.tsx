'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { qaReduced } from '@/lib/motion';
import { SMOOTH_QUERY, getLenis, setLenis } from '@/lib/smooth';

/**
 * Lenis smooth wheel scrolling, desktop pointer devices only (SMOOTH_QUERY:
 * fine pointer, >= 1024px, motion allowed). Everywhere else, touch included,
 * native scrolling is left untouched. The GSAP ticker drives Lenis; there is
 * no separate requestAnimationFrame loop.
 */
const USER_INPUT = ['wheel', 'keydown', 'pointerdown', 'touchstart'] as const;

export function SmoothScroll() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (qaReduced()) return;
    gsap.registerPlugin(ScrollTrigger);
    const mq = window.matchMedia(SMOOTH_QUERY);
    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);

    // In-page anchors (and the skip link): scroll through Lenis and move focus.
    // Capture phase, so this runs before next/link's own hash handling; links
    // that drive a widget (aria-controls, e.g. the role pills) are left alone.
    const onClick = (e: MouseEvent) => {
      if (!lenis || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.hasAttribute('aria-controls')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      history.pushState(null, '', url.hash);
      lenis.scrollTo(target);
      // Focus moves at once (without scrolling) rather than in onComplete: a
      // smooth scroll that crosses the hero pin can be cut short, and then
      // onComplete never fires and focus would be left behind.
      if (!target.matches('a[href], button, input, select, textarea, summary, [tabindex]')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };

    const start = () => {
      if (lenis) return;
      lenis = new Lenis({
        lerp: 0.12, // light smoothing, not floaty; never below 0.1
        wheelMultiplier: 1,
        smoothWheel: true,
        syncTouch: false,
      });
      setLenis(lenis);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      document.addEventListener('click', onClick, true);
    };
    const stop = () => {
      if (!lenis) return;
      document.removeEventListener('click', onClick, true);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33); // GSAP's default
      lenis.destroy();
      lenis = null;
      setLenis(null);
    };

    const sync = () => (mq.matches ? start() : stop());
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      stop();
    };
  }, []);

  // Route changes start at the top (or at the #target of a link like /#care).
  // The new page's triggers make ScrollTrigger refresh, and a refresh restores
  // the scroll position it saw before (late image or font loads can refresh
  // again). So for 3s after a navigation, re-apply the jump after each refresh,
  // until you scroll or press a key yourself.
  useEffect(() => {
    // The first page load keeps the browser's own scroll restoration and #hash.
    if (first.current) {
      first.current = false;
      return;
    }
    if (!getLenis()) return;
    const go = () => {
      const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      getLenis()?.scrollTo(target ?? 0, { immediate: true, force: true });
    };
    const stop = () => {
      window.clearTimeout(t);
      ScrollTrigger.removeEventListener('refresh', go);
      for (const ev of USER_INPUT) window.removeEventListener(ev, stop, true);
    };
    go();
    ScrollTrigger.addEventListener('refresh', go);
    for (const ev of USER_INPUT) window.addEventListener(ev, stop, { capture: true, passive: true });
    const t = window.setTimeout(stop, 3000);
    return stop;
  }, [pathname]);

  return null;
}
