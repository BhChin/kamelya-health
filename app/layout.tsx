import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { SmoothScroll } from '@/components/SmoothScroll';
import { Preloader } from '@/components/Preloader';
import { PreloaderDebug } from '@/components/preloader/PreloaderDebug';
import { Button } from '@/components/ui/Button';
import { ButtonMotion } from '@/components/ui/ButtonMotion';
import { Reveals } from '@/components/Reveals';
import { CursorLabel } from '@/components/CursorLabel';
import { site, addressLine } from '@/content/site';
import 'lenis/dist/lenis.css';
import './globals.css';

const sans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const title = `${site.name} | In-home care in ${site.region}`;
const description = `Nurses and therapists who come to your door, anywhere in ${site.region}. ${site.ownership} since ${site.since}. Call ${site.phone.display}.`;

export const metadata: Metadata = {
  metadataBase: new URL('https://kamelyahealth.vercel.app'),
  title,
  description,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_US', title, description },
};

/**
 * LocalBusiness structured data, from the facts in content/site.ts (the
 * client's published details). Rendered once, in the layout.
 */
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MedicalBusiness',
  name: site.name,
  legalName: site.legalName,
  url: 'https://kamelyahealth.vercel.app',
  telephone: site.phone.tel,
  faxNumber: site.fax.tel,
  email: site.email,
  foundingDate: String(site.since),
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: 'US',
  },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: site.hours.open,
    closes: site.hours.close,
  },
  areaServed: { '@type': 'AdministrativeArea', name: site.region },
  description: `In-home health care at ${addressLine}, serving all of ${site.region}.`,
};

export const viewport: Viewport = {
  themeColor: '#FBF6EE',
};

/**
 * Runs before first paint. QA: `?motion=reduce` takes the reduced-motion path
 * in browsers that can't emulate it (see qaReduced in lib/motion.ts).
 */
const qaGate = `(function(){try{if(/[?&]motion=reduce\\b/.test(location.search))document.documentElement.classList.add('qa-reduce')}catch(e){}})();`;

/**
 * Runs before first paint. The preloader overlay is in the server HTML; this
 * hides it (see `.no-preloader #preloader`) when it has already played this
 * session or motion is reduced, so repeat visits never flash it.
 */
const preloaderGate = `(function(){try{var d=document.documentElement,s=false;try{s=sessionStorage.getItem('kamelya:preloaded')==='1'}catch(e){}`
  + `if(s||matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]motion=reduce\\b/.test(location.search))d.classList.add('no-preloader')}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the pre-paint gates add `qa-reduce` / `no-preloader` to <html>.
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: qaGate }} />
        <script dangerouslySetInnerHTML={{ __html: preloaderGate }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="font-sans text-ink">
        <Preloader />
        <Button variant="ink" href="#main" className="skip-link">
          Skip to content
        </Button>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <SmoothScroll />
        <ButtonMotion />
        <Reveals />
        <CursorLabel />
        <PreloaderDebug />
      </body>
    </html>
  );
}
