// One-off: builds public/images/hero-cutout.png, the patient from hero.jpg with
// the background removed, same pixel size as hero.jpg so the two align exactly.
//
// The tool (@imgly/background-removal-node, AGPL-3.0, ~130 MB of models) is
// deliberately NOT a project dependency. Install it somewhere else and point
// BGR_TOOL at that folder:
//
//   mkdir ../bgr-tool && cd ../bgr-tool && npm init -y && npm i @imgly/background-removal-node@1.4.5
//   BGR_TOOL=../bgr-tool node scripts/make-hero-cutout.mjs
//
// The model keeps everyone in the foreground; the nurse is then removed with a
// hand-placed boundary (NURSE_EDGE_X, in hero.jpg pixels). Her hand on his
// shoulder stays (it is in front of him). The cuff and her forearms below
// LOWER_Y and left of LOWER_X are also dropped, so the second headline line
// ("home.") reads in front of them instead of disappearing behind the cuff.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const toolDir = path.resolve(process.env.BGR_TOOL ?? '');
if (!process.env.BGR_TOOL || !fs.existsSync(path.join(toolDir, 'node_modules'))) {
  console.error('Set BGR_TOOL to the folder where @imgly/background-removal-node is installed.');
  process.exit(1);
}
const req = createRequire(path.join(toolDir, 'index.js'));
const { removeBackground } = req('@imgly/background-removal-node');
const sharp = req('sharp');

const src = path.resolve('public/images/hero.jpg');
const out = path.resolve('public/images/hero-cutout.png');
const NURSE_EDGE_X = Number(process.env.NURSE_EDGE_X ?? 760);
const LOWER_X = Number(process.env.LOWER_X ?? 960);
const LOWER_Y = Number(process.env.LOWER_Y ?? 760);

const input = new Blob([fs.readFileSync(src)], { type: 'image/jpeg' });
const publicPath = pathToFileURL(path.join(toolDir, 'node_modules/@imgly/background-removal-node/dist')).href + '/';
const blob = await removeBackground(input, { publicPath, model: 'medium', output: { format: 'image/png', quality: 1 } });
const png = Buffer.from(await blob.arrayBuffer());

const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const meta = await sharp(src).metadata();
if (info.width !== meta.width || info.height !== meta.height) {
  throw new Error(`Cutout is ${info.width}x${info.height}, hero is ${meta.width}x${meta.height}`);
}

// Drop the nurse (left of NURSE_EDGE_X) and the cuff/forearms (below LOWER_Y, left of LOWER_X).
for (let y = 0; y < info.height; y++) {
  const edge = y >= LOWER_Y ? LOWER_X : NURSE_EDGE_X;
  for (let x = 0; x < Math.min(edge, info.width); x++) {
    data[(y * info.width + x) * 4 + 3] = 0;
  }
}

await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(out);
// The page serves a WebP copy (one file for both the <img> and the CSS mask).
await sharp(out).webp({ quality: 88, alphaQuality: 100, effort: 6 }).toFile(out.replace(/\.png$/, '.webp'));
console.log(`Wrote ${path.relative(process.cwd(), out)} (${info.width}x${info.height}, nurse edge x=${NURSE_EDGE_X}, lower cut x<${LOWER_X} y>=${LOWER_Y})`);
