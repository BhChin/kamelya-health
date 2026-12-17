# Kamelya Home Health: Daylight

Marketing site for Kamelya Home Health (La Mesa, CA). Next.js 15 App Router (React 19), TypeScript strict, Tailwind, GSAP + ScrollTrigger. No analytics, chat, or third-party form tools.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # warns if public/images/hero.jpg is missing or under 2400px wide
npm run typecheck
npm run confirm    # regenerates CONFIRM.md from the content files
```

## Where things live

| Path | What |
| --- | --- |
| `styles/tokens.ts` | Colour, radius and ground-drift tokens (Tailwind and `:root` CSS vars come from here) |
| `content/site.ts` | Phone, facts, image alt text. Unconfirmed values are `null`; never fill them with guesses |
| `content/care.ts` | Service pages, ribbon and footer service lists |
| `lib/confirm.tsx` | `<Confirm>` and `hasOrDev()`: magenta outline in dev, omitted when empty in prod |
| `app/actions.ts` | Callback server action (validates and logs only; see TODO) |
| `components/HeroIntro.tsx` | Move 1: photo through the letters, 100vh pin |
| `components/GroundDrift.tsx` | Move 2: `--ground` scrubs through four daylight stops |
| `components/CareFan.tsx` | Move 3: the lotus opens |
| `components/Ribbon.tsx` | Move 4: outlined services ribbon |
| `components/Nav.tsx` | Move 5: floating pill / mobile bottom bar |
| `public/images/` | Photos go here; until then an amber placeholder renders with the filename |

Every move renders a finished, static page first; motion is layered on only with JS, `prefers-reduced-motion: no-preference` and (for Moves 1 and 3) a viewport of at least 768px.

## QA

- `?motion=reduce` on any URL takes the reduced-motion path, for browsers that can't emulate it.
- `scripts/audit.js`: paste into the console on any page. Checks worst-case contrast of text over every photo scrim, one `h1`, landmarks, horizontal overflow, 48px targets and alt text.
- `CONFIRM.md` lists everything Kamelya still needs to supply.

## Deploy

Import the GitHub repo in Vercel (framework preset: Next.js). Every push to a branch gets a preview URL.
