import Link from 'next/link';
import { site, addressLine, mapsUrl } from '@/content/site';
import { footerServices } from '@/content/care';
import { Button } from './ui/Button';
import { ArrowIcon } from './icons';
import { LotusMark } from './LotusMark';
import { FooterStatus } from './FooterStatus';
import { FooterMotion } from './FooterMotion';

/** Column label: small amber caps, as an h3 under the footer's hidden h2. */
function Label({ children }: { children: string }) {
  return <h3 className="footer-label">{children}</h3>;
}

/**
 * The footer: ink ground with 32px rounded top corners overlapping the section
 * above, like the colour screens. Essentials large at the top, then an info
 * grid, the credentials row, the bottom bar, and the big decorative name
 * clipped off the bottom edge. Every fact is from content/site.ts.
 */
export function Footer() {
  const year = new Date().getFullYear();
  const [street, suite] = site.address.street.split(/,\s*/) as [string, string | undefined];
  return (
    <footer className="footer on-dark" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">
        Contact and site information
      </h2>

      {/* Top row: the essentials, large. */}
      <div className="footer-inner grid gap-10 pt-16 md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-12 md:pt-20">
        <p className="footer-line max-w-[16em] text-[clamp(28px,3.4vw,48px)] font-medium leading-[1.05] tracking-[-0.025em]" data-footer-line>
          {`Locally and veteran-family owned since\u00a0${site.since}.`}
        </p>
        <div className="flex flex-col items-start gap-5 md:items-end">
          <Button variant="phone" href={`tel:${site.phone.tel}`} className="footer-number">
            {site.phone.display}
          </Button>
          <Button variant="ivory" href="/contact">
            Request a call back
          </Button>
        </div>
      </div>

      {/* Info grid. */}
      <div className="footer-inner mt-14 border-t border-ivory/[0.16] pt-12 md:mt-16">
        <div className="grid gap-y-12 gap-x-8 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.5fr]" data-footer-cols>
          <section aria-labelledby="footer-visit" data-footer-col>
            <Label>Visit</Label>
            <address className="mt-4 not-italic">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener"
                className="footer-address group inline-flex min-h-[48px] items-center text-[17px] leading-snug"
                aria-label={`Directions to ${addressLine} (opens Google Maps in a new tab)`}
              >
                <span>
                  {/* Two lines: the street, then the suite with the city, so neither wraps in a narrow column. */}
                  {street}
                  <br />
                  {`${suite ? `${suite}, ` : ''}${site.address.locality}, ${site.address.region}\u00a0${site.address.postalCode}`}
                  <ArrowIcon width={16} height={16} className="-rotate-45 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            </address>
          </section>

          <section aria-labelledby="footer-hours" data-footer-col>
            <Label>Hours</Label>
            <p className="mt-4 text-[17px]">{site.hours.short}</p>
            <FooterStatus />
            <p className="footer-muted mt-3 text-[17px] leading-snug">{site.afterHours}</p>
          </section>

          <section aria-labelledby="footer-contact" data-footer-col>
            <Label>Contact</Label>
            <dl className="mt-4 space-y-3 text-[17px]">
              <div>
                <dt className="footer-muted text-[14px]">Phone</dt>
                <dd>
                  <a href={`tel:${site.phone.tel}`} className="link link-footer">
                    {site.phone.display}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="footer-muted text-[14px]">Fax</dt>
                <dd className="flex min-h-[48px] items-center">{site.fax.display}</dd>
              </div>
              <div>
                <dt className="footer-muted text-[14px]">Email</dt>
                <dd>
                  <a href={`mailto:${site.email}`} className="link link-footer break-all">
                    {site.email}
                  </a>
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="footer-care" data-footer-col>
            <Label>Care</Label>
            <ul className="mt-3 grid grid-cols-[auto_auto] justify-start gap-x-8 text-[17px]">
              {footerServices.map((s) => (
                <li key={s.label}>
                  <Link href={s.href} className="link link-footer">
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Credentials, as published: labels only, no numbers. */}
        <ul className="mt-14 flex flex-wrap gap-2" aria-label="Credentials">
          {site.credentials.map((c) => (
            <li key={c} className="footer-pill">
              {c}
            </li>
          ))}
        </ul>

        {/* Bottom bar. No privacy or accessibility pages exist yet, so no links. */}
        <p className="footer-muted mt-12 text-[14px]">© {year} {site.legalName}</p>
      </div>

      {/* The big name: decorative, clipped at the bottom edge, never wider than the page. */}
      <div className="footer-name-wrap" aria-hidden="true">
        <LotusMark className="footer-lotus" />
        <span className="footer-name" data-footer-name>
          {site.shortName}
        </span>
      </div>

      <FooterMotion />
    </footer>
  );
}
