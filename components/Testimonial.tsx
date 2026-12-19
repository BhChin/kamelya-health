import { Photo } from './Photo';
import { VideoFrame } from './VideoFrame';
import { Confirm } from '@/lib/confirm';
import { site } from '@/content/site';

const TITLE = 'Meet Kamelya.';

/**
 * The agency's 2020 promotional video, biggest frame after the hero. It is
 * not a testimonial, so the heading introduces the agency. Rights to reuse
 * it (produced and hosted by the current site's vendor) are still to be
 * confirmed, so it stays outlined in dev; hide the section if the client
 * says no.
 */
export function Testimonial() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!site.videoUrl && isProd) return null;

  return (
    <section id="family-video" aria-labelledby="video-title" className="px-4 py-24 md:px-10 md:py-36">
      <h2 id="video-title" className="display text-[clamp(2.75rem,6vw,6rem)]">
        {TITLE}
      </h2>
      <Confirm note="Rights to reuse the 2020 promotional video, and whether its La Mesa wording is still accurate" as="div">
        <div className="petal-photo relative mt-8 aspect-[4/5] overflow-hidden bg-ink sm:aspect-video md:mt-12" data-photo-reveal data-cursor="Play">
          <VideoFrame url={site.videoUrl} title={`${site.name}: ${TITLE}`}>
            <Photo name="videoPoster" sizes="(min-width: 768px) calc(100vw - 80px), calc(100vw - 32px)" />
          </VideoFrame>
        </div>
      </Confirm>
    </section>
  );
}
