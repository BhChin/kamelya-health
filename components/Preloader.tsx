'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LotusMark } from './LotusMark';
import { getLenis } from '@/lib/smooth';

const SESSION_KEY = 'kamelya:preloaded';
const ORIGIN = '455 470'; // every lotus petal grows from this point
const WIPE = '#F8E6D2'; // soft peach: 1.13:1 against the ivory ground
const WIPE_PETAL = 'M0 -100 C60 -40 60 50 0 100 C-60 50 -60 -40 0 -100Z';
const HERO_WAIT_MS = 1200; // longest extra hold on peach while the hero gets ready
const WIPE_AT = 1.05; // bloom 0.90 + hold 0.15
const REVEAL_AT = 1.75;

// [petal id, starting rotation, start time]
const BLOOM: ReadonlyArray<readonly [string, number, number]> = [
  ['petal-low-left', 70, 0],
  ['petal-low-right', -70, 0],
  ['petal-mid-left', 45, 0.1],
  ['petal-mid-right', -45, 0.1],
  ['petal-upper-left', 25, 0.2],
  ['petal-upper-right', -25, 0.2],
  ['petal-top', 0, 0.3],
];

/** The wipe petal is 45 units wide at its middle; this scale always covers the viewport. */
const coverScale = () => Math.hypot(window.innerWidth, window.innerHeight) / 45;

/**
 * "Bloom, then wipe": the lotus blooms petal by petal on ivory, one soft peach
 * petal-shaped wipe fills the screen, and the overlay lifts away to reveal the
 * page. About 2.3s.
 *
 * Hard rules (photosensitivity, WCAG 2.3.1): at most one full-screen colour
 * change; consecutive full-screen states within about 1.3:1 of each other; no
 * saturated red, orange or purple at full-screen size; no strobing, pulsing or
 * repeated scale bounces.
 *
 * Once per session. The overlay is in the server HTML; a pre-paint script in
 * <head> puts `no-preloader` on <html> on repeat visits and under reduced
 * motion, and a CSS animation hides it after 3s if this script never runs.
 * Decorative: aria-hidden, nothing focusable.
 */
export function Preloader() {
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = rootRef.current;
    const mark = markRef.current;
    if (!el || !mark) return;
    if (html.classList.contains('no-preloader')) {
      setDone(true);
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    let finished = false;
    let holdTimer = 0;
    let heroImg: HTMLImageElement | null = null;

    const unlock = () => {
      html.style.overflow = '';
      getLenis()?.start();
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        /* storage blocked: it simply plays again next load */
      }
      html.classList.add('no-preloader'); // hides the overlay at once; React removes it next
      setDone(true);
      unlock();
      window.dispatchEvent(new Event('preloader:done'));
    };

    // The CSS failsafe already hid the overlay (this script arrived very late).
    if (getComputedStyle(el).visibility === 'hidden') {
      finish();
      return;
    }
    el.style.animation = 'none'; // JS has taken over from the failsafe
    html.style.overflow = 'hidden';

    const petal = (id: string) => mark.querySelector<SVGPathElement>(`#${id}`);
    const top = petal('petal-top');
    const wipe = el.querySelector<SVGPathElement>('[data-wipe]');

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });

    // Lenis is created in a later effect of the same commit, so stop it on the first tick.
    tl.call(() => getLenis()?.stop(), [], 0.01);

    // A. Bloom, 0.00 to 0.90
    BLOOM.forEach(([id, rotation, at]) => {
      const p = petal(id);
      if (!p) return;
      const stroked = p === top;
      tl.fromTo(
        p,
        { scale: 0, rotation, svgOrigin: ORIGIN, ...(stroked ? { opacity: 0 } : {}) },
        { scale: 1, rotation: 0, svgOrigin: ORIGIN, duration: 0.6, ...(stroked ? { opacity: 1 } : {}) },
        at,
      );
    });

    // B. Hold, 0.90 to 1.05

    // C. The one wipe, 1.05 to 1.75; the lotus keeps its colours and grows a little.
    const wipeTween = gsap.fromTo(
      wipe,
      { scale: 0, rotation: -10, svgOrigin: '0 0' },
      { scale: coverScale, rotation: 0, svgOrigin: '0 0', duration: 0.7, ease: 'power2.inOut' },
    );
    tl.add(wipeTween, WIPE_AT);
    tl.fromTo(mark, { scale: 1 }, { scale: 1.1, transformOrigin: '50% 50%', duration: 0.7, ease: 'power2.inOut' }, WIPE_AT);

    // The page is unlocked and re-measured under the cover, so nothing moves once it lifts.
    const stopWaiting = () => {
      window.clearTimeout(holdTimer);
      window.removeEventListener('hero:ready', check);
      heroImg?.removeEventListener('load', check);
      heroImg?.removeEventListener('error', check);
    };
    const reveal = () => {
      stopWaiting();
      unlock();
      ScrollTrigger.refresh();
      tl.play();
    };
    // Ready when the hero photo has loaded and, where the intro runs, its pin exists.
    function check() {
      const imgReady = !heroImg || heroImg.complete;
      const pinReady = !html.classList.contains('intro') || html.dataset.heroReady === '1';
      if (imgReady && pinReady) reveal();
    }

    // Never hold the page hostage: wait on peach for the hero, but only so long.
    tl.addPause(REVEAL_AT, () => {
      heroImg = document.querySelector<HTMLImageElement>('#hero .hero-media img');
      window.addEventListener('hero:ready', check);
      heroImg?.addEventListener('load', check);
      heroImg?.addEventListener('error', check);
      holdTimer = window.setTimeout(reveal, HERO_WAIT_MS);
      check();
    });

    // D. Reveal, 1.75 to 2.35: the overlay lifts; the lotus fades over the last 0.25s.
    // The rounded trailing edge is only added now: at rest it would let the page show at the corners.
    tl.set(el, { borderRadius: '0 0 32px 32px' }, REVEAL_AT);
    tl.to(el, { yPercent: -100, duration: 0.6, ease: 'power3.inOut' }, REVEAL_AT);
    tl.to(mark, { opacity: 0, duration: 0.25, ease: 'none' }, REVEAL_AT + 0.35);

    // Start states are set; show the layers the stylesheet kept hidden until now.
    gsap.set([mark, wipe], { visibility: 'visible' });

    const onResize = () => {
      wipeTween.invalidate();
      if (wipeTween.progress() === 1) gsap.set(wipe, { scale: coverScale(), svgOrigin: '0 0' });
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      stopWaiting();
      tl.kill();
      if (!finished) unlock();
    };
  }, []);

  if (done) return null;

  return (
    <div id="preloader" ref={rootRef} aria-hidden="true">
      <svg className="preloader-layer absolute inset-0 h-full w-full" width="100%" height="100%">
        {/* Origin at the centre of the screen; one user unit is one pixel. */}
        <svg x="50%" y="50%" overflow="visible">
          <path data-wipe d={WIPE_PETAL} fill={WIPE} />
        </svg>
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <LotusMark ref={markRef} className="preloader-layer block h-auto w-[min(38vw,260px)]" />
      </div>
    </div>
  );
}
