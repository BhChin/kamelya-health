import Link from 'next/link';
import { Photo } from './Photo';
import { CareFan } from './CareFan';
import { images, type ImageKey } from '@/content/site';

type Card = { href: string; title: string; line: string; photo: ImageKey; tag?: string };

const cards: Card[] = [
  { href: '/care/nursing', title: 'Nursing', line: 'IV therapy, wound care, tube feeding', photo: 'nurse' },
  { href: '/care/therapy', title: 'Therapy', line: 'Physical, occupational, speech', photo: 'therapy' },
  {
    href: '/care/behavioral-health',
    title: 'Behavioral health',
    line: 'Psychiatric care that comes to you',
    photo: 'behavioral',
    tag: 'First in San Diego County',
  },
];

/**
 * Move 3: the lotus opens. Server-rendered as the open three-column row (the
 * no-JS / reduced-motion state); CareFan folds it into a bud and fans it open
 * once on desktop. Mobile is a scroll-snap row.
 */
export function CareCards() {
  return (
    <section id="care" aria-labelledby="care-title" className="py-16 md:py-28 min-[1100px]:px-10">
      <h2 id="care-title" className="sr-only">
        Care at home
      </h2>
      <ul data-care-row className="care-row">
        {cards.map((c) => (
          <li key={c.href} className="care-item">
            <Link href={c.href} className="petal-card relative block h-full overflow-hidden bg-ink text-white">
              <Photo name={c.photo} sizes="(min-width: 1100px) 32vw, min(78vw, 420px)" position={images[c.photo].cardPosition} />
              <span className="absolute inset-x-0 bottom-0 isolate z-10 block px-6 pb-6 pt-24 md:px-7 md:pb-7">
                <span aria-hidden="true" className="photo-scrim absolute inset-0 -z-10" />
                {c.tag && (
                  <span className="mb-4 inline-block rounded-full bg-ivory px-4 py-2 text-[17px] font-medium text-ink">
                    {c.tag}
                  </span>
                )}
                <span className="care-title display block">{c.title}</span>
                <span className="mt-2 block text-[20px] leading-snug">{c.line}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <CareFan />
    </section>
  );
}
