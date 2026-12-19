import fs from 'node:fs';
import path from 'node:path';
import type { CSSProperties } from 'react';
import { Photo } from './Photo';
import { HeroMotion } from './HeroMotion';
import { HeroVideo } from './HeroVideo';
import { images } from '@/content/site';
import { Button } from './ui/Button';

// WebP copy of hero-cutout.png (the committed source), 245 KB instead of 880 KB.
const CUTOUT = 'hero-cutout.webp';

/**
 * Depth hero, exactly one viewport tall from the first paint. Back to front,
 * all inside one plate so they stay aligned and scale together on entrance:
 *   1. hero.jpg, at its natural brightness: nothing dims it
 *   2. a local warm shade in the bottom-left corner only, behind the headline
 *   3. the giant headline (aria-hidden; the real <h1> is below, visually hidden)
 *   4. the cutout: the patient only, same box, object-fit and position as 1,
 *      above the shade so he is never darkened
 * then the ivory card and the nav. If the cutout fails to load, the headline
 * simply sits in front of the photo. Phones (< 768px) enlarge both layers 1.5x
 * (app/globals.css) so his head starts under the first line, and keep the
 * cutout: his face is in front of the letters, never under them.
 * HeroMotion adds the entrance and the scroll depth when motion is allowed.
 *
 * Video mode (the default; `?hero=photo` or `?hero=video` overrides it and is
 * remembered in localStorage["kamelya:hero-mode"]): the gate below runs before
 * first paint and puts data-hero on <html>. In video mode a layer between the
 * photo and the shade shows the poster, then HeroVideo's looping film, and the
 * cutout is hidden (it was cut from the photo). Photo mode, and every case
 * where there must be no video (under 768px, reduced motion, Save-Data), is
 * the hero exactly as described above; no video file is requested.
 */

/** Runs before the hero's first paint. Mirrors the gates in app/layout.tsx. */
const heroGate = `(function(){try{var d=document.documentElement,q=/[?&]hero=(video|photo)\\b/.exec(location.search),m=null;`
  + `if(q){m=q[1];try{localStorage.setItem('kamelya:hero-mode',m)}catch(e){}}else{try{m=localStorage.getItem('kamelya:hero-mode')}catch(e){}}`
  + `if(m!=='photo')m='video';var c=navigator.connection;`
  + `if(m==='video'&&(innerWidth<768||matchMedia('(prefers-reduced-motion: reduce)').matches||d.classList.contains('qa-reduce')||(c&&c.saveData)))m='photo';`
  + `d.setAttribute('data-hero',m)}catch(e){}})();`;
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
      <script dangerouslySetInnerHTML={{ __html: heroGate }} />
      <div className="hero-plate absolute inset-0" style={pos} data-hero-plate>
        <Photo name="hero" sizes="100vw" priority />
        <HeroVideo />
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
          // eslint-disable-next-line @next/next/no-img-element -- must match the photo pixel for pixel
          <img
            src={`/images/${CUTOUT}?v=${v}`}
            alt=""
            aria-hidden="true"
            className="photo-pos absolute inset-0 h-full w-full object-cover"
            data-hero-cutout
          />
        )}
      </div>

      <HeroMotion />

      {/* Phones: the card's bottom edge sits --dock-space above the screen's bottom (clear of the docked bar);
          desktop: clamp(24px, 5svh, 56px) above the hero's bottom. */}
      <div className="hero-ui relative z-20 mt-auto flex flex-col gap-6 px-4 pb-[var(--dock-space)] pt-32 md:flex-row md:items-end md:justify-end md:gap-10 md:px-10 md:pb-[clamp(24px,5svh,56px)]">
        <h1 id="hero-title" className="sr-only">
          Heal at home.
        </h1>
        {/* Video mode only: the pause button, portalled here by HeroVideo so it sits beside the card, never under it. */}
        <div className="hero-video-controls" data-hero-controls />
        <div className="max-w-[26rem] shrink-0 rounded-card bg-ivory p-5 md:p-7" data-hero-card>
          <p className="text-[20px] leading-snug">Nurses and therapists who come to your door, anywhere in San Diego County.</p>
          {/* Phones have "Call me back" in the docked bar right under the card, so the card keeps its sentence only. */}
          <div className="mt-5 max-md:hidden">
            <Button href="/contact">Request a call back</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
