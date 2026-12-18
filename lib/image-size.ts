import fs from 'node:fs';
import path from 'node:path';

export type Size = { width: number; height: number };

/** Pixel size of a JPEG in public/images, read from its SOF marker. Server-only. */
export function jpegSize(file: string): Size | null {
  const full = path.join(process.cwd(), 'public', 'images', file);
  if (!fs.existsSync(full)) return null;
  const buf = fs.readFileSync(full);
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1] ?? 0;
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}
