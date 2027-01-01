# rmk.systems: the floor and the camera

> **Since 2026-12-29 the view from above is rabbit holes.** The camera, the grid of sheets, the guide lines and roaming (§3.2 to §5) are gone; they're kept below as history. How it works now is in the last rows of the Decision log and in `CLAUDE.md`.

**Handoff brief for Claude Code.** Put this in the repo (suggested: `docs/FLOOR-CAMERA.md`) and reference it from `CLAUDE.md` so it loads every session:

```md
## Active feature: floor camera
Read docs/FLOOR-CAMERA.md before touching the homepage, project pages, routing, or global styles.
Keep its Decision log current (see "Staying in the loop").
```

Owner: Bonnie Caroline Remeika. Reference prototype: `docs/reference/floor-prototype.html`. It's working vanilla HTML/CSS/JS. Port the behavior, not the file.

---

## 1. Why this exists

rmk.systems is being tightened for an Apple interview (Aesthetics team). The site's identity stays: the RMK pixel mark, the system manifest, the project index, the Problem / Build / Milestone briefs, and Bonnie's voice. What changes is the **point of view**.

**The idea in one sentence:** the site looks like a normal flat website until you click a project. Then the camera pulls up toward the ceiling, and you discover the page was a sheet lying on a floor all along, with every project laid out around it. Lines line up the thing you picked, and the camera dives down onto it.

The surprise is the point. Nothing in the first view should give away that there's a floor.

## 2. What Bonnie disliked before (don't regress)

- Not enough visual work showing. Images were hidden in closed drawers.
- The RMK mark wasn't heavy enough.
- No point of view, in either sense: no strong statement, and no spatial idea.
- Too many accent colors, navy wash, grid lines everywhere ("HUD" look).

## 3. The experience, step by step

### 3.1 Resting state (focused)
- One sheet fills the viewport exactly, at scale 1 with no tilt. It behaves like a normal page: it scrolls internally, links work, text is selectable.
- Home is the default sheet. Every project, plus About, is its own sheet.

### 3.2 Click a project row on Home (the reveal)
Timings are from the prototype; tune by feel, but keep the three beats.

| Beat | What happens | Duration | Easing |
|---|---|---|---|
| 1. Pull up | Camera rises and tilts ~16° on X, framing the origin sheet and the target sheet together. Sheet corners round (0 to 28px), the floor grid and the floor labels fade in. | ~1250ms | ease-out cubic |
| 2. Line up | Amber guide lines draw: an orthogonal elbow path from **the exact row clicked** to the target sheet's center, plus dashed extensions of the target's four edges (drafting-table feel), plus a mono distance readout. Then the camera **waits**: the target gets an amber ring and the hint reads "Click [project] to go in · or drag to look around". Nothing dives on its own. | path draw 650ms, then no time limit | cubic-bezier(.6,0,.3,1) |
| 3. Dive (only when the visitor chooses) | Guides fade, tilt returns to 0, camera descends and **rotates to match the target sheet's slight angle** so it lands perfectly flat and fills the viewport. | ~1350ms | ease-in-out cubic |

After landing: reset the target's scroll to the top, mark it focused, update the URL.

### 3.3 "View from above"
A control on every sheet's masthead, plus a floating HUD pill that appears only in the aerial view. It pulls all the way up to show all nine sheets (scale is about 0.86 × the fit, tilt 14°). Clicking any sheet from there draws guides and dives in.

### 3.5 Roaming the floor

Bonnie's brain expects to drag the floor around once it's revealed. The reveal is the surprise; roaming is the reward ("while I'm here"). Floor and aerial view only; the focused flat page scrolls normally. Code: `src/components/Floor/useRoam.ts`; tunables in `floor.ts` → `roam`.

1. **You're in control on the floor.** After a row click the camera stops at floor level with the pick lined up, and stays until the visitor chooses: click the lined-up sheet to go in, click another sheet, drag around, or press Esc to go back. Keyboard focus starts on the lined-up sheet, so Enter goes in. (Grabbing during the short line-up after choosing a sheet *from above* still cancels that dive.) Going back ("← Back", "← Index", browser back/forward) hops straight there with no stop.
2. **Drag to pan.** The floor tracks the pointer 1:1: deltas are divided by the camera scale, Y also by cos(tilt), and rotated into world space by the camera's z-rotation. Pointer capture; `grab` cursor, `grabbing` while dragging; `touch-action: none` only while up.
3. **Momentum.** On release it keeps gliding, velocity × 0.92 per frame, until under 0.2px/frame. Velocity is a smoothed average of the last moves; a pause before release means no glide. Off under reduced motion.
4. **Zoom around the cursor.** The wheel zooms and the floor point under the cursor stays put. A trackpad pinch (wheel + ctrlKey) uses ≈0.01 per deltaY vs 0.0015; Safari's trackpad pinch arrives as gesture events and is handled too. Two-finger pinch on touch. Wheel `preventDefault` only while up.
5. **Clamp.** Zoom from 0.75 × the fit-all scale up to 0.75. The camera center stays within the grid's bounds plus 20% of a gap, so you can't get lost.
6. **A distinct click lands.** It has to move under 5px, last at most 300ms, start and end on the same sheet, and come at least 350ms after a drag ends. A press that stops a glide or grabs the line-up only stops the floor; it never lands. A drag never fires a click; the click that follows a drag or a handled tap is swallowed.
7. **Hint** in aerial: "You were looking down the whole time · *drag to look around* · click a sheet to land" (the middle in amber).

Keyboard is unchanged: from above, Tab moves through the sheet buttons and Enter lands; Esc goes back.

### 3.4 Other navigation
- **The chunky RMK mark is always on**, at the left of every masthead. On a project or About it is one control with a plain label: "← Back to Kitty & Pip" (the sheet you came from) or "← Back to Index" (arriving from outside, e.g. a LinkedIn link). Inside the site it *is* the browser's back, so the two never disagree; from outside it goes to the Index and never leaves the site. Phones show "← Back" only. On Home the mark goes to the top of the page.
- "Next: [project] →" flies to the next project in index order.
- **Esc**: toggles home ↔ aerial.
- Hover in aerial: amber 6px inset ring on the sheet.

## 4. Spatial layout

A 5 × 3 floor with Home in the center (the original 3 × 3 below sits in columns 1–3 unchanged; columns 0 and 4 hold the other five projects, see `src/content/floor.ts`). Every sheet is exactly viewport-sized (`W × H` = `innerWidth × innerHeight`), so landing at scale 1 fills the screen.

```
[ Kitty & Pip  -2.4° ] [ Aether Command  1.1° ] [ Otherly & SNBN -1.3° ]
[ Cher Bomba    1.8° ] [ HOME             0°  ] [ Skull & Beau    2.2° ]
[ Bunny Anarchy -1.6° ] [ About           0.9° ] [ Kinedic Drop   -2.8° ]
```

- Gaps: `GX = 0.22·W`, `GY = 0.30·H`. Margin around the grid: `M = 2.2·max(W,H)`, so the floor never shows an edge.
- Home is never rotated. That keeps the click-origin math simple.
- Small rotations are deliberate: curated, not a messy pile. Keep them all under 3°.
- **The positions are Bonnie's to change.** They live in one data object (see §6). Never hard-code them in components.

## 5. Camera math (the core)

The world is one absolutely positioned element with `transform-origin: 0 0` and `transform-style: preserve-3d`, inside a fixed stage with `perspective: 2200px`.

```js
// camera = { cx, cy, s, rz, tilt }  (world-space center, scale, z-rotation°, x-tilt°)
const xf = c =>
  `translate(${W/2}px,${H/2}px) rotateX(${c.tilt}deg) scale(${c.s}) rotate(${-c.rz}deg) translate(${-c.cx}px,${-c.cy}px)`;

const focusCam  = sheet => ({ cx: sheet.cx, cy: sheet.cy, s: 1, rz: sheet.rotation, tilt: 0 });
```

**Flights are sampled, not CSS-tweened.** Build ~48 keyframes and play them with the Web Animations API (`easing: 'linear'`, `fill: 'forwards'`). On finish, commit the end state to `style.transform` and cancel the animation. Interpolate:

- position and rotation linearly in eased time `t`
- **scale in log space**: `ln s = lerp(ln sA, ln sB, t) − dip·sin(πu)`. This is what makes the zoom feel physical rather than rubbery.
- tilt: `lerp(tiltA, tiltB, t)`, plus an optional `tiltPeak·sin(πu)`

The pull-up target ("mid" camera) is the midpoint between the click origin and the target center. Its scale is `min(0.42, W / span · 0.9)`, where `span` fits both sheets plus their size.

**Click origin to world coordinates** (so the line starts at the row you actually clicked):
```js
const r = rowEl.getBoundingClientRect();           // measured while focused at scale 1
const lx = r.left + r.width/2 - W/2, ly = r.top + r.height/2 - H/2, a = sheet.rotation*Math.PI/180;
from = { x: sheet.cx + lx*cos(a) - ly*sin(a), y: sheet.cy + lx*sin(a) + ly*cos(a) };
```

**Guide lines** live in one SVG inside the world, sized to the world. Stroke widths are divided by the current camera scale (`1.6/s`) so they read about 1.6px on screen. Animate the path with `pathLength=1` and `stroke-dashoffset` 1 → 0.

**During flight:** add `body.flying` (pointer-events off everywhere). Sheets that aren't focused get `pointer-events:none` on their contents, `cursor: zoom-in`, and `overflow:hidden`. A click anywhere on a sheet that isn't focused flies to it.

**Resize:** recompute the layout and snap the camera to the current focus (or to aerial) with no animation.

## 6. Data model

One source of truth, something like `src/content/floor.ts`. Bonnie will edit this file:

```ts
export const floor = {
  grid: { cols: 3, rows: 3, gapX: 0.22, gapY: 0.30 },
  sheets: [
    { id: 'home',           col: 1, row: 1, rotation: 0 },
    { id: 'kitty-n-pip',    col: 0, row: 0, rotation: -2.4 },
    { id: 'aether-command', col: 1, row: 0, rotation: 1.1 },
    { id: 'otherly',        col: 2, row: 0, rotation: -1.3 },
    { id: 'cher-bomba',     col: 0, row: 1, rotation: 1.8 },
    { id: 'skull-and-beau', col: 2, row: 1, rotation: 2.2 },
    { id: 'bunny-anarchy',  col: 0, row: 2, rotation: -1.6 },
    { id: 'about',          col: 1, row: 2, rotation: 0.9 },
    { id: 'kinedic-drop',   col: 2, row: 2, rotation: -2.8 },
  ],
  timing: { pullUp: 1250, lineUp: 820, dive: 1350, aerial: 1500 },
  camera: { perspective: 2200, pullTilt: 16, aerialTilt: 14 },
};
```

Project content (titles, taglines, briefs, images) stays wherever the site already keeps it. The floor file only references projects by `id`. The site currently has 12 index entries; the floor holds 8 plus Home. The other projects still appear in Home's index; decide with Bonnie whether they get their own sheets (a 4 × 3 grid) or open the way they do today.

## 7. Routing

Each sheet maps to a hash: `#aether-command`, `#otherly` and so on; Home is no hash. Deep links load **already landed** on that sheet, with no flight. Back/forward between hashes should fly (use a short flight with no guides if history navigation feels slow). Keep existing URLs and the résumé PDF link working.

## 8. Visual system (already decided)

Palette (from `rmk-refine.css`). No pure `#000` or `#fff` by default; that's Bonnie's rule.
```
--ground #0c0c0d   --floor #141413   --ink #f3f2ef   --ink-2 #d6d5d1
--muted #9d9c98    --faint #6c6b68   --line #ffffff14 --line-2 #ffffff26
--amber #f2a93b    --amber-2 #f7c271  (the one accent: tiger soul = amber)
```
- Fonts: Space Grotesk (display), Inter (body), JetBrains Mono (labels only: 11px, 0.08–0.1em tracking, uppercase).
- Project titles: title case, 600 weight, −0.04em tracking; the second word is `--muted` and turns `--ink` on hover.
- Status pips: 7px dots. Amber for live, `--faint` otherwise. No per-project rainbow colors.
- Floor: `#141413` plus fine SVG noise (≈9% alpha) and one warm overhead light pool. In aerial, a faint 1px grid at `W/8` fades in.
- Sheet shadow (lying flat under overhead light): `0 2px 3px #0000008c, 0 30px 60px #000000a6` (was three layers; see the Decision log).
- **The RMK mark is heavy:** each cell gets a same-color 1.5 stroke (closes the gaps) and stacked drop-shadows, so the cells read as physical blocks. Blue/cyan cells become amber, and the copper cell becomes `#c9772f`. The click-to-remake behavior must keep working.
- **Point-of-view headline** under the mark: "Visual designer, *systems builder.*" (amber on "systems builder."), her words. The sub-line is a draft; Bonnie will rewrite it.
- Floor labels (aerial only): mono, printed below each sheet. The one under Home reads "Index · you were here".
- Hint at the top in aerial: "You were looking down the whole time · click any sheet".

## 9. Accessibility (required, not polish)

- **`prefers-reduced-motion: reduce`:** no flights. Cross-fade (≤200ms) straight to the target sheet; aerial becomes a static overview with no tilt. Apple reviewers will check this.
- Sheets that aren't focused get `inert` and `aria-hidden="true"`. Only the focused sheet is in the tab order.
- On landing, move focus to the sheet's `h1`/`h2` and announce the project title through a polite live region.
- Every flight trigger is a real `<button>` or `<a>`, so the keyboard works throughout. Esc behaves as described in §3.4.
- Keep WCAG 2.2 AA contrast. `--faint` is for labels only, never body text.

## 10. Mobile and performance

- **Narrow screens (<860px):** keep the reveal, but shorten it to about 70% of the timings, set the tilt to 8°, and use a 1-column floor (sheets stacked vertically with alternating small rotations). Test on a real phone.
- `will-change: transform` on the world only while flying. Lazy-load images on sheets that aren't adjacent to the current one. Keep the full-res stills inside the landed page, not on the floor.
- Target 60fps on a 2020 MacBook Air in Safari. **Safari is the browser that matters here.** Test 3D transforms, backdrop-filter and SVG strokes there first.

## 11. Done means

- [ ] A cold load looks like an ordinary site, with no hint of the floor.
- [ ] Clicking any Home row runs beats 1–2, the line starts at that row, and beat 3 waits for the visitor's click.
- [ ] Landing is pixel-flat with no visible rotation, and the page scrolls normally.
- [ ] Aerial view, sheet-click flights, Next, Back and Esc all work.
- [ ] Deep links land directly; back/forward works.
- [ ] Reduced-motion path works; keyboard-only path works.
- [ ] Safari desktop and iOS Safari tested.
- [ ] The RMK mark still remakes on click.
- [ ] Floor positions and timings come only from `floor.ts`.
- [x] After a row click the floor waits: it only dives when you click the lined-up sheet (or Enter); you can choose another or drag instead. (Chrome, mouse and keyboard)
- [x] Drag pans with momentum; wheel, trackpad and pinch zoom around the cursor. (Chrome: mouse drag, wheel, touch drag and two-finger pinch. Trackpad pinch and Safari's gesture events are coded but not yet tried on a real trackpad.)
- [x] A tap lands on the sheet under it; a drag never triggers a click. (Chrome, mouse and touch)
- [ ] Works with mouse, trackpad and touch, in Chrome and Safari. (Chrome done at desktop and phone size; Safari and a real trackpad still to test on Bonnie's Mac and iPhone.)
- [x] Reduced motion: no momentum, everything else works. (Chrome)

## 12. Staying in the loop (read this, Claude)

Bonnie will keep changing this: copy, which projects sit where, timings, maybe the whole layout. This document is the shared memory between her and you.

1. **Before you start any session's work**, re-read this file and the Decision log below.
2. **When Bonnie changes something**, update the matching section above *and* add a dated line to the Decision log. Do this in the same commit as the code change.
3. **Don't silently "fix" intent.** If a request conflicts with §1, §3 or §8 (for example, something that would give away the floor before the first click), say so and ask before changing it. She may be changing her mind on purpose; log it if she is.
4. **If code and this doc disagree**, the most recent Decision log entry wins. Ask if it's unclear.
5. Note anything you tried and rejected in the log, so it doesn't get retried.

### Decision log
| Date | Decision | Why / who |
|---|---|---|
| 2026-11-05 | Keep the site's structure and voice; restyle only (single amber accent, neutral ground, fewer rules, title-case titles). | Bonnie: "it's very specifically me." |
| 2026-11-05 | RMK mark made heavier (stroked cells, physical-block shadows); blue/cyan cells → amber. | Bonnie: mark "not thick enough." |
| 2026-11-05 | Added the point-of-view headline "One person in the director's chair." Sub-line is a placeholder. | Bonnie wants a strong point of view. |
| 2026-11-05 | **Floor camera:** flat site until the first click, then pull up, line up, dive. 3×3 floor, Home in the center. | Bonnie: "you think you're looking at the straight site… when you click, your POV is revealed." Approved after the prototype. |
| 2026-11-05 | **Built and shipped.** Every project gets its own sheet: a 5 × 3 floor, Home in the center, her 3 × 3 unchanged in columns 1–3; frostbyte, listening-room, lil-swaps, digital-decoder and kinedic-bloom fill the outer columns, one corner left empty. Home's index is one row per project, and every row flies. | Bonnie: "i need it to be the new design now". Claude's call on §6's open question, so all the visual work is reachable the same way. |
| 2026-11-05 | No "View from above" on Home's masthead (Esc still works there); every other sheet has it. | §1: nothing in the first view gives the floor away. Matches the prototype. |
| 2026-11-05 | Floor grain and light pool are painted on the fixed backdrop, not on the moving world. | On the world they cost the view from above 1 fps → 62 fps once moved. The grain no longer slides with the floor; the light stays overhead. |
| 2026-11-05 | Sheet shadow cut to two layers. | The 120px blur cost about a quarter of the frame rate in flight. |
| 2026-11-05 | `--rmk-ink-faint` is #8c8b87, not #6c6b68; mono labels stay 12px, not 11px. | WCAG 1.4.3: #6c6b68 is 3.6:1 on the ground; #8c8b87 is 5.7:1. 12px is the site's text minimum. |
| 2026-11-05 | Hero sub-line uses Bonnie's own sentence from About ("I work on both sides of the line between design and engineering, and I don't hand off in the middle.") instead of the draft. | Never publish claims she hasn't made. She can rewrite it. |
| 2026-11-05 | Retired: chalk annotation layer, changeover cue, cue marks on titles, the old drawer catalog and "Expand all". | They read window scroll, which the floor no longer has, and they were the HUD look §2 asks to drop. Components kept in src/components (AnnotationLayer, CueMark). |
| 2026-11-05 | **Roaming:** drag to pan, zoom, tap to land; grabbing during the line-up beat cancels the dive. Line-up hold 820 → 1100ms. Pan clamps to the real 5 × 3 grid (the prompt said 3 × 3; same intent). | Bonnie: "my brain wants to drag… first the surprise of floor view and then while I'm here." |
| 2026-11-05 | Landing from the floor needs a distinct click: quick (≤300ms), still (<5px), same sheet, not right after a drag (350ms), and never the press that stops a glide or grabs the line-up. | Bonnie: "it switches too fast when you are on floor drag. a distinct click is needed." |
| 2026-11-05 | Chunky mark always on in every masthead, labeled "← Back to …". Site back = browser back inside the site (history entries remember the sheet before); from a deep link it goes to the Index. Replaces "← rmk.systems" and the mark that only appeared after scrolling. | Bonnie: "i hate it when im on sites and it dont know when to use their navigation v the browser and then im putting this on linkedin." |
| 2026-11-06 | **No auto-dive.** After the pull-up and line-up the camera waits at floor level until the visitor clicks the lined-up sheet (or another one); `timing.lineUp` removed. "Next →" waits the same way; "← Back", "← Index" and back/forward hop straight there. Supersedes the 1100ms grab-to-stay hold. | Bonnie: "when you're on floor level it can't just go on its own. people need to have control… it only goes there if you click on it." |
| 2026-11-05 | Video and demos run only on the sheet in focus; other sheets show a still (or the title, for demos with no still). Leaving a sheet unmounts its media, which also stops its sound. | Performance, and one sound at a time. |
| | | |
| 2026-11-06 | Headline is "Visual designer, systems builder." The "crew" / "director's chair" lines are gone from the headline, About and Record. | Bonnie: saying AI replaces a crew is insensitive to people who lost jobs to AI. |
| 2026-11-06 | Each project leads with a plain "what it is" line in big type, with the name small above it in amber (sheet, index rows, and under each sheet from above). | Bonnie: nobody knows what her project names mean. |
| 2026-11-06 | Bunny Anarchy's media is the playable Bunny Anarcade (`/demos/bunny-anarcade.html`); the game still is its poster. | Bonnie asked for the real game on its sheet. |
| 2026-11-10 | The index runs in three labeled groups, in this order: complex interfaces (Aether, lil swaps, Otherly), accessibility (Kinedic Bloom, Digital Decoder), creative work (the rest). The floor puts the first two groups around Home and creative work on the outside. | USDS interviewer: they want complex interfaces first, then accessibility, then creative. |
| 2026-11-10 | After a pull-up or the view from above, keyboard focus moves to the floor button once the floor buttons render (an effect), not on the next frame. | The next-frame focus raced React's commit and left keyboard users on `<body>` (WCAG 2.4.3). |
| 2026-11-11 | Bounce Cal and Kinedic Tripwire join Accessibility. The floor grows to 5 × 4: Bounce Cal under Bloom, Tripwire at the right edge (its long label needs open floor beside it), Kinedic Drop below About. | Bonnie wanted both to show how she thinks without exposing her plan data or Tripwire's method. |
| 2026-11-11 | Tech Literacy, Translated (her published book) joins Accessibility, on the floor under Bounce Cal. | Plain-language work for the USDS audience. |
| 2026-11-11 | Kinedic Drop moves to column 3 of the bottom row, so the book's label has open floor beside it. | Labels overlapped in the view from above. |
| 2026-11-11 | On Home the masthead's small mark hides while the big mark is on screen and docks into the bar once it scrolls off. | The logo showed twice at the top of Home. |
| 2026-11-11 | The mark's accents drift slowly around the color wheel (4-minute cycle, shared clock); reduced motion holds amber. Off-screen sheets' marks pause. | Off-white, amber and copper together read as candy corn. |
| 2026-11-16 | Home's first view shows big pictures of the work: a mosaic (`src/components/Showcase`, list in `src/content/showcase.ts`) where the manifest card was: Aether Command large, then Otherly & SNBN, Tech Literacy (book cover), Kitty & Pip. Bounce Cal was in the row at first; Bonnie took it out the same day (too easy to copy). Each tile is a button that flies like an index row. The manifest moved to a full-width strip under the hero. | Bonnie: "it doesn't really look like design right now" (§2: not enough visual work showing). |
| 2026-12-29 | **Trial, on a branch only: Lightwire style guide applied** (Bonnie's Google Doc). Void/midnight ground, amber #F59E0B, cyan #38BDF8 for resting status dots, 0px corners, 1px hairlines, Space Mono labels, the 1–2.5rem type scale, 650/140ms ease-out, a one-time power-on flicker, and the showcase as a trophy shelf (muted until hover or focus). Would replace §8's palette, fonts, title tracking and the 28px sheet corners if kept. Left out: the header marquee (it needs a pause button, WCAG 2.2.2). HAUS Sans has no font files here, so Space Grotesk stands in. | Bonnie asked to apply it and see what it looks like. |
| 2026-12-29 | **Same trial: Jagged Rabbit only where there's a choice to make**, read as the floor (view from above, and a lined-up pick). After 18s untouched (`floor.idleMs`) a faceted rabbit covers it; never on Home, a project or About. The input that wakes it does nothing else. It holds still under reduced motion and is announced in words. The stage stops drawing under it: painting every sheet left the rabbit blank. Big headlines go past Lightwire's 2.5rem (Home to 4rem, projects to 5rem), and showcase pictures start at full brightness on touch screens. | Bonnie: "Only have Jagged Rabbit happen when you're on a like a multi-choice type page." She left the sizes and brightness to Claude. |
| 2026-12-29 | **Lightwire is live**, Jagged Rabbit included. Where §8 (palette, fonts, title tracking) or the 28px sheet corners in §3.2 disagree with the two entries above, those entries win. | Bonnie: "Just have it go live." |
| 2026-12-29 | The floor measures the page with `documentElement.clientWidth/Height`, never `window.innerWidth/Height`. While the page is pinch-zoomed, touches belong to the browser and roaming waits. Names under the sheets are capped by sheet width. | Bonnie's iPad: Safari shrinks innerWidth during a pinch zoom, so every sheet was rebuilt about 320px wide while still zoomed in, and from above there was no way to pinch back out. |
| 2026-12-29 | **Light effects** (`src/components/Lights`): an amber lamp follows a finger or the mouse over a sheet; showcase pictures switch on each time they scroll into view; index rows and project media come on once, rows with a wire of light along the top. Only what starts off screen is dimmed. The floor (view from above) was left alone. | Bonnie: "The floor drop thing is really not good right now. I'd rather focus on light wire, like the light effects first." Lightwire's effects were hover-only, so an iPad showed almost none. **Open: the floor flight looks bad on an upright iPad** (one thin column, a thick guide line through it, the Index button over a sheet). |
| 2026-12-29 | **The trophy case** replaces Home's showcase tiles and text index: every project is a picture on holographic foil behind glass, with a small plate. Seven foil patterns, changing shelf by shelf, light up as you scroll; pictures print in from CMYK dots. The manifest moved to the end of Home and lost its discipline list. Projects without a picture show their name. | Bonnie: "I want there to be the trophy case situation… each section… a different lighting effect"; Lightwire is "a high res scan of a holographic sticker… sent to an RGB press and printed in CMYK"; "it's too text heavy, like nobody reads anymore." |
| 2026-12-29 | Display type is heavy condensed Archivo capitals with a hair of cyan/red fringe (until HAUS Sans is added); sheets are scratched steel (`public/steel.webp`, drawn in code); project media sits in glass panes with a foil rim. The light flicker is **locked**. | From the pictures in Bonnie's Lightwire folder. On the flicker: "Keep it locked, sealed. That's perfect." |
| 2026-12-29 | **Tap, description, Go.** A case on Home brings up its description; Go uses the quick hop straight into the project instead of pulling up and waiting on the floor. The view from above still works the old way. | Bonnie: "I kind of want it to have a description when you tap on it. And then you tap go." |
| 2026-12-29 | Tripwire's picture is a museum heist: a diamond under glass and a room full of lasers. Drawn in code (`docs/art/tripwire-heist.frag`), and captioned as an illustration, since the entry shows no mechanism or demo. | Bonnie's idea: "how they have it in the movies when someone goes in to steal a diamond." |
| 2026-12-29 | **"Next" goes straight in**, with the same quick hop as Go. Supersedes "Next waits the same way" (2026-11-06). From the view from above, choosing a sheet still lines it up and dives. | Bonnie: "Make Next go straight to the project too." |
| 2026-12-29 | **Glass on the cases:** plates and descriptions are frosted glass with a cyan line along the top edge, foil glowing through. At rest a case has only cool edges; amber is kept for the one being touched, focused or open. Glass never scales or bounces. Only on the sheet in focus (blurring seventeen sheets from above would drag). | From Bonnie's Lightwire conversation, approved: "Yes, please." |
| 2026-12-29 | **Every project is its own world with its own light**, replacing holographic foil on every case. Only Kitty & Pip keeps the sticker. The rest mix lights and surfaces from all 54 pictures in the Lightwire folder: star flare, forest shafts, scanner over a CMYK misprint, furnace behind steel, gold wire flower, hard sun on concrete, lasers, rice paper, gold leaf, caged bulbs, projector beam, neon on denim, edge-lit glass, prism on black steel, lit dial, ice (`src/components/World/worlds.ts`). | Bonnie: "I don't want to repeat the holograph thing though. I want each thing to be in its own world"; "look at all of them and like smash them together." |
| 2026-12-29 | **Go, Next and Back never show the floor.** They used to zoom out to the whole floor and dive back in about a second, which read as a glitch. Now the page comes forward and fades (`stepOut`) and the next one settles (`stepIn`). The floor shows only from "View from above", Esc and the masthead. | Bonnie: "When you click on a project, it sort of skips to the floor drop view." |
| 2026-12-29 | **The mark is a signature, not a billboard.** Home's RMK drops from up to 620px wide to 128–176px and loses its ticker line, so the headline and the first project fit on an upright iPad. | Bonnie: "the RMK is huge... it takes up most of the real estate of the page. I just want my mark to be there." |
| 2026-12-29 | **About goes straight in too**, like Go. The floor now shows only from "View from above" and Esc. | Bonnie: "Yes, it should." |
| 2026-12-29 | **bareMETAL joins as 02, full width, right after Aether** (floor: column 2, row 3, the last free spot; a next project needs a fifth row). World `loft`: sun through windows with an equation etched in each pane, from the brand's loft picture. Its gallery opens on a silent clip of the real customizer (`clip` in `projects.ts`: loops, browser pause control, waits for Play under reduced motion). The steel MONAD picture had made-up small print, so the real plate's equations were engraved in its place. The name keeps its own capitals (`keepCase`). | Bonnie: "I worked very hard on that project. And I want to give it some exposure." |
| 2026-12-29 | **The dare is an Easter egg.** The last thing in Home's footer is a bare `0x44415245` (ASCII for DARE). Tapping it shows the rest of the line, `i_dare_you_to_compete = 0x44415245;`, and the same line sits in the page source (`index.html`). Never announced or explained on the site. From the code picture in the Lightwire folder. | Bonnie turned down a big scroll ending: "No, that it's kind of like an Easter egg." |
| 2026-12-29 | **The dare runs through everything.** Every project hides one line-drawn glyph and one character (`src/content/glyphs.ts`). The glyph passes by once, softly, between pages (about 0.8s, inside the existing step, which is no slower), then sits small at the end of that project's page beside a code like `0x49`. Read in catalog order the 18 codes spell the dare, and Home's footer number is the clue. Our own drawings, not the show's. Under reduced motion there is no glimpse, only the still mark. | Bonnie: "I really love the series Fringe and how they had... little like Easter egg flashes of like a seahorse or an apple... this is going to be kind of hidden in everything." |
| 2026-12-29 | **About opens with the mark and a new voice.** The signature-size mark sits above the name, as on Home, and the bar's small one docks once it scrolls off (`useDock`). New, shorter copy replaces the six paragraphs, led by "I make things that didn't exist until I wanted them to." The last line hints at the Easter egg without explaining it. Upright iPads keep the words beside the photo. | Bonnie asked for a new About, then: "the header, is missing, like, my mark." |
| 2026-12-29 | **The mark lives in the header bar, always, on every page.** It used to hide there on Home and About until their own larger mark scrolled off, so the header looked empty. The larger copies are gone, so there is one mark per page, and Home still livens it when a case is hovered. Replaces the docking above. | Bonnie: "I mean, overall, the header, the general header." |
| 2026-12-29 | **Jagged Rabbit comes out on Home, and into the header.** The idle screen was only on the view from above, which Go and Next no longer pass through, so nobody met it. Home is the multi-choice page, so it runs there too (18s; waits while a description is open). A small rabbit also sits beside the mark on every page and hops in once as the page opens. On phones it replaces the visible "rmk.systems". | Bonnie: "It's not distinctive enough. That's why I'm arguing about the whole jagged rabbit thing... I do not see a jagged rabbit appear ever." |
| 2026-12-29 | **A solid header, RMK alone.** The rabbit leaves the header (it stays on the idle screen). The mark grows from 86px to 124px and is cut from a white slab in the corner, black cells with drifting accents deep enough for white; the bar is opaque, 72px (60 on phones), with a 4px amber edge and heavy display type for its controls. Tapping the mark on Home remakes it again. | Bonnie: "the whole header is just not distinctive enough. I don't want to mix it with another thing, I want it to look more solid, I guess, with the RMK thing still working." |
| 2026-12-29 | **"What it's like to work with me" joins About**, between the bio and the record. It leads with 30 years of taking criticism and an invitation to talk straight. | Bonnie: "for 30 years, I've been exposed to criticism... real professionals really wanna talk straight about the little tiny things that seem off." |
| 2026-12-29 | **About shows the rabbit's fifteen tries** (`public/about/rabbits.jpg`, cropped from the Lightwire folder), with the final one drawn live in the last square, beside why AI suits the way Bonnie works. "25 years" is now 30 across the site, as "predict what's coming next, put all my focus on it". | Bonnie: "you can see how many iterations of Jagged Rabbit there are... that is a thing that you can get stuck in for like a year." |
| 2026-12-29 | **About says Bonnie starts with a spec, not a feeling**, and builds everything around it. | Bonnie: "I would rather say that I start with a spec and not a feeling"; "I work around specs." |
| 2026-12-29 | **The promise about specs moves into About's large lead**: send me your specs, I'll do anything I can to work inside them. | Bonnie: "That's very important to every client... in the geometry or physics or whatever rules of that world." |
| 2026-12-29 | **The mark is now Sliced** (`SlicedMark`): solid RMK, cut on an angle, middle slice loose in amber, a new cut every 6s and on a tap. Chosen from six drawn versions. "Back" can no longer be cut short by it. | Bonnie: "I want the RMK, but it's just not distinct enough looking"; "I'll take your suggestion on that." |
| 2026-12-29 | **The specs promise is a challenge, not a plea**, with "There are no boring projects, there are only boring executions" as a line Bonnie loves. No name on it: the source couldn't be confirmed. | Bonnie: "just so I don't sound needy... I find all specs to be like a challenge." |
| 2026-12-29 | **From Bonnie's Gemini critique: readout strips and the name.** Each case gets a corner strip with its number, status and a dot (cyan at rest, amber when touched). About tells where RMK comes from, with MKRMKMKR opening into MAKE REMAKE MAKER on scroll. Not taken: a moving marquee in the header, since Bonnie wants it solid with RMK alone; a frame or dots around the mark, since Sliced replaced it; older family history. | Bonnie: "these are final touches", from the pasted brief. |
| 2026-12-29 | **Lightwire joins as 05**, a full-width case and its own page: the theme this site is built on, with a playable demo (move the light, the headline throws shadows; four lights to pick from) and a LinkedIn button about licensing. World `filament`, a hot wire around the frame. The floor gets a fifth row (`rows: 5`, Lightwire at column 2; four spots left beside it), and the view from above now leaves room for the hint and the buttons (`aerialCam`). The hidden line has nineteen characters, so it ends in `()`. | Bonnie: "I'm exploring the idea of just creating themes and selling them." |
| 2026-12-29 | **SNBN gets its own page, as 03**, right after bareMETAL and full width, with the real show playable on it (the store's real products and prices, read live; pretend cart). World `broadcast`: test-card bars through an old TV's phosphor dots. Floor: column 3, row 4. Otherly is now only the store and Skull & Beau only the characters, so the three don't repeat each other; Otherly has pictures of the store itself. The hidden line has twenty characters, so it ends in `();`. | Bonnie, on adding SNBN: "that's, like, the technically best thing I've done in the past year." |
| 2026-12-29 | **Lightwire shows its planned editions; SNBN shows the book.** Two optional sections under a project's brief: `editions` (one of one, 10, 50, with sketch prices and "nothing is on sale yet") and `companion` (the cover of Don't Eat the Sadness and two sentences). | Bonnie: "just the idea of it, like putting it out there, like it should be structured like that." |
| 2026-12-29 | **bareMETAL sells from its page.** Its main button opens the bareMETAL collection on otherly.shop and the second opens the make-your-own tool; the status says it is on sale. | Bonnie asked for a button to the store. |
| 2026-12-29 | **bareMETAL leads with its tagline.** "The equation is universal. The configuration is yours." heads a section on its Core and Singular Editions, and a rendered hotel lobby joins the pictures. | Bonnie wrote the line and wants to show that kind of thinking. |
| 2026-12-29 | **Lightwire lets you make up your own edition.** Under the planned editions, a small tool: name it, how many, what price, with a "Dream big" one of one at $1,000,000. | Bonnie wants to demonstrate the idea, so other designers can try it on their own work. |
| 2026-12-29 | **Take it to auction.** A button in the edition tool runs a pretend auction from the asking price. | Bonnie: you can make your own pricing structure and don't have to do what everybody else is doing. |
| 2026-12-29 | **The auction costs something to enter.** 10% down to open, then 10% of your own bid to join, shown as growing steps; losing deposits go back. | Bonnie: why take a piece off the site just because somebody pushed a button. |
| 2026-12-29 | **About says Bonnie is trained in agile.** A short paragraph under What it's like to work with me, and Agile in Depth. | Bonnie worked through the change from waterfall and thinks it's important to say. No employer named. |
| 2026-12-29 | **A page for interiors, at /walls/.** Every aluminum plate in a rendered room, with finish, size, price and a button to that exact piece in the store, plus the tear sheets. Its own page, not a sheet on the floor, so it can be sent to a designer as one link. | Bonnie wants to sell the work as wall art to designers and hotels. |
| 2026-12-29 | **About adds how Bonnie solves problems.** Root cause analysis, the five whys and first principles after the agile paragraph, and a first website on Angelfire in the story. | Bonnie asked for all four. |
| 2026-12-29 | **"Fair by design." heads the pricing tool.** It replaces "Now make up your own". | Bonnie's tagline: if you don't like how something is priced, change it. |
| 2026-12-29 | **Jagged Rabbit is Bonnie's own drawing now**: black lightning-bolt shards, round cartoon eyes, the name under it. It replaces the small paper-cut rabbit in a box, which was mine, not Bonnie's. When Home or the view from above sits untouched, the whole screen comes up amber (one 1.2s fade) with the rabbit in black, never reversed to white on black, because that turns the eyes inside out. It blinks every five seconds; under reduced motion it is simply there. When it appears, what wakes it and what the live region says are unchanged. It also takes the winner's square on About. | `src/components/Rabbit` (`art.ts` is the traced drawing), `JaggedRabbit.{tsx,css}`, `App.tsx`, `App.css`. |
| 2026-12-29 | **Never yellow behind Jagged Rabbit.** Bonnie: red and yellow are nature's warning; any color it ever takes is "go", from the cool side. The ground goes from amber to a cool pale steel (`--rabbit-ground`, #dfe6ee), a step below white so the eyes stay the brightest thing. Same in the winner's square on About. | `tokens.css`, `JaggedRabbit.css`, `App.css`, `App.tsx`. |
| 2026-12-29 | **The mark is Jagged Rabbit's head.** Bonnie: "RMK just isn't a mark." The head is cut from Bonnie's drawing, on pale steel, with the lightning in the ears lit cyan. It replaces the sliced letters in the header everywhere, `/walls/` included. No amber near it, so the header's edge, hover and dot go cyan. It holds still; tapping it on Home blinks it once. The browser tab is one of the ear bolts (Bonnie's idea); the home-screen icon and link preview use the head. Bonnie's name now sits above Home's headline, because the mark no longer spells anything. This supersedes the rows about the sliced mark and the amber edge. | `src/components/HeadMark`, `SheetMast.{tsx,css}`, `Rabbit/art.ts`, `App.{tsx,css}`, `tokens.css`, `index.html`, `public/` icons, `public/walls/index.html`. |
| 2026-12-29 | **Lightwire is now Harelight.** Another website theme already sells as Lightwire. A hair light, in photography, is the light behind someone that lifts them off a dark background. Rows above keep the old name. Old links (`#lightwire`, `/demos/lightwire.html`) still land. Jagged Rabbit is separate from the theme (Bonnie). | `projects.ts`, `cases.ts`, `floor.ts`, `glyphs.ts`, `Floor.tsx`, `public/demos/harelight.html`, `public/projects/harelight/`. |
| 2026-12-29 | **Harelight is now Litsteel** (steel with a light on it). Bonnie wanted a name with no animal in it. Old links (`#lightwire`, `#harelight` and both old demo pages) still land. | Same files as the row above; `public/demos/litsteel.html`, `public/projects/litsteel/`. |
| 2026-12-29 | **Jagged Rabbit comes and gets you.** After 18s untouched on Home or the view from above, a line of lightning buzzes in the middle, he comes out, glitches across, grabs the cursor (on a touch screen, one drawn at the last touch) and drags it into a torn hole; you fall past its walls and come up in a project you haven't seen. About 8 seconds. Any press, key or wheel stops him and opens nothing. The full-screen still rabbit stays for reduced motion, keyboard use and anyone who got away twice. Opens this way report `rabbit_grab`. | Bonnie described it: "grabs the cursor, and forces you into one of the worlds", "he glitches", "takes you down a rabbit hole". `RabbitRun.tsx`, `RabbitRun.css`, `JaggedRabbit.tsx`, `Floor.tsx` (`surface`), `App.tsx`, `TrophyCase`. |
| 2026-12-29 | **Refresh goes Home.** Reloading on a project, About or an anchor lands at the top of Home with a clean address and a new trail. A link to a project opened fresh still lands on it, and coming back from another site still keeps your place. | Bonnie: "it has to go back to the homepage." `Floor.tsx` (`refreshed`). |
| 2026-12-29 | **A plain-HTML version under the site.** Without JavaScript the page was blank, so AI tools and some search engines saw nothing. The build now writes the name, all projects with links, and contact into `#root`, plus structured data that shares Cirkitree's person ID; React replaces it, and visitors never see it. New search description. | `src/content/plain.ts`, `vite.config.ts`, `index.html`. |
| 2026-12-29 | **The floor is rabbit holes.** The view from above is now a steel floor of swirling holes, one per project plus About, each with that project's picture spiraling down it. The page falls away to show them, and you fall down the one you pick. They all fit on one screen (a phone scrolls), so the camera, the sheet grid, the guide lines, dragging and zooming are removed. "Hold still" stops the swirl. | Bonnie: "the floor view of the site should just be kind of a bunch of swirling rabbit holes." `RabbitHoles.{tsx,css}`, `holes.ts`, `Floor.{tsx,css}`, `floor.ts`; removed `camera.ts`, `useRoam.ts`. |
| 2026-12-29 | **The carrot, the drop and the dip.** For the last 6 of the 18 seconds the cursor counts down and grows into a carrot. At full carrot Jagged Rabbit bites it, the floor drops out, he hops across the holes with it and dives down one. Wherever he lands the whole floor dips and springs back, and the holes and names shift with it. The carrot is steel and cyan, because he never goes with orange. Stopped after the drop, he leaves you with the holes. | Bonnie's story, in order: the countdown, "full carrot", "have the floor drop out", "it just hops in one", and the dip in the style of the Kinedic Drop. `Carrot.tsx`, `RabbitRun.tsx`, `JaggedRabbit.tsx`, `holes.ts` (`dip`). |
| 2026-12-30 | **A stop halfway down.** The first time in a visit that Jagged Rabbit takes someone, the fall slows until they hang there with him and pieces of the floor, and it says "This is what just happened to you." and who he is. Two buttons: Keep falling, Take me back up. No timer. Later times go straight down. | Bonnie: "a little waiting zone", "it suspends the drop", "then describe what the Jagged Rabbit is". `Limbo.{tsx,css}`, `Floor.tsx` (`overview`), `RabbitRun.tsx` and `JaggedRabbit.tsx` (`hangRef`). |
| 2026-12-30 | **A briefcase in every header** with a lightning bolt in it: résumé, mini portfolio (PDF, 8 pages) and LinkedIn, for anyone hiring who is in a hurry. Jagged Rabbit doesn't come out while it's open. | Bonnie: the original plan for the portfolio. `Briefcase/`, `SheetMast`, `scripts/portfolio-pdf.mjs`. |
| 2026-12-30 | **Jagged Rabbit's jumps warp the entire site**, not just the floor under the landing: a displacement filter over everything on screen, spreading from wherever the rabbit is. Small on each hop, big on the final jump, then the fall. Site copy no longer calls the rabbit "he". | Bonnie: "the final jump should warp the entire site", "a layer over everything", like the Kinedic Drop; and the rabbit may be a girl. `Warp.tsx`, `RabbitRun.tsx` (`onPlunge`), `Limbo.tsx`. |
| 2026-12-30 | **The name appears with Jagged Rabbit, and the page ripples from the start**: coming out, the leap and the bite now warp the whole site too, before the hops and the final jump. The look at you is longer (0.9s) so the name can be read. | Bonnie: "the name Jagged Rabbit should appear, and from the very beginning, when it jumps, it starts rippling the whole page." `RabbitRun.{tsx,css}` (`onJolt`). |
| 2026-12-30 | **Falling down a hole is a black hole.** The whole floor, the other holes, their names and the buttons are dragged round, stretched and swallowed, nearest first; then you go in. 2.1s instead of 1.3s. | Bonnie: "make the whole page look like it's getting sucked down into like a black hole." `holes.ts` (`gone`, `uSuck`, `uPull`), `RabbitHoles.tsx` (`dive`). |
| 2026-12-30 | **The stop halfway is now a freeze**, not a slow hang: everything halts on one frame, half fallen, and turns cold. It also gives the rules of the game. | Bonnie: "make it very much look like everything just froze"; "so people know the rules of the game." `Limbo.{tsx,css}`, `Floor.tsx` (`freeze`), `Warp.tsx` (`freeze`). |
| 2026-12-29 | **Litsteel is now Flyli** (said like "flying lion"), Bonnie's choice. Old links and demo pages still land on it. |
| 2026-12-29 | **The whole case is the way in.** Pointing at a case brings up its description and Go, and a click anywhere on it goes; on touch the first tap shows them and the second goes. It was a tap to open, then the Go button only. |
| 2026-12-29 | **Jagged Rabbit has sound: just clicks.** Made in code, timed to every step of the run and the black hole. Off until a Sound button is pressed (in the freeze, and in the view from above), because nothing on the site starts sound by itself. |
| 2026-12-30 | **One header on every page** (`SheetMast`): the mark (Home; on Home, the top), Index and About, then the page's meta line and the briefcase. The "← Back to …" label and "View from above" left the bar; a project page keeps "← Index" and "View from above" at its foot, and the browser's back still works. Index from another page goes Home and then to the index; About is marked as the current page with an underline. | Bonnie: "keep the header with the path to about the same all the time." |
| 2026-12-30 | **Headings in Industry Inc** (Bonnie's Adobe Fonts web project `xyh6vxg`, linked in `index.html`): every h1 in Industry Inc Base; display h2s in Inline, display h3s in Stencil (`--rmk-font-h1/-h2/-h3` in tokens.css; swap a style there). One weight, so 400 with no faked bold. The h2s lost the cyan/red fringe (it muddied the inline); h1 keeps it. Small mono labels stay Space Mono. | Bonnie: condensed Archivo is "too much with all of the other stuff"; "h1 should be just base", the other styles "can be used in h2, h3". |
| 2026-12-30 | **Case plates in Industry Inc Base:** each project's name on its trophy-case plate uses the h1 font (`.case__name`); everything inside the case stays as it is. | Bonnie: make the names at the bottom of each card "basic"; "I love the choices of inner card." |
| 2026-12-30 | **QA pass (Bonnie's P1 list).** Trophy cases rest at 55% instead of 22% and light up 12% before they reach the screen (their own observer in `useSheetLights`; text rows and media unchanged). Home's bar reads "20 projects · 14 live · Ravenna OH", both counted from `projects.ts` (Bounce Cal counts as live: in daily use). MKRMK sizes to its column (`cqi`) and only clips sideways. About: the merged body (Cleveland flyers, prepress, the self-taught web, studio and pharma, agile in one line), with agile, the five whys and "details" taken out of "What it's like to work with me" so nothing repeats. Facts beside the portrait: Availability, Role, Base, Depth, Tools (only what the projects list), Contact (résumé, email, LinkedIn). | Bonnie's QA brief; "please remove, I also dislike the repetition"; "I would relocate on conditions"; email yes, but no spam. |
| 2026-12-30 | **Wayfinding in the reading face:** Index, About and Hiring? are Inter 600 at 17px (15px on phones), spaced capitals, the same on every device; the current page gets a 3px amber underline. Display fonts stay on headings. | Bonnie: "my brain doesn't like index, about, and hiring? being in that font. They need to be more prominent. Wayfinding is important." |
| 2026-12-30 | **No "The work" block on Home:** its label and divider are gone, so the first group tab comes straight after the hero. The h2 stays for screen readers (visually hidden), and Index still scrolls there. | Bonnie: "it breaks the flow, takes up real estate." |
| 2026-12-30 | **"Industry Inc" out of the display stack:** Bonnie's Mac has it activated in Creative Cloud, so Chrome drew outline Industry in the header, her name and other display text, while visitors got Archivo. Industry now comes only from the web project, by style name (`industry-inc-base` …). | Seen in Bonnie's screenshot from Chrome on her Mac. |
| 2026-12-31 | **New About headline:** "I design systems that scale—and build the interfaces that bring them to life." (replaces "I make things that didn't exist until I wanted them to."). | Bonnie's words. |
| 2026-12-31 | **The freeze speaks in Bonnie's words:** "FUN IN ANY ACCENT!", "Never go full carrot.", who Jagged Rabbit is, and the three rules as short bold leads (the seconds still come from `floor.idleMs`). | Bonnie's copy. |
| 2026-12-31 | **A Themes gallery:** a new index group, Themes, after Complex interfaces, holding Flyli (moved from Complex interfaces) and the new **Velvet Risograph**, both full width (Flyli's headline crops at half). Velvet Risograph's demo is a poster and a zine spread that print, so her themes read as style guides for print and screen, not only web themes. Numbers from 07 on shift by one. | Bonnie asked for the gallery and chose the poster / zine demo; Velvet Risograph not on sale yet. |
| 2027-01-01 | **The freeze heading is "Dinner is served."** "Never go full carrot." came out: "never go full ___" is Tropic Thunder's catchphrase, an earworm rather than her own line. | Bonnie caught it (the pattern stuck because it was the first time she'd heard it) and picked the new line. |
| 2027-01-01 | **The freeze heading is "Don’t let your cursor carrot."**, replacing "Dinner is served." the same day. | What Bonnie meant all along: don't let your mouse turn into a carrot. |
| 2027-01-01 | **Take me back up means it:** back to the same page, scroll spot and focus they were taken from (it used to land at the top of Home), and Jagged Rabbit doesn't come again this visit (`rmk-rabbit-off` in sessionStorage). Esc does the same. | Bonnie's rule. Tested in Chrome: back at the same spot, no carrot 24 s later. |
