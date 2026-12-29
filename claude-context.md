# Claude context

One line per decision: what we decided, and why. Newest at the bottom. Updated at the end of every finished task.

## Foundations
- Custom build script with only sharp, marked and gray-matter: few moving parts, nothing to break, easy to keep for years.
- Content lives in content/ and media/, the site is generated into dist/: the owner edits plain files and never touches the output.
- dist/ is committed and Cloudflare publishes it as-is (it does not build): what was checked on this computer is exactly what goes live.
- Builds are repeatable, byte for byte: the same input always gives the same site, so any change shows up clearly.
- No JavaScript except src/video.js, and the site works with it off: fast, private, nothing to maintain.
- Six colours, one spacing scale, no rounded corners: keeps every page consistent without design decisions each time.
- All error messages in plain English: the owner is not a developer.

## Hosting and speed
- Never use a _redirects file: a catch-all one blocked every deployment for days with a loop error.
- Wrong addresses go to the 404 page through not_found_handling in wrangler.jsonc: the safe way that works with this host.
- _headers rules must never overlap: Cloudflare merges overlapping values into broken ones.
- Every file address carries a fingerprint (?v=...): files can be cached for a year and still update the moment they change.
- Videos stay under 25 MB (warning at 23 MB): one bigger file makes Cloudflare reject the whole deployment.
- Videos are compressed only if they stay at least 99% visually identical: the owner's rule, smaller files start sooner.
- Originals are never edited; backups live in D:\Personal Brand\media-originals: compression is always undoable.
- Cloudflare loads whole video files rather than parts: accepted, so smaller files matter more.
- Images are served as WebP only: decided by the owner, small and widely supported.
- Link previews are made from the page's own picture, padded with its most common edge colour: avoids streaky edges.

## Layout and design
- Text column is 42rem wide, about 75% of the column: the narrower 30rem looked like a cheap workaround.
- A thin red line sits on the inside right edge beside text blocks, padded from other elements: balances the composition.
- The animated signature replaces the name visually, the real heading stays underneath, and it holds still for reduced motion: looks good without hurting access.
- Vertical films are centred; film sizes come from the video file itself: no manual sizing, no layout jumps.
- A divider above previous/next links only appears when there are links: an empty divider left a blank strip.
- Notes list has a fixed date column: a long summary pushed a title out of line.
- Notes stay plain sentences, no mono label rows (CLIENT / TOOLS): the rows looked too techy, the owner preferred plain text.

## Projects
- Projects use a tagged media list (YouTube, video file, image, links): any mix per project without new code.
- Each project can show a category line, e.g. "Documentary · Animation & Compositing": visitors see what kind of work it is first.
- Runtime is not shown anywhere: clips are excerpts, so a runtime number was misleading.
- Year can be a span, e.g. 2025–2026: some work was made over time.
- Athar copy says "video" and "series", never "film" or "episode": the owner's wording, it is not a film.
- The 3-minute YouTube cut sits under "More from the series" with no explanation text: the old "A longer look" wording read as AI slop, and the link title already says it is three minutes.
- Edits for the Feed: six Instagram links, reels named Edit 01–06, copy says old personal projects: honest and simple; owner does not want them renamed.
- Éclipse was removed: not ready to show.
- The grey line under the Work list was removed 2026-12-22: the owner found it incompetent, and a list needs no excuse. "workNote" in site.json still works if a line is ever wanted.

## Notes
- Notes can hold a video with a same-named cover image: for scene breakdowns.
- Scene breakdowns are client work and say "Client work. All rights reserved to Athar.fr.": clear about ownership.
- Titles stay neutral, e.g. "Scene Breakdown: The Day Baghdad Fell": "Taken Apart: Baghdad" felt clickbait.
- No art credit to Ahnaf Tahmid Rafid on breakdowns: the owner's call.
- "The Map" note is dated 2026-11-03, the day it was made, and says "dangerously simple composition": the owner's wording and timing.

- The Athar page links to both scene breakdowns under "Scene breakdowns", after the stills: visitors see the finished work first, then how it was made. The notes already link back.
- The Athar main video was replaced 2026-12-23 with the owner's new 33-second cut (23,594,894 bytes), not compressed or converted: the owner confirmed this file and asked for it untouched. The old 60-second one is in D:\Personal Brand\claude temp\old site video.
- A project can have one small line under its main video ("mediaNote" in projects.json), kept out of the summary: the summary is also the search description.
- The Athar video says "Client work. All rights reserved to Athar.fr.", in the small grey style the site already uses: same wording and link as the breakdown notes, clear about ownership without drawing attention.
- The build stops if a project links to a missing or draft note: a dead link would send visitors to the 404 page.

## Pages and copy
- Copy is short, plain and not self-praising: visitors are potential clients and it must not sound AI-written.
- About page: who he is, what he does, tools (After Effects, Premiere Pro, Photoshop, AI), bilingual: the long version was boring.
- Contact is just the email and a reply time: nothing else needed.
- Empty Notes page said "Nothing here for now": subtle, not cliche.

## Analytics
- Cloudflare Web Analytics only, no extra tracking scripts: enough for a portfolio and keeps the no-script rule.

## Working rules
- Never publish until the owner says "publish": the live site is public.
- Never recursively delete content/: it once deleted real content during testing.
- Explain changes briefly in plain English: long technical replies were not understood.
- Every decision and its reason is logged here in one line when a task finishes: the owner's ground rule.
- Auto-compact is set to 500k tokens (owner ran /autocompact 500000): saves usage; claude-context.md keeps decisions safe through compaction.
- Link preview for home, work, about and contact uses the owner's artwork in src/og.jpg (1200x630 JPG), falling back to the signature card if removed: a recognisable face and name stand out in chats.

## Full audit, 2026-12-22
- Athar and Edits summaries and the Athar process text were shortened, facts kept: capitals, a wall of text and filler read as sloppy.
- The process text on a project is labelled "Process", not "Notes": it sat under links to the real Notes and confused the two.
- "All work" on the homepage only shows when the Work page has more than the homepage: it led to the same two projects.
- Picture descriptions say what is really in each picture: one said Genghis Khan on a horse and there is no horse.
- Every page shares a 1200x630 JPG with its size stated: LinkedIn ignores WebP and WhatsApp is more reliable with the size.
- Homepage title says "Creative Director, Dhaka", and search engines get Person and video data: the name alone said nothing in search results.
- The YouTube script only loads on pages with a YouTube player: no page needs it now.
- The red line is left out beside a single short line: it shrank to a stray speck.
- Contact does not repeat Instagram in the footer: it was listed twice on one page.
- Pages send three standard safety headers, inside the existing page rules: overlapping rules get merged by Cloudflare.
- The build warns when the footer year is old, but never changes it: the same input must build the same site.
- npm run check (check.js) looks for broken links, missing descriptions, oversized files and broken design rules: the old checker was lost in a temporary folder.
- sharp stays on 0.33.5 despite a security notice: it only opens the owner's own pictures, and the newer version could change every image.

## DRMC Math Club project, 2026-12-29
- DRMC Math Club sits second, after Athar and before Edits for the Feed, as a normal row: the owner rates it above the edits but does not want it to compete with Athar.
- The page is split into parts (Brand guide, Summit, Fibonacci 3.0, The launch): brands should see one identity carried through several kinds of work.
- The owner designed both the cover and the inside of Fibonacci 3.0: confirmed by the owner and by the marks on the magazine's credits page.
- Projects can use "section" headings, "row" (two or three pictures side by side) and "colour": true (never grey): this project covers several kinds of work and its colours are the work.
- Page 5 of the brand guide (a still that looks like Tony Stark), other companies' adverts, and students' names and faces are left out: they belong to others or are private.
- The AB Group advert appears once, small but whole, with one line under it: the owner made it and wants the full advert visible.
- The five pasted magazine spreads were replaced by the three mountains (day, sunset, night) and a collage of cropped artwork on a dark band: the owner wanted a creative layout, not pasted pages.
- Projects can use "mosaic" (a collage), "facts" (large numbers) and "dark": true on a section: the collage and band needed them, and they work without JavaScript.
- Magazine pictures combine the print file's sharpness with the reading copy's colours: the print file alone is set for ink and looks dull on screens.
- The page says "For", not "Client", and never says volunteer: it was voluntary work, and the owner wants it to read as neither charity nor a paid job ("clientLabel" sets the word).
- The built site.css has no indents or blank lines: it saves about 1 KB on every page and keeps this page under the 30 KB limit.
- Artwork showing drmcmathclub.com is left out and the site is not linked: on 2026-12-29 that address redirected to nagad-88-bd.click.
- Originals live in D:\Personal Brand\media-originals\DRMC MATH CLUB, not in media/: the promo is 119 MB and GitHub refuses files over 100 MB.
- Web copies of the three videos match the originals about 98%, not 99%: film grain is lost, and the promo has to stay under 25 MB.
- The DRMC intro is the owner's own account (first magazine, learned consistency and campaign direction), and each section text is one plain line: the owner called the earlier wording sloppy.
- The camera tile was dropped from the magazine collage and the rest line up on one grid: its black film edges vanished into the dark band and made the last row look broken.
- Videos on the live site go through video-worker.mjs on Cloudflare: its plain hosting always sends a video whole, so nobody could skip or rewind, and Safari may not play it at all.
- That helper is not JavaScript on the page: visitors never download it, and the site still works with JavaScript off. It handles only videos, so a fault there cannot break pages.
