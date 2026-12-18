'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { heroZoom } from '@/lib/motion';
import { SCRUB, SMOOTH_QUERY, jumpTo } from '@/lib/smooth';
import type { Size } from '@/lib/image-size';

const QUERY = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';
const WORD = 'Heal at home.';
const O_INDEX = WORD.indexOf('o'); // the "o" in "home"

/**
 * Move 1: the photo lives inside the word.
 *
 * An ivory veil covers the hero; an SVG <mask> punches "Heal at home." out of
 * it so the photo shows only through the letters. A single 100vh pin scrubs
 * the mask up from a point inside the stroke of the "o" until the letters are
 * gone, then the finished hero UI fades in. Decorative: aria-hidden.
 *
 * The mask zoom only enlarges the letters, not the photo. The photo itself eases
 * from --hero-zoom to 1, capped by heroZoom() so it is never drawn past 1.25x
 * its natural size.
 */
export function HeroIntro({ natural }: { natural: Size | null }) {
  const veilRef = useRef<SVGRectElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const entranceRef = useRef<SVGGElement>(null);
  const textRef = useRef<SVGTextElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('intro')) return; // gate decided pre-paint
    root.dataset.introReady = '1';
    // Tells the preloader the pin is in place (or will never be) and it may lift.
    const ready = () => {
      root.dataset.heroReady = '1';
      window.dispatchEvent(new Event('hero:ready'));
    };

    const section = document.getElementById('hero');
    const veil = veilRef.current;
    const group = groupRef.current;
    const text = textRef.current;
    const entrance = entranceRef.current;
    if (!section || !veil || !group || !text || !entrance) {
      ready();
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    let cancelled = false;

    // Fit the word to the viewport and find a point inside the "o" stroke.
    let origin = { x: 0, y: 0, scale: 1 };
    let mediaZoom = heroZoom(window.innerWidth, window.innerHeight, natural);
    const layout = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      mediaZoom = heroZoom(W, H, natural);
      root.style.setProperty('--hero-zoom', String(mediaZoom));
      gsap.set(group, { clearProps: 'transform' });

      text.style.fontSize = '100px';
      const len100 = text.getComputedTextLength();
      // The word spans 92vw at every width, so the photo reads inside the letters.
      const fs = (100 * W * 0.92) / len100;
      text.style.fontSize = `${fs}px`;
      text.setAttribute('x', String(W / 2));
      text.setAttribute('y', String(H / 2 + fs * 0.34));

      const start = text.getStartPositionOfChar(O_INDEX);
      const stroke = measureOStroke(text, fs);
      const ox = start.x + stroke.inkLeft + stroke.width / 2;
      const oy = start.y - stroke.midHeight;
      const reach = Math.max(ox, W - ox, oy, H - oy);
      origin = { x: ox, y: oy, scale: Math.max(40, (2.4 * reach) / Math.max(stroke.width, 1)) };
    };

    // Move 0: a one-off entrance when the preloader lifts. The headline settles
    // from 1.08 to 1 while the photo inside it drifts 2% left. It lives on its
    // own <g> and on xPercent, so it never fights the scrubbed zoom below, and
    // it snaps to its end state the moment you scroll.
    const media = section.querySelector<HTMLElement>('.hero-media');
    const preloading = !root.classList.contains('no-preloader') && !!document.getElementById('preloader');
    const centre = () => `${window.innerWidth / 2} ${window.innerHeight / 2}`;
    let entranceTl: gsap.core.Timeline | null = null;
    const settle = () => {
      window.removeEventListener('scroll', settle);
      window.removeEventListener('preloader:done', enter);
      entranceTl?.progress(1).kill();
      entranceTl = null;
      gsap.set(entrance, { clearProps: 'all' });
      gsap.set(media, { xPercent: 0 });
    };
    function enter() {
      entranceTl = gsap
        .timeline({ defaults: { duration: 0.9, ease: 'power3.out' }, onComplete: settle })
        .to(entrance, { scale: 1, svgOrigin: centre() }, 0)
        .to(media, { xPercent: 0 }, 0);
    }
    if (preloading && window.matchMedia(QUERY).matches) {
      gsap.set(entrance, { scale: 1.08, svgOrigin: centre() });
      gsap.set(media, { xPercent: 2 });
      window.addEventListener('preloader:done', enter, { once: true });
      window.addEventListener('scroll', settle, { passive: true });
    }

    // The pin is created at once, under the preloader, so its spacer is already
    // in the layout when the page is revealed.
    document.fonts.ready.then(() => {
      if (cancelled) return;

      mm.add({ on: QUERY, smooth: SMOOTH_QUERY }, (ctx) => {
        if (!ctx.conditions?.on) return;
        // Shorter catch-up while Lenis already smooths the wheel.
        const scrub = ctx.conditions.smooth ? SCRUB.hero.smooth : SCRUB.hero.native;
        root.classList.add('intro');
        layout();
        ScrollTrigger.addEventListener('refreshInit', layout);

        const ui = section.querySelectorAll('.hero-ui');
        // The finished depth hero fades in (opacity only, so the scrims stay aligned with the cutout).
        const depth = section.querySelectorAll('.depth-word, .depth-scrim');

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=100%', // exactly one viewport of scroll
            pin: true,
            scrub,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.fromTo(
          group,
          { scale: 1, svgOrigin: () => `${origin.x} ${origin.y}` },
          { scale: () => origin.scale, svgOrigin: () => `${origin.x} ${origin.y}`, ease: 'expo.in', duration: 0.8 },
          0,
        )
          .fromTo(veil, { opacity: 1 }, { opacity: 0, duration: 0.15 }, 0.62)
          .fromTo(media, { scale: () => mediaZoom }, { scale: 1, duration: 0.8, ease: 'power1.out' }, 0)
          .fromTo(depth, { opacity: 0 }, { opacity: 1, duration: 0.18, ease: 'power1.out' }, 0.7)
          .fromTo(ui, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' }, 0.8);

        // Never hide the callback button behind the animation: focusing into
        // the hero jumps to the finished state.
        // Deferred a frame so the browser's own focus scroll-into-view runs first.
        const onFocus = () => {
          requestAnimationFrame(() => {
            const st = tl.scrollTrigger;
            if (st && st.progress < 1) jumpTo(st.end);
          });
        };
        section.addEventListener('focusin', onFocus);

        // The pin adds a viewport of scroll after fonts load; re-measure every
        // later trigger (word screens, steps) so they fire where they should.
        ScrollTrigger.sort();
        ScrollTrigger.refresh();

        return () => {
          section.removeEventListener('focusin', onFocus);
          ScrollTrigger.removeEventListener('refreshInit', layout);
          root.classList.remove('intro');
        };
      });
      ready();
    });

    return () => {
      cancelled = true;
      settle();
      mm.revert();
    };
  }, [natural]);

  return (
    <div className="hero-intro pointer-events-none absolute inset-0 z-10" aria-hidden="true">
      <svg className="block h-full w-full" width="100%" height="100%">
        <defs>
          <mask id="hero-word-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="white" />
            <g ref={entranceRef}>
              <g ref={groupRef}>
                <text ref={textRef} x="50%" y="58%" textAnchor="middle" fill="black" className="hero-mask-text">
                  {WORD}
                </text>
              </g>
            </g>
          </mask>
        </defs>
        <rect ref={veilRef} width="100%" height="100%" mask="url(#hero-word-mask)" style={{ fill: 'var(--ground)' }} />
      </svg>
    </div>
  );
}

/**
 * Rasterise a lone "o" in the live font and scan across its middle row to find
 * where the left stroke starts and how thick it is, so the zoom travels
 * through the letterform rather than into the counter.
 */
function measureOStroke(text: SVGTextElement, fs: number) {
  const fallback = { inkLeft: fs * 0.04, width: fs * 0.09, midHeight: fs * 0.26 };
  try {
    const cs = getComputedStyle(text);
    const pad = Math.ceil(fs * 0.25);
    const size = Math.ceil(fs + pad * 2);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return fallback;
    ctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    const m = ctx.measureText('o');
    const ascent = m.actualBoundingBoxAscent;
    const baseline = pad + ascent;
    ctx.fillStyle = '#000';
    ctx.fillText('o', pad, baseline);

    const row = Math.round(baseline - ascent / 2);
    const data = ctx.getImageData(0, row, size, 1).data;
    let x1 = -1;
    let x2 = -1;
    for (let x = 0; x < size; x++) {
      const on = (data[x * 4 + 3] ?? 0) > 127;
      if (on && x1 < 0) x1 = x;
      if (!on && x1 >= 0) {
        x2 = x;
        break;
      }
    }
    if (x1 < 0 || x2 <= x1) return fallback;
    return { inkLeft: x1 - pad, width: x2 - x1, midHeight: ascent / 2 };
  } catch {
    return fallback;
  }
}
