# Progress

## Project
A proof-of-work portfolio website for Ayjay (@ayjaystyle): AI filmmaking and motion graphics.

## Status (2026-12-24)
The full site layout is built and working with stand-in artwork. It is waiting for the real films. A test version is live at https://dfq-site.vercel.app (no login needed).

## Run it
`npm install`, then `npm run dev`. Before pushing: `npm run build`.

## What was built
- **Hero** (`src/components/Hero.tsx`): rebuilt on 2026-12-24 to match Ayjay's finalized mockup (`brief/media/image2.jpg`). Drag, touch or arrow keys turn the lens. Scrolling flies through the iris into Selected Work.
  - `LensScene.tsx`: placement, animation, camera. `lensGeometry.ts`: lens parts, glass block, film strips. `lensMaterials.ts`: glass, optic, iris and floor shaders. `lensStudio.ts`: the softbox room that everything reflects.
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
- Colours are tokens in `src/app/globals.css`. Steel Grey is decoration only; small text is Olive Shade. Deep Forest is for the lens core, the contact card, the header Contact pill and Play Reel (Ayjay's call).
- Fonts: Space Grotesk, Plus Jakarta Sans, JetBrains Mono. No serifs.
- Springs are 320 / 24, magnet 0.28, press 0.97. Button effects follow Colorion #29, #92 and #34.
- **Hero layout is measured in the mockup's own pixels** (1280x720). `at(x, y, depth)` in `LensScene.tsx` turns a mockup pixel into a 3D position. The block's angle and size were solved from its corners in the mockup.
- The hero wordmark is Plus Jakarta Sans 600, because its J has no top bar, like the mockup.
- The page light is defined twice and must match: `.stage-light` in `globals.css` and `paintStage` in `LensScene.tsx`. The wordmark is painted into the scene too, so glass can show it.
- Metal looks right only because of where the softboxes sit. The first four `BOXES` in `lensStudio.ts` make the bands on the barrel; moving them changes the metal more than any material value.
- The glass block and front optic are custom shaders, not `MeshPhysicalMaterial`: the standard material does not trace light inside a solid, so the block looked like a flat slab. The focus ring does use the standard one (transmission 0.88, ior 1.5, thickness 0.8).
- Render resolution runs up to 2x and drops to 1.5x, then 1.25x, on slow devices.
- Blades are full 16:9 frames that are moved and clipped, never resized. JS springs `--o` and `--c`; CSS does the layout.
- Reduced motion: one-screen hero, no fly-through, no idle movement. No WebGL: `public/images/lens-still.webp` stands in.
- **Skills:** `unslop` is installed in `.claude/skills/unslop`, copied unchanged from github.com/heydamir/unslop at commit 7b01aa9 (rated CAUTION, CC BY 4.0). Ayjay approved it **for design reviews only**. `taste-skill` was reviewed and left out on Ayjay's decision.
- `globals.css` tells Tailwind to skip `.claude` and `docs`; otherwise the example class names in the skill's docs end up in the site's CSS.
- The fixed header is 72px. `scroll-padding-top` on `html` keeps links and keyboard focus clear of it. Section headings sit 64px below it on desktop, 48px on phones.
- If the 3D scene changes, recapture `public/images/lens-still.webp` (shown when 3D is unavailable) and `src/app/opengraph-image.jpg`. For the still: capture the canvas on a white page and a black page at 1600x900, wait for the canvas to fade in, then alpha = 1 - mean(white - black).
- `next dev` writes an `AGENTS.md` by itself. It is not part of the project.

## Hosting
- Vercel redeploys on every push. `claude/beautiful-clarke-r8supk` is the only branch, so Vercel treats it as production and every push goes straight to https://dfq-site.vercel.app.
- When a `main` branch exists, change the production branch in the Vercel project settings, or work in progress will keep going live.
- Other `dfq-site-...vercel.app` addresses ask for a Vercel login. Share only the short one.

## Checked
Screenshots are in `docs/screenshots/`. Build, types, filters, hover, film window, focus return, email copy, links, 44px touch targets, no sideways scroll from 320 to 1920px, reduced motion, no-WebGL fallback.

**Not checked:** frame rate on real devices. The build machine has no graphics card, so the hero screenshots were taken at the full-quality setting a normal device would use. The new hero is heavier than the old one.

## Design review (unslop, 2026-12-24)
Result: light slop, so only small fixes were made: even spacing of social links, "Write an email" lined up with the pill on phones, round "All" pill on phones. Kept because the brief asks for them: pulsing dot, springs, 600ms shine sweeps, gradients, pill buttons.
Open suggestion: "Film breakdown" under "LAST FERRY Breakdown" repeats the title.

## What to do next
1. Get the original `.mp4` files for the six films and the showreel. Originals and full encodes go in `raw/` and `dist-media/`, which git ignores.
2. Encode loops (6 s, 1280 wide, under 1.5 MB) and WebP posters into `public/videos/`, and full films for Cloudflare R2.
3. Set up R2. Vercel is done: project `dfq-site` in the `ayjay` account, linked to GitHub.
4. Test the hero on a real laptop and phone. If it is slow, first lower the bounce count in `blockMaterial`, then the top render resolution.
5. Do not share publicly until Watch Film and Play Reel have real films behind them.
