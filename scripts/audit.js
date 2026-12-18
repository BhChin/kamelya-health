// Acceptance audit. Paste into the browser console on any page (or run it via
// devtools automation) at the widths you care about: 320, 390, 720 (= 1440 at
// 200% zoom) and 1440. Returns a summary object; `pass` is false if anything fails.
//
// Checks:
//  - text on photos: worst-case contrast of white text over each scrim, assuming
//    the photo pixel under the first line is pure white (large text >= 3, body >= 4.5)
//  - exactly one <h1>; header/nav/main/footer landmarks present
//  - no horizontal overflow
//  - interactive targets at least 48px tall (inline links inside text excluded)
//  - every <img> and role="img" has alt text
(() => {
  // Must mirror app/globals.css. [offset from scrim top (px), alpha]
  const scrimStops = {
    // Bloom depth hero: 0.5 from the top to word top + 1.9 x font size, then out over 14%.
    'depth-scrim': (h, scrim) => {
      const word = scrim.parentElement.querySelector('.depth-word');
      const band = word.getBoundingClientRect().top - scrim.getBoundingClientRect().top + parseFloat(getComputedStyle(word).fontSize) * 1.9;
      return [[0, 0.5], [band, 0.5], [band + 0.14 * h, 0]];
    },
    // Bloom word screens: 0.5 from the bottom to 16px above the word, then out over 20%.
    'word-scrim': (h, scrim) => {
      const cs = getComputedStyle(scrim.parentElement.querySelector('.word-screen-word'));
      // A top-right word (landscape): 0.5 from the top to below its descenders instead.
      if (getComputedStyle(scrim.parentElement).alignItems === 'flex-start') {
        const top = parseFloat(cs.paddingTop) + parseFloat(cs.fontSize) * 1.2 + 16;
        return [[0, 0.5], [top, 0.5], [top + 0.2 * h, 0]];
      }
      const band = parseFloat(cs.paddingBottom) + parseFloat(cs.fontSize) * 0.9 + 16;
      return [[0, 0], [Math.max(0, h - band - 0.2 * h), 0], [h - band, 0.5], [h, 0.5]];
    },
  };
  const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const alphaAt = (stops, y) => {
    if (y <= 0) return stops[0][1];
    for (let i = 0; i < stops.length - 1; i++) {
      const [y0, a0] = stops[i];
      const [y1, a1] = stops[i + 1];
      if (y >= y0 && y <= y1) return a0 + ((a1 - a0) * (y - y0)) / (y1 - y0);
    }
    return stops[stops.length - 1][1];
  };

  const contrast = [];
  for (const [cls, makeStops] of Object.entries(scrimStops)) {
    for (const scrim of document.querySelectorAll(`.${cls}`)) {
      const box = scrim.getBoundingClientRect();
      if (!box.height) continue;
      const block = scrim.parentElement;
      const texts = [...block.querySelectorAll('h1,h2,h3,p,span')].filter(
        (el) => el !== scrim && el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()),
      );
      for (const el of texts) {
        const r = el.getBoundingClientRect();
        if (!r.height) continue;
        const a = alphaAt(makeStops(box.height, scrim), r.top - box.top);
        const px = [42, 32, 24].map((c) => a * c + (1 - a) * 255);
        const ratio = 1.05 / (lum(px) + 0.05);
        const size = parseFloat(getComputedStyle(el).fontSize);
        const weight = parseInt(getComputedStyle(el).fontWeight, 10);
        const large = size >= 24 || (size >= 18.66 && weight >= 700);
        contrast.push({ text: el.textContent.trim().slice(0, 32), ratio: +ratio.toFixed(2), need: large ? 3 : 4.5, ok: ratio >= (large ? 3 : 4.5) });
      }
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
