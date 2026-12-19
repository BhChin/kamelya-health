import type { CSSProperties } from 'react';
import { Photo } from './Photo';
import { WordScreensMotion } from './WordScreensMotion';
import { Button } from './ui/Button';
import type { ImageKey } from '@/content/site';

type Screen = {
  id: string;
  word: string;
  photo: ImageKey;
  href: string;
  pill: string;
  /** The word's measured width in em (Instrument Sans 500, -0.04em): sizes it to span 70vw (88vw on phones). */
  em: number;
  /** object-position for this screen (and under 768px), chosen so no face sits under the word. */
  pos: string;
  posPhone: string;
  /**
   * Portrait screens only, where object-position has no vertical play: enlarge
   * the photo by `zoom` about `origin` to lift a face clear of the word.
   */
  cropPortrait?: { zoom: number; origin: string };
  /**
   * Landscape screens from 768px, where no crop can clear the bottom left:
   * the word (and its shade) move to the top right instead, a little narrower.
   * On phones, where her face fills the bottom of the portrait crop, the word
   * moves to the top too (full width, left-aligned).
   */
  topRight?: boolean;
};

const screens: Screen[] = [
  { id: 'word-nursing', word: 'Nursing.', photo: 'nurse', href: '/care/nursing', pill: 'Nursing care', em: 3.6, pos: '20% 50%', posPhone: '20% 30%' },
  {
    id: 'word-therapy', word: 'Therapy.', photo: 'therapy', href: '/care/therapy', pill: 'Therapy at home', em: 3.73,
    pos: '70% 45%', posPhone: '70% 30%',
    cropPortrait: { zoom: 1.2, origin: '70% 100%' },
    // In landscape her face fills the bottom left and his the top left; the top right is clear.
    topRight: true,
  },
  { id: 'word-mind', word: 'Mind.', photo: 'behavioral', href: '/care/behavioral-health', pill: 'Behavioral health', em: 2.44, pos: '63% 75%', posPhone: '63% 30%' },
];

const also: { label: string; href: string }[] = [
  { label: 'Wound care', href: '/care/wound-care' },
  { label: 'Fall prevention', href: '/care/fall-prevention' },
  { label: 'Care management', href: '/care/care-management' },
  { label: 'Developmental disabilities', href: '/care/developmental-disabilities' },
];

/**
 * Bloom: one word per screen, and the target of the "Care" nav link. Three
 * full-viewport photographs, each with a single white word and one small ivory
 * pill to its care page, then one slim row of links to the other services.
 * No pinning, no snapping, no full-photo dimming: only a local shade behind
 * the word. Rendered in its finished state; WordScreensMotion
 * adds the word's rise and the photo's scrubbed scale when motion is allowed.
 */
export function WordScreens() {
  return (
    <div id="care">
      {screens.map((s) => (
        <section
          key={s.id}
          aria-labelledby={s.id}
          className="word-screen"
          data-word-screen
          data-cursor="View"
          data-word-at={s.topRight ? 'top-right' : undefined}
          style={
            {
              '--word-em': s.em,
              '--zoom': s.cropPortrait?.zoom,
              '--origin': s.cropPortrait?.origin,
            } as CSSProperties
          }
        >
          <div className="word-photo">
            <Photo name={s.photo} sizes="100vw" position={s.pos} phonePosition={s.posPhone} />
          </div>
          <div aria-hidden="true" className="word-shade absolute inset-0" />
          <h2 id={s.id} className="word-screen-word">
            <span className="word-mask">
              <span className="word-rise" data-word-rise>
                {s.word}
              </span>
            </span>
          </h2>
          <Button variant="chip" href={s.href} className="word-screen-pill">
            {s.pill}
          </Button>
        </section>
      ))}
      <div className="also-row relative flex flex-wrap items-center justify-center gap-x-3 gap-y-3 px-4 pb-[calc(theme(spacing.16)+32px)] pt-16 md:px-10 md:pb-[calc(theme(spacing.24)+32px)] md:pt-24">
        <p id="also-title" className="w-full text-center text-[20px] font-medium sm:mr-3 sm:w-auto">
          Also at home
        </p>
        <ul aria-labelledby="also-title" className="flex flex-wrap items-center justify-center gap-3">
          {also.map((a) => (
            <li key={a.href}>
              <Button variant="chip" href={a.href} className="also-pill">
                {a.label}
              </Button>
            </li>
          ))}
        </ul>
      </div>
      <WordScreensMotion />
    </div>
  );
}
