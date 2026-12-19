import gsap from 'gsap';
import { LotusMark } from '../LotusMark';
import { ORIGIN, lotusStartOffset, type LockupRefs, type PreloaderVariant } from './variant';

// [petal id, starting rotation, start time]: the same soft unfolding as D.
const BLOOM: ReadonlyArray<readonly [string, number, number]> = [
  ['petal-low-left', 24, 0],
  ['petal-low-right', -24, 0],
  ['petal-mid-left', 15, 0.16],
  ['petal-mid-right', -15, 0.16],
  ['petal-upper-left', 8, 0.32],
  ['petal-upper-right', -8, 0.32],
  ['petal-top', 0, 0.48],
];

const SETTLE_AT = 0.8;
const NAME_AT = 1.0;
const EXIT_AT = 2.4;

// Split by hand: one span per letter, no plugin.
const LETTERS = ['K', 'a', 'm', 'e', 'l', 'y', 'a'];

function BigNameLockup({ lotus, name }: LockupRefs) {
  return (
    <div className="preloader-lockup preloader-layer preloader-big" data-lockup>
      <LotusMark ref={lotus} className="preloader-lotus block h-auto" />
      <div ref={name} className="preloader-name">
        {LETTERS.map((letter, i) => (
          <span key={i} className="preloader-letter" data-letter>
            {letter}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * C, "Big name": the same calm as D, at a larger scale. The lotus unfolds
 * softly at the centre, eases up to make room, a very large "Kamelya" rises
 * slowly letter by letter, and the screen glides up. About 3.2s.
 */
export const bigName: PreloaderVariant = {
  id: 'c',
  nameAt: NAME_AT,
  exitAt: EXIT_AT,
  Lockup: BigNameLockup,
  build({ root, lockup, lotus, name }) {
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    const letters = gsap.utils.toArray<HTMLElement>('[data-letter]', name);

    // A. Bloom, soft: 0.00 to about 1.6
    BLOOM.forEach(([id, rotation, at]) => {
      const petal = lotus.querySelector<SVGPathElement>(`#${id}`);
      if (!petal) return;
      tl.fromTo(
        petal,
        { scale: 0.2, rotation, opacity: 0, svgOrigin: ORIGIN },
        { scale: 1, rotation: 0, opacity: 1, svgOrigin: ORIGIN, duration: 1.1 },
        at,
      );
    });

    // B. The lotus settles: a little large at the optical centre, then eases up to size in its lockup position.
    tl.fromTo(
      lotus,
      { y: lotusStartOffset(lockup, name), scale: 1.25, transformOrigin: '50% 50%' },
      { y: 0, scale: 1, duration: 1.0, ease: 'power2.inOut' },
      SETTLE_AT,
    );

    // C. The name rises slowly, letter by letter, out of its clipping wrapper. Last letter lands about 2.35.
    tl.fromTo(letters, { yPercent: 112 }, { yPercent: 0, duration: 1.0, stagger: 0.06 }, NAME_AT);

    // D. The screen glides away; the lockup rides up with it. The rounded trailing
    // edge is only added now: at rest it would let the page show at the corners.
    tl.set(root, { borderRadius: '0 0 32px 32px' }, EXIT_AT);
    tl.to(root, { yPercent: -100, duration: 0.8, ease: 'power2.inOut' }, EXIT_AT);

    return tl;
  },
};
