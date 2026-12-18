'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { site } from '@/content/site';
import { MOTION_ANY, MOTION_POINTER, dur, ease, qaReduced, stagger } from '@/lib/motion';
import { Button } from './ui/Button';

const links = [
  { href: '/#care', label: 'Care' },
  { href: '/refer', label: 'Refer' },
  { href: '/contact', label: 'Call me back' },
];

const menuLinks = [
  { href: '/#care', label: 'Care' },
  { href: '/about', label: 'About' },
  { href: '/refer', label: 'Refer a patient' },
  { href: '/contact', label: 'Request a call back' },
];

/**
 * Desktop: a dark floating pill that compacts (links fold into a menu button,
 * pill slides to the right) once the hero is passed. Mobile: docked to the
 * bottom as Call / Call me back. Never hidden. Width and position move with
 * CSS transitions; JS toggles `data-compact`, slides the hover indicator
 * between links, and grows the pill into the menu panel.
 */
export function Nav() {
  const [compact, setCompact] = useState(false);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const linksRef = useRef<HTMLUListElement>(null);
  const indRef = useRef<HTMLLIElement>(null);

  // Compact once the page's [data-nav-sentinel] (placed after the hero) is above the viewport.
  useEffect(() => {
    const sentinel = document.querySelector('[data-nav-sentinel]');
    if (!sentinel) return;
    // The huge bottom margin makes "intersecting" mean "not yet scrolled above
    // the top edge", so jumps (keyboard End, anchor links) still flip the state.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setCompact(!entry.isIntersecting);
      },
      { rootMargin: '0px 0px 1000000px 0px' },
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  // Fold the menu away when the pill expands again.
  useEffect(() => {
    if (!compact && menuRef.current && window.matchMedia('(min-width: 768px)').matches) {
      menuRef.current.open = false;
    }
  }, [compact]);

  // Hover indicator: one pill that slides to the hovered or focused link.
  useEffect(() => {
    const ul = linksRef.current;
    const ind = indRef.current;
    if (!ul || !ind || qaReduced()) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_POINTER, () => {
      let shown = false;
      const moveTo = (a: HTMLElement) => {
        const r = a.getBoundingClientRect();
        const u = ul.getBoundingClientRect();
        const to = { x: r.left - u.left, width: r.width };
        if (!shown) {
          gsap.set(ind, to);
          gsap.to(ind, { opacity: 1, duration: dur.fast, ease: ease.soft, overwrite: 'auto' });
          shown = true;
        } else {
          gsap.to(ind, { ...to, opacity: 1, duration: 0.35, ease: ease.inOut, overwrite: 'auto' });
        }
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
        ul.removeEventListener('pointerover', onOver);
        ul.removeEventListener('focusin', onOver);
        ul.removeEventListener('pointerleave', onOut);
        ul.removeEventListener('focusout', onOut);
      };
    });
    return () => mm.revert();
  }, []);

  // Menu: the pill grows into the panel, links rise in; closes on Escape,
  // outside click, or choosing a link. Without motion the <details> just toggles.
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const summary = menu.querySelector('summary');
    const panel = menu.querySelector<HTMLElement>('.nav-panel');
    const motion = !qaReduced() && window.matchMedia(MOTION_ANY).matches;
    let tl: gsap.core.Timeline | null = null;

    const open = () => {
      if (menu.open) return;
      menu.open = true;
      if (!motion || !panel) return;
      const lines = panel.querySelectorAll<HTMLElement>('.line-rise');
      const up = !window.matchMedia('(min-width: 768px)').matches; // phones: the panel grows upward
      const pillH = 64;
      const h = panel.offsetHeight;
      const gap = Math.max(0, h - pillH);
      tl?.kill();
      tl = gsap.timeline({ defaults: { ease: ease.inOut } });
      tl.fromTo(
        panel,
        { clipPath: up ? `inset(${gap}px 0px 0px 0px round 32px)` : `inset(0px 0px ${gap}px 0px round 32px)` },
        { clipPath: 'inset(0px 0px 0px 0px round 32px)', duration: 0.5 },
        0,
      );
      tl.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: dur.base, ease: ease.out, stagger: stagger.base }, 0.12);
    };
    const close = (refocus: boolean) => {
      if (!menu.open) return;
      const done = () => {
        menu.open = false;
        if (refocus) summary?.focus();
      };
      if (!motion || !tl || !tl.isActive() && tl.progress() === 0) return done();
      tl.eventCallback('onReverseComplete', () => {
        tl?.eventCallback('onReverseComplete', null);
        done();
      });
      tl.timeScale(Math.max(1, tl.duration() / 0.35)).reverse();
    };

    const onSummary = (e: MouseEvent) => {
      e.preventDefault();
      if (menu.open) close(false);
      else open();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close(true);
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menu.contains(t)) close(false);
      else if ((t as Element).closest?.('.nav-panel a')) close(false);
    };
    summary?.addEventListener('click', onSummary);
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      summary?.removeEventListener('click', onSummary);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
      tl?.kill();
    };
  }, []);

  return (
    <header className="nav" data-compact={compact ? '' : undefined}>
      <nav aria-label="Main" className="nav-pill on-dark">
        <Link href="/" className="nav-brand">
          {site.shortName}
          <span className="sr-only"> Home Health, home page</span>
        </Link>

        <ul ref={linksRef} className="nav-links">
          <li ref={indRef} aria-hidden="true" className="nav-ind" />
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>

        <details ref={menuRef} className="nav-menu">
          <summary className="nav-menu-btn">
            <svg
              className="nav-burger"
              width={24}
              height={24}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M4 8h16" />
              <path d="M4 16h16" />
            </svg>
            <span className="sr-only">Menu</span>
          </summary>
          <div className="nav-panel" data-lenis-prevent>
            <ul>
              {menuLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>
                    <span className="line-mask">
                      <span className="line-rise">{l.label}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </details>

        <Button variant="phone" href={`tel:${site.phone.tel}`} className="nav-call">
          <span className="hidden md:inline">{site.phone.display}</span>
          <span className="md:hidden">
            Call<span className="sr-only"> {site.phone.display}</span>
          </span>
        </Button>

        <Button variant="ivory" href="/contact" className="nav-callback">
          Call me back
        </Button>
      </nav>
    </header>
  );
}
