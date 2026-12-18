'use client';

import { useEffect, useRef, useState } from 'react';

// 1x1 transparent GIF: what phones load instead of the cutout.
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

/**
 * Layers 4 and 5 of the depth hero: the patient cutout, then the scrim masked
 * to it. The masked scrim waits for the cutout to load and decode; painted any
 * earlier it shows as a dark silhouette of the patient. Phones (< 768px) get
 * neither, and the <picture> source keeps them from downloading the cutout.
 */
export function DepthCutout({ src }: { src: string }) {
  const img = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = img.current;
    // Already loaded before hydration (cached): onLoad will not fire again.
    if (el?.complete && el.naturalWidth > 1) setReady(true);
  }, []);

  return (
    <>
      <picture>
        <source media="(max-width: 767px)" srcSet={BLANK} />
        {/* eslint-disable-next-line @next/next/no-img-element -- must share the mask's URL */}
        <img
          ref={img}
          src={src}
          alt=""
          aria-hidden="true"
          onLoad={(e) => e.currentTarget.naturalWidth > 1 && setReady(true)}
          className="depth-cutout photo-pos absolute inset-0 h-full w-full object-cover max-md:hidden"
        />
      </picture>
      {/* Always in the DOM (the Move 1 intro fades every .depth-scrim it finds
          at start-up); only visibility waits for the cutout. */}
      <div
        aria-hidden="true"
        className="depth-scrim depth-scrim-cutout absolute inset-0 max-md:hidden"
        style={{ visibility: ready ? 'visible' : 'hidden' }}
      />
    </>
  );
}
