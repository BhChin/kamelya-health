'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LotusMark } from './LotusMark';
import { getLenis } from '@/lib/smooth';

const SESSION_KEY = 'kamelya:preloaded';
const ORIGIN = '455 470'; // every lotus petal grows from this point
const WIPES = ['#FAA21B', '#F16522', '#ED4023', '#8A4A8C']; // amber, orange, red, plum
const WIPE_PETAL = 'M0 -100 C60 -40 60 50 0 100 C-60 50 -60 -40 0 -100Z';
const HERO_WAIT_MS = 1200; // longest extra hold on plum while hero.jpg loads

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
 * "Bloom, then wipe": the lotus blooms petal by petal, four petal-shaped colour
 * wipes fill the screen, and the overlay lifts away to reveal the page.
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
    let resume = () => {};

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
      ScrollTrigger.refresh();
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
    const filled = BLOOM.map(([id]) => petal(id)).filter((p): p is SVGPathElement => !!p && p !== top);
    const wipes = Array.from(el.querySelectorAll<SVGPathElement>('[data-wipe]'));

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

    // B. Hold, 0.90 to 1.00

    // C. Wipes, 1.00 to 1.70; the mark turns white so it stays visible on the colours.
    const wipeTweens = wipes.map((w) =>
      gsap.fromTo(
        w,
        { scale: 0, rotation: -14, svgOrigin: '0 0' },
        { scale: coverScale, rotation: 0, svgOrigin: '0 0', duration: 0.4, ease: 'power2.inOut' },
      ),
    );
    wipeTweens.forEach((t, i) => tl.add(t, 1 + i * 0.1));
    tl.to(filled, { fill: '#fff', duration: 0.25 }, 1);
    if (top) tl.to(top, { stroke: '#fff', duration: 0.25 }, 1);

    // Never hold the page hostage: wait on plum for the hero photo, but only so long.
    tl.addPause(1.7, () => {
      heroImg = document.querySelector<HTMLImageElement>('#hero .hero-media img');
      if (!heroImg || heroImg.complete) {
        tl.play();
        return;
      }
      resume = () => {
        window.clearTimeout(holdTimer);
        heroImg?.removeEventListener('load', resume);
        heroImg?.removeEventListener('error', resume);
        tl.play();
      };
      heroImg.addEventListener('load', resume);
      heroImg.addEventListener('error', resume);
      holdTimer = window.setTimeout(resume, HERO_WAIT_MS);
    });

    // D. Reveal, 1.70 to 2.20: the overlay lifts and the white lotus rides up with it.
    // The rounded trailing edge is only added now: at rest it would let the page show at the corners.
    tl.set(el, { borderRadius: '0 0 32px 32px' }, 1.7);
    tl.to(el, { yPercent: -100, duration: 0.5, ease: 'power3.inOut' }, 1.7);
    tl.to(mark, { scale: 0.9, transformOrigin: '50% 50%', duration: 0.5, ease: 'power3.inOut' }, 1.7);

    // Start states are set; show the layers the stylesheet kept hidden until now.
    gsap.set([mark, ...wipes], { visibility: 'visible' });

    const onResize = () => {
      wipeTweens.forEach((t, i) => {
        t.invalidate();
        const w = wipes[i];
        if (w && t.progress() === 1) gsap.set(w, { scale: coverScale(), svgOrigin: '0 0' });
      });
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      window.clearTimeout(holdTimer);
      heroImg?.removeEventListener('load', resume);
      heroImg?.removeEventListener('error', resume);
      tl.kill();
      if (!finished) unlock();
    };
  }, []);

  if (done) return null;

  return (
    <div id="preloader" ref={rootRef} aria-hidden="true">
      {WIPES.map((colour) => (
        <svg key={colour} className="preloader-layer absolute inset-0 h-full w-full" width="100%" height="100%">
          {/* Origin at the centre of the screen; one user unit is one pixel. */}
          <svg x="50%" y="50%" overflow="visible">
            <path data-wipe d={WIPE_PETAL} fill={colour} />
          </svg>
        </svg>
      ))}
      <div className="absolute inset-0 grid place-items-center">
        <LotusMark ref={markRef} className="preloader-layer block h-auto w-[min(38vw,260px)]" />
      </div>
    </div>
  );
}
