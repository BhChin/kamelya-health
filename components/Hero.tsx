import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Photo } from './Photo';
import { HeroMotion } from './HeroMotion';
import { images } from '@/content/site';

// WebP copy of hero-cutout.png (the committed source), 245 KB instead of 880 KB.
const CUTOUT = 'hero-cutout.webp';
// 1x1 transparent GIF: what phones load instead of the cutout.
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

/**
 * Depth hero, exactly one viewport tall from the first paint. Back to front,
 * all inside one plate so they stay aligned and scale together on entrance:
 *   1. hero.jpg, at its natural brightness: nothing dims it
 *   2. a local warm shade in the bottom-left corner only, behind the headline
 *   3. the giant headline (aria-hidden; the real <h1> is below, visually hidden)
 *   4. the cutout: the patient only, same box, object-fit and position as 1,
 *      above the shade so he is never darkened
 * then the ivory card and the nav. If the cutout fails to load, the headline
 * simply sits in front of the photo. Phones (< 768px) get no cutout: the
 * patient fills the frame there and would hide most of the headline.
 * HeroMotion adds the entrance and the scroll depth when motion is allowed.
 */
export function Hero() {
  const hero = images.hero;
  const cutoutPath = path.join(process.cwd(), 'public', 'images', CUTOUT);
  const hasCutout = fs.existsSync(cutoutPath);
  // Versioned so a regenerated cutout never meets a cached copy.
  const v = hasCutout ? Math.round(fs.statSync(cutoutPath).mtimeMs).toString(36) : '0';
  const pos = {
    '--pos': hero.position ?? '50% 50%',
    '--pos-phone': hero.phonePosition ?? hero.position ?? '50% 50%',
  } as CSSProperties;

  return (
    <section id="hero" aria-labelledby="hero-title" className="relative isolate flex flex-col overflow-hidden">
      <div className="hero-plate absolute inset-0" style={pos} data-hero-plate>
        <Photo name="hero" sizes="100vw" priority />
        <div aria-hidden="true" className="hero-shade absolute inset-0" />
        <p aria-hidden="true" className="depth-word" data-hero-word>
          <span className="line-mask">
            <span className="line-rise" data-hero-line>
              Heal at
            </span>
          </span>
          <span className="line-mask">
            <span className="line-rise" data-hero-line>
              home.
            </span>
          </span>
        </p>
        {hasCutout && (
          <picture>
            <source media="(max-width: 767px)" srcSet={BLANK} />
            {/* eslint-disable-next-line @next/next/no-img-element -- must match the photo pixel for pixel */}
            <img
              src={`/images/${CUTOUT}?v=${v}`}
              alt=""
              aria-hidden="true"
              className="photo-pos absolute inset-0 h-full w-full object-cover max-md:hidden"
            />
          </picture>
        )}
      </div>

      <HeroMotion />

      <div className="hero-ui relative z-20 mt-auto flex flex-col gap-6 px-4 pb-[104px] pt-32 md:flex-row md:items-end md:justify-end md:gap-10 md:px-10 md:pb-10">
        <h1 id="hero-title" className="sr-only">
          Heal at home.
        </h1>
        <div className="max-w-[26rem] shrink-0 rounded-card bg-ivory p-6 md:p-7" data-hero-card>
          <p className="text-[20px] leading-snug">Nurses and therapists who come to your door, anywhere in San Diego County.</p>
          <Link href="/contact" className="btn btn-accent mt-5 w-full sm:w-auto">
            Request a call back
          </Link>
        </div>
      </div>
    </section>
  );
}
