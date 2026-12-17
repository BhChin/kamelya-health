// Build-time check: Move 1 magnifies the hero, so it needs a source >= 2400px wide.
// Warns only; never fails the build.
import fs from 'node:fs';

const MIN_WIDTH = 2400;
const file = new URL('../public/images/hero.jpg', import.meta.url);

function jpegWidth(buf) {
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = buf[i + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0xff) {
      i += marker === 0xff ? 1 : 2;
      continue;
    }
    const len = buf.readUInt16BE(i + 2);
    const isSOF = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isSOF) return buf.readUInt16BE(i + 7);
    i += 2 + len;
  }
  return null;
}

if (!fs.existsSync(file)) {
  console.warn(`\n⚠  public/images/hero.jpg is missing: the amber placeholder will render. Supply a photo at least ${MIN_WIDTH}px wide.\n`);
} else {
  const width = jpegWidth(fs.readFileSync(file));
  if (width === null) {
    console.warn('\n⚠  Could not read hero.jpg dimensions. Is it a valid JPEG?\n');
  } else if (width < MIN_WIDTH) {
    console.warn(`\n⚠  hero.jpg is ${width}px wide. Move 1 magnifies it; supply at least ${MIN_WIDTH}px.\n`);
  } else {
    console.log(`✓ hero.jpg is ${width}px wide.`);
  }
}
