# Kamelya Home Health: Daylight

Marketing site for Kamelya Home Health (San Diego, CA, serving all of San Diego County). Next.js 15 App Router (React 19), TypeScript strict, Tailwind, GSAP + ScrollTrigger. No analytics, chat, or third-party form tools.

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
| `components/Hero.tsx` | Depth hero: photo, local shade, giant headline, patient cutout; `HeroMotion.tsx` adds the entrance and scroll depth |
| `components/Ribbon.tsx` | Move 4: outlined services ribbon |
| `components/Nav.tsx` | Move 5: floating pill / mobile bottom bar |
| `public/images/` | Photos go here; until then an amber placeholder renders with the filename |

Every move renders a finished, static page first; motion is layered on only with JS and `prefers-reduced-motion: no-preference`. Nothing is pinned.

Motion tokens live in `lib/motion.ts` (`ease`, `dur`, `stagger`, the `MOTION_ANY` / `MOTION_POINTER` gates) with CSS mirrors in `app/globals.css`. `components/ui/Button.tsx` is the one button (accent, ink, ivory, outline, phone, chip); `ButtonMotion`, `Reveals`, `CursorLabel` are mounted once in the layout. Word screens stack with CSS `position: sticky` (no pin, no added scroll length). Start states are set with `gsap.set`, never in CSS, so the page is complete without JavaScript.

## QA

- `?motion=reduce` on any URL takes the reduced-motion path, for browsers that can't emulate it.
- `scripts/audit.js`: paste into the console on any page. Checks worst-case contrast of text over every photo scrim, one `h1`, landmarks, horizontal overflow, 48px targets and alt text.
- `CONFIRM.md` lists everything Kamelya still needs to supply.

## Deploy

Import the GitHub repo in Vercel (framework preset: Next.js). Every push to a branch gets a preview URL.
