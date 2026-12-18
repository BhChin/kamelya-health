import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Photo } from './Photo';
import { LotusMotion } from './LotusMotion';
import { images, type ImageKey } from '@/content/site';

type Petal = { href: string; title: string; line: string; photo: ImageKey; angle: number };

/** Left to right, which is also the keyboard order. */
const petals: Petal[] = [
  { href: '/care/nursing', title: 'Nursing', line: 'IV therapy, wound care, tube feeding', photo: 'nurse', angle: -56 },
  { href: '/care/therapy', title: 'Therapy', line: 'Physical, occupational, speech', photo: 'therapy', angle: -28 },
  {
    href: '/care/behavioral-health',
    title: 'Behavioral health',
    line: 'Psychiatric care that comes to you',
    photo: 'behavioral',
    angle: 0,
  },
  { href: '/care/wound-care', title: 'Wound care', line: 'Wound care that comes to your door', photo: 'woundCare', angle: 28 },
  {
    href: '/care/fall-prevention',
    title: 'Fall prevention',
    line: 'Fall prevention, in the home you live in',
    photo: 'fallPrevention',
    angle: 56,
  },
];

/**
 * Petal outline as a clip-path polygon: pointed top, widest a little above the
 * middle, rounded base. The focus ring uses the same polygon on a slightly
 * larger box, so it follows the petal's shape.
 */
function petalPolygon(steps = 24): string {
  const pts: [number, number][] = [];
  const widest = 0.55;
  const half = (t: number) =>
    t <= widest
      ? 0.5 * Math.pow(Math.sin((Math.PI / 2) * (t / widest)), 0.85)
      : 0.5 * Math.sqrt(Math.max(0, 1 - ((t - widest) / (1 - widest)) ** 2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push([0.5 + half(t), t]);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    pts.push([0.5 - half(t), t]);
  }
  return `polygon(${pts.map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(', ')})`;
}

const PETAL = petalPolygon();

/**
 * Bloom: the lotus of people (>= 1100px). Five petal-shaped photo links share
 * one bottom-centre origin and fan to -56/-28/0/28/56 degrees. Rendered open
 * (the no-JS and reduced-motion state); LotusMotion closes it into a bud and
 * scrubs it open as the section scrolls in.
 */
export function Lotus() {
  return (
    <div className="lotus" style={{ '--petal-shape': PETAL } as CSSProperties}>
      <ul data-lotus className="lotus-stage">
        {petals.map((p, i) => (
          <li key={p.href} className="lotus-item" style={{ '--a': `${p.angle}deg`, '--z': 5 - Math.abs(i - 2) } as CSSProperties}>
            <Link href={p.href} className="lotus-link">
              <span className="lotus-arm" data-petal>
                <span className="lotus-lift">
                  <span aria-hidden="true" className="lotus-ring" />
                  <span className="lotus-petal">
                    <Photo name={p.photo} sizes="22vw" position={images[p.photo].cardPosition} decorative />
                  </span>
                </span>
              </span>
              <span className="lotus-arm lotus-label-arm" data-petal-label>
                <span className="lotus-label-pos">
                  <span className="lotus-label" data-petal-label-inner>
                    <span className="lotus-title">{p.title}</span>
                    <span className="lotus-line">{p.line}</span>
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <LotusMotion />
    </div>
  );
}
