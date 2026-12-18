// Acceptance audit. Paste into the browser console on any page (or run it via
// devtools automation) at the widths you care about: 320, 390, 720 (= 1440 at
// 200% zoom) and 1440. Returns a summary object; `pass` is false if anything fails.
//
// Checks:
//  - text on photos: contrast of every letter of the white headline/word against
//    the real photo pixels behind it, with its local shade applied (large text >= 3)
//  - exactly one <h1>; header/nav/main/footer landmarks present
//  - no horizontal overflow
//  - interactive targets at least 48px tall (inline links inside text excluded)
//  - every <img> and role="img" has alt text
(() => {
  // Text on photos, measured against the real pixels. For each shade
  // (.hero-shade, .word-shade: see app/globals.css) the photo behind it, and in
  // the hero the cutout in front of it, are drawn at their rendered object-fit
  // geometry; the shade is applied from its own CSS variables; and every letter
  // of the white text in front is sampled. Pixels under the cutout are skipped
  // (the letter is hidden there). A letter passes on the mean luminance of the
  // pixels behind it (large text: 3:1); `worst` is its brightest 5% of pixels.
  const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const INK = [42, 32, 24];
  const pct = (v) => parseFloat(v) / 100;
  const drawCover = (img, box, origin) => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(box.width);
    c.height = Math.ceil(box.height);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const r = img.getBoundingClientRect();
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    if (!nw || !nh || !r.width) return null;
    const scale = Math.max(r.width / nw, r.height / nh);
    const dw = nw * scale;
    const dh = nh * scale;
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(pct);
    try {
      ctx.drawImage(img, r.left - origin.left + (r.width - dw) * px, r.top - origin.top + (r.height - dh) * py, dw, dh);
    } catch {
      return null; // cross-origin or not yet decoded
    }
    return ctx.getImageData(0, 0, c.width, c.height);
  };
  const shadeAt = (shade) => {
    const cs = getComputedStyle(shade);
    const box = shade.getBoundingClientRect();
    const a = parseFloat(cs.getPropertyValue('--shade')) || 0;
    const rx = pct(cs.getPropertyValue('--rx')) * box.width;
    const ry = pct(cs.getPropertyValue('--ry')) * box.height;
    const [ax, ay] = cs.getPropertyValue('--at').trim().split(/\s+/).map(pct);
    const hold = pct(cs.getPropertyValue('--hold')) || 0.4;
    const cx = box.left + box.width * ax;
    const cy = box.top + box.height * ay;
    return (x, y) => {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      return d <= hold ? a : d >= 1 ? 0 : a * (1 - (d - hold) / (1 - hold));
    };
  };

  const contrast = [];
  for (const shade of document.querySelectorAll('.hero-shade, .word-shade')) {
    const block = shade.parentElement;
    const box = block.getBoundingClientRect();
    if (!box.height) continue;
    const imgs = [...block.querySelectorAll('img')].filter((i) => i.getBoundingClientRect().width > 1);
    const photo = imgs[0] && drawCover(imgs[0], box, box);
    if (!photo) continue;
    const cutout = imgs[1] && drawCover(imgs[1], box, box);
    const alphaAt = shadeAt(shade);
    const text = block.querySelector('.depth-word, .word-screen-word');
    if (!text) continue;
    const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    const letters = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (let i = 0; i < node.textContent.length; i++) {
        const ch = node.textContent[i];
        if (!ch.trim()) continue;
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (r.width && r.height) letters.push({ ch, r });
      }
    }
    for (const { ch, r } of letters) {
      const lums = [];
      const step = Math.max(1, Math.round(Math.min(r.width, r.height) / 24));
      for (let y = Math.max(r.top, box.top); y < Math.min(r.bottom, box.bottom); y += step) {
        for (let x = Math.max(r.left, box.left); x < Math.min(r.right, box.right); x += step) {
          const ix = Math.floor(x - box.left);
          const iy = Math.floor(y - box.top);
          const k = (iy * photo.width + ix) * 4;
          if (cutout && cutout.data[k + 3] > 127) continue; // hidden behind the patient
          const a = alphaAt(x, y);
          const px = [0, 1, 2].map((c) => a * INK[c] + (1 - a) * photo.data[k + c]);
          lums.push(lum(px[0], px[1], px[2]));
        }
      }
      if (!lums.length) continue; // the letter is entirely behind the cutout
      lums.sort((p, q) => p - q);
      const mean = lums.reduce((p, q) => p + q, 0) / lums.length;
      const worst = lums[Math.min(lums.length - 1, Math.floor(lums.length * 0.95))];
      const ratio = +(1.05 / (mean + 0.05)).toFixed(2);
      contrast.push({ text: text.textContent.trim().slice(0, 16), letter: ch, ratio, worst: +(1.05 / (worst + 0.05)).toFixed(2), need: 3, ok: ratio >= 3 });
    }
  }

  const h1s = document.querySelectorAll('h1').length;
  const landmarks = {
    header: !!document.querySelector('header, [role=banner]'),
    nav: !!document.querySelector('nav'),
    main: document.querySelectorAll('main').length === 1,
    footer: !!document.querySelector('footer'),
  };
  const overflow = document.documentElement.scrollWidth - window.innerWidth;

  const visible = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 1 && r.height > 1 && !el.closest('[aria-hidden="true"]');
  };
  const smallTargets = [...document.querySelectorAll('a[href], button, summary, label.choice, input:not([type=radio]):not([type=hidden])')]
    .filter(visible)
    .filter((el) => !(el.tagName === 'A' && el.closest('p, dd, li') && getComputedStyle(el).display === 'inline'))
    .filter((el) => !el.classList.contains('skip-link'))
    .filter((el) => el.getBoundingClientRect().height < 47.5)
    .map((el) => `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24)}" ${Math.round(el.getBoundingClientRect().height)}px`);

  const missingAlt = [...document.querySelectorAll('img:not([alt]), [role=img]:not([aria-label])')].length;

  const result = {
    url: location.pathname,
    width: innerWidth,
    contrastChecks: contrast.length,
    contrastFailures: contrast.filter((c) => !c.ok),
    lowestContrast: contrast.length ? Math.min(...contrast.map((c) => c.ratio)) : null,
    h1s,
    landmarks,
    overflowPx: overflow,
    smallTargets,
    missingAlt,
  };
  result.pass =
    result.contrastFailures.length === 0 &&
    h1s === 1 &&
    Object.values(landmarks).every(Boolean) &&
    overflow <= 0 &&
    smallTargets.length === 0 &&
    missingAlt === 0;
  return result;
})();
