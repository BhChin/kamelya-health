import Link from 'next/link';
import { site } from '@/content/site';
import { footerServices } from '@/content/care';
import { Confirm } from '@/lib/confirm';
import { FooterMotion } from './FooterMotion';

/** A footer fact. Unconfirmed: outlined in dev, whole row omitted in production. */
function Fact({ label, value, note, hideLabel }: { label: string; value: string | null; note: string; hideLabel?: boolean }) {
  if (!value && process.env.NODE_ENV === 'production') return null;
  return (
    <div>
      <dt className={hideLabel ? 'sr-only' : 'inline'}>{label}: </dt>
      <dd className="inline">
        <Confirm note={note}>{value || null}</Confirm>
      </dd>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="on-dark mt-12 bg-ink px-4 pb-12 pt-16 text-ivory md:px-10 md:pt-20">
      <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="max-w-[26ch] text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.02em]" data-footer-mark>
            {site.name}, {site.city}. {site.ownership} since {site.since}.
          </p>
          <p className="mt-6">
            <a href={`tel:${site.phone.tel}`} className="text-[24px] font-medium underline underline-offset-4">
              {site.phone.display}
            </a>
          </p>
          <dl className="mt-6 space-y-3 text-[18px] text-ivory/80">
            <Fact label="Address" hideLabel value={site.address} note="Street address" />
            <Fact label="Hours" value={site.hours} note="Office hours" />
            <Fact label="Insurance" value={site.insurers.join(', ')} note="Accepted insurers and payers" />
            <Fact label="License" value={site.license} note="State license and certification numbers" />
          </dl>
        </div>

        <nav aria-labelledby="footer-services">
          <h2 id="footer-services" className="text-[18px] font-semibold uppercase tracking-[0.08em] text-ivory/70">
            Services
          </h2>
          <ul className="mt-4 space-y-1">
            {footerServices.map((s) => (
              <li key={s.label}>
                <Link href={s.href} className="link link-footer text-[20px]">
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-more">
          <h2 id="footer-more" className="text-[18px] font-semibold uppercase tracking-[0.08em] text-ivory/70">
            Kamelya
          </h2>
          <ul className="mt-4 space-y-1">
            {[
              { href: '/about', label: 'About' },
              { href: '/contact', label: 'Request a call back' },
              { href: '/refer', label: 'Refer a patient' },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link link-footer text-[20px]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="mt-16 text-[17px] text-ivory/70">
        © {new Date().getFullYear()} {site.name}
      </p>
      <FooterMotion />
    </footer>
  );
}
