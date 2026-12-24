# Progress

## Project
A proof-of-work portfolio website for Ayjay (@ayjaystyle): AI filmmaking and motion graphics.

## Status (2026-12-24)
All 18 real films play on the site. Play Reel still has no showreel behind it. The site is live at https://dfq-site.vercel.app (no login needed).

## Run it
`npm install`, then `npm run dev`. Before pushing: `npm run build`.

## What was built
- **Hero** (`src/components/Hero.tsx`): rebuilt on 2026-12-24 to match Ayjay's finalized mockup (`brief/media/image2.jpg`). Drag, touch or arrow keys turn the lens. Scrolling flies through the iris into Selected Work.
  - `LensScene.tsx`: placement, animation, camera. `lensGeometry.ts`: lens parts, glass block, film strips. `lensMaterials.ts`: glass, optic, iris and floor shaders. `lensStudio.ts`: the softbox room that everything reflects.
- **Selected Work** (`Work.tsx`, `LoopVideo.tsx`, `Badge.tsx`, `FilmDialog.tsx`): five shutter blades, filters, project labels, an expandable More work grid, and a full-screen player with a Watch on X link.
- **Resources** (`Resources.tsx`): three cards on the home page, also at `/resources`.
- **Projects I've worked with** (`Brands.tsx`): draggable logo marquee above Contact, 12 brands.
- **End card** (`Contact.tsx`, `#contact`): Ayjay's chosen Concept B, "The Daylight Filmstrip Sign-Off", with the headline "Got a vision worth making?" (Ayjay's wording). A filmstrip picks the project type, which fills the email subject. Copy email, Write Brief, a tilting card with a live Kano clock and socials, and a credits bar.
- Share image: `src/app/opengraph-image.jpg`.

## Where content lives
- `src/data/projects.ts`: films. The first five are the blades; the rest go under More work. Each needs `public/videos/<slug>-loop.mp4` and `<slug>-poster.webp`.
- `src/data/brands.ts`: marquee brands, with logos in `public/logos/`.
- `src/data/site.ts`: email, socials, and `reel` for Play Reel (null for now).
- `src/data/resources.ts`: cards. **Remove or swap the 30k AI Credits Guide after Feb 20, 2027.** The layout adapts.

## Key design and tech decisions
- Next.js 16 App Router, TypeScript, Tailwind v4, React Three Fiber, drei, motion, lenis.
- The written brief wins over the mockups: no frosted video frames, no second lens, no ring in front of the glass.
- Colours are tokens in `src/app/globals.css`. Steel Grey is decoration only; small text is Olive Shade. Deep Forest is for the lens core, the end card email bar and filmstrip playhead, the header Contact pill and Play Reel (Ayjay's call).
- Fonts: Space Grotesk, Plus Jakarta Sans, JetBrains Mono. Instrument Serif is for the end card headline only.
- Springs are 320 / 24, magnet 0.28, press 0.97. Button effects follow Colorion #29, #92 and #34.
- **Hero layout is measured in the mockup's own pixels** (1280x720). `at(x, y, depth)` in `LensScene.tsx` turns a mockup pixel into a 3D position. The block's angle and size were solved from its corners in the mockup.
- The hero wordmark is Plus Jakarta Sans 600, because its J has no top bar, like the mockup.
- The page light is defined twice and must match: `.stage-light` in `globals.css` and `paintStage` in `LensScene.tsx`. The wordmark is painted into the scene too, so glass can show it.
- Metal looks right only because of where the softboxes sit. The first four `BOXES` in `lensStudio.ts` make the bands on the barrel; moving them changes the metal more than any material value.
- The glass block and front optic are custom shaders, not `MeshPhysicalMaterial`: the standard material does not trace light inside a solid, so the block looked like a flat slab. The focus ring does use the standard one (transmission 0.88, ior 1.5, thickness 0.8).
- Render resolution runs up to 2x and drops to 1.5x, then 1.25x, on slow devices.
- Blades are full 16:9 frames that are moved and clipped, never resized. JS springs `--o` and `--c`; CSS does the layout.
- A filter fills up to five blades from everything that matches, then lists the rest under More work. With the five main films alone, "Motion & 3D" would leave one blade. Portrait films are never blades. Removed at Ayjay's request on 2026-12-24: DOPE AI Challenge and 45s Weekend Cartoon.
- **Labels (Ayjay's rules):** every Cuddler.ai film is "Paid Partnership". Ayjay is no longer an AdaL Ambassador: never add that label or wording. RUSH is "Solo". askDodo is "Paid Partnership". AdaL stays in the brand marquee.
- **Full films stream from X** (`video.twimg.com`). X returns 403 when a request names another site as its source, and `<video>` has no `referrerPolicy`, so `layout.tsx` sets `referrer: "same-origin"` for the whole page. Remove that and every film breaks. X can also change this or drop a file at any time; the player then shows a message and an X link.
- Loops are 6 s and muted, 1280 wide for the five main films and 960 or less for the rest. Each poster is the first frame of its loop, so nothing jumps when it starts. X's own thumbnails were nearly black for three films.
- The marquee keeps three sets of logos, the middle one real. While a logo has keyboard focus the loop does not wrap, or the focused logo would leave the screen.
- **End card:** Concept B wins where it differs from `unslop` (uppercase mono labels, italic headline). The brand chips at the top of that mockup were left out, because the logo marquee already does that job. "Typical reply < 24h" and "Open for 2027 bookings" are Ayjay's own claims: update them when they change.
- The page fades to `--dusk`, and `.endcard` starts from the same colour, so there is no seam. Change both together.
- **The end card must look right before everything has loaded**, because #contact links land straight on it. Its font is preloaded, and in a wider backup font the headline wraps instead of reaching the card. The art loads eagerly over a CSS copy of its gradient. A small script in `layout.tsx` sets the Kano clock before React starts.
- The filmstrip is a set of radio buttons, so arrow keys work. The playhead uses Ayjay's spring curve; longer jumps use a softer one, because overshoot grows with distance and would leave the strip.
- `Colorion` and `Kinetics` effects are written from their names and Ayjay's descriptions, not from the originals.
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
Screenshots are in `docs/screenshots/`. Every film plays in the player with sound. Build, types, labels, filters, marquee drift, drag, swipe, hover and keyboard, hover, film window, focus return, email copy, links, 44px touch targets, no sideways scroll from 320 to 1920px, reduced motion, no-WebGL fallback.

**Not checked:** frame rate on real devices. The build machine has no graphics card, so the hero screenshots were taken at the full-quality setting a normal device would use. The new hero is heavier than the old one.

## Design review (unslop, 2026-12-24)
Result: light slop, so only small fixes were made: even spacing of social links, "Write an email" lined up with the pill on phones, round "All" pill on phones. Kept because the brief asks for them: pulsing dot, springs, 600ms shine sweeps, gradients, pill buttons.
Open suggestion: "Film breakdown" under "LAST FERRY Breakdown" repeats the title.

## What to do next
1. Get the showreel and set `reel` in `src/data/site.ts`. Play Reel shows a notice until then.
2. Ask Ayjay about RUSH: the film has an "adal" logo burned into the picture, also visible in its loop. A clean export would replace it.
3. Move the full films to Cloudflare R2, so they do not depend on X. Some are heavy for phones (up to 84 MB, 4K); encode 1080p versions then. Originals go in `raw/`, encodes in `dist-media/`; git ignores both.
4. Test on a real laptop and phone: hero speed first, then the marquee and the films. If the hero is slow, first lower the bounce count in `blockMaterial`, then the top render resolution.
