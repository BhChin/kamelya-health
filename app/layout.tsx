import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { site } from '@/content/site';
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
 * Runs before first paint. Opts the page into the Move 1 intro only when JS is
 * running, the viewport is >= 768px and motion is allowed. If the intro script
 * has not taken over within 4s, the class is dropped and the finished hero shows.
 * QA: `?motion=reduce` takes the reduced-motion path in browsers that can't emulate it.
 */
const introGate = `(function(){try{var d=document.documentElement;var qaReduce=/[?&]motion=reduce\\b/.test(location.search);if(qaReduce)d.classList.add('qa-reduce');if(!qaReduce&&matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)').matches){d.classList.add('intro');setTimeout(function(){if(!d.dataset.introReady)d.classList.remove('intro')},4000)}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the pre-paint gate adds `intro` / `qa-reduce` to <html>.
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introGate }} />
      </head>
      <body className="font-sans text-ink">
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
      </body>
    </html>
  );
}
