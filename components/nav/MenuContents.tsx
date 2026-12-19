import Link from 'next/link';
import { ArrowIcon } from '@/components/icons';
import { footerServices } from '@/content/care';
import { addressLine, site } from '@/content/site';
import { PetalIcon } from './NavLotus';

export const menuLinks = [
  { href: '/#care', label: 'Care' },
  { href: '/about', label: 'About' },
  { href: '/refer', label: 'Refer a patient' },
  { href: '/contact', label: 'Request a call back' },
];

/** The care sub-links, in the menu's order; hrefs come from content/care.ts. */
const careOrder = [
  'Nursing',
  'Physical therapy',
  'Occupational therapy',
  'Speech therapy',
  'Behavioral health',
  'Wound care',
  'Fall prevention',
  'Care management',
  'Developmental disabilities',
];
const careLinks = careOrder
  .map((label) => footerServices.find((s) => s.label === label))
  .filter((s): s is { label: string; href: string } => Boolean(s));

const placeholder = /pending|placeholder|tbd|xxx/i;
const address = site.address.street && !placeholder.test(addressLine) ? addressLine : null;
const email = site.email && site.email.includes('@') && !placeholder.test(site.email) ? site.email : null;

/**
 * What the open menu holds, on desktop (inside the grown pill) and on phones
 * (inside the sheet). `.line-rise` spans are what Nav.tsx raises from behind
 * their masks; `.menu-fade` blocks fade up after them.
 */
export function MenuContents({ onNavigate }: { onNavigate: () => void }) {
  return (
    <>
      <ul className="menu-main">
        {menuLinks.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="menu-link" onClick={onNavigate}>
              <PetalIcon className="menu-petal" />
              <span className="line-mask menu-link-text">
                <span className="line-rise">{l.label}</span>
              </span>
              <ArrowIcon className="menu-arrow" width={22} height={22} />
            </Link>
          </li>
        ))}
      </ul>

      <div className="menu-sub menu-fade">
        <p className="menu-sub-label">Care at home</p>
        <ul className="menu-sub-list">
          {careLinks.map((s) => (
            <li key={s.label}>
              <Link href={s.href} onClick={onNavigate}>
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {(address || email) && (
        <div className="menu-foot menu-fade">
          {address && <span className="menu-foot-address">{address}</span>}
          {email && (
            <a href={`mailto:${email}`} className="menu-foot-email" onClick={onNavigate}>
              {email}
            </a>
          )}
        </div>
      )}
    </>
  );
}
