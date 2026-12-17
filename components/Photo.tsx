import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import { images, type ImageKey } from '@/content/site';

type PhotoProps = {
  name: ImageKey;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * Fills its positioned parent. Renders the real photo once it exists in
 * public/images, otherwise a flat amber placeholder labelled with the filename.
 */
export function Photo({ name, sizes, priority = false, className = '' }: PhotoProps) {
  const { file, alt } = images[name];
  const exists = fs.existsSync(path.join(process.cwd(), 'public', 'images', file));

  if (exists) {
    return (
      <Image
        src={`/images/${file}`}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div role="img" aria-label={alt} className={`absolute inset-0 grid place-items-center bg-amber/30 ${className}`}>
      <span aria-hidden="true" className="text-[17px] font-medium text-mute">
        {file}
      </span>
    </div>
  );
}
