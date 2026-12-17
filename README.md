# Kamelya Home Health: Daylight

Marketing site for Kamelya Home Health (La Mesa, CA). Next.js 14 App Router, TypeScript strict, Tailwind, GSAP + ScrollTrigger.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # warns if public/images/hero.jpg is missing or under 2400px wide
npm run typecheck
```

## Where things live

| Path | What |
| --- | --- |
| `styles/tokens.ts` | Colour, radius and ground-drift tokens (Tailwind and `:root` CSS vars come from here) |
| `content/site.ts` | Phone, facts, image alt text. Unconfirmed values are `null`; never fill them with guesses |
| `lib/confirm.tsx` | `<Confirm>`: magenta outline in dev, hidden-when-empty in prod |
| `components/Nav.tsx` | Move 5: floating pill / mobile bottom bar |
| `components/Hero.tsx` | Finished hero (the default for no-JS, reduced motion and phones) |
| `components/HeroIntro.tsx` | Move 1: photo through the letters, 100vh pin |
| `public/images/` | Photos go here; until then an amber placeholder renders with the filename |

## QA notes

- `?motion=reduce` on any URL takes the reduced-motion path, for browsers that can't emulate `prefers-reduced-motion`.
- `scripts/hero-contrast.js`: paste into the console on `/` for a worst-case AA check of the hero headline against its scrim.
