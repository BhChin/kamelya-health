import Link from 'next/link';
import { Photo } from './Photo';

export function PierBand() {
  return (
    <section id="pier" aria-labelledby="pier-title" className="px-4 py-12 md:px-10 md:py-20">
      <div className="petal-photo relative flex min-h-[88svh] flex-col justify-end overflow-hidden p-4 md:min-h-[86vh] md:p-10">
        <Photo name="pier" sizes="100vw" />
        <div className="relative z-10 max-w-[34rem] rounded-card bg-ivory p-7 md:p-9">
          <h2 id="pier-title" className="display text-[clamp(2.25rem,4.2vw,3.75rem)]">
            Wherever home is in San Diego County.
          </h2>
          <p className="mt-4 text-[20px] leading-snug text-mute">
            Houses, assisted living, memory care, board and cares, group homes.
          </p>
          <Link href="/contact#area" className="btn btn-accent mt-6">
            Check your area
          </Link>
        </div>
      </div>
    </section>
  );
}
