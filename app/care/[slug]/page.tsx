import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PhotoHeader } from '@/components/PhotoHeader';
import { CallBlock } from '@/components/CallBlock';
import { care, careSlugs, type CareSlug } from '@/content/care';
import { site } from '@/content/site';

// Next 15: route params arrive as a Promise.
type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return careSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const page = care[slug as CareSlug];
  if (!page) return {};
  const description = `${page.statement} ${page.detail ?? ''}`.trim();
  return {
    title: `${page.title} at home | ${site.name}`,
    description,
    openGraph: { title: `${page.title} at home | ${site.name}`, description },
  };
}

export default async function CarePage({ params }: Params) {
  const { slug } = await params;
  const page = care[slug as CareSlug];
  if (!page) notFound();

  const grouped = page.groups.some((g) => g.title);

  return (
    <>
      <PhotoHeader title={page.title} photo={page.photo} />

      <section aria-labelledby="care-statement" className="px-4 py-20 md:px-10 md:py-32">
        <h2 id="care-statement" className="display max-w-[16ch] text-[clamp(2.5rem,6vw,6rem)]">
          {page.statement}
        </h2>
        {page.detail && <p className="mt-6 max-w-[40ch] text-[clamp(1.25rem,2vw,1.6rem)] text-mute">{page.detail}</p>}
        {page.claim && <p className="mt-6 max-w-[48ch] text-[20px] text-mute">{page.claim}</p>}
      </section>

      <section aria-labelledby="care-list-title" className="px-4 pb-20 md:px-10 md:pb-28">
        <h2 id="care-list-title" className="display text-[clamp(2rem,4vw,3.5rem)]">
          {page.listTitle}
        </h2>
        <div className={grouped ? 'mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3' : 'mt-8'}>
          {page.groups.map((g, i) => (
            <div key={g.title ?? i} data-no-reveal>
              {g.title && <h3 className="text-[22px] font-medium tracking-[-0.01em]">{g.title}</h3>}
              {g.lead && <p className="mt-2 text-[18px] text-mute">{g.lead}</p>}
              <ul className={`${g.title || g.lead ? 'mt-4' : ''} max-w-[52ch] space-y-2 text-[19px] leading-snug`}>
                {g.items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.65em] h-[6px] w-[6px] flex-none rounded-full bg-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {page.notes?.map((n) => (
          <p key={n} className="mt-8 max-w-[52ch] text-[19px] text-mute">
            {n}
          </p>
        ))}
      </section>

      <CallBlock />
    </>
  );
}
