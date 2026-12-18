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
  /** Override the photo's default object-position for this placement (and under 768px). */
  position?: string;
  phonePosition?: string;
};

/**
 * Fills its positioned parent. Renders the real photo once it exists in
 * public/images, otherwise a flat amber placeholder labelled with the filename.
 */
export function Photo({ name, sizes, priority = false, className = '', position: at, phonePosition: atPhone }: PhotoProps) {
  const { file, alt, position: preset, phonePosition: presetPhone } = images[name];
  const position = at ?? preset ?? '50% 50%';
  const narrow = atPhone ?? at ?? presetPhone ?? position; // phones may re-centre
  const exists = fs.existsSync(path.join(process.cwd(), 'public', 'images', file));

  if (exists) {
    return (
      <Image
        src={`/images/${file}`}
        alt={alt}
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
      role="img"
      aria-label={alt}
      className={`absolute inset-0 grid place-items-center bg-amber/30 ${className}`}
    >
      <span aria-hidden="true" className="text-[17px] font-medium text-mute">
        {file}
      </span>
    </div>
  );
}
