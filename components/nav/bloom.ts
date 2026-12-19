import gsap from 'gsap';

/** Every LotusMark petal grows from this point of its viewBox (components/preloader/variant.ts). */
const ORIGIN = '455 470';

/** Bottom pair first, the top petal last. */
const ROWS = [
  ['petal-low-left', 'petal-low-right'],
  ['petal-mid-left', 'petal-mid-right'],
  ['petal-upper-left', 'petal-upper-right'],
  ['petal-top'],
] as const;

/**
 * The nav's re-bloom: each petal from 0.6 to full size about the shared base,
 * 0.5s back.out(1.6), the rows 0.04s apart. Returns the timeline, or null if
 * there is no mark to animate. Callers gate on motion.
 */
export function bloom(svg: SVGSVGElement | null | undefined): gsap.core.Timeline | null {
  if (!svg) return null;
  const tl = gsap.timeline();
  ROWS.forEach((ids, i) => {
    const petals = ids.map((id) => svg.querySelector<SVGPathElement>(`#${id}`)).filter(Boolean) as SVGPathElement[];
    if (!petals.length) return;
    tl.fromTo(
      petals,
      { scale: 0.6, svgOrigin: ORIGIN },
      { scale: 1, svgOrigin: ORIGIN, duration: 0.5, ease: 'back.out(1.6)', overwrite: 'auto' },
      i * 0.04,
    );
  });
  return tl;
}
