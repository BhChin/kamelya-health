/**
 * Bloom colour screen: full-bleed brand with white type. Large type only:
 * white on brand is 3.92:1, which passes AA for large text and nothing smaller,
 * so nothing under 24px ever goes on this screen.
 */
export function Statement() {
  return (
    <section id="statement" aria-labelledby="statement-title" className="screen screen-brand px-4 py-28 md:px-10 md:py-36">
      <h2 id="statement-title" className="display max-w-[13ch] text-[clamp(2.75rem,7.5vw,8rem)]">
        Hospital-level skill. <span className="block">Your own kitchen table.</span>
      </h2>
    </section>
  );
}
