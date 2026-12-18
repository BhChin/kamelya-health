'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { MOTION_ANY, dur, ease, qaReduced } from '@/lib/motion';

/**
 * Progressive enhancement for <Roles>: swap panels in place, keep the choice
 * in the hash. With motion, the outgoing photo wipes away right to left over
 * the incoming one (which settles from 1.08), the line and button rise in,
 * and the active pill's ivory background slides to the new pill.
 */
export function RoleSwitch({ ids }: { ids: string[] }) {
  useEffect(() => {
    const root = document.getElementById('who');
    if (!root) return;
    const pills = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-role-pill]'));
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-role-panel]'));
    const ind = root.querySelector<HTMLElement>('.role-ind');
    const list = ind?.parentElement;
    const fallback = ids[0] ?? 'family';
    const motion = !qaReduced() && window.matchMedia(MOTION_ANY).matches;
    let tl: gsap.core.Timeline | null = null;

    const moveIndicator = (id: string, animate: boolean) => {
      if (!ind || !list) return;
      const pill = pills.find((p) => p.dataset.rolePill === id);
      if (!pill) return;
      const r = pill.getBoundingClientRect();
      const u = list.getBoundingClientRect();
      const to = { x: r.left - u.left, y: r.top - u.top, width: r.width, height: r.height, opacity: 1 };
      if (animate && motion) gsap.to(ind, { ...to, duration: 0.5, ease: ease.inOut, overwrite: 'auto' });
      else gsap.set(ind, to);
    };

    const select = (id: string, updateUrl: boolean, animate = false) => {
      const from = panels.find((p) => p.hasAttribute('data-active'));
      const to = panels.find((p) => p.dataset.rolePanel === id);
      panels.forEach((p) => p.toggleAttribute('data-active', p === to));
      pills.forEach((p) => p.setAttribute('aria-current', String(p.dataset.rolePill === id)));
      if (updateUrl) history.replaceState(null, '', `#role-${id}`);
      moveIndicator(id, animate);

      if (!animate || !motion || !from || !to || from === to) return;
      const fromPhoto = from.querySelector<HTMLElement>('[data-role-photo]');
      const toPhoto = to.querySelector<HTMLElement>('[data-role-photo]');
      if (!fromPhoto || !toPhoto) return;
      tl?.progress(1).kill();
      toPhoto.querySelectorAll('[data-role-clone]').forEach((c) => c.remove());
      const clone = fromPhoto.cloneNode(true) as HTMLElement;
      clone.removeAttribute('data-role-photo');
      clone.removeAttribute('data-photo-reveal');
      clone.setAttribute('data-role-clone', '');
      clone.setAttribute('aria-hidden', 'true');
      clone.style.cssText = 'position:absolute;inset:0;z-index:2;margin:0;aspect-ratio:auto;clip-path:none';
      toPhoto.appendChild(clone);
      const img = toPhoto.querySelector<HTMLElement>(':scope > img');
      const text = to.querySelector<HTMLElement>('[data-role-text]');
      gsap.set(toPhoto, { clipPath: 'none' });
      tl = gsap.timeline({ onComplete: () => clone.remove() });
      tl.fromTo(clone, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.7, ease: ease.inOut }, 0);
      if (img) tl.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 0.7, ease: ease.inOut }, 0);
      if (text) tl.fromTo(text.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: dur.base, ease: ease.soft, stagger: 0.08 }, 0.2);
    };

    const fromHash = () => {
      const id = location.hash.replace('#role-', '');
      return ids.includes(id) ? id : null;
    };

    root.classList.add('is-js');
    select(fromHash() ?? fallback, false);

    const onClick = (e: MouseEvent) => {
      const pill = (e.target as Element).closest<HTMLAnchorElement>('[data-role-pill]');
      if (!pill?.dataset.rolePill) return;
      e.preventDefault();
      if (pill.getAttribute('aria-current') === 'true') return;
      select(pill.dataset.rolePill, true, true);
    };
    const onHash = () => {
      const id = fromHash();
      if (id) select(id, false, true);
    };
    const onResize = () => {
      const cur = pills.find((p) => p.getAttribute('aria-current') === 'true')?.dataset.rolePill;
      if (cur) moveIndicator(cur, false);
    };

    root.addEventListener('click', onClick);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('resize', onResize);
    return () => {
      root.removeEventListener('click', onClick);
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('resize', onResize);
      root.classList.remove('is-js');
      tl?.kill();
    };
  }, [ids]);

  return null;
}
