import { Photo } from './Photo';
import type { ImageKey } from '@/content/site';

/** Full-bleed photo header with a white h1 on an anchored scrim. */
export function PhotoHeader({ title, photo }: { title: string; photo: ImageKey }) {
  return (
    <>
      <header className="relative flex min-h-[72svh] flex-col justify-end overflow-hidden">
        <Photo name={photo} sizes="100vw" priority />
        <div className="relative isolate z-10 px-4 pb-10 pt-32 md:px-10 md:pb-14">
          <div aria-hidden="true" className="hero-scrim absolute inset-x-0 -top-24 bottom-0 -z-10" />
          <h1 className="display max-w-[14ch] text-[clamp(3rem,8vw,8rem)] text-white">{title}</h1>
        </div>
      </header>
      <span data-nav-sentinel aria-hidden="true" className="block h-px" />
    </>
  );
}
