'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site } from '@/content/site';
import { MOTION_ANY, MOTION_POINTER, dur, ease, qaReduced } from '@/lib/motion';
import { getLenis } from '@/lib/smooth';
import { Button } from './ui/Button';
import { NavLotus } from './nav/NavLotus';
import { MenuContents } from './nav/MenuContents';
import { bloom } from './nav/bloom';
import './nav/nav.css';

const links = [
  { href: '/#care', label: 'Care', current: (p: string) => p.startsWith('/care') },
  { href: '/about', label: 'About', current: (p: string) => p === '/about' },
  { href: '/refer', label: 'Refer a patient', current: (p: string) => p === '/refer' },
];

const DESKTOP = '(min-width: 768px)';
const WIDE = '(min-width: 1024px)';
const PILL_H = 64;
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The one duration and the one ease for every geometric change of the desktop pill. */
const MORPH = 0.6;
const MORPH_EASE = 'power3.inOut';
/** Distance from the viewport edge to the docked pill, and the menu button's box. */
const EDGE = 16;
const MENU_BTN = 44;
/** Scroll back up this far above the compact point before the pill expands again. */
const DEAD_ZONE = 160;

const motionOn = () => !qaReduced() && window.matchMedia(MOTION_ANY).matches;
const isDesktop = () => window.matchMedia(DESKTOP).matches;
const cssPx = (el: Element, prop: 'width' | 'paddingLeft' | 'paddingRight') => parseFloat(getComputedStyle(el)[prop]) || 0;

type Geometry = { xE: number; wE: number; xC: number; wC: number; vw: number };

/**
 * Navigation. One frosted ivory surface in three forms:
 *
 * Desktop (768px up): a centred pill with the lotus lockup, links and the phone
 * button. Past the hero (or below 1024px) it docks to the top right: lotus,
 * menu button, phone. The menu is the same pill grown in width and height, so
 * the pill and the panel can never misalign: there is only one edge.
 *
 * Desktop motion is two GSAP timelines, both 0.6s power3.inOut, both reversed
 * from wherever they are when the state flips back mid-flight:
 *  - the morph: the wrapper's pixel `x` and the pill's pixel `width`, measured
 *    from the content (after fonts load, again on resize). Nothing animates
 *    layout inside the pill: links and "Call me back" fade and drift in the
 *    first third and are clipped by the shrinking pill; the menu button fades
 *    and scales in during the last third.
 *  - the menu: the pill's width and height (and x, so the right edge stays put),
 *    with the panel's lines rising once the pill is half open.
 *
 * Phones: a small lotus pill at the top left that hides on scroll down, a
 * docked bar at the bottom (Call, Call me back, menu) that never hides, and a
 * sheet that rises from the bar.
 *
 * Without JavaScript the CSS holds the expanded pill (compact between 768 and
 * 1023px). Once the morph is built, `.nav-js` on the root hands the geometry
 * to GSAP. Reduced motion: every change is instant.
 */
export function Nav() {
  const pathname = usePathname();
  const [passed, setPassed] = useState(false);
  /** null until mounted: the first known state is applied without animating. */
  const [narrow, setNarrow] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [topHidden, setTopHidden] = useState(false);
  const compact = passed || narrow === true;

  const rootRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const lotusRef = useRef<SVGSVGElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLUListElement>(null);
  const indRef = useRef<HTMLLIElement>(null);
  const quietRef = useRef<HTMLAnchorElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const callRef = useRef<HTMLSpanElement>(null);
  const topPillRef = useRef<HTMLAnchorElement>(null);
  const topLotusRef = useRef<SVGSVGElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const sheetLotusRef = useRef<SVGSVGElement>(null);
  const dockRef = useRef<HTMLElement>(null);
  const dockBtnRef = useRef<HTMLButtonElement>(null);

  const openRef = useRef(false);
  const compactRef = useRef(compact);
  /** Phone sheet timeline. */
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  /** Desktop: the expanded/compact morph, the menu grow, the menu's content reveal. */
  const morphRef = useRef<gsap.core.Timeline | null>(null);
  const menuTlRef = useRef<gsap.core.Timeline | null>(null);
  const revealRef = useRef<gsap.core.Animation | null>(null);
  const geoRef = useRef<Geometry | null>(null);
  /** A close animation is running; `afterClose` runs once it has settled. */
  const closing = useRef(false);
  const afterClose = useRef<(() => void)[]>([]);
  const settleClose = () => {
    closing.current = false;
    const fns = afterClose.current.splice(0);
    fns.forEach((fn) => fn());
  };
  const lastFocus = useRef<HTMLElement | null>(null);
  /** Whether the desktop close, once it has played out, returns focus to the menu button. */
  const refocusOnClose = useRef(false);

  // Always compact below 1024px.
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const onMq = () => setNarrow(!mq.matches);
    onMq();
    mq.addEventListener('change', onMq);
    return () => mq.removeEventListener('change', onMq);
  }, []);

  // Compact past [data-nav-sentinel], with a dead zone: the pill compacts when
  // the sentinel reaches its start line (the attribute's value, a ScrollTrigger
  // start such as "top 33%"; "top top" without one) and expands again only
  // once you have scrolled DEAD_ZONE px back above that point, so a slow scroll
  // across the line never flips it back and forth. Each route renders its own
  // sentinel, so this re-runs on navigation and starts the new page expanded.
  // Reached through a menu link, the page waits for the menu to finish closing
  // into the compact pill; only then does the pill travel to the centre.
  useEffect(() => {
    let down: ScrollTrigger | null = null;
    let up: ScrollTrigger | null = null;
    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const sentinel = document.querySelector<HTMLElement>('[data-nav-sentinel]');
      if (!sentinel) return setPassed(false);
      const line = sentinel.dataset.navSentinel || 'top top';
      down = ScrollTrigger.create({ trigger: sentinel, start: line, onEnter: () => setPassed(true) });
      up = ScrollTrigger.create({
        trigger: sentinel,
        start: () => (down ? down.start : 0) - DEAD_ZONE,
        onLeaveBack: () => setPassed(false),
      });
      // The state at this scroll position, read now rather than on the first scroll.
      const [edge = 'top', at = 'top'] = line.split(' ');
      const r = sentinel.getBoundingClientRect();
      const y = edge === 'bottom' ? r.bottom : edge === 'center' ? r.top + r.height / 2 : r.top;
      const vh = window.innerHeight;
      const lineY = at === 'bottom' ? vh : at === 'center' ? vh / 2 : at.endsWith('%') ? (vh * parseFloat(at)) / 100 : 0;
      setPassed(y <= lineY);
    };
    if (closing.current) afterClose.current.push(start);
    else start();
    return () => {
      cancelled = true;
      down?.kill();
      up?.kill();
    };
  }, [pathname]);

  // Phones: the top pill hides on scroll down and returns on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > last + 6 && y > 80) setTopHidden(true);
      else if (y < last - 6 || y <= 0) setTopHidden(false);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ---------------------------------------------------------------- */
  /* Desktop morph: expanded <-> compact                               */
  /* ---------------------------------------------------------------- */

  /** Natural widths of both states, in whole pixels, and where each sits. */
  const measure = (): Geometry | null => {
    const start = startRef.current?.firstElementChild;
    const call = callRef.current?.querySelector('.nav-call') ?? callRef.current;
    const brand = brandRef.current;
    const lotus = brand?.querySelector('.nav-lotus');
    if (!start || !call || !brand || !lotus) return null;
    const vw = document.documentElement.clientWidth;
    const callW = cssPx(call, 'width');
    // Border (2) and row padding (14) around: the lockup, links and "Call me
    // back" at their natural width; 8px; the phone button.
    const wE = Math.ceil(16 + cssPx(start, 'width') + 8 + callW);
    // Compact: the lotus alone, 12px, the menu button, 8px, the phone button.
    const brandC = cssPx(brand, 'paddingLeft') + cssPx(lotus, 'width') + cssPx(brand, 'paddingRight');
    const wC = Math.ceil(16 + brandC + 12 + MENU_BTN + 8 + callW);
    return { vw, wE, wC, xE: Math.round((vw - wE) / 2), xC: vw - EDGE - wC };
  };

  /** (Re)build the morph at its current position and direction. */
  const buildMorph = useCallback(() => {
    const root = rootRef.current;
    const nav = navRef.current;
    const pill = pillRef.current;
    const word = wordRef.current;
    const menuBtn = menuBtnRef.current;
    const fades = [linksRef.current, quietRef.current].filter(Boolean) as HTMLElement[];
    const g = measure();
    if (!root || !nav || !pill || !word || !menuBtn || !g) return;
    geoRef.current = g;
    const prev = morphRef.current;
    const progress = prev ? prev.progress() : compactRef.current ? 1 : 0;
    const running = !!prev?.isActive();
    const backwards = prev ? prev.reversed() : false;
    prev?.kill();

    const third = MORPH / 3;
    const tl = gsap.timeline({ paused: true, defaults: { duration: MORPH, ease: MORPH_EASE } });
    // Width is not auto-rounded mid-flight: x is not either, so right = x + width
    // moves one way only. Both ends are whole pixels.
    // xPercent 0: GSAP reads the no-JS centring (translateX(-50%)) as xPercent
    // the first time it touches the wrapper; the pixel x is the only offset.
    gsap.set(nav, { xPercent: 0 });
    tl.fromTo(nav, { x: g.xE }, { x: g.xC }, 0)
      .fromTo(pill, { width: g.wE }, { width: g.wC, autoRound: false }, 0)
      .fromTo(fades, { autoAlpha: 1, x: 0 }, { autoAlpha: 0, x: 8, duration: third, ease: 'power1.out' }, 0)
      .fromTo(word, { autoAlpha: 1 }, { autoAlpha: 0, duration: third, ease: 'none' }, 0)
      .fromTo(menuBtn, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: third, ease: 'power2.out' }, MORPH - third);
    tl.progress(progress);
    if (running) (backwards ? tl.reverse() : tl.play());
    morphRef.current = tl;
    root.classList.add('nav-js');
  }, []);

  /* ---------------------------------------------------------------- */
  /* Open and close                                                    */
  /* ---------------------------------------------------------------- */

  const lockScroll = (lock: boolean) => {
    document.documentElement.style.overflow = lock ? 'hidden' : '';
    const lenis = getLenis();
    if (lenis) (lock ? lenis.stop() : lenis.start());
  };

  const finishClose = useCallback((refocus: boolean) => {
    rootRef.current?.removeAttribute('data-open');
    setOpen(false);
    lockScroll(false);
    if (refocus) (isDesktop() ? menuBtnRef : dockBtnRef).current?.focus();
  }, []);

  /** The panel's lines rise and its small print fades in, `delay` seconds from now. */
  const revealPanel = (delay: number) => {
    const panel = panelRef.current;
    if (!panel) return;
    revealRef.current?.kill();
    const lines = panel.querySelectorAll<HTMLElement>('.line-rise');
    const fades = panel.querySelectorAll<HTMLElement>('.menu-fade');
    const tl = gsap.timeline({ delay });
    tl.fromTo(lines, { yPercent: 110, opacity: 1 }, { yPercent: 0, duration: dur.base, ease: ease.out, stagger: 0.06 }, 0);
    tl.fromTo(fades, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: ease.soft, stagger: 0.06 }, 0.28);
    const b = bloom(lotusRef.current);
    if (b) tl.add(b, 0);
    revealRef.current = tl;
  };

  const openMenu = useCallback(() => {
    if (openRef.current) return;
    openRef.current = true;
    lastFocus.current = document.activeElement as HTMLElement | null;
    const root = rootRef.current;
    const motion = motionOn();

    if (isDesktop()) {
      const nav = navRef.current;
      const pill = pillRef.current;
      const panel = panelRef.current;
      const brand = brandRef.current;
      const word = wordRef.current;
      const g = geoRef.current;
      if (!root || !nav || !pill || !panel || !brand || !word || !g) return;
      root.dataset.open = '';
      setOpen(true);
      // Reopened while closing: the same timeline turns round where it is.
      const running = menuTlRef.current;
      if (running) {
        closing.current = false;
        afterClose.current.splice(0);
        running.timeScale(1).play();
        revealPanel(Math.max(0, MORPH / 2 - running.time()));
        return;
      }
      root.style.setProperty('--nav-panel-h', `${panel.offsetHeight}px`);
      const wO = Math.min(560, g.vw - 32);
      const hO = PILL_H + panel.offsetHeight;
      const tl = gsap.timeline({
        paused: true,
        defaults: { duration: MORPH, ease: MORPH_EASE },
        onReverseComplete: () => {
          menuTlRef.current = null;
          tl.kill();
          const lines = panel.querySelectorAll<HTMLElement>('.line-rise, .menu-fade');
          gsap.set(lines, { clearProps: 'opacity,transform' });
          finishClose(refocusOnClose.current);
          settleClose();
        },
      });
      tl.fromTo(nav, { x: g.xC }, { x: g.vw - EDGE - wO }, 0)
        .fromTo(pill, { width: g.wC, height: PILL_H }, { width: wO, height: hO, autoRound: false }, 0)
        .fromTo(brand, { x: 0 }, { x: 8 }, 0)
        .fromTo(word, { autoAlpha: 0 }, { autoAlpha: 1, duration: MORPH * 0.6, ease: 'none' }, MORPH * 0.4);
      menuTlRef.current = tl;
      if (!motion) {
        tl.progress(1);
        return;
      }
      tl.play();
      revealPanel(MORPH / 2);
    } else {
      const sheet = sheetRef.current;
      if (!root || !sheet) return;
      root.dataset.open = '';
      setOpen(true);
      lockScroll(true);
      sheet.scrollTop = 0;
      if (!motion) return;
      tlRef.current?.kill();
      const lines = sheet.querySelectorAll<HTMLElement>('.line-rise');
      const fades = sheet.querySelectorAll<HTMLElement>('.menu-fade');
      const tl = gsap.timeline({ defaults: { ease: ease.inOut } });
      tl.fromTo(sheet, { yPercent: 100 }, { yPercent: 0, duration: 0.45 }, 0);
      tl.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: dur.base, ease: ease.out, stagger: 0.06 }, 0.18);
      tl.fromTo(fades, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: ease.soft, stagger: 0.06 }, 0.4);
      const b = bloom(sheetLotusRef.current);
      if (b) tl.add(b, 0.15);
      tlRef.current = tl;
    }
  }, [finishClose]);


  const closeMenu = useCallback(
    (refocus: boolean, instant = false) => {
      if (!openRef.current) return;
      openRef.current = false;
      setOpen(false); // the X folds back at once
      const motion = motionOn() && !instant;

      const menuTl = menuTlRef.current;
      if (menuTl) {
        // Desktop: the grow runs backwards from where it is.
        const panel = panelRef.current;
        const content = panel ? Array.from(panel.querySelectorAll<HTMLElement>('.line-rise, .menu-fade')) : [];
        revealRef.current?.kill();
        revealRef.current = null;
        refocusOnClose.current = refocus;
        if (!motion) {
          menuTl.progress(0); // fires onReverseComplete only when playing; finish here
          menuTl.kill();
          menuTlRef.current = null;
          gsap.set(content, { clearProps: 'opacity,transform' });
          finishClose(refocus);
          return settleClose();
        }
        closing.current = true;
        if (content.length) revealRef.current = gsap.to(content, { opacity: 0, duration: 0.15, ease: ease.soft, overwrite: 'auto' });
        menuTl.reverse();
        return;
      }

      // Phones (or a desktop menu opened before the morph existed).
      tlRef.current?.kill();
      tlRef.current = null;
      const sheet = sheetRef.current;
      const lines = sheet?.querySelectorAll<HTMLElement>('.line-rise') ?? [];
      const fades = sheet?.querySelectorAll<HTMLElement>('.menu-fade') ?? [];
      if (!motion || !sheet || isDesktop()) {
        if (sheet) gsap.set(sheet, { clearProps: 'transform' });
        gsap.set([...lines, ...fades], { clearProps: 'all' });
        finishClose(refocus);
        return settleClose();
      }
      closing.current = true;
      const tl = gsap.timeline({
        defaults: { ease: ease.inOut },
        onComplete: () => {
          gsap.set([...lines, ...fades], { clearProps: 'all' });
          finishClose(refocus);
          settleClose();
        },
      });
      tl.to([...lines, ...fades], { opacity: 0, duration: 0.18, ease: ease.soft }, 0);
      tl.to(sheet, { yPercent: 100, duration: 0.3 }, 0);
      tlRef.current = tl;
    },
    [finishClose],
  );

  const toggle = () => (openRef.current ? closeMenu(false) : openMenu());

  // Desktop: build the morph once mounted, rebuild it after fonts load and on
  // resize (closing an open menu first), and drop it below 768px.
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    let raf = 0;
    const teardown = () => {
      morphRef.current?.kill();
      morphRef.current = null;
      geoRef.current = null;
      const els = [navRef.current, pillRef.current, wordRef.current, menuBtnRef.current, brandRef.current, linksRef.current, quietRef.current];
      gsap.set(els.filter(Boolean) as HTMLElement[], { clearProps: 'all' });
      rootRef.current?.classList.remove('nav-js');
    };
    const rebuild = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!mq.matches) return teardown();
        if (openRef.current) closeMenu(false, true);
        buildMorph();
      });
    };
    if (mq.matches) buildMorph();
    let w = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth;
      rebuild();
    };
    window.addEventListener('resize', onResize);
    mq.addEventListener('change', rebuild);
    document.fonts?.ready.then(rebuild).catch(() => {});
    document.fonts?.addEventListener?.('loadingdone', rebuild);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', rebuild);
      document.fonts?.removeEventListener?.('loadingdone', rebuild);
      teardown();
    };
  }, [buildMorph, closeMenu]);

  // Drive the morph. The first known state lands instantly; after that a change
  // plays (or reverses) from wherever the timeline is. Expanding again folds an
  // open desktop menu away first, instantly.
  const settled = useRef(false);
  useLayoutEffect(() => {
    compactRef.current = compact;
    if (narrow === null) return;
    if (!compact && openRef.current && isDesktop()) closeMenu(false, true);
    const tl = morphRef.current;
    if (!tl) return;
    if (!settled.current || !motionOn()) {
      settled.current = true;
      tl.pause().progress(compact ? 1 : 0);
      return;
    }
    if (compact) tl.play();
    else tl.reverse();
  }, [compact, narrow, closeMenu]);

  // Escape, outside click, focus trap, resize.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!openRef.current) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      if (e.key !== 'Tab') return;
      const scopes = isDesktop() ? [pillRef.current] : [sheetRef.current, dockRef.current];
      const items = scopes
        .flatMap((el) => (el ? Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)) : []))
        .filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (active === first || !active || !items.includes(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !active || !items.includes(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!openRef.current) return;
      const t = e.target as Node;
      const inside = isDesktop()
        ? pillRef.current?.contains(t)
        : sheetRef.current?.contains(t) || dockRef.current?.contains(t);
      if (!inside) closeMenu(false);
    };
    let w = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === w) return; // phone address bars resize height only
      w = window.innerWidth;
      if (openRef.current) closeMenu(false, true);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('resize', onResize);
    };
  }, [closeMenu]);

  // Route change: whatever is open closes.
  useEffect(() => {
    if (openRef.current) closeMenu(false, true);
  }, [pathname, closeMenu]);

  /* ---------------------------------------------------------------- */
  /* Motion extras                                                     */
  /* ---------------------------------------------------------------- */

  // First paint: hidden until the preloader hands off (or at once without one),
  // then down 12px and in over 0.6s while the lotus blooms. On desktop the
  // wrapper carries it (its transform already holds the morph's x, so only
  // opacity and y are touched and cleared).
  useLayoutEffect(() => {
    if (!motionOn()) return;
    const wrap = navRef.current;
    const phone = [topPillRef.current, dockRef.current?.firstElementChild].filter(Boolean) as HTMLElement[];
    const all = [wrap, ...phone].filter(Boolean) as HTMLElement[];
    gsap.set(all, { opacity: 0, y: -12 });
    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      gsap.to(all, {
        opacity: 1,
        y: 0,
        duration: dur.base,
        ease: ease.soft,
        onComplete: () => {
          gsap.set(phone, { clearProps: 'opacity,transform' });
          if (wrap) wrap.style.opacity = '';
        },
      });
      bloom(lotusRef.current);
      bloom(topLotusRef.current);
    };
    const failsafe = window.setTimeout(play, 8000);
    if (document.documentElement.classList.contains('no-preloader')) play();
    else window.addEventListener('preloader:done', play, { once: true });
    return () => {
      window.clearTimeout(failsafe);
      window.removeEventListener('preloader:done', play);
      if (!played) {
        gsap.set(phone, { clearProps: 'opacity,transform' });
        if (wrap) gsap.set(wrap, { opacity: 1, y: 0 });
      }
    };
  }, []);

  // Pointer devices: the logo re-blooms on hover or focus, and one soft pill
  // glides behind whichever link is hovered or focused (quickTo on x and width,
  // so a new target retargets the running glide instead of snapping).
  useEffect(() => {
    if (qaReduced()) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_POINTER, () => {
      const brand = brandRef.current;
      const rebloom = () => bloom(lotusRef.current);
      brand?.addEventListener('pointerenter', rebloom);
      brand?.addEventListener('focusin', rebloom);

      const ul = linksRef.current;
      const ind = indRef.current;
      if (!ul || !ind) return;
      const xTo = gsap.quickTo(ind, 'x', { duration: 0.35, ease: 'power3.out' });
      const wTo = gsap.quickTo(ind, 'width', { duration: 0.35, ease: 'power3.out' });
      let shown = false;
      const moveTo = (a: HTMLElement) => {
        const r = a.getBoundingClientRect();
        const x = r.left - ul.getBoundingClientRect().left;
        const w = r.width;
        if (!shown) {
          xTo(x, x);
          wTo(w, w);
          shown = true;
        } else {
          xTo(x);
          wTo(w);
        }
        gsap.to(ind, { opacity: 1, duration: dur.fast, ease: ease.soft, overwrite: 'auto' });
      };
      const hide = () => {
        shown = false;
        gsap.to(ind, { opacity: 0, duration: dur.fast, ease: ease.soft, overwrite: 'auto' });
      };
      const onOver = (e: Event) => {
        const a = (e.target as Element).closest<HTMLElement>('a');
        if (a && ul.contains(a)) moveTo(a);
      };
      const onOut = (e: FocusEvent | PointerEvent) => {
        const next = (e as FocusEvent).relatedTarget as Node | null;
        if (!next || !ul.contains(next)) hide();
      };
      ul.addEventListener('pointerover', onOver);
      ul.addEventListener('focusin', onOver);
      ul.addEventListener('pointerleave', onOut);
      ul.addEventListener('focusout', onOut);
      return () => {
        brand?.removeEventListener('pointerenter', rebloom);
        brand?.removeEventListener('focusin', rebloom);
        ul.removeEventListener('pointerover', onOver);
        ul.removeEventListener('focusin', onOver);
        ul.removeEventListener('pointerleave', onOut);
        ul.removeEventListener('focusout', onOut);
      };
    });
    return () => mm.revert();
  }, []);

  /* ---------------------------------------------------------------- */

  const brandLabel = `${site.name}, home`;
  const onNavigate = () => closeMenu(false);
  const menuButton = (ref: typeof menuBtnRef, controls: string) => (
    <button
      ref={ref}
      type="button"
      className="nav-menu-btn"
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? 'Close menu' : 'Open menu'}
      onClick={toggle}
    >
      <span className="nav-burger" aria-hidden="true">
        <i />
        <i />
      </span>
    </button>
  );

  return (
    <header ref={rootRef} className="nav-root" data-compact={compact ? '' : undefined}>
      {/* Desktop: the one pill. */}
      <div ref={navRef} className="nav">
        <nav ref={pillRef} aria-label="Main" className="nav-pill">
          <div className="nav-row">
            {/* Everything that fades in compact, at its natural width; the pill clips it. */}
            <div ref={startRef} className="nav-start">
              <div className="nav-start-inner">
                <Link ref={brandRef} href="/" className="nav-brand" aria-label={brandLabel}>
                  <NavLotus ref={lotusRef} />
                  <span ref={wordRef} className="nav-word">
                    {site.shortName}
                  </span>
                </Link>

                <ul ref={linksRef} className="nav-links">
                  <li ref={indRef} aria-hidden="true" className="nav-ind" />
                  {links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} aria-current={l.current(pathname) ? 'page' : undefined}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>

                <Link ref={quietRef} href="/contact" className="nav-quiet" aria-current={pathname === '/contact' ? 'page' : undefined}>
                  Call me back
                </Link>
              </div>
            </div>

            {/* Held to the pill's right edge; the menu button sits just left of the phone button. */}
            <span ref={callRef} className="nav-end">
              {menuButton(menuBtnRef, 'nav-menu-panel')}
              <Button variant="phone" href={`tel:${site.phone.tel}`} className="nav-call">
                {site.phone.display}
              </Button>
            </span>
          </div>

          <div id="nav-menu-panel" ref={panelRef} className="nav-panel" data-lenis-prevent>
            <MenuContents onNavigate={onNavigate} />
          </div>
        </nav>
      </div>

      {/* Phones: top pill, sheet, docked bar (in tab order). */}
      <div className="nav-top" data-hidden={topHidden ? '' : undefined}>
        <Link ref={topPillRef} href="/" className="nav-top-pill" aria-label={brandLabel}>
          <NavLotus ref={topLotusRef} />
          <span className="nav-word">{site.shortName}</span>
        </Link>
      </div>

      <div id="nav-menu-sheet" ref={sheetRef} className="nav-sheet" data-lenis-prevent>
        <nav aria-label="Menu" className="nav-sheet-inner">
          <div className="nav-sheet-head">
            <Link href="/" className="nav-brand" aria-label={brandLabel} onClick={onNavigate}>
              <NavLotus ref={sheetLotusRef} />
              <span className="nav-word">{site.shortName}</span>
            </Link>
            <button type="button" className="nav-menu-btn" aria-label="Close menu" onClick={() => closeMenu(true)}>
              <span className="nav-burger is-x" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
          <MenuContents onNavigate={onNavigate} />
        </nav>
      </div>

      <nav ref={dockRef} aria-label="Quick actions" className="nav-dock">
        <div className="nav-dock-bar">
          <Button variant="phone" href={`tel:${site.phone.tel}`} className="nav-dock-call">
            <>
              Call<span className="sr-only"> {site.phone.display}</span>
            </>
          </Button>
          <Button variant="outline" href="/contact" className="nav-dock-callback">
            Call me back
          </Button>
          {menuButton(dockBtnRef, 'nav-menu-sheet')}
        </div>
      </nav>
    </header>
  );
}
