import { Confirm } from '@/lib/confirm';

const steps: { title: string; line: string | null; note?: string }[] = [
  { title: 'Call.', line: 'The first conversation is free.' },
  { title: 'We visit.', line: null, note: 'Step 2 line: what happens at the first visit' },
  { title: 'Care begins.', line: null, note: 'Step 3 line: how care starts after the visit' },
];

/** Bloom colour screen: amber with ink type (9.77:1); lines in mute (4.86:1). */
export function Steps() {
  return (
    <section id="steps" aria-labelledby="steps-title" className="screen screen-amber px-4 py-24 md:px-10 md:py-36">
      <h2 id="steps-title" className="sr-only">
        How care starts
      </h2>
      <ol className="grid gap-12 md:grid-cols-3 md:gap-10">
        {steps.map((s, i) => (
          <li key={s.title}>
            <span aria-hidden="true" className="block text-[28px] font-medium tracking-[-0.02em] text-ink">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="display mt-3 text-[clamp(2.75rem,4vw,3.25rem)]">{s.title}</h3>
            {s.line ? (
              <p className="mt-4 max-w-[24ch] text-[20px] leading-snug text-mute">{s.line}</p>
            ) : (
              <Confirm note={s.note ?? 'Step line'} as="p">
                {null}
              </Confirm>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
