import type { Metadata } from 'next';
import { PhotoHeader } from '@/components/PhotoHeader';
import { CallBlock } from '@/components/CallBlock';
import { site } from '@/content/site';
import { care, careSlugs } from '@/content/care';
import { Button } from '@/components/ui/Button';

const description = `${site.name}, ${site.city}. ${site.ownership} since ${site.since}, serving all of ${site.region}.`;

export const metadata: Metadata = {
  title: `About | ${site.name}`,
  description,
  openGraph: { title: `About | ${site.name}`, description },
};

/**
 * Everything here is from the client's current site, in short plain
 * sentences. Owners' names, founding story and a portrait are not
 * published (CONFIRM.md).
 */
const paragraphs = [
  'Veteran family and locally owned. In operation since 2014. Most of our administrative and clinical staff have worked in healthcare for several decades.',
  'We give clinical care in patients’ homes and in facilities such as board and cares, memory care units, independent living facilities and group homes.',
  'Our services include nursing, physical therapy, occupational therapy, speech therapy, registered dietitians, medical social work, certified home health aides, psychiatric and behavioral health, care for people with developmental and intellectual disabilities, pain management, and fall prevention.',
  'We run a behavioral health and lifelong recovery program for people living with mental illness, substance use and addiction, dementia and Alzheimer’s disease, with support for families and caregivers.',
  'We also help patients and families find placement options, community-based programs, and veterans programs and benefits such as Aid and Attendance for those who are eligible.',
];

export default function AboutPage() {
  return (
    <>
      <PhotoHeader title="About Kamelya" photo="nurse" />

      <section aria-labelledby="about-statement" className="px-4 py-20 md:px-10 md:py-32">
        <h2 id="about-statement" className="display max-w-[18ch] text-[clamp(2.5rem,6vw,6rem)]">
          {site.ownership} since {site.since}.
        </h2>
        <p className="mt-6 max-w-[40ch] text-[clamp(1.25rem,2vw,1.6rem)] text-mute">
          In-home health care from {site.city}, serving all of {site.region}.
        </p>
      </section>

      <section aria-labelledby="about-story" className="px-4 pb-20 md:px-10 md:pb-28">
        <h2 id="about-story" className="display text-[clamp(2rem,4vw,3.5rem)]">
          Who we are
        </h2>
        <div className="mt-8 max-w-[58ch] space-y-5 text-[20px] leading-normal">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      <section aria-labelledby="about-mission" className="px-4 pb-20 md:px-10 md:pb-28">
        <h2 id="about-mission" className="display text-[clamp(2rem,4vw,3.5rem)]">
          Our mission
        </h2>
        <blockquote className="mt-8 max-w-[30ch] text-[clamp(1.5rem,3vw,2.5rem)] font-medium leading-tight tracking-[-0.02em]">
          “To stay at the forefront of the health care industry and achieve optimal results for our patients.”
        </blockquote>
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
