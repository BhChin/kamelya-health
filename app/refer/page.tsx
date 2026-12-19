import type { Metadata } from 'next';
import { CallbackForm } from '@/components/CallbackForm';
import { Confirm, hasOrDev } from '@/lib/confirm';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: `Refer a patient | ${site.name}`,
  description: `Refer a patient to ${site.name}. Call ${site.phone.display} or fax ${site.fax.display}.`,
};

/** Built for someone with ninety seconds: no motion, no hero photo, phone first. */
export default function ReferPage() {
  return (
    <div className="px-4 pb-20 pt-24 md:px-10 md:pt-32">
      <h1 className="display text-[clamp(2.75rem,6vw,5.5rem)]">Refer a patient</h1>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2 md:max-w-3xl">
        <div className="rounded-card bg-ink p-6 text-ivory on-dark">
          <dt className="text-[18px] text-ivory/80">Phone</dt>
          <dd className="mt-1">
            <a href={`tel:${site.phone.tel}`} className="text-[clamp(1.75rem,3vw,2.25rem)] font-medium underline underline-offset-4">
              {site.phone.display}
            </a>
          </dd>
        </div>
        <div className="rounded-card border-2 border-ink p-6">
          <dt className="text-[18px] text-mute">Fax</dt>
          <dd className="mt-1 text-[clamp(1.75rem,3vw,2.25rem)] font-medium">{site.fax.display}</dd>
        </div>
      </dl>

      <div className="mt-16 grid gap-16 md:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] md:gap-20">
        <section aria-labelledby="refer-form-title">
          <h2 id="refer-form-title" className="display text-[clamp(2rem,3.5vw,3rem)]">
            Or have us call you
          </h2>
          <p className="mt-3 text-[20px] text-mute">Your details only. We’ll take the patient’s details on the phone.</p>
          <div className="mt-8">
            <CallbackForm defaultRole="clinician" submitLabel="Request a call back" />
          </div>
        </section>

        <div className="space-y-12">
          <section aria-labelledby="insurance-title">
            <h2 id="insurance-title" className="display text-[clamp(1.75rem,2.8vw,2.5rem)]">
              Insurance
            </h2>
            <p className="mt-4 text-[20px]">{site.payment}</p>
            {hasOrDev(site.insurers) && (
              <p className="mt-4 text-[20px]">
                <Confirm note="List of specific insurance plans accepted, if the client wants them named">{site.insurers.join(', ')}</Confirm>
              </p>
            )}
          </section>
          <section aria-labelledby="areas-title">
            <h2 id="areas-title" className="display text-[clamp(1.75rem,2.8vw,2.5rem)]">
              Areas we serve
            </h2>
            <p className="mt-4 max-w-[40ch] text-[20px]">We serve all of {site.region}.</p>
            <p className="mt-4 max-w-[40ch] text-[20px] text-mute">
              In the home, and in assisted and independent living, memory care units, board and cares and group homes. In some cases, virtually.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
