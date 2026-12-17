import Link from 'next/link';
import { Photo } from './Photo';
import { HeroIntro } from './HeroIntro';
import { site } from '@/content/site';

/**
 * The finished hero is the server-rendered default: it is what no-JS,
 * reduced-motion and mobile visitors see. Move 1 (HeroIntro) layers on top
 * only when <html> carries the `intro` class.
 */
export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <div className="hero-media absolute inset-0 will-change-transform">
        <Photo name="hero" sizes="100vw" priority />
      </div>

      <HeroIntro />

      {/* Mobile wordmark: the nav is docked at the bottom on phones. */}
      <p className="hero-ui absolute left-4 top-4 z-30 md:hidden">
        <span className="inline-flex min-h-[44px] items-center rounded-full bg-ivory px-5 text-[20px] font-semibold tracking-[-0.02em]">
          {site.shortName}
        </span>
      </p>

      <div className="hero-ui relative z-20 mt-auto flex flex-col gap-6 px-4 pb-[104px] pt-32 md:flex-row md:items-end md:justify-between md:gap-10 md:px-10 md:pb-10">
        {/* Scrim is anchored to the text block, so the headline sits on >= 72% ink wherever it wraps. */}
        <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-x-0 -top-24 bottom-0 -z-10" />
        <h1 id="hero-title" className="display text-[clamp(3.25rem,11vw,11rem)] text-white">
          Heal at home.
        </h1>
        <div className="max-w-[26rem] shrink-0 rounded-card bg-ivory p-6 md:p-7">
          <p className="text-[20px] leading-snug">
            Nurses and therapists who come to your door, anywhere in San Diego County.
          </p>
          <Link href="/contact" className="btn btn-accent mt-5 w-full sm:w-auto">
            Request a call back
          </Link>
        </div>
      </div>
    </section>
  );
}
