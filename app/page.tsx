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
      <Hero />
      <span data-nav-sentinel aria-hidden="true" className="block h-px" />
      <Statement />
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
