'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { site } from '@/content/site';
import { MenuIcon } from './icons';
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
 * Move 5. Desktop: a dark floating pill that compacts (links fold into a menu
 * button, pill slides to the right) once the hero is passed. Mobile: docked to
 * the bottom as Call / Call me back. Never hidden. Width and position animate
 * with CSS transitions only; JS just toggles `data-compact`.
 */
export function Nav() {
  const [compact, setCompact] = useState(false);
  const menuRef = useRef<HTMLDetailsElement>(null);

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

  // Menu: close on Escape, outside click, or choosing a link.
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const close = (refocus: boolean) => {
      if (!menu.open) return;
      menu.open = false;
      if (refocus) menu.querySelector('summary')?.focus();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close(true);
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menu.contains(t)) close(false);
      else if ((t as Element).closest?.('.nav-panel a')) close(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <header className="nav" data-compact={compact ? '' : undefined}>
      <nav aria-label="Main" className="nav-pill on-dark">
        <Link href="/" className="nav-brand">
          {site.shortName}
          <span className="sr-only"> Home Health, home page</span>
        </Link>

        <ul className="nav-links">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>

        <details ref={menuRef} className="nav-menu">
          <summary className="nav-menu-btn">
            <MenuIcon />
            <span className="sr-only">Menu</span>
          </summary>
          <div className="nav-panel" data-lenis-prevent>
            <ul>
              {menuLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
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
