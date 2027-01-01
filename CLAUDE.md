# rmk.systems — notes for Claude

Bonnie's portfolio. Vite + React, deployed by pushing `main` (live in about a
minute). Projects are data in `src/data/projects.ts` (Bounce Cal stills use invented sample data only, never her real plan; Tripwire is a short public entry with no mechanism, demo or results, and its `?key=` link never goes on the site), in three index groups shown in this order: complex interfaces, accessibility, creative work (`group`, labels in `projectGroups`; set for USDS, 2026-11); live demos are static
pages in `public/demos/`. The site is one page at a time (`src/components/Floor`,
timings in `src/content/floor.ts`): Home, one sheet per project (`ProjectSheet`),
and About. Under them all are the rabbit holes, which are the view from above. A new project needs
an entry in `projects.ts` and a case in `src/content/cases.ts` (its picture there also swirls in its hole; holes place themselves). Anything with a live site gets it in `links`
(shown as buttons right under the title; the first is the main one, in amber).

Push `main` by itself first, then any working branch: pushed together, Vercel can build
the commit only as a preview and leave the live site on the old one (2026-12-30). Check the
live site after every push.

`dist/` is build output and every build wipes it: never keep source files
there. Bonnie's working files go in `caps/<project>/` (git-ignored) or the
project's own folder; design briefs and references go in `docs/`. A project's `stills` can include videos (`video`: a Stream iframe
src, with `src` as its thumbnail); they play in the gallery with a sound
toggle. A still can also be a `clip` (a silent mp4 hosted here, with a pause
control; bareMETAL's customizer). bareMETAL pictures: check every equation
against the real plate before publishing (AI renders garble them).

**The plain version** (`src/content/plain.ts`, 2026-12-29): the build writes the site as
plain HTML into `index.html`, for AI tools, search engines and anyone without JavaScript.
The project list comes from `projects.ts` by itself; the short intro and About lines are
in that file, so change them when Home or About changes. It uses the same person ID as
**Cirkitree** (cirkitree.xyz, repo `bonnieDev/CIRKITREE.XYZ`), Bonnie's own wiki-style index
for search results. The words-to-keep-off rules apply here too.
Since 2026-12-30 it carries each project's whole brief (role, tools, problem, how it
works, where it stands, editions, and every picture's alt text), and the build also
writes the same words as Markdown to `/llms.txt`. `public/robots.txt` blocks AI-training
crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot…; Bonnie, 2026-12-30) and welcomes
search and AI reading tools; `public/sitemap.xml` lists Home, /walls/, llms.txt, the live demos and the PDFs
(add a new demo page there). Never describe the rabbit or the hex Easter egg in either.
Each demo page has a meta description (its project's tagline) and a canonical link;
`skull-live.html` is a built copy from Otherly, so add them back if it's recopied.
ChatGPT's "Forbidden. Calls to this URL are not allowed" is its own browsing limit, not
the site: every crawler gets 200 (checked 2026-12-30).

## Active feature: the floor and the rabbit holes
Read docs/FLOOR-CAMERA.md before touching the homepage, project pages, routing, or global styles.
Keep its Decision log current (see "Staying in the loop").

`public/demos/skull-live/` is a built copy of SNBN Presents: Skull from
`~/Documents/_Otherly/snbn` (run `npx vite build` there, copy `dist/snbn.js`,
`dist/snbn.css` and the art it needs). The real one is on otherly.shop, which
Shopify won't let other sites embed.

`public/demos/snbn-live.html` is SNBN itself (project `snbn`, 2026-12-29), run
by the **same bundle** as Skull's stage: it loads `skull-live/snbn.js`,
`snbn.css` and the shared character art, plus its own art, music and voices in
`public/demos/snbn-live/`. After copying a new build, check both demos; a new
recorded line also needs its file in `snbn-live/voice/` and its name in the list
in the page. When it opens it reads the products off otherly.shop/pages/snbn
(Shopify allows it), so the line-up, prices and stock are the store's own and
never saved here; if the store doesn't answer in 5 seconds it uses the bundle's
demo catalog, which has no prices. The cart is pretend either way and says so.
It shows every vendor as Otherly and skips a product whose text names a supplier. The show waits, paused, behind a start card, and sound only comes on
from Start with sound or its own Sound button (on the store, any first click
starts it).

`public/demos/bunny-anarcade/` is a copy of the Bunny Anarcade from
`~/Documents/_bunnyanarchy/game` (`game.bundle.js`, `game.css`, and
`launcher.js` with the bundle path changed to `bunny-anarcade/`). After
changing the game there, run `npm run build` in that folder and copy the
three files again. The page around it is `public/demos/bunny-anarcade.html`.

`public/walls/` is **rmk.systems/walls/** (2026-12-29): bareMETAL on brushed
aluminum, for interior designers and hotels. One static page, linked from
bareMETAL's "For interiors" button, with the tear sheets as a PDF. Prices and
variant links are written in by hand (Shopify won't let the page read them), so
when a price changes in the store, change it here and in the PDF: 12 × 16
$76.38, 18 × 24 $110.24, 28 × 40 $194.69, checked 2026-12-29. In the store,
"Design Option 1" is black and "Design Option 2" is brushed silver. The rooms
are 3D renderings and the page says so. No custom work is offered.

### Kinedic Bloom hosting

rmk.systems is where all of Bonnie's sites load Kinedic Bloom from, because the
Bloom repo (`~/Documents/_portfolio/kinedic-bloom`) is private and jsDelivr
can't reach it.

- `public/bloom/vX.Y.Z/`: one folder per tagged release, with
  `kinedic-bloom.js`, `kinedic-bloom.css`, and the release's `LICENSE`,
  `NOTICE` and `USE-POLICY.md` (GPL versions must ship with their license).
  Sites load `https://rmk.systems/bloom/vX.Y.Z/kinedic-bloom.{js,css}`.
- **New release:** tag it in the Bloom repo, then make a new folder with
  `git -C ../kinedic-bloom show vX.Y.Z:src/kinedic-bloom.js > public/bloom/vX.Y.Z/kinedic-bloom.js`
  (same for the CSS and the three text files), commit, push `main`.
- **Never change a published version folder.** Other sites rely on it staying
  the same; a fix is a new version.
- Versions from v0.8 on may have a different license (see the Bloom repo).
  Copy whatever LICENSE that tag has.
- The Bloom demo page (`public/demos/kinedic-bloom.html`) loads
  `../bloom/vX.Y.Z/`. Move it to each new version after testing it.

---

## The mark

The mark is **Jagged Rabbit's head** (`src/components/HeadMark`, 2026-12-29): Bonnie's
own drawing cut at the neck, black on pale steel, with the lightning in the ears lit
cyan (`--rmk-go`). Bonnie: lettering isn't a mark. **Never red, yellow or amber with the
rabbit**; those are nature's warning, and any color it takes is "go", the cool side. So the
whole header is cool: cyan edge, cyan hover, cyan dot. The mark's one home is the header
bar, on every page (`/walls/` has its own copy in `public/walls/index.html`), in a slab
flush with the corner and cut on the tabs' angle. It holds still; tapping it on Home blinks
it once (never under reduced motion). Never hide it, put a second one on the page or set
anything beside it (Bonnie, 2026-12-29). `HEAD_PATH` in `src/components/Rabbit/art.ts` is the trace.

**The browser tab** is one ear's lightning bolt, cyan on black (`favicon.svg`,
`favicon-32.png`; Bonnie's idea). The home-screen icon (`apple-touch-icon.png`) and the
link preview (`og-rabbit.jpg`) use the head. Change one, change all.

RMK is still the web address, and its story is on About. Since the mark no longer spells
anything, Home says **Bonnie Caroline Remeika** above the headline; keep it there. The two
lettered marks, Sliced (`SlicedMark`) and small-dot (`GenerativeRMKLogo`), are kept, unused.

**The name** (`src/components/NameOrigin`, on About, 2026-12-29): MKRMKMKR opens
into MAKE REMAKE MAKER as you scroll, the vowels sliding in amber, beside the
story Bonnie's dad told. It moves only with the scroll; under reduced motion it
is already open; screen readers get it as the section's heading.
Older family history stays off the site unless Bonnie asks.

**The briefcase** (`src/components/Briefcase`, 2026-12-30; Bonnie's original plan for the site): a
briefcase with a lightning bolt at the right end of every header, for anyone hiring who has no
time. It opens the résumé, the mini portfolio and LinkedIn. Cool colors, because it's in the
header; never beside the mark. Esc or a press elsewhere closes it, and Jagged Rabbit waits while it's
open. The portfolio is `public/bonnie-remeika-portfolio.pdf`, made from `projects.ts`: after changing a
project that's in it, run `node scripts/portfolio-pdf.mjs` (the projects and pictures are listed
at the top of that file). If either PDF's page count changes, change it in the panel too.
Print it with a current Chrome (Playwright's `channel: 'chrome'`): an older bundled Chromium
(Skia m130) stores the photos uncompressed and the file grows from about 1.5 MB to 9.6 MB.

**The claim** (2026-12-30): Bonnie claims Jagged Rabbit and the Jagged Rabbit Protocol. The notice is in the
footer and in `COPYRIGHT.md`; keep both. The Kinedic Drop is claimed there too, as its own work, not part of the theme. Don't write "registered" or ® anywhere until it is.

## Words to keep off the site

Never the **"never go full ___"** pattern, in any form: it's a borrowed catchphrase (Tropic Thunder), not Bonnie's (2027-01-01). In general, when her copy leans on a catchphrase that sounds borrowed, ask where it came from.

Never say **tremor** (or shaky hands, wobbly fingers, hand shaking) anywhere on the
site, in copy, demos or alt text: Bonnie doesn't want to give anyone the idea
(2026-11-11). Say what the work does for people in general terms instead.
Never name **GSK** either; that's résumé-only.

## Analytics tagging

Google Analytics 4 only (tag `G-6Q2H4H5S3L`, in `index.html`). Microsoft
Clarity was removed on purpose (2026-10-02). Don't re-add it or any other tracker
without asking.

### Rules

- **All events go through `track()` in `src/analytics.ts`.** Don't call
  `window.gtag` from components. `track()` is a no-op when the tag is blocked,
  so the site never breaks because of analytics.
- **Demos** (`public/demos/*.html`) report through a small `rmkTrack()`
  function at the bottom of each page. It calls the parent page's `gtag`
  (same origin) and adds a `demo` parameter. It does nothing when the
  demo is opened on its own. Copy that pattern for new demos.
- **Naming:** `snake_case`, `noun_verb` (`project_open`, `song_play`).
  Event names ≤ 40 characters; parameter values ≤ 100.
- **No personal data in events.** Never send emails, typed text, or
  anything a visitor enters. The decoder reports *that* someone typed a
  message (`type_message`), never what they typed.
- **Report intent, not noise.** Fire once per meaningful action (sections
  report the first time they're reached; demo actions report once per
  visit). A muted autoplay loop isn't watching, so `video_progress` only
  counts once the sound is on.
- **New parameters must be registered** in GA (Admin → Custom definitions →
  custom dimension, event scope), or they won't appear in reports. Tell
  Bonnie the parameter name when you add one.
- **Testing:** block `*googletagmanager.com*` and `*google-analytics.com*`
  in the test browser so test visits don't pollute real data, then read
  `window.dataLayer`. Real-time checks go through GA → Reports → Realtime.

### Event catalog

| Event | Parameters | Fires when |
|---|---|---|
| `ui_click` | `part`, `section`, `control` | Any click on a link, button or image, named by where and what ("Kitty & Pip: Next: Cher Bomba"). A project's sheet is named by its title; the rabbit holes and their controls are "Floor". Labels skip decorative and screen-reader-only text |
| `ui_click` on `/walls/` | `part` (`Walls`), `section` (the piece, or `Page`), `control` | Buy buttons ("Buy black 28 × 40 in"), Shop the series, Tear sheets |
| `section_view` | `section`, `order` | A place is first reached: a sheet lands (hero for Home, each project id, about), or Home's index / About's record scrolls into view on the sheet in focus |
| `page_exit` | `last_section`, `sections_seen`, `seconds_on_page` | Tab hidden or page closed (sent as beacon; can repeat if they return) |
| `project_open` | `project`, `position`, `group` (Complex interfaces / Accessibility / Creative work) | A project's sheet is landed on (Go on its case, Next, from above, back/forward, or a deep link) |
| `rabbit_grab` | `project` | Jagged Rabbit dragged the visitor into a project (they didn't choose it, so no `project_open`) |
| `view_from_above` | `from` (sheet id) | The rabbit holes are opened (masthead button or Esc); not when Jagged Rabbit drops the floor |
| `nav_click` | `section` | Masthead navigation |
| `resume_open` | `from` (`briefcase`, or none for the link on About) | Résumé link |
| `portfolio_open` | `from` (`briefcase`) | Mini portfolio PDF |
| `contact_click` | `from` (briefcase / manifest / record / footer / deals room / walls / `project: <id>` for a project's LinkedIn button, e.g. Tripwire's case-study request, Flyli's licensing) | Any "contact me on LinkedIn" link. No phone on the site |
| `email_click` | `from` (`about facts`) | Bonnie's email link (`src/components/EmailLink`, 2026-12-30). The address is put together in the browser so harvesters can't read it: never write it whole in HTML, `plain.ts`, llms.txt or JSON-LD, and never send it in an event |
| `video_sound_on` | `video` | Sound toggled on |
| `video_progress` | `video`, `percent` (25/50/75/100) | Watched with sound to that point |
| `song_play` / `song_complete` | `demo`, `song_title` | Listening Room; Color Dance (a visitor's own song is always `own song`, never its name) |
| `demo_interact` | `demo`, `action` | Decoder: `ring_drag`, `ring_keys`, `ring_buttons`, `type_message`, `race`. Kinedic drop: `replay`. Skull live (`skull-live.html`): `start`, `start_muted`, `song_pick`, `pause`, `resume`, `camera`, `shop`, `finish`, `section_<name>`. Bunny Anarcade (`bunny-anarcade.html`): `start`, `play_again`, `exit`, `shop`, `game_over` (never the score). Color Dance (`color-dance.html`): `start` (Turn on sound or Dance), `stop` (Cancel or Stop), `pick_color`, `pick_blue`, `palette`, `own_song` (never the file name). Flyli (`flyli.html`): `move_light`, `pick_theme`, `play_motion`. Velvet Risograph (`velvet-risograph.html`): `registration`, `grain`, `pick_plate`, `print`. SNBN (`snbn-live.html`): `start`, `start_muted`, `sound_on`, `pause`, `resume`, `camera`, `open_product`, `add_to_cart` (never which product). Edition maker (on Flyli's page, `edition-maker`): `name`, `count`, `price`, `preset`, `auction` (never what was typed). Kinedic Bloom: none (the “Shaky hands?” button was removed 2026-11-11). Nothing Bloom notices about a visitor is ever sent (Use Policy) |

Registered custom dimensions (Bonnie to confirm in GA): `part`, `control`, `section`, `project`, `group`,
`video`, `percent`, `song_title`, `demo`, `action`, `last_section`, `from`.

Outbound links and PDF downloads are recorded automatically by GA's enhanced
measurement. Don't duplicate them.

One visitor's whole path, in order, is in GA → **Explore → User explorer**.

---

## Accessibility (WCAG 2.2 AA)

Target WCAG 2.2 AA. Check every change against these. Bonnie's background is
regulated, compliance-bound product work: treat an accessibility regression
as a bug, not a polish note.

### What the site already does, so keep it

- **Skip link** to `#main`; `<html lang="en">`.
- **Reduced motion:** every animation has a `prefers-reduced-motion`
  fallback (logo, the Kinedic drop and ripple). The floor never drops:
  a 240ms cross-fade lands on the sheet, and the rabbit holes hold still. New motion must ship with one, usually showing the finished state.
- **The floor:** only the sheet in focus is reachable; the rest are `inert`
  and `aria-hidden`. On arriving, the sheet's `h1` takes focus and a polite live
  region says its name. The skip link focuses the current sheet's heading.
- **Rabbit holes** (`RabbitHoles.tsx`, painted by `holes.ts`; Bonnie, 2026-12-29): the
  view from above is a steel floor of swirling holes, one per project plus About, each with its case's picture
  going down it. Every hole is a real `<button>` named by its visible name; touching or
  focusing one unwinds its picture. The floor drops out on the way in, and you fall down the one you
  choose. Esc toggles in and out, and focus starts on the project you came from.
  **Hold still** stops the swirling (2.2.2). Under reduced motion they're a still picture and it cross-fades.
  Without WebGL the holes are plain round pictures. Cool colors only on anything that isn't a project's picture.
- **Refresh always goes to Home** (Bonnie, 2026-12-29); a project's own link, opened fresh, still lands on the project.
- **Keyboard and focus:** visible `:focus-visible` outlines using
  `--rmk-focus`. Toggles use real `<button>`s with `aria-pressed` (stills,
  video sound).
- **Home's trophy case** (`src/components/TrophyCase`, set in `src/content/cases.ts`; 2026-12-29) replaced the showcase tiles and the text index: each project is one real `<button>` named by its visible plate (name and `what`) and described by its `tagline`. **The whole case goes** (Bonnie, 2026-12-29): pointing at it or reaching it by keyboard brings up a card with the `tagline` and Go, and a click or Enter anywhere on it opens the project. A finger can't point, so the first tap brings the card up (a polite status says "Tap again to go") and a second tap anywhere on it goes; a tap elsewhere puts it away. Esc puts the card away and keeps focus. A mouse left resting on a case doesn't keep Jagged Rabbit away; a tapped or keyboard-opened card (`is-open`) does. Go, Next and Back fade straight in and never show the floor (`stepTo` in `Floor.tsx`); its picture is decorative there (`alt=""`), since the project sheet carries the full description. Clicks report as `ui_click` with section `Hero` or `Index`. The readout strip in each case's corner (`02 // Playable build`, the project's own number and status) is decorative there; its dot goes cyan to amber on touch or focus. The plates are frosted glass over the project's world, so the backdrop is darkened too: the plate's small text is #d3dce7 (not the usual muted grey) to keep 4.5:1 on the brightest world (the rice paper, 5.3:1). Amber edges mean touched, focused or open; the glass never scales.
- **Worlds** (`src/components/World`, WebGL; 2026-12-29): every project lives in its own world with its own light source, set in `cases.ts` and drawn in `worlds.ts` from the pictures in Bonnie's Lightwire folder. Never use one twice; only Kitty & Pip gets the holographic sticker (`sticker.ts`), which prints in once from CMYK dots over 1.5s. Decorative, takes no input. The light follows scroll and pointer and never moves on its own; no strobe. Under reduced motion it is one still picture. A project's page has its world only in the rim, never over a demo. A new project needs an entry in `cases.ts` and a new world.
- **The logo's ticker line** (not shown on Home since 2026-12-29) reads its phrase from visually-hidden text, not an `aria-label` on the `<p>` (axe: aria-prohibited-attr, fixed 2026-11-16).
- **Text:** 12px minimum (`--rmk-meta-size`, see `src/tokens/tokens.css`).
- **Images:** every still has a descriptive `alt` in `projects.ts`, written to
  say what the image shows. Decorative canvases and glows are `aria-hidden`.
- **Frames and links:** iframes have descriptive `title`s; links that open a
  new tab say so with visually-hidden text.
- **Media:** videos autoplay **muted** and never start sound on their own.
  Sound needs a deliberate click.
- **One sound at a time:** starting sound anywhere stops the rest
  (`src/sound.ts`). A demo with sound loads `public/demos/one-sound.js`
  before its own scripts and sets `window.rmkSoundStop` to its own pause
  (Listening Room pauses; Skull's stage presses its Pause so cues stay in time).
- **Media fits the screen:** a project's frame or still is 16:10 at most as
  tall as the screen under the masthead, shown whole on a black mat.
- **Decoder demo:** the ring is a labeled slider (arrow keys, Page Up/Down,
  Home/End) with Back one / Forward one buttons, so dragging is never the
  only way (WCAG 2.1.1, 2.5.7). Labels are tied to their fields, Encode/Decode
  use `aria-pressed`, key changes from the buttons and both race results are
  announced, and its text passes contrast at 12px or larger (axe clean,
  2026-11-11).
- **Contrast:** the Flyli palette (`--lw-*` in `src/tokens/tokens.css`) is
  checked on the ground #06090f: muted #94a3b8 is 7.8:1, amber #f59e0b 9.3:1.
- **Lights** (`src/components/Lights`, 2026-12-29). **The flicker is locked:** Bonnie
  approved it as is, so don't change its look or timing. the lamp under the finger is
  decorative and takes no input; muted text under it stays about 5.8:1. Things
  dim only until they scroll into view (`data-lit`), a focused row is always at
  full brightness, and warming up is one dip, not a strobe (2.3.1). Under reduced
  motion there is no lamp and everything is lit from the start.
- **The dare** (`Dare` in `App.tsx`, 2026-12-29): Home's footer ends in a bare
  `0x44415245` (DARE), a real `<button>` that reveals `i_dare_you_to_compete`,
  said by a polite status. It is an Easter egg: keep it quiet, never explain it.
  Clicks report as `ui_click`, "Footer: 0x44415245". It runs through every
  project too: a glyph glimpsed once between pages (one soft fade, never a
  strobe, gone under reduced motion) and the same glyph with a hex character at
  the page's end, as real text so nobody has to catch the glimpse. In catalog
  order they spell the line (`src/content/glyphs.ts`). A new project needs a
  glyph, and the message has to be refitted to the new count.
- **Jagged Rabbit** (`src/components/Floor/JaggedRabbit.tsx`, his run in `RabbitRun.tsx`):
  on Home and the view from above after 18s untouched, the pages where you
  choose; never on a project or About, or while a case's description is open.
  Bonnie's story for him (2026-12-29): in the last 6 seconds of the wait **the cursor counts down and
  grows into a carrot** (`Carrot.tsx`). At full carrot he comes out and bites it, **the floor drops out**,
  and he hops across the rabbit holes with it, **the whole floor dipping where he lands** (`dip` in `holes.ts`,
  1.7s like the Kinedic Drop's ripple), and dives headfirst down one (a project you haven't seen yet).
  **The first time in a visit, the fall freezes halfway** (`Limbo.tsx`; Bonnie's idea, 2026-12-30), like someone hit pause:
  the page, the ripple, the pieces of floor and the rabbit (mid-leap, mid-glitch) all stop on the same frame and the color drains.
  Nothing may move there. It says Bonnie's copy (2026-12-31: "FUN IN ANY ACCENT!", "Don’t let your cursor carrot." (2027-01-01: her meaning, don't let your mouse turn into a carrot; briefly "Dinner is served."; it was "Never go full carrot.", out because "never go full ___" is Tropic Thunder's catchphrase: it stuck with Bonnie as the first time she heard the pattern, not as her own line), who Jagged Rabbit is) and
  **the rules of the game**. It waits until they choose Keep falling (everything resumes from that frame)
  or Take me back up (Esc); no timer. After that the rabbit takes them straight down.
  **Take me back up** (Bonnie, 2027-01-01) puts them back where they were (same page, same scroll
  spot, same focus) and **stops the rabbit for the rest of the visit** (sessionStorage `rmk-rabbit-off`).
  It takes its 18 seconds from `floor.ts`; this is the one place the site explains the rabbit.
  **Going down a hole is a black hole** (`dive`, `gone` in `holes.ts`; Bonnie, 2026-12-30): the floor, the other holes, their
  names and the buttons wind in, stretch and vanish, nearest first, and then you fall in. Same whether the rabbit takes you or you choose.
  **The whole site warps when the rabbit jumps** (`Warp.tsx`; Bonnie, 2026-12-30): one displacement filter on `.floor`,
  the Kinedic Drop's trick, bends everything on screen including the words and the rabbit. It starts the moment the rabbit appears
  (42px), then the leap (26px), the bite (40px), small on each hop (14px, 0.7s), and biggest on the last jump in (70px, 1.7s).
  **The name comes out with the rabbit** (`.run__name`): Bonnie's own lettering, black on a pale steel slab, until the floor drops.
  **Jagged Rabbit has no he or she in anything visitors see or hear** until Bonnie decides ("a girl, or I don't know"); use the name.
  **The rabbit's sounds** (`rabbitSound.ts`; Bonnie, 2026-12-29: "just clicks"): dry clicks and knocks made in code, no files:
  the countdown, coming out, each glitch, the bite, the floor going, each hop, the dive, the black hole, arriving. **Off until someone presses
  a Sound button** (`SoundButton`, in the freeze and beside Hold still), only for that visit, silent while frozen, cut the moment
  they get away. It follows "one sound at a time". Keep it clicks: no music, no voice, nothing cartoony.
  The carrot is pale steel with cyan leaves, never orange: he only wears cool colors.
  **He glitches; that's how he behaves**: he breaks on
  slanted lightning cuts and skips ahead, with a cyan ghost. Never scan lines or a
  red/blue split. At most three glitches a second (2.3.1).
  Getting away: during the countdown any move, press or key calls it off, and a press still does what it
  normally does. After that any press, key or wheel stops him and does nothing else; if the floor has
  already dropped out, they stay with the holes and choose for themselves. The live region says so in words. It is the
  **still picture** (full screen, blinking), which never takes anyone anywhere, under
  reduced motion, when the keyboard was used last, or after two escapes. Being dragged in
  reports `rabbit_grab`, not `project_open`.
  It is **Bonnie's own drawing** (`src/components/Rabbit`, 2026-12-29): black on pale steel
  (`--rabbit-ground`), with its name on the still picture and a pale steel edge when he runs. **Never yellow or amber behind it**: to Bonnie
  red and yellow are nature's warning. If it ever takes a color, it's "go": the cool side only. Don't redraw it, soften its points or reverse it to white
  on black (the eyes turn inside out).

- **Color Dance demo** (2026-11-12): the color field and blue slider are
  keyboard sliders (arrows, Shift for bigger steps; slider also Page Up/Down,
  Home/End), so dragging is never the only way. The caption ink flips between
  dark and light where both keep at least 4.5:1 on whatever color the page
  turns. Phones get big Dance / Stop buttons, because the dialog's Turn on sound and
  Cancel shrink below 24px there (2.5.8). Sound only starts on Turn on sound or after a
  visitor picks a song, and it follows "one sound at a time" (Web Audio, so it
  posts `rmk-sound-on` itself). Under reduced motion she waits for Turn on sound.
  While a song plays, the Palette rides the rhythm (`rideStep`), only past a
  threshold: a drop, a 6% speed-up, or the busiest, loud stretches step the knob
  down on the beat; a breakdown, a slow-down or the sparsest stretches step it
  up; otherwise it holds. No wrap, no movement under reduced motion, and it waits
  while the Palette has focus and for 8 s after anyone moves it.
  On the drop, the dancefloor (`floorStep`, `dancefloor()` in FS_BG): a perspective
  floor rolls out from the picker's bottom edge, the camera pushes in (`uCam`: she
  grows ~1.34x and steps forward), tiles light on the beat in the palette colors,
  disco spots sweep it and glints run across the page. Packs away 8 beats after the
  drop, on a breakdown, or when the song stops. Never under reduced motion.
  It never hosts a commercial song: the start song slot (`START_SONG`) is for
  music Bonnie has the rights to stream. Since 2026-11-13 it's her own
  "Git, Git, Giddyup" (`public/demos/color-dance/song.mp3`, made with
  ElevenLabs Music, drops edited in at 58.12 s and 118.11 s). The source and
  the unedited version are in `~/Documents/_colorDance`.
  She finds bass drops when a song loads (6+ beats without low end, then low
  end that stays) and splashes into a puddle on each, then comes back in full
  color. No splash under reduced motion.

- **Flyli** (F-L-Y-L-I, said like "flying lion"; Bonnie, 2026-12-29) was called Lightwire until
  2026-12-29 (another website theme already sells under that name), then Harelight for a few
  minutes and Litsteel for a day. Old links still work: `#lightwire`, `#harelight`, `#litsteel`
  and all three old demo pages. Bonnie's picture folder keeps its old name, and so do the
  `--lw-` tokens. **Jagged Rabbit is not part of Flyli**: the rabbit is the site's mark; never
  put it on the theme or sell it with it.
- **Themes** (index group, 2026-12-31): Bonnie's theme gallery, Flyli and Velvet Risograph, each full width.
  Her themes are **style guides for print and screen, not only web themes**; a new one goes here
  with its own page, a demo and numbered editions (not on sale until she says).
- **Velvet Risograph** (`velvet-risograph`, 2026-12-31): Bonnie's print and screen theme (her CSS calls it
  "Velvet Risograph Grain"; on the site it's Velvet Risograph). Anchor #0B0A0D, cyan #18D2F5, magenta
  #F25CA2, yellow #F7E34C; text on neon is always anchor; two neon plates never touch without black.
  The demo (`public/demos/velvet-risograph.html`) is a poster and a zine spread in her words that print
  (poster on letter, spread on letter landscape), with Registration, Grain and Poster plate buttons.
  Axe clean in all three plates. Its case's world is `riso`. Her notice: © 2026 Bonnie Remeika, All
  Rights Reserved, No Training (on the demo, its editions note and in `COPYRIGHT.md`). Her full token
  file isn't offered as a download: it's what she sells. Cover: a screenshot of the demo.
- **Flyli demo** (`public/demos/flyli.html`, 2026-12-29): a light the
  visitor moves by touch, mouse or two labeled sliders, so dragging is never the
  only way; the headline is real text and its shadows are hidden copies. Four
  lights (Amber, Cyan, Ember, Daylight) are the same page with different values
  for the same few CSS names. Axe clean in all four. The light moves in once on
  arrival, never again by itself; under reduced motion it starts in place and
  only follows a tap or the sliders. The demo never names a price. The
  project page shows the planned numbered editions (`editions` in `projects.ts`, also used by bareMETAL for its Core and Singular Editions, headed by Bonnie's tagline, with real store prices that must match otherly.shop. Flyli's are
  one of one, 10, 50) and says nothing is on sale yet: keep both until Bonnie
  says it's open. SNBN is priced differently, so no prices for it (Bonnie, 2026-12-29).
- **Edition maker** (`src/components/EditionMaker`, on Flyli's page, 2026-12-29): headed by Bonnie's tagline for pricing, "Fair by design." Visitors make up their own edition. A labeled text field, slider and price field, three presets, and a certificate whose edition line is a polite status; its blocks are decorative. Nothing typed is saved or sent. **Take it to auction** runs a pretend sale for about nine seconds (it says it's pretend). Bonnie's rule: the first person puts down 10% to open it, and everyone who joins puts down 10% of their own bid, so deposits cascade; only the winner's is kept, toward the price: the calls are announced, not each bid, the same button skips to the end, and under reduced motion it goes straight to sold. No sound. Once sold, it invites people to Bonnie's private deals room (not open yet): the link is LinkedIn until the room has its own sign-up page.
- **SNBN's book** (`companion` in `projects.ts`): only the title, cover and a
  line about it. Doctore Yeo and the book are what started SNBN; it's unfinished and
  Bonnie has no plans to publish it, so never say it's coming. Never quote the manuscript.

- **SNBN demo** (2026-12-29): every line and sound is captioned and announced
  politely, with a transcript, Pause, and a flat Lite studio. Focus moves to
  Pause when the show starts; the controls behind the start card are `inert`
  until then. Axe clean at desktop, iPad and phone sizes. The ghoul's lines use
  the device's own voice, so they sound different on each device.

### Known gaps (not yet fixed)

- **Color Dance:** the dancer, the ink and the halftone background are
  visual only. A screen reader hears that she appears and leaves, but not
  the dance itself. The readouts (H/S/B, RGB, hex, CMYK) aren't announced as
  they change. On phones the dialog is small, though everything in it can be
  reached another way.

- **Captions:** no video has captions or a transcript (WCAG 1.2.2 / 1.2.3).
  Cher Bomba is music-led, so at minimum a text description is needed.
- **Demos in general** were built as standalone pages. Audit each one for
  keyboard access, labels and contrast before calling it done.
- **Safari:** Bonnie watched Jagged Rabbit's whole run on the iPad and it ran smoothly
  (2026-12-30). Still to do on an iPhone.

When you fix a gap, move it to "already does".
