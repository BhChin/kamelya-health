import type { Metadata } from 'next';
import { PhotoHeader } from '@/components/PhotoHeader';
import { CallBlock } from '@/components/CallBlock';
import { site } from '@/content/site';
import { care, careSlugs } from '@/content/care';
import { Button } from '@/components/ui/Button';

export const metadata: Metadata = {
  title: `About | ${site.name}`,
  description: `${site.name}, ${site.city}. ${site.ownership} since ${site.since}.`,
};

export default function AboutPage() {
  return (
    <>
      <PhotoHeader title="About Kamelya" photo="nurse" />

      <section aria-labelledby="about-statement" className="px-4 py-20 md:px-10 md:py-32">
        <h2 id="about-statement" className="display max-w-[18ch] text-[clamp(2.5rem,6vw,6rem)]">
          {site.ownership} since {site.since}.
        </h2>
        <p className="mt-6 max-w-[40ch] text-[clamp(1.25rem,2vw,1.6rem)] text-mute">
          In-home health care from {site.city}, for homes across {site.region}.
        </p>
      </section>

      <section aria-labelledby="about-care" className="px-4 pb-20 md:px-10 md:pb-28">
        <h2 id="about-care" className="display text-[clamp(2rem,4vw,3.5rem)]">
          Our care
        </h2>
        <ul className="mt-8 flex flex-wrap gap-3">
          {careSlugs.map((slug) => (
            <li key={slug}>
              <Button variant="chip" href={`/care/${slug}`} className="role-pill">
                {care[slug].title}
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <CallBlock />
    </>
  );
}
