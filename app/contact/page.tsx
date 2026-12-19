import type { Metadata } from 'next';
import { CallbackForm } from '@/components/CallbackForm';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: `Request a call back | ${site.name}`,
  description: `Leave your name and number and ${site.name} will call you back the same business day. Or call ${site.phone.display}.`,
};

export default function ContactPage() {
  return (
    <div className="px-4 pb-20 pt-24 md:px-10 md:pt-32">
      <div className="grid gap-14 md:grid-cols-[minmax(0,1fr)_minmax(0,36rem)] md:gap-20">
        <div>
          <h1 className="display max-w-[12ch] text-[clamp(2.75rem,6vw,5.5rem)]">Request a call back</h1>
          <p className="mt-6 text-[20px]">Or call us now:</p>
          <a
            href={`tel:${site.phone.tel}`}
            className="mt-1 inline-block text-[clamp(2rem,4vw,3rem)] font-medium tracking-[-0.02em] underline underline-offset-[0.15em]"
          >
            {site.phone.display}
          </a>
          <p className="mt-4 max-w-[40ch] text-[18px] text-mute">
            {site.hours.long} {site.afterHours}
          </p>

          <section id="area" aria-labelledby="area-title" className="mt-16 scroll-mt-28">
            <h2 id="area-title" className="display text-[clamp(2rem,3.5vw,3rem)]">
              Where we come to you
            </h2>
            <p className="mt-4 max-w-[40ch] text-[20px]">We serve all of {site.region}.</p>
            <p className="mt-4 max-w-[40ch] text-[20px]">
              In the home, and in facilities: assisted and independent living, memory care units, board and cares, group homes. In some cases, virtually.
            </p>
            <p className="mt-4 max-w-[40ch] text-[20px] text-mute">Free consultations, free in-home safety evaluations and free initial screenings.</p>
          </section>
        </div>

        <section aria-label="Call back form" className="rounded-card bg-ivory p-6 md:p-9">
          <CallbackForm />
        </section>
      </div>
    </div>
  );
}
