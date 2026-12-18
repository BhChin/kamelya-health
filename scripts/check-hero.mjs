// Build-time check for the hero photo. Warns only; never fails the build.
// The hero is full-bleed and its entrance draws the photo at 1.1x, so 2400px
// wide is the recommendation for a sharp image on large displays.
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
    console.warn(`\n⚠  hero.jpg is ${width}px wide (recommended ${MIN_WIDTH}px). It may look soft on screens wider than ${Math.round(width / 1.1)}px.\n`);
  } else {
    console.log(`✓ hero.jpg is ${width}px wide.`);
  }
}
