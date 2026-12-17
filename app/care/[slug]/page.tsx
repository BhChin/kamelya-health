import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PhotoHeader } from '@/components/PhotoHeader';
import { CallBlock } from '@/components/CallBlock';
import { Confirm, hasOrDev } from '@/lib/confirm';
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
  return { title: `${page.title} at home | ${site.name}`, description: page.statement };
}

export default async function CarePage({ params }: Params) {
  const { slug } = await params;
  const page = care[slug as CareSlug];
  if (!page) notFound();

  return (
    <>
      <PhotoHeader title={page.title} photo={page.photo} />

      <section aria-labelledby="care-statement" className="px-4 py-20 md:px-10 md:py-32">
        <h2 id="care-statement" className="display max-w-[16ch] text-[clamp(2.5rem,6vw,6rem)]">
          {page.statement}
        </h2>
        {page.detail && <p className="mt-6 max-w-[40ch] text-[clamp(1.25rem,2vw,1.6rem)] text-mute">{page.detail}</p>}
        {page.claim && (
          <p className="mt-6 max-w-[48ch] text-[20px] text-mute">
            <Confirm note="Basis for Kamelya's 'First in San Diego County' behavioral health claim">{page.claim}</Confirm>
          </p>
        )}
      </section>

      {hasOrDev(page.visit ?? null) && (
        <section aria-labelledby="visit-title" className="px-4 pb-20 md:px-10 md:pb-28">
          <h2 id="visit-title" className="display text-[clamp(2rem,4vw,3.5rem)]">
            What a visit looks like
          </h2>
          {page.visit ? (
            <ol className="mt-8 max-w-[52ch] list-decimal space-y-3 pl-6 text-[20px]">
              {page.visit.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ol>
          ) : (
            <p className="mt-6">
              <Confirm note={`${page.title}: what a visit looks like (who comes, what they do, how often)`}>{null}</Confirm>
            </p>
          )}
        </section>
      )}

      <CallBlock />
    </>
  );
}
