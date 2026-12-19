import { Hero } from '@/components/Hero';
import { Statement } from '@/components/Statement';
import { Ribbon } from '@/components/Ribbon';
import { WordScreens } from '@/components/WordScreens';
import { Roles } from '@/components/Roles';
import { Testimonial } from '@/components/Testimonial';
import { PierBand } from '@/components/PierBand';
import { Steps } from '@/components/Steps';
import { CallBlock } from '@/components/CallBlock';

export default function Home() {
  return (
    <>
      {/* The hero holds (CSS sticky, app/globals.css) while the statement rises over it; the
          wrapper ends the hold with the statement. The sentinel takes no space: the nav
          compacts as the statement's top edge reaches a third of the way down the screen. */}
      <div className="hero-stack">
        <Hero />
        <span data-nav-sentinel="top 33%" data-hero-end aria-hidden="true" className="block h-0" />
        <Statement />
      </div>
      <Ribbon />
      <WordScreens />
      <Roles />
      <Testimonial />
      <PierBand />
      <Steps />
      <CallBlock />
    </>
  );
}
