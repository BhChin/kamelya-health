import { site } from '@/content/site';
import { Button } from './ui/Button';
import { CallBlockMotion } from './CallBlockMotion';

export function CallBlock() {
  return (
    <section aria-labelledby="call-title" className="px-4 py-12 md:px-10 md:py-20">
      <div className="on-accent rounded-photo bg-accent px-6 py-14 text-white md:px-14 md:py-20" data-call-block>
        <h2 id="call-title" className="display text-[clamp(2.75rem,6vw,6rem)]">
          Talk to a person.
        </h2>
        <Button variant="phone" href={`tel:${site.phone.tel}`} className="call-number mt-6" data-call-number>
          {site.phone.display}
        </Button>
        <div className="mt-8">
          <Button variant="ivory" href="/contact">
            Or have us call you
          </Button>
        </div>
      </div>
      <CallBlockMotion />
    </section>
  );
}
