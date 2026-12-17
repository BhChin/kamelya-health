import { Hero } from '@/components/Hero';
import { Statement } from '@/components/Statement';
import { Ribbon } from '@/components/Ribbon';
import { CareCards } from '@/components/CareCards';

export default function Home() {
  return (
    <>
      <Hero />
      <span data-nav-sentinel aria-hidden="true" className="block h-px" />
      <Statement />
      <Ribbon />
      <CareCards />
      <div aria-hidden="true" className="h-[60vh]" />
    </>
  );
}
