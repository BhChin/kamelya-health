import { Confirm } from '@/lib/confirm';
import { StepsMotion } from './StepsMotion';

const steps: { title: string; line: string | null; note?: string }[] = [
  { title: 'Call.', line: 'The first conversation is free.' },
  { title: 'We visit.', line: null, note: 'Step 2 line: what happens at the first visit' },
  { title: 'Care begins.', line: null, note: 'Step 3 line: how care starts after the visit' },
];

/**
 * Bloom colour screen: amber with ink type (9.76:1); lines in mute (4.85:1).
 * Three full-width rows: number, giant title, one-line description, sharing a
 * baseline from 768px and stacked below that. Height comes from the content.
 */
export function Steps() {
  return (
    <section
      id="steps"
      aria-labelledby="steps-title"
      className="screen screen-amber screen-fit px-4 py-[clamp(80px,10vw,140px)] md:px-10"
    >
      <h2 id="steps-title" className="sr-only">
        How care starts
      </h2>
      <ol>
        {steps.map((s, i) => (
          <li key={s.title} className="step-row" data-step>
            {i > 0 && <span aria-hidden="true" className="step-rule" />}
            <span aria-hidden="true" className="step-num text-[22px] font-medium tracking-[-0.02em]">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="display step-title">
              <span className="line-mask">
                <span className="line-rise">{s.title}</span>
              </span>
            </h3>
            {s.line ? (
              <p className="step-line text-[20px] leading-snug text-mute">{s.line}</p>
            ) : (
              <span className="step-line text-[20px] leading-snug text-mute">
                <Confirm note={s.note ?? 'Step line'}>{null}</Confirm>
              </span>
            )}
          </li>
        ))}
      </ol>
      <StepsMotion />
    </section>
  );
}
