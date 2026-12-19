import { Photo } from './Photo';

const TITLE = 'Meet Kamelya.';

/**
 * The biggest frame after the hero: one photograph that introduces the
 * agency. (It held the agency's 2020 promotional video; the owner preferred
 * the picture.)
 */
export function Testimonial() {
  return (
    <section id="family-video" aria-labelledby="video-title" className="px-4 py-24 md:px-10 md:py-36">
      <h2 id="video-title" className="display text-[clamp(2.75rem,6vw,6rem)]">
        {TITLE}
      </h2>
      <div className="petal-photo relative mt-8 aspect-[4/5] overflow-hidden bg-ink sm:aspect-video md:mt-12" data-photo-reveal>
        <Photo name="videoPoster" sizes="(min-width: 768px) calc(100vw - 80px), calc(100vw - 32px)" />
      </div>
    </section>
  );
}
