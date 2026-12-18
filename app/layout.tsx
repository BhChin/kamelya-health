import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { SmoothScroll } from '@/components/SmoothScroll';
import { Preloader } from '@/components/Preloader';
import { Button } from '@/components/ui/Button';
import { ButtonMotion } from '@/components/ui/ButtonMotion';
import { Reveals } from '@/components/Reveals';
import { CursorLabel } from '@/components/CursorLabel';
import { site } from '@/content/site';
import 'lenis/dist/lenis.css';
import './globals.css';

const sans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: `${site.name} | In-home care in ${site.region}`,
  description: 'Nurses and therapists who come to your door, anywhere in San Diego County.',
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
      </head>
      <body className="font-sans text-ink">
        <Preloader />
        <Button variant="ink" href="#main" className="skip-link">
          Skip to content
        </Button>
        <Nav />
        {/* Phones: the nav is docked at the bottom, so the wordmark sits at the top of every page. */}
        <a
          href="/"
          className="absolute left-4 top-4 z-30 inline-flex min-h-[48px] items-center rounded-full bg-ink px-5 text-[20px] font-semibold tracking-[-0.02em] text-ivory md:hidden"
        >
          {site.shortName}
          <span className="sr-only"> Home Health, home page</span>
        </a>
        <main id="main">{children}</main>
        <Footer />
        <SmoothScroll />
        <ButtonMotion />
        <Reveals />
        <CursorLabel />
      </body>
    </html>
  );
}
