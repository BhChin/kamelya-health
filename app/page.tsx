import { Hero } from '@/components/Hero';

export default function Home() {
  return (
    <>
      <Hero />
      <span data-nav-sentinel aria-hidden="true" className="block h-px" />
      {/* CHECKPOINT (build order step 3): sections 2–10 come after sign-off. */}
      <div aria-hidden="true" className="h-[120vh]" />
    </>
  );
}
