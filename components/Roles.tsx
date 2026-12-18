import { Photo } from './Photo';
import { Button } from './ui/Button';
import { RoleSwitch } from './RoleSwitch';
import type { ImageKey } from '@/content/site';

export const roles = [
  {
    id: 'family',
    label: "I'm family",
    photo: 'roleFamily',
    line: 'Tell us about the person you love. We’ll walk you through the options.',
    cta: { href: '/contact', label: 'Request a call back' },
  },
  {
    id: 'patient',
    label: "I'm the patient",
    photo: 'rolePatient',
    line: 'Tell us what you need help with. We’ll explain how care at home works.',
    cta: { href: '/contact', label: 'Request a call back' },
  },
  {
    id: 'referrer',
    label: "I'm referring someone",
    photo: 'roleReferrer',
    line: 'Refer a patient by phone or with a short form.',
    cta: { href: '/refer', label: 'Refer a patient' },
  },
] as const satisfies readonly { id: string; label: string; photo: ImageKey; line: string; cta: { href: string; label: string } }[];

export type RoleId = (typeof roles)[number]['id'];

/**
 * "Who are you?" Works without JS: pills are links to #role-*, and CSS :target
 * shows the matching panel (family by default). RoleSwitch takes over with JS:
 * no jump, state kept in the URL hash via replaceState.
 * Bloom colour screen: plum with ivory type (5.94:1); the button is ivory
 * because accent on plum is only 1.38:1 at its edge.
 */
export function Roles() {
  return (
    <section id="who" aria-labelledby="who-title" className="roles screen screen-plum on-dark px-4 py-24 md:px-10 md:py-36">
      <h2 id="who-title" className="display text-[clamp(2.75rem,6vw,6rem)]">
        Who are you?
      </h2>

      <ul className="role-list relative mt-8 flex flex-wrap gap-3 md:mt-10">
        <li aria-hidden="true" className="role-ind" />
        {roles.map((r) => (
          <li key={r.id}>
            <Button variant="chip" href={`#role-${r.id}`} data-role-pill={r.id} aria-controls={`role-${r.id}`} className="role-pill">
              {r.label}
            </Button>
          </li>
        ))}
      </ul>

      <div className="mt-8 md:mt-12" aria-live="polite">
        {roles.map((r) => (
          <div key={r.id} id={`role-${r.id}`} data-role-panel={r.id} className="role-panel scroll-mt-28">
            <div className="relative aspect-[4/3] overflow-hidden rounded-photo md:aspect-[21/9]" data-role-photo data-photo-reveal data-cursor="Tell us">
              <Photo name={r.photo} sizes="(min-width: 768px) calc(100vw - 80px), calc(100vw - 32px)" />
            </div>
            <div className="mt-6 flex flex-col gap-6 md:mt-8 md:flex-row md:items-center md:justify-between" data-role-text>
              <p className="max-w-[30ch] text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.02em]">
                {r.line}
              </p>
              <Button variant="ivory" href={r.cta.href} className="self-start md:self-auto">
                {r.cta.label}
              </Button>
            </div>
          </div>
        ))}
      </div>

      <RoleSwitch ids={roles.map((r) => r.id)} />
    </section>
  );
}
