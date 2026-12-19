'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getLenis } from '@/lib/smooth';
import { currentVariant, onReplay } from './preloader/controller';
import { bigName } from './preloader/bigName';
import { DEFAULT_VARIANT, type PreloaderVariant, type VariantId } from './preloader/variant';

const SESSION_KEY = 'kamelya:preloaded';
const FONT_WAIT_MS = 400; // longest the name waits for Instrument Sans; the bloom runs meanwhile
const HERO_WAIT_MS = 1000; // longest extra hold on the lockup while the hero photo loads

const VARIANTS: Record<VariantId, PreloaderVariant> = { c: bigName };

interface Run {
  seq: number;
  variant: VariantId;
  /** Asked for on purpose: ignores the session flag and reduced motion. */
  replay: boolean;
}

/**
 * The preloader: an ivory overlay, the lotus blooming, "Kamelya", then the
 * exit. The variant (C "Big name", which slides) lives in ./preloader;
 * this component runs it and the shared parts: the
 * scroll lock, the font and hero-image waits, and the hand-off.
 *
 * `preloader:done` fires at the START of the exit so the hero's entrance plays
 * underneath as the overlay leaves. The session flag is set and ScrollTrigger
 * refreshed at that same moment; the element is removed when the exit ends.
 *
 * Once per session. The overlay is in the server HTML; a pre-paint script in
 * <head> puts `no-preloader` on <html> on repeat visits and under reduced
 * motion, and a CSS animation hides it after 3s if this script never runs.
 * `replayPreloader()` (./preloader/controller) mounts a fresh one on demand.
 * Decorative: aria-hidden, nothing focusable.
 */
export function Preloader() {
  const [run, setRun] = useState<Run | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (html.classList.contains('no-preloader')) setHidden(true);
    else setRun({ seq: 0, variant: currentVariant(), replay: false });

    return onReplay(({ seq, variant }) => {
      html.classList.remove('no-preloader');
      setHidden(false);
      setRun({ seq, variant, replay: true });
    });
  }, []);

  const onDone = useCallback(() => setHidden(true), []);

  if (hidden) return null;
  // Keyed by run: a replay unmounts the old overlay (killing its timeline) and mounts a fresh one.
  return <Overlay key={run?.seq ?? 0} run={run} onDone={onDone} />;
}

/**
 * Pauses `tl` at `at` until `arm` calls back or `maxMs` pass, whichever is
 * first; `before` runs right before the timeline resumes. Returns a canceller.
 */
function holdAt(
  tl: gsap.core.Timeline,
  at: number,
  maxMs: number,
  arm: (go: () => void) => (() => void) | void,
  before?: () => void,
) {
  let timer = 0;
  let disarm: (() => void) | void;
  let released = false;
  const cancel = () => {
    window.clearTimeout(timer);
    disarm?.();
  };
  tl.addPause(at, () => {
    const go = () => {
      if (released) return;
      released = true;
      cancel();
      before?.();
      tl.play();
    };
    timer = window.setTimeout(go, maxMs);
    disarm = arm(go);
  });
  return cancel;
}

function Overlay({ run, onDone }: { run: Run | null; onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lotusRef = useRef<SVGSVGElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  // Before the variant is resolved (server HTML, hydration) the default's markup stands in, hidden.
  const variant = VARIANTS[run?.variant ?? DEFAULT_VARIANT];

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    const lotus = lotusRef.current;
    const name = nameRef.current;
    const lockup = root?.querySelector<HTMLElement>('[data-lockup]');
    if (!run || !root || !lotus || !name || !lockup) return;

    gsap.registerPlugin(ScrollTrigger);
    let finished = false;
    let handedOff = false;

    const unlock = () => {
      html.style.overflow = '';
      getLenis()?.start();
    };
    const lock = () => {
      html.style.overflow = 'hidden';
      getLenis()?.stop();
    };
    // The exit starts: the page underneath takes over while the overlay leaves.
    const handOff = () => {
      if (handedOff) return;
      handedOff = true;
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        /* storage blocked: it simply plays again next load */
      }
      unlock();
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event('preloader:done'));
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      handOff();
      html.classList.add('no-preloader'); // hides the overlay at once; React removes it next
      onDone();
    };

    // The CSS failsafe already hid the overlay (this script arrived very late).
    if (!run.replay && getComputedStyle(root).visibility === 'hidden') {
      finish();
      return;
    }
    root.style.animation = 'none'; // JS has taken over from the failsafe

    if (run.replay) {
      window.scrollTo(0, 0);
      getLenis()?.scrollTo(0, { immediate: true, force: true });
      window.dispatchEvent(new Event('preloader:replay'));
    }
    lock();

    const tl = variant.build({ root, lockup, lotus, name });
    tl.eventCallback('onComplete', finish);
    // On first load Lenis is created in a later effect of the same commit, so stop it again on the first tick.
    tl.call(() => getLenis()?.stop(), [], 0.01);

    // Fonts first: the name never shows in a fallback face. The bloom runs during the wait.
    const fonts = document.fonts;
    const cancelFontWait =
      fonts && fonts.status !== 'loaded'
        ? holdAt(tl, variant.nameAt, FONT_WAIT_MS, (go) => {
            fonts.ready.then(go, go);
          })
        : () => {};

    // Never hold the page hostage: wait on the lockup for the hero photo, but only so long.
    const cancelHeroWait = holdAt(
      tl,
      variant.exitAt,
      HERO_WAIT_MS,
      (go) => {
        const img = document.querySelector<HTMLImageElement>('#hero .hero-plate img');
        if (!img || img.complete) {
          go();
          return;
        }
        img.addEventListener('load', go);
        img.addEventListener('error', go);
        return () => {
          img.removeEventListener('load', go);
          img.removeEventListener('error', go);
        };
      },
      handOff,
    );

    // Start states are set; show the lockup the stylesheet kept hidden until now.
    gsap.set(lockup, { visibility: 'visible' });
    tl.play(0);

    return () => {
      cancelFontWait();
      cancelHeroWait();
      tl.kill();
      if (!finished) unlock();
    };
  }, [run, variant, onDone]);

  const Lockup = variant.Lockup;
  return (
    <div id="preloader" ref={rootRef} aria-hidden="true" data-preloader-variant={variant.id}>
      <Lockup lotus={lotusRef} name={nameRef} />
    </div>
  );
}
