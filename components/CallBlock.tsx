import Link from 'next/link';
import { site } from '@/content/site';

export function CallBlock() {
  return (
    <section aria-labelledby="call-title" className="px-4 py-12 md:px-10 md:py-20">
      <div className="on-accent rounded-photo bg-accent px-6 py-14 text-white md:px-14 md:py-20">
        <h2 id="call-title" className="display text-[clamp(2.75rem,6vw,6rem)]">
          Talk to a person.
        </h2>
        <a
          href={`tel:${site.phone.tel}`}
          className="mt-6 inline-flex min-h-[48px] items-center rounded-full text-[clamp(2.25rem,6vw,4rem)] font-medium leading-tight tracking-[-0.03em] underline decoration-2 underline-offset-[0.18em] hover:decoration-4"
        >
          {site.phone.display}
        </a>
        <div className="mt-8">
          <Link href="/contact" className="btn btn-ivory">
            Or have us call you
          </Link>
        </div>
      </div>
    </section>
  );
}
