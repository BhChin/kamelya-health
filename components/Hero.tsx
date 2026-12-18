import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Photo } from './Photo';
import { HeroIntro } from './HeroIntro';
import { jpegSize } from '@/lib/image-size';
import { images } from '@/content/site';

// WebP copy of hero-cutout.png (the committed source), 245 KB instead of 880 KB.
const CUTOUT = 'hero-cutout.webp';

/**
 * Bloom depth hero. Back to front, all inside one box so they stay aligned
 * (and scale together during the Move 1 intro):
 *   1. hero.jpg
 *   2. scrim, so the white headline passes AA over the bright window
 *   3. the giant headline (aria-hidden; the real <h1> is below, visually hidden)
 *   4. the cutout: the patient only, same box, object-fit and position as 1
 *   5. the same scrim masked to the cutout, so the patient is darkened exactly
 *      like the photo beneath him and no light fringe shows at his edges
 * 4 is a plain <img> with the very URL the mask in 5 uses: one download, so
 * the masked scrim can never paint before the cutout (a dark silhouette).
 * If the cutout fails to load, 4 and 5 render nothing and the headline simply
 * sits in front of the photo.
 */
export function Hero() {
  const hero = images.hero;
  const cutoutPath = path.join(process.cwd(), 'public', 'images', CUTOUT);
  const hasCutout = fs.existsSync(cutoutPath);
  // Versioned so a regenerated cutout never meets a cached mask.
  const v = hasCutout ? Math.round(fs.statSync(cutoutPath).mtimeMs).toString(36) : '0';
  const src = `/images/${CUTOUT}?v=${v}`;
  const pos = {
    '--pos': hero.position ?? '50% 50%',
    '--pos-phone': hero.phonePosition ?? hero.position ?? '50% 50%',
    '--cutout': `url(${src})`,
  } as CSSProperties;

  // The wrapper is React's: the Move 1 pin wraps the section in a GSAP
  // pin-spacer, and without a stable parent React cannot remove the section
  // when you navigate away (NotFoundError: removeChild).
  return (
    <div>
      <section id="hero" aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
        <div className="hero-media absolute inset-0 will-change-transform" style={pos}>
          <Photo name="hero" sizes="100vw" priority />
          <div aria-hidden="true" className="depth-scrim absolute inset-0" />
          <p aria-hidden="true" className="depth-word">
            <span className="block">Heal at</span>
            <span className="block">home.</span>
          </p>
          {hasCutout && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- must share the mask's URL */}
              <img
                src={src}
                alt=""
                aria-hidden="true"
                decoding="async"
                className="depth-cutout photo-pos absolute inset-0 h-full w-full object-cover"
              />
              <div aria-hidden="true" className="depth-scrim depth-scrim-cutout absolute inset-0" />
            </>
          )}
        </div>

        <HeroIntro natural={jpegSize('hero.jpg')} />

        <div className="hero-ui relative z-20 mt-auto flex flex-col gap-6 px-4 pb-[104px] pt-32 md:flex-row md:items-end md:justify-end md:gap-10 md:px-10 md:pb-10">
          <h1 id="hero-title" className="sr-only">
            Heal at home.
          </h1>
          <div className="max-w-[26rem] shrink-0 rounded-card bg-ivory p-6 md:p-7">
            <p className="text-[20px] leading-snug">Nurses and therapists who come to your door, anywhere in San Diego County.</p>
            <Link href="/contact" className="btn btn-accent mt-5 w-full sm:w-auto">
              Request a call back
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
