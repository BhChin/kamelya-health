// Encodes the hero background video from assets-src/hero-source.mp4 (never
// committed) into public/video. Re-run after editing SEGMENTS:
//   node scripts/encode-hero-video.mjs
//
// SEGMENTS lists the [start, end] times in seconds of the source to keep, in
// order. The source is five shots; the cut points came from ffmpeg scene
// detection (select='gt(scene,0.3)'). Remove a shot by deleting its row.
const SEGMENTS = [
  [0, 1.958], // 1 palm fronds
  [1.958, 4.0], // 2 bougainvillea on stucco
  [4.0, 5.958], // 3 front door
  [5.958, 8.208], // 4 curtain in a window
  [8.208, 10.042], // 5 wave on sand
];

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'assets-src/hero-source.mp4';
const OUT = 'public/video';

// Size ceilings in bytes. CRF below is the quality knob: raise it if a target is missed.
const OUTPUTS = [
  { file: 'hero-1080.mp4', w: 1920, h: 1080, codec: 'h264', crf: 26, max: 5 * 1024 * 1024 },
  { file: 'hero-1080.webm', w: 1920, h: 1080, codec: 'vp9', crf: 36, max: 4 * 1024 * 1024 },
  { file: 'hero-1440.mp4', w: 2560, h: 1440, codec: 'h264', crf: 26, max: 9 * 1024 * 1024 },
];
const POSTER = { file: 'hero-poster.jpg', max: 250 * 1024 };

if (!fs.existsSync(SRC)) {
  console.error(`Missing ${SRC}. Place the 4K source there (it is gitignored).`);
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });

// One select/setpts chain keeps exactly the SEGMENTS, then scales and letterboxes to 16:9.
const keep = SEGMENTS.map(([a, b]) => `between(t,${a},${b})`).join('+');
const trim = `select='${keep}',setpts=N/FRAME_RATE/TB`;
const fit = (w, h) => `scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2,setsar=1`;

function run(args) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
}

function encode(o) {
  const vf = `${trim},${fit(o.w, o.h)}`;
  const out = path.join(OUT, o.file);
  if (o.codec === 'h264') {
    run(['-i', SRC, '-an', '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(o.crf),
      '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.2', '-movflags', '+faststart', out]);
  } else {
    // Two-pass VP9 for a smaller, steadier file.
    const log = path.join(OUT, 'vp9-pass');
    const common = ['-i', SRC, '-an', '-vf', vf, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(o.crf),
      '-row-mt', '1', '-deadline', 'good', '-cpu-used', '1', '-passlogfile', log];
    run([...common, '-pass', '1', '-f', 'null', process.platform === 'win32' ? 'NUL' : '/dev/null']);
    run([...common, '-pass', '2', out]);
    for (const f of fs.readdirSync(OUT)) if (f.startsWith('vp9-pass')) fs.unlinkSync(path.join(OUT, f));
  }
  return out;
}

const sizes = [];
for (const o of OUTPUTS) {
  const out = encode(o);
  const size = fs.statSync(out).size;
  sizes.push({ file: o.file, kB: Math.round(size / 1024), ok: size <= o.max });
}

// Poster: the first kept frame, 1920x1080 JPEG.
const poster = path.join(OUT, POSTER.file);
run(['-ss', String(SEGMENTS[0][0]), '-i', SRC, '-frames:v', '1', '-vf', fit(1920, 1080), '-q:v', '4', poster]);
const ps = fs.statSync(poster).size;
sizes.push({ file: POSTER.file, kB: Math.round(ps / 1024), ok: ps <= POSTER.max });

console.table(sizes);
if (sizes.some((s) => !s.ok)) {
  console.error('A target was missed: raise that output\'s crf (or the poster\'s -q:v) and re-run.');
  process.exit(1);
}
