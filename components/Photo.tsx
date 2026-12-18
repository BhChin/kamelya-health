import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import type { CSSProperties } from 'react';
import { images, type ImageKey } from '@/content/site';

type PhotoProps = {
  name: ImageKey;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Overrides the image's default object-position for this placement. */
  position?: string;
  /** Inside a link already named by its text: alt="" so the name is not doubled. */
  decorative?: boolean;
};

/**
 * Fills its positioned parent. Renders the real photo once it exists in
 * public/images, otherwise a flat amber placeholder labelled with the filename.
 */
export function Photo({ name, sizes, priority = false, className = '', position: override, decorative = false }: PhotoProps) {
  const { file, alt, position: preset, phonePosition } = images[name];
  const position = override ?? preset ?? '50% 50%';
  // A placement override (care cards) wins at every width; otherwise phones may re-centre.
  const narrow = override ?? phonePosition ?? position;
  const exists = fs.existsSync(path.join(process.cwd(), 'public', 'images', file));

  if (exists) {
    return (
      <Image
        src={`/images/${file}`}
        alt={decorative ? '' : alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`photo-pos object-cover ${className}`}
        style={{ '--pos': position, '--pos-phone': narrow } as CSSProperties}
      />
    );
  }

  return (
    <div
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : alt}
      aria-hidden={decorative || undefined}
      className={`absolute inset-0 grid place-items-center bg-amber/30 ${className}`}
    >
      <span aria-hidden="true" className="text-[17px] font-medium text-mute">
        {file}
      </span>
    </div>
  );
}
