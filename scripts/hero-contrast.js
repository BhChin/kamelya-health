// Paste into the browser console (or run via devtools automation) on the home page.
// Worst-case AA check for the hero headline: assumes the photo pixel under the
// top edge of the <h1> is pure white, composites the scrim over it, and reports
// the contrast of white text against the result. Large text needs >= 3:1.
(() => {
  const h1 = document.querySelector('#hero-title').getBoundingClientRect();
  const scrim = document.querySelector('.hero-scrim').getBoundingClientRect();
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  // Must mirror .hero-scrim in app/globals.css: [offset px from scrim top, alpha]
  const stops = [
    [0, 0],
    [6 * rem, 0.45],
    [13 * rem, 0.72],
    [scrim.height, 0.82],
  ];
  const y = h1.top - scrim.top;
  let a = y <= 0 ? 0 : stops[stops.length - 1][1];
  for (let i = 0; i < stops.length - 1; i++) {
    const [y0, a0] = stops[i];
    const [y1, a1] = stops[i + 1];
    if (y >= y0 && y <= y1) a = a0 + ((a1 - a0) * (y - y0)) / (y1 - y0);
  }
  const px = [42, 32, 24].map((c) => a * c + (1 - a) * 255);
  const lin = px.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const L = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  const ratio = 1.05 / (L + 0.05);
  return { viewport: innerWidth, alphaAtH1Top: +a.toFixed(3), contrast: +ratio.toFixed(2), pass: ratio >= 3 };
})();
