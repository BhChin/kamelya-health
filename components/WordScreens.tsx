import Link from 'next/link';
import { Photo } from './Photo';
import type { ImageKey } from '@/content/site';

const screens: { id: string; word: string; photo: ImageKey; href: string; pill: string }[] = [
  { id: 'word-nursing', word: 'Nursing.', photo: 'nurse', href: '/care/nursing', pill: 'Nursing care' },
  { id: 'word-therapy', word: 'Therapy.', photo: 'therapy', href: '/care/therapy', pill: 'Therapy at home' },
  { id: 'word-mind', word: 'Mind.', photo: 'behavioral', href: '/care/behavioral-health', pill: 'Behavioral health' },
];

/**
 * Bloom: one word per screen. Three full-viewport photographs, each with a
 * single white word and one small ivory pill to its care page. No pinning, no
 * snapping. The scrim is the least that guarantees AA for the word: 0.5 ink
 * behind it, which keeps white at 3.18:1 over even a pure white pixel.
 */
export function WordScreens() {
  return (
    <div>
      {screens.map((s) => (
        <section key={s.id} aria-labelledby={s.id} className="word-screen">
          <Photo name={s.photo} sizes="100vw" />
          <div aria-hidden="true" className="word-scrim absolute inset-0" />
          <h2 id={s.id} className="word-screen-word">
            {s.word}
          </h2>
          <Link href={s.href} className="word-screen-pill">
            {s.pill}
          </Link>
        </section>
      ))}
    </div>
  );
}
