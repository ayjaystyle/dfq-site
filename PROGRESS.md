# Progress

## Project
A proof-of-work portfolio website for Ayjay (@ayjaystyle): AI filmmaking and motion graphics.

## Status (2026-12-25)
Version 3, "Fluid Domain", is live at https://dfq-site.vercel.app (no login needed). All 18 films play.

## Run it
`npm install`, then `npm run dev`. Before pushing: `npm run build`.

## The page, in order
1. **Hero** (`Hero.tsx`, `Seam.tsx`, `Roles.tsx`): light side with the name, role switcher and three links; Deep Forest domain with the character. The seam between them bends like liquid under a mouse or finger. Built to Ayjay's mockup (1440x900).
2. **About** (`About.tsx`), 3. **What I do** (`Services.tsx`), 4. **Projects I've worked with** (`Brands.tsx`, draggable marquee, 12 brands), 5. **The numbers** (`Numbers.tsx`).
6. **Selected work** (`Work.tsx`, `LoopVideo.tsx`, `Badge.tsx`, `FilmDialog.tsx`): two tabs. Videos: five shutter blades, filters, More work, full-screen player. Guides & Carousels (`Guides.tsx`): three guides and the four December 2026 creator programs. `/#resources` opens the second tab; `/resources` is the same content on its own page.
7. **How brands work with me** (`Partner.tsx`).
8. **End card** (`Contact.tsx`): Concept B, "The Daylight Filmstrip Sign-Off", headline "Got a vision worth making?". A filmstrip picks the project type, which fills the email subject. Copy email, Let's talk, live Kano clock.

## Where content lives
- `src/data/projects.ts`: films. The first five are the blades; the rest go under More work. Each needs `public/videos/<slug>-loop.mp4` and `<slug>-poster.webp`.
- `src/data/brands.ts`: marquee brands, with logos in `public/logos/`.
- `src/data/site.ts`: email and the three contact links.
- `src/data/resources.ts`: guides and creator programs. **Remove or swap the 30k AI Credits Guide after Feb 20, 2027.** The layout adapts.
- The numbers 18, 12 and 4 are counted from these files. "4K" is typed in `Numbers.tsx`.

## Ayjay's rules
- Contact is **only X, Telegram and Email**. No Instagram anywhere.
- No floating camera. "let's talk" stays at the top right, never bottom right.
- **Labels (Ayjay's rules):** every Cuddler.ai film is "Paid Partnership". Ayjay is no longer an AdaL Ambassador: never add that label or wording. RUSH is "Solo". askDodo is "Paid Partnership". AdaL stays in the brand marquee.
- Removed for good: DOPE AI Challenge and the solo cartoon animation.

## Key design and tech decisions
- Next.js 16 App Router, TypeScript, Tailwind v4, motion. **No three.js or WebGL** since version 3. The old lens hero is kept in `archive/lens-hero/`, older parts in `archive/v2/`; nothing builds from `archive/`.
- Colours are tokens in `src/app/globals.css`. Fonts: Bricolage Grotesque (name and titles), Instrument Serif italic (roles, end headline), Plus Jakarta Sans (text), JetBrains Mono (small details).
- **The seam** (`src/lib/seam.ts` is the shape, `src/lib/liquid.ts` the physics): 88 points on a stretched skin. The pointer holds a round bubble of its own side; pushed too far, the skin slips past and springs back. Constants at the top of `liquid.ts`: HOME (how firmly it returns), SKIN (ripple speed), DRAG (how soon it rests). The server draws the same curve, so nothing jumps when the script starts.
- The domain fills the whole hero and the light side is drawn over it, so no masks are needed. The glow is a stack of wide faint strokes, not a blur filter, which would be redrawn every frame.
- Two layouts, both in the HTML, switched in CSS: wide (from 1000px and not taller than wide) and tall. The same media query is written in `Hero.tsx`; change both.
- Hero sizes are mockup pixels times `--u`.
- The opening sweep (0.9 s) and the role timer are CSS, so they start with the first paint. The next role comes on `animationiteration`.
- The round full stop after titles is drawn (`.hero-dot`), because the font's own is square.
- **New words in the header or hero**: add them to `scripts/first-screen-fonts.py` and run it. It builds those letters into the page.
- Character art: `ayjay-domain` (cut out, enlarged, rim light painted in), `ayjay-figure` (About), `ayjay-portrait` (header and hero).
- Springs are 320 / 24, magnet 0.28, press 0.97.
- Blades are full 16:9 frames that are moved and clipped, never resized. JS springs `--o` and `--c`; CSS does the layout.
- A filter fills up to five blades from everything that matches, then lists the rest under More work. With the five main films alone, "Motion & 3D" would leave one blade. Portrait films are never blades. Removed at Ayjay's request on 2026-12-24: DOPE AI Challenge and 45s Weekend Cartoon.
- **Full films stream from X** (`video.twimg.com`). X returns 403 when a request names another site as its source, and `<video>` has no `referrerPolicy`, so `layout.tsx` sets `referrer: "same-origin"` for the whole page. Remove that and every film breaks. X can also change this or drop a file at any time; the player then shows a message and an X link.
- Loops are 6 s and muted, 1280 wide for the five main films and 960 or less for the rest. Each poster is the first frame of its loop, so nothing jumps when it starts. X's own thumbnails were nearly black for three films.
- The marquee keeps three sets of logos, the middle one real. While a logo has keyboard focus the loop does not wrap, or the focused logo would leave the screen.
- **End card:** Concept B wins where it differs from `unslop` (uppercase mono labels, italic headline). The brand chips at the top of that mockup were left out, because the logo marquee already does that job. "Typical reply < 24h" and "Open for 2027 bookings" are Ayjay's own claims: update them when they change.
- The page fades to `--dusk`, and `.endcard` starts from the same colour, so there is no seam. Change both together.
- **The end card must look right before everything has loaded**, because #contact links land straight on it. In a wider backup font the headline wraps instead of reaching the card. The art loads eagerly over a CSS copy of its gradient. A small script in `layout.tsx` sets the Kano clock before React starts.
- The filmstrip is a set of radio buttons, so arrow keys work. The playhead uses Ayjay's spring curve; longer jumps use a softer one, because overshoot grows with distance and would leave the strip.
- `Colorion` and `Kinetics` effects are written from their names and Ayjay's descriptions, not from the originals.
- **Skills:** `unslop` is installed in `.claude/skills/unslop`, copied unchanged from github.com/heydamir/unslop at commit 7b01aa9 (rated CAUTION, CC BY 4.0). Ayjay approved it **for design reviews only**. `taste-skill` was reviewed and left out on Ayjay's decision.
- `next dev` writes an `AGENTS.md` by itself. It is not part of the project.
- Tailwind skips `.claude`, `docs` and `archive`; otherwise words in them end up in the site's CSS.
- The fixed header is 72px (taller over the hero). `scroll-padding-top` on `html` keeps links and keyboard focus clear of it.
- Reduced motion: no opening sweep, still seam, no idle movement. Without scripts the hero is complete, only still.

## Speed
Rules that keep it fast:
- First paint needs no script. The CSS (`experimental.inlineCss`) and the first letters are built into the page.
- The seam asks for frames only while something moves: 0 a second at rest, off screen or in a hidden tab. The marquee runs only in view.
- Scrolling is the browser's own. Frosted panels blur only from 768px up.
- `motion/react-m` with `domMin`: write `m.div`, never `motion.div` (`strict` throws an error).
- Preview loops: `preload="none"`, poster one screen ahead, play only in view, paused under a film. Full films load on click only.

| Local production build | Version 1 | Version 2 (lens) | Version 3 |
|---|---|---|---|
| First paint, desktop (10 Mbps) | 280 ms | 172 ms | 132 ms |
| First paint, phone (1.6 Mbps, 4x slower CPU) | 1,056 ms | 424 ms | 380 ms |
| JavaScript | 476 KB | 414 KB | 209 KB |
| Frame time while bending the seam / scrolling | - | - | 16.7 ms (60 a second) |

## Hosting
- Vercel redeploys on every push. `claude/beautiful-clarke-r8supk` is the only branch, so Vercel treats it as production and every push goes straight to https://dfq-site.vercel.app.
- When a `main` branch exists, change the production branch in the Vercel project settings, or work in progress will keep going live.
- Many automated page loads at once make Vercel answer some files with a 403 challenge. Run browser tests against the live site one at a time.
- Other `dfq-site-...vercel.app` addresses ask for a Vercel login. Share only the short one.

## Checked
Screenshots are in `docs/screenshots/`. Build, types, all 18 films, labels, filters, tabs, marquee (drift, drag, keyboard), header links, seam with mouse and touch, reduced motion, no scripts, email copy, clock, 44px touch targets and no sideways scroll on 13 screen sizes from 320px to 2560px.

**Not checked:** real phones and laptops, Safari and Firefox. The build machine has no graphics card.

## What to do next
1. Ayjay to confirm the new texts in About, What I do and How brands work with me; they were written for this version.
2. Ask before deleting `archive/`, `public/images/ayjay-pfp.png` and `public/images/ayjay-cutout.webp`: nothing uses them.
3. RUSH: the film has an "adal" logo burned into the picture, also visible in its loop. A clean export would replace it.
4. When Ayjay has posts about the four creator programs, link each card in `resources.ts` to its post instead of the X profile.
5. Move the full films to Cloudflare R2, so they do not depend on X. Some are heavy for phones (up to 84 MB, 4K); encode 1080p versions then. Originals go in `raw/`, encodes in `dist-media/`; git ignores both.
6. Try it on a real phone and in Safari.
