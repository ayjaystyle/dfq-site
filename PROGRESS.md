# Progress

## Project
A proof-of-work portfolio website for Ayjay (@ayjaystyle): AI filmmaking and motion graphics.

## Status
Brief received and the Step 0 pre-flight check is done. No site code exists yet. The brief says to pause here until the missing items below are supplied or approved.

## What was built
- `CLAUDE.md`: standing rules for every session
- `PROGRESS.md`: this file

The brief (a Word document with 4 mockups and the avatar) is not in this repo, because the repo is public. A new session needs it attached again.

## Key design and tech decisions (from the brief)
- One page: 3D lens hero, Selected Work, Resources, Contact footer.
- Hero: interactive 3D cinema lens over a large `AYJAY` wordmark, no sales copy, nothing in front of the glass, two faint film strips, Play Reel button.
- Selected Work: 5 vertical shutter blades that open to 16:9 loops, one-line info strip below, filter pills above. No frosted frames, no card grid.
- Resources: 3 cards. No second 3D lens here.
- Footer: deep forest card, headline `Start a project`, tap-to-copy email.
- Colours: `#FCFFF4` `#AEE6C8` `#D4F2DD` `#D6CDB9` `#E6DEE8` `#ACADAF` `#153817` `#0D250F` `#081609` `#373629`. Light-first.
- Fonts: Space Grotesk, Plus Jakarta Sans, JetBrains Mono. No serifs.
- Motion: spring stiffness 320, damping 24; press scale 0.97; reduced-motion fallbacks.
- Stack: Next.js App Router, TypeScript, Tailwind CSS v4, React Three Fiber, drei, motion, lenis.
- Hosting: Vercel, with full-length films on Cloudflare R2.
- Where a mockup and the written brief disagree, the written brief wins.

## Step 0 results (2026-12-23)
- Ready: Node 22, ffmpeg (H.264, AAC, WebP), all npm packages in the stack, Google Fonts.
- Installable, not installed: `yt-dlp`.
- Missing: the `unslop`, `taste-skill` and `ui-ux-pro-max` skills.
- Network: the colorion.co references, both deed.page guides and vercel.com are allowed. `x.com`, `video.twimg.com` and `ui-skills.com` are blocked.

## What to do next
1. Get the film files (or X post links), the showreel, and the X link for the Pipeline Skill.
2. Decide on the three design skills: review and install, or go without.
3. Scaffold the site and build the hero first.
