# Progress

## Project
A proof-of-work portfolio website for Ayjay (@ayjaystyle): AI filmmaking and motion graphics.

## Status (2026-12-24)
The full site layout is built and working with stand-in artwork. It is waiting for the real films. It has not been deployed.

## Run it
`npm install`, then `npm run dev`. Before pushing: `npm run build`.

## What was built
- **Hero** (`src/components/Hero.tsx`, `LensScene.tsx`, `lensMaterials.ts`): 3D lens modelled in code. Drag, touch or arrow keys turn it. Scrolling flies through the iris into Selected Work.
- **Selected Work** (`Work.tsx`, `Plate.tsx`): five shutter blades, filters, info strip, full-screen film window.
- **Resources** (`Resources.tsx`): three cards on the home page, also at `/resources`.
- **Contact** (`Contact.tsx`): tap-to-copy email, mail link, socials.
- Share image: `src/app/opengraph-image.jpg`.

## Where content lives
- `src/data/projects.ts`: films. Add `loop`, `poster` and `full` to an entry and the real media replaces its drawn plate.
- `src/data/site.ts`: email, socials, and `reel` for Play Reel (null for now).
- `src/data/resources.ts`: cards. **Remove or swap the 30k AI Credits Guide after Feb 20, 2027.** The layout adapts.

## Key design and tech decisions
- Next.js 16 App Router, TypeScript, Tailwind v4, React Three Fiber, drei, motion, lenis.
- The written brief wins over the mockups: no frosted video frames, no second lens, no ring in front of the glass.
- Colours are tokens in `src/app/globals.css`. Steel Grey is decoration only; small text is Olive Shade. Deep Forest is only for the lens core and the contact card.
- Fonts: Space Grotesk, Plus Jakarta Sans, JetBrains Mono. No serifs.
- Springs are 320 / 24, magnet 0.28, press 0.97. Button effects follow Colorion #29, #92 and #34.
- The page gradient and wordmark are also painted into the 3D scene so the prism can bend the letters. If the hero gradient or `.hero-word` colour changes, check `Backdrop` in `LensScene.tsx`.
- Blades are full 16:9 frames that are moved and clipped, never resized. JS springs `--o` and `--c`; CSS does the layout.
- Reduced motion: one-screen hero, no fly-through, no idle movement. No WebGL: `public/images/lens-still.webp` stands in.
- **Skills:** `unslop` is installed in `.claude/skills/unslop`, copied unchanged from github.com/heydamir/unslop at commit 7b01aa9 (rated CAUTION, CC BY 4.0). Ayjay approved it **for design reviews only**. `taste-skill` was reviewed and left out on Ayjay's decision.
- `globals.css` tells Tailwind to skip `.claude` and `docs`; otherwise the example class names in the skill's docs end up in the site's CSS.
- The fixed header is 72px. `scroll-padding-top` on `html` keeps links and keyboard focus clear of it. Section headings sit 64px below it on desktop, 48px on phones.
- The hero prism is a thin clear plate with hairline edges (`mat.prism`, `geo.prismEdge` in `LensScene.tsx`). If the 3D scene changes, `lens-still.webp` and `opengraph-image.jpg` need recapturing too.

## Checked
Screenshots are in `docs/screenshots/`. Build, types, filters, hover, film window, focus return, email copy, links, 44px touch targets, no sideways scroll from 320 to 1920px, reduced motion, no-WebGL fallback.

**Not checked:** frame rate on real devices. The build machine has no graphics card.

## Design review (unslop, 2026-12-24)
Result: light slop, so only small fixes were made: even spacing of social links, "Write an email" lined up with the pill on phones, round "All" pill on phones. Kept because the brief asks for them: pulsing dot, springs, 600ms shine sweeps, gradients, pill buttons.
Open suggestion: "Film breakdown" under "LAST FERRY Breakdown" repeats the title.

## What to do next
1. Get the original `.mp4` files for the six films and the showreel. Originals and full encodes go in `raw/` and `dist-media/`, which git ignores.
2. Encode loops (6 s, 1280 wide, under 1.5 MB) and WebP posters into `public/videos/`, and full films for Cloudflare R2.
3. Set up R2 and Vercel.
4. Test 60fps on a real laptop and phone.
5. Do not share publicly until Watch Film and Play Reel have real films behind them.
