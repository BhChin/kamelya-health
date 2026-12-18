import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { SmoothScroll } from '@/components/SmoothScroll';
import { Preloader } from '@/components/Preloader';
import { site } from '@/content/site';
import { HERO_MAX_DRAW, HERO_ZOOM } from '@/lib/motion';
import { jpegSize } from '@/lib/image-size';
import 'lenis/dist/lenis.css';
import './globals.css';

const sans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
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
 * Runs before first paint. Opts the page into the Move 1 intro only when JS is
 * running, the viewport is >= 768px and motion is allowed. If the intro script
 * has not taken over within 4s, the class is dropped and the finished hero shows.
 * QA: `?motion=reduce` takes the reduced-motion path in browsers that can't emulate it.
 * Also sets --hero-zoom (see heroZoom in lib/motion.ts) so the first frame is
 * never drawn past HERO_MAX_DRAW x the photo's natural size.
 */
const hero = jpegSize('hero.jpg');
const zoomGate = hero
  ? `var c=Math.max(innerWidth/${hero.width},innerHeight/${hero.height});d.style.setProperty('--hero-zoom',String(Math.max(1,Math.min(${HERO_ZOOM},${HERO_MAX_DRAW}/c))));`
  : '';
const introGate = `(function(){try{var d=document.documentElement;${zoomGate}`
  + `var qaReduce=/[?&]motion=reduce\\b/.test(location.search);if(qaReduce)d.classList.add('qa-reduce');if(!qaReduce&&matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)').matches){d.classList.add('intro');setTimeout(function(){if(!d.dataset.introReady)d.classList.remove('intro')},4000)}}catch(e){}})();`;

/**
 * Runs before first paint. The preloader overlay is in the server HTML; this
 * hides it (see `.no-preloader #preloader`) when it has already played this
 * session or motion is reduced, so repeat visits never flash it.
 */
const preloaderGate = `(function(){try{var d=document.documentElement,s=false;try{s=sessionStorage.getItem('kamelya:preloaded')==='1'}catch(e){}`
  + `if(s||matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]motion=reduce\\b/.test(location.search))d.classList.add('no-preloader')}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the pre-paint gates add `intro` / `qa-reduce` / `no-preloader` to <html>.
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introGate }} />
        <script dangerouslySetInnerHTML={{ __html: preloaderGate }} />
      </head>
      <body className="font-sans text-ink">
        <Preloader />
        <a href="#main" className="skip-link btn btn-ink">
          Skip to content
        </a>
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
      </body>
    </html>
  );
}
