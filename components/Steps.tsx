import { StepsMotion } from './StepsMotion';

/**
 * Built only from what Kamelya publishes: free first conversation and same
 * business day call-back, free in-home safety evaluation and full review, a
 * care plan built with family and doctor and reviewed regularly. No
 * timeframe for when care starts: the client publishes none (CONFIRM.md).
 */
const steps: { title: string; line: string }[] = [
  { title: 'Call.', line: 'The first conversation is free, and we call back the same business day.' },
  { title: 'We visit.', line: 'A free in-home safety evaluation and a full review of health history, medications and needs.' },
  { title: 'Care begins.', line: 'Your team builds a care plan with you, your family and your doctor, and reviews it regularly.' },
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
            <p className="step-line text-[20px] leading-snug text-mute">{s.line}</p>
          </li>
        ))}
      </ol>
      <StepsMotion />
    </section>
  );
}
