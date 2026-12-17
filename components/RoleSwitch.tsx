'use client';

import { useEffect } from 'react';

/** Progressive enhancement for <Roles>: swap panels in place, keep the choice in the hash. */
export function RoleSwitch({ ids }: { ids: string[] }) {
  useEffect(() => {
    const root = document.getElementById('who');
    if (!root) return;
    const pills = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-role-pill]'));
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-role-panel]'));
    const fallback = ids[0] ?? 'family';

    const select = (id: string, updateUrl: boolean) => {
      panels.forEach((p) => p.toggleAttribute('data-active', p.dataset.rolePanel === id));
      pills.forEach((p) => p.setAttribute('aria-current', String(p.dataset.rolePill === id)));
      if (updateUrl) history.replaceState(null, '', `#role-${id}`);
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
      select(pill.dataset.rolePill, true);
    };
    const onHash = () => {
      const id = fromHash();
      if (id) select(id, false);
    };

    root.addEventListener('click', onClick);
    window.addEventListener('hashchange', onHash);
    return () => {
      root.removeEventListener('click', onClick);
      window.removeEventListener('hashchange', onHash);
      root.classList.remove('is-js');
    };
  }, [ids]);

  return null;
}
