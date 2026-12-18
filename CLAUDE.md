# Kai Tran Portfolio — CLAUDE.md

Next 16 / React 19 / Tailwind v4 / TypeScript.

## Current state

The homepage and `/works` are being rebuilt in a design direction called
**K-Zen** on the `explore/k-zen` branch (not merged to `main`). `main` holds
the pre-K-Zen baseline. `/about` was rebuilt as the shelf page on
`explore/proto-about` (2026-10-18, see `AboutPage` below) and merged into
`explore/cal-v4-copy` on 2026-10-24. `/play` became the playground grid on 2026-11-02 (see
`PlayGrid` below). The résumé lives only in the bookmark; the `/resume` page and the old text `Navigation` were removed
2026-11-02.

## Review preview and the parked password gate (2026-10-25, opened 2026-11-02)

- `explore/brand-system` (carries cal-v4-copy, K-Zen, /works, /about) is
  pushed and deploys to Vercel project `howdyimkais-projects/kai-portfolio-2026`.
  Reviewers get the branch alias
  `kai-portfolio-2026-git-explore-bran-428c65-howdyimkais-projects.vercel.app/works/cal`.
  **This repo is the live site** (corrected 2026-11-07; it used to say howdyimkai.com was Framer, but
  an iPad screenshot showed this code serving there). GitHub `howdyimkai/portfolio-2026` is linked to
  Vercel: pushing a branch builds a preview, and pushing `main` deploys to production at howdyimkai.com.
  Branch for fixes, check the preview, and only merge to `main` when Kai says to (he said so for
  `fix/shelf-zoom-webkit`, 2026-11-07).
- Kai runs `git push` (auto mode blocks Claude's push). Each push rebuilds the preview.
- **The case studies are open** (Kai, 2026-11-02): there is no `src/proxy.ts`, so `/works/cal` and
  `/works/brand-system` need no password. Both are indexed and in the sitemap since 2026-11-02. The gate is **parked** for future
  private projects: `src/lib/unlock-gate.ts` (its comment says how to switch it back on with a
  `src/proxy.ts` and a matcher), the `/unlock` page (`src/app/unlock/`, still reachable, noindex) and
  `src/lib/unlock.ts` (30 day httpOnly cookie holding a hash of `CASE_STUDY_PASSWORD`, so changing the
  password signs everyone out; unset password = locked). When it's on, its matcher also catches files
  in that page's `public/works/<case>/` folder.
- Vercel refuses to deploy vulnerable Next versions (16.0.1 was blocked). Next is on 16.4.6
  (`^16.4.6`), npm audit clean as of 2026-11-16.
- `/proto/*` and `/pieces/*` stay reachable locally and on Vercel previews, and 404 on the production
  deployment (`VERCEL_ENV === 'production'` in their `layout.tsx`). `robots.ts` and
  `sitemap.ts` assume the site lives at howdyimkai.com (`metadataBase`).

## Taste (read first)

- **Calm page, playful touch.** Zen garden for structure: one sand tray,
  generous space, quiet type. The play lives in the interactions (rake,
  eraser, blossom, sweep), not in decoration. If everything moves, nothing
  feels thoughtful.
- **Felt toys, not photos.** Every object reads as handmade felt or clay
  (moss, rocks, pony, cowboy hat, star). Nothing photoreal. If a new asset
  looks like a photo, flag it instead of shipping it.
- **Works for someone who never touches it.** The hero has to land before
  anyone rakes or erases. Interactions are a bonus, never the only way to
  get the message.
- **Hand-made over generated.** Titles, principles, and brush strokes are
  Kai's drawn assets. Never recreate them with fonts, gradients, or CSS.

## Positioning & copy (locked 2026-10-10)

Copy source of truth: `~/Desktop/Claude-Workspace/projects/2026-10-PortfolioSprint/strategy/Positioning Brainstorm.md`.
Voice rules: `~/Desktop/Claude-Workspace/context/brand-voice.md` (sentence
case, no em dashes or hyphens in creative copy, no buzzwords).

- **Never "Design Engineer"** in visible copy. Kai is a "designer and tinkerer."
  The title stays off the site until announced.
- **H1:** Designer and tinkerer. I make learning feel like play.
- **Card order:** Tallo's Cal Quiz leads `/works` as the featured card, then Design
  Garden (Kai, 2026-11-28; was Design Garden first). Don't put the Tallo quiz
  numbers in the footer or hero.
- **Footer (every page):** I'm a designer and tinkerer who sweeps the gap
  between marketing and product, with roots in film and games. I translate
  pixels, stories and code, and I tinker and wrestle with AI until ideas
  work. My specialty is making hard things feel easy, with a sprinkle of
  whimsy. Sweep icon sits beside it.
- **CTA:** Come play. Say howdy at [email]

**Selected works live on `/works`, not under the hero (Kai, 2026-10-16).**
This replaces the 2026-10-10 plan to make the homepage scroll. The homepage
stays one full-bleed screen with no footer; the shelf's "selected works" toy
is the way in. `/works` uses the same `ShelfNav` on white grid paper
(`.grid-sheet`) with three cards: Design Garden, Tallo's Cal Quiz, Tallo Brand
System. Tallo's Cal Quiz links to the Cal case study (`/works/cal`, still noindex); Tallo Brand
System links to `/works/brand-system` (noindex, built on `explore/brand-system`
from `BUILD-PLAN_BrandSystem_ClaudeCode.md`). ApolloEd is the fifth card since 2026-11-16
(`explore/apolloed`), its masked laptop loop playing on hover only (`video.hover`). The cards are a
bento since 2026-11-28 (`/proto/works-bento`, "Cal steps out"): from 1024px the Cal Quiz is two
columns wide with Design Garden beside it and the other three below (page max 1440); 768 to 1023
it takes the first row over a 2×2; phones stack, Cal first. Its window is centered with the default
Cal on screen, and the quiz's artist persona stands on the ledge at the right, from 768px only
(`featured` + `cover.guest`, `project-card.css`). Balance pass
2026-11-16: every other product screen shows at 86% of its cover (`video.screen` = a laptop's screen share
of its image), one blossom per card on alternating corners, hooks wrap `pretty` with a highlight
that may wrap, and Video System's still is the teaser's 2.25s frame, the episode cards fanned out. Cards are
`src/components/works/ProjectCard.tsx`, promoted from `/proto/project-card`'s
Chalkboard variant.
Since 2026-11-09 each card has a larger cover that
holds only the product, the name and role on the chalkboard, and a hover that paints the cover
blue (`CoverPaint.tsx`). Picked from `/proto/works-deck`; decision and rejected options in
`design-intent/works-layout-exploration/NOTES.md`. Not yet checked in Safari or on a phone.

**Sprint scope (updated 2026-10-11):** the homepage hero is built and Kai
likes it. Remaining sprint work: footer (every page), high level project
cards under the hero, and About v2 with the five principles on `/about`.
About copy draft lives in the Positioning Brainstorm doc.

## Design source of truth

- `design-intent/tokens.md` — colors, type, spacing, radii, motion intent.
  Read the **V2 delta** section first; it supersedes older sections below it
  where they conflict.
- `design-intent/frames/00_KaiDesignEngineer_HERO.png` (1440) and
  `00-KaiMobileHERO.png` (390) — layout truth for the homepage. When a
  position/size question comes up, measure the frame with PIL rather than
  eyeballing (see git log on `explore/k-zen` for examples of the row/col
  color-diff scanning approach used to place the garden elements).
- `design-intent/*.png` (`@2x` exports) — rendering truth for garden art.
  Never recreate these with CSS gradients/fonts. The hero title is an asset, not
  typography: `Kai-October-Hero.GIF` (2026-10-08, supersedes
  `KaiHeroTitle@2x.png`), a line-boil GIF that ping-pongs 7 unique drawings
  at 140ms. Shipped as a 7-cell sprite strip in scrambled order (1-4-2-6-3-7-5,
  `public/hero/kai-hero-october-boil.webp`, `cwebp -q 60 -alpha_q 50 -m 6`,
  ~320KB) stepped by the `.title-boil` keyframe in `globals.css`, plus a
  first-frame still that paints first and feeds the ink grid. Not an animated
  WebP on purpose: the title rests and only wiggles while hovered (desktop:
  hit-tested from the plot's pointer events, since the title layer is
  pointer-events-none; mobile: a tap plays one loop), finishing one loop after
  the pointer leaves, which needs `animation-play-state`. Kai, 2026-10-08:
  auto-boiling on load / garden entry "feels kinda abrupt". Current tool art:
  `Teethrake4prongs-2x.png` (teeth rake — also the groove SCALE truth: 4
  tines, drawn band ≈ its prong span at the cursor. Rake and eraser cursors
  are 48px since 2026-10-24, 20% up, while blossom stays 40px; ~15.8px between
  outer tine centers) and `cherryblossomstampNEW@2x.png` (blossom).
  `teethrake@2x.png` / `blossomstamp@2x.png` are superseded originals.
- `design-intent/GardenRakeStudy.mov` — 176MB real-raking study video,
  deliberately untracked (gitignored); lives only on Kai's machine. Was the
  reference for groove mark character; the heavy trench+ridge rendering
  derived from it was reverted 2026-07-13, but it stays the reference if
  mark realism comes up again.
- `design-intent/kai-tran-portfolio.dc.html` — behavior reference only for
  the rake groove algorithm (paired dark/light stroke offset ±1px; it shows
  5 tines and 6s hold — the current build uses 4 tines per the 4-prong
  asset, and 10s hold + 3s linear fade per gesture, Kai's calls 2026-07-13).
  Don't port its code directly. See the `ZenGarden` entry below for the
  current model.

## Tokens & motion

- All design tokens live in `@theme` in `src/styles/globals.css` (Tailwind v4
  CSS-native theming). There is no `tailwind.config.js` — don't recreate one.
- Watch the naming: a token `--color-foo-bar` produces utility `bg-foo-bar`,
  not `bg-bar`. (`--color-page`, `--color-hairline` etc. were deliberately
  named to avoid double-prefix utilities like `bg-bg-page`.)
- Motion decisions follow the `emil-design-eng` skill
  (`.claude/skills/emil-design-eng/SKILL.md`, installed from
  github.com/emilkowalski/skills) — specific-property transitions only,
  custom ease-out curves, `scale(0.97)` press states, hover gated behind
  `(hover: hover) and (pointer: fine)`, `prefers-reduced-motion` handling.

## Type (2026-11-28)

- Body is **Atkinson Hyperlegible** (`--font-body`, 400 and 700 only, so 500 draws as 400 and 600 as
  700), 16/26. It replaced CommitMono, which readers found hard to read. **`font-mono` is only for text
  that reads as code**: inline code, code blocks (including the Lovable prompt), file trees, file output
  lines and hex values.
- Nothing reader facing under 14px. Exceptions: Design Garden's app mockups and text inside art.
- Case studies: reading text, intro line, stat labels and header details 18px; eyebrows, attributions,
  header labels and stat footnotes 16px. Shelf labels and the résumé ribbon 16px on screen.
- Older notes below that call UI text "mono" predate this swap.

## Light and dark (2026-11-28)

- Follows the device until the visitor uses `ThemeToggle` (left of the wordmark; in the phone bar left
  of sound). A choice that matches the device is forgotten. State: `src/lib/theme.ts`;
  `themeScript.ts` sets `data-theme` in `<head>` before paint.
- Same token names, dark values. **Every dark override lives in `src/styles/dark.css`.** New chrome uses
  `bg-surface`, `bg-surface-high` and `text-on-ink`, never `bg-white` or `text-white` on an ink fill.
- `.theme-light` keeps a subtree light: résumé and career rodeo sheets, Cal type specimens, Design
  Garden app mockups. Blue painted hero panels keep dark ink. The early Cal sketches sit on white.
  Nav ink uses `--nav-art-filter` and `--nav-chip-ink` (the shelf overrides are `!important` utilities).
- Garden: sand is `#54442F` (Kai's pick; the handoff's `#3B2F22` was too dark), made by multiplying the
  light sand art (`.garden-umber`). Groove colors are `GROOVES` in `SandGarden.tsx`, read at draw time.
  HomeFog covers with the dark grid paper. The rake and eraser get a cream edge.
- Work cards in dark: a faint see-through gray cover (8% white, 11% on hover) with a light ring.
  Kai picked it over a solid tan and over the light frost, which read as flat grey: quiet over contrast.
- Checks (2026-11-28): text contrast scanned on 10 pages at 390 and 1440; only three labels inside the
  Design Garden mockup fall short. **Not checked in Safari or on a real phone.** To verify, use a
  production build (`portfolio-prod` in launch.json): a long-running dev server served stale CSS.
- **Stand-in:** Kai's drawn ink (wordmark, hero title, psst note, principles, About lettering,
  playground title) is turned cream with a CSS invert (`.garden-ink` also turns the hue so the blue brush strokes stay blue). Not yet approved as final; drawn light versions would replace it.
  Never redraw the art.
- Source plan: the sprint folder's `dark-mode-handoff.md`.

## Key components

- **`AppShell`** (`src/components/AppShell.tsx`) — route-aware shell used by
  `layout.tsx`. The homepage is the **Full bleed sandbox** (promoted from
  `/proto/garden-full?v=2`, 2026-10-15): `<main>` locked to `h-[100dvh]` with
  `overflow-hidden`, and `SandboxHome` (`src/components/SandboxHome.tsx`) brings
  its own floating `ShelfNav` over `SandGarden layout="bleed"`. No footer on `/`.
  A "see selected works" pill (`WorksPill`, 2026-11-02, `design-intent/works-nudge-exploration/NOTES.md`)
  sits bottom right on desktop and above the tool rail on phones, as a plain way into `/works`.
  `HomeFog` (2026-11-07, after the sprint's `inspiration/rug-reveal.mov`) covers the window in the
  grid paper on a fresh load of `/` only, then clears it outward from the title (`data-fog-origin`) in
  blotchy clumps over 1.5s: a coarse distance + noise mask stretched over a canvas. Clicking the
  wordmark (shelf or phone bar) while already home replays it after a 200ms fade to paper
  (`replayHomeFog`, 2026-11-29). Never on a click home from another page (every time wears thin),
  never under reduced motion; a CSS fallback fades the paper at 3.5s if the script never runs (was 2.6s until 2026-11-16).
  `/pieces/*` renders bare (one piece of the site on its own, for recordings).
  `/works`, its case studies, `/about` and `/play` use `ShelfNav` + `Footer` on white grid paper; below
  md the shelf gives way to `PhoneMenu` (paper bar + hamburger opening a one-column shelf) and
  case studies get a chalk `ChapterSheet` chip. Any unknown path (the 404) gets the same shelf chrome. The 404 (`not-found.tsx`, the pony) and the error page
  (`error.tsx`, the open cassette) share `components/stray/StrayPage`. The favicon and app icons are
  the shelf's felt hat (`src/app/favicon.ico`, `icon.png`, `apple-icon.png`, from `nav/shelf/hat.webp`,
  which is the only copy, 138×84). The black-ink wordmark overrides in AppShell and
  `SandboxHome` target `.shelf-wordmark img`, since `.shelf-wordmark` is now the link.
- **`ShelfNav`** (`src/components/shelf/`) — the homepage nav (AppShell renders it
  on every shelf page). A shadow-box shelf of felt toys drawn at 1× shelf
  units and scaled by `--zoom` (0.86 phones, 1.4 md+). Hover runs the "Tic" motion in
  `shelfMotion.ts`; the broom button sweeps the toys off and leaves a plain text row.
  Since 2026-10-28 a broom crosses the shelf (528ms): one animated `@property --tip`
  (bristle x) drives the broom, pushes each toy off and masks each chalk label away behind
  it; the per-cubby `--right`/`--hit`/`--lx` values in `shelf-nav.css` are solved from
  `TOYS`, so moving a toy means redoing them. The swept broom is a stand-in (the chip's
  glyph, straw); it wants felt art (`design-intent/broom-sweep-exploration/NOTES.md`).
  Since 2026-12-13 `BroomNotes` explains the broom, right of its chip: Kai's handwritten "let's tidy
  up this nav" on hover or keyboard focus, then the "remove friction" principle on a paper slip after
  each sweep. Below 1100px both sit under the shelf's right end. Touch devices get only the slip.
  Taller than the old bar, so `Hero.tsx` shrinks the garden on short desktop screens to
  keep the tool cards at the fold. "field notes" (the pencil) is `external` in `TOYS` and opens
  Kai's Substack in a new tab from the shelf, the swept text row and `PhoneMenu` (2026-11-02). The "howdy im Kai" wordmark links home on every shelf page
  (2026-10-24), like `PhoneMenu`'s. Decision record: `design-intent/nav-exploration/NOTES.md`.
- **`AboutPage`** (`src/components/about/`) — `/about`, the "Shadow box" picked
  from `/proto/about` (decision + rejected options:
  `design-intent/about-exploration/NOTES.md`). Three floating birch planks of
  felt objects (`AboutShelf`, driven by `data.ts`; moving an object is changing
  its `shelf`; the principles frame hangs on the wall above the shelves on desktop, beside them at md) to the right of the bio panel (left, sticky), which never changes.
  Picking an object opens its "currently into" card as a drawer under that plank (`ShelfCaption`,
  "Shelf drawer" from `/proto/about-detail`, 2026-11-02) with a notch pointing at it, ← → through
  the cards in shelf order, and the other objects dimmed. Every hover moment is CSS over a
  single image (no paired on/off exports) and fires on mouse hover or keyboard
  focus only, via `data-on`. AppShell gives `/about` the same chrome as `/works`
  (shelf nav, `PhoneMenu` below md, footer, white grid paper `.grid-sheet`). Card copy is final as of 2026-11-02 (source: the sprint folder's `about-me/ABOUT_Final.md`, "On my shelf").
  The cowboy hat on the top shelf (under the "what I'm into" label) opens **my career rodeo**
  (`CareerRodeo.tsx` + `RodeoTrail.tsx`, "Reel", 2026-10-30, decision record
  `design-intent/career-rodeo-exploration/NOTES.md`): the résumé's paper sheet with four era cards on
  a rope. The sheet never scrolls by itself; the hat holds a line ~42% down and drag, wheel and swipe
  all move it along the rope, so the photos reveal as it reaches each pin. Era copy, labels and the
  closing line are `ERAS` / `RODEO_*` in `data.ts`; art in `public/about/rodeo/`. Hat and rope are stand-ins.
  The cactus grows Kai's felt flower while its card is open (`bloom` in `data.ts`). The rodeo ends with
  Kai's stamp beside a Copy email button (`SayHowdy`, shared with the résumé). On phones the
  principles frame sits above the shelves.
  Sources: `design-intent/about-shelf/` (Paper exports), WebPs in `public/about/`.
- **`PlayGrid`** (`src/components/play/`) — `/play`, "Gallery" picked from `/proto/play` on 2026-11-02
  (decision + rejected options: `design-intent/play-exploration/NOTES.md`). Ten tiles in four rows
  (`items.ts`; copy and media from the sprint folder's `playground/IMPLEMENTATION_Playground.md`),
  raised on the page color and standing on the /works chalkboard's wooden ledge at half height. Loops
  are muted MP4/WebM in `public/play/` that play only on screen and never under reduced motion
  (posters instead); roasts use the case study Toggle's control, opening on after. The title is
  Kai's hand-drawn line boil, stepped like the hero's and boiling only on hover. Only three tiles link
  (`LinkTile`, 2026-11-28): Taiyaki Tastebook and Kitchen timer (which replaced the wide Ruler nav) and
  Lenny's Lightning Round (a still of its home screen on muted orange) open the live prototypes on `lab.howdyimkai.com` (the separate `playground` repo and Vercel project) with the
  /works paint on hover (`works/cover-paint.css`). Their videos and the still are captures, so redo
  them if a prototype's look changes. All three link cards carry a two line blurb (about 85
  characters) so the first row balances. **Link arrows:** iOS draws a bare U+2197 as a blue emoji, so
  write it as `{'\u2197\uFE0E'}` anywhere it appears.
  Little Feltlings leads the grid (2026-12-09; four link tiles now, Bootcamp removed). `SparkleTrail`
  gives /play only a glitter cursor and star trail, desktop mouse only (`play.css`, `.play-sparkle`).
  Never use the Design Garden Harvest video here (crew faces).
- **`Footer`** (`src/components/Footer.tsx` + `footer.css`) — every page but `/`: "Chalkboard", picked
  from `/works/proto-footer` on 2026-11-02 (decision + rejected options:
  `design-intent/footer-exploration/NOTES.md`). A band of the /works board with its wooden ledge on top;
  Kai's rodeo stamp beside "Come play. Say howdy.", Copy email (`SayHowdy`) and the phone menu's socials
  as chalk rings under it, the locked blurb with the shelf broom on the right and the copyright under
  its bottom right. Socials live in `shelf/socials.ts`, shared with `PhoneMenu`.
- **`ResumeBookmark`** (`src/components/resume/`) — a red felt ribbon hanging from the top
  edge right of the shelf on every shelf page (home, `/works*`, `/about`; AppShell mounts it),
  opening the résumé on paper over the page ("Tug", from `/proto/resume-bookmark`, decision record
  `design-intent/resume-bookmark-exploration/NOTES.md`). Its label matches the shelf's cubby
  labels and its width follows the label, both read from the shelf's top (36px) and `--shelf-zoom`.
  Since 2026-10-27 the homepage shelf uses the same size and top as /works on desktop. It's in the tools' quiet zone (`.rb`).
  Below 768px the ribbon is a **woven label patch** inside the paper bar (Kai, 2026-12-12, so
  nothing juts down over the page): `patch-standin.svg`, cream with dark lettering, `.rb-patch` in
  `resume.css`. Stand-in art; Kai picked cream over red (2026-12-12).
  `Resume.tsx` is the one copy of the résumé text (from `Resume_2026-10_Draft.md`, site header
  without email or city); the sheet renders it with `online` for the longer speaking section.
  Felt art and paper are SVG stand-ins (`public/resume-bookmark/*-standin.svg`); the PDF at
  `public/resume/Kai-Tran-Resume.pdf` is Kai's export and doesn't exist yet.
- **Sound effects** (`src/lib/sfx.ts`, 2026-11-02, decision record
  `design-intent/sfx-exploration/NOTES.md`) — earshot bank renders (made in code, no
  recordings) in `public/sfx/`, plus the rake's sand hiss synthesized live with Web Audio. Only on
  things a visitor chooses to do: tool pick up and put down, blossom stamp (C pentatonic kalimba),
  principle reveal, rake and eraser (a softer hiss), shelf broom, résumé bookmark, Copy email. Nothing on hover or page load.
  `SoundToggle` lives in a chip left of the shelf's broom, in the phone bar left of the hamburger
  (both moved there 2026-11-07, off the tool rail and the phone menu's bottom) and in the footer, and
  shares one remembered mute. Re-render sounds with `design-intent/sfx-exploration/render.sh` (earshot is in
  `~/Desktop/Claude-Workspace/tools/earshot`, installed without torch, which has no Intel Mac wheels).
- **`ZenGarden`** — self-contained canvas-based tool system (teeth rake,
  eraser rake, blossom stamp). Rake/eraser act on **hover alone** — drawing
  starts on `pointerenter` and continues on every `pointermove`, no
  click-and-drag required (this was changed after user feedback that drag
  was hard to use). Putting a tool down (2026-10-24): click it again, press
  Escape, or use the rail's "put down" button; within 32px of the shelf
  the held tool goes quiet so the nav can be reached
  (`design-intent/tool-exit-exploration/NOTES.md`). R, E and B pick the
  rake, eraser and blossom (the held tool's key puts it down). Blossom is still click-to-stamp (a discrete placement,
  not a drag gesture). Desktop and mobile have separate element positions
  (measured off the two `00_*` frames) since the plot is landscape on
  desktop and portrait on mobile (`sand.webp` vs `sand-portrait.webp`).
  Every `<Image>` in the garden needs `draggable={false}` — next/image
  renders real `<img>` tags, which are draggable by default and will hijack
  a mouse gesture mid-stroke otherwise. Grooves **hold 10s then fade over
  3s, linearly** (Kai's call, 2026-07-13) — the subtle paired dark/light
  pinstripe per tine, not the heavier trench+ridge stack from the
  GardenRakeStudy.mov detour. There is no persistent offscreen layer:
  every live rake chunk is kept in a plain list and the whole population
  is redrawn from scratch each frame in chronological order, so a chunk's
  carve pass (`destination-out` along its center path) only ever erases
  chunks drawn before it — this is what makes a gesture carve over its own
  earlier path (rolling ~120px chunks, same as before) or over an older,
  not-yet-faded gesture. Aging is per gesture, not per chunk: a gesture's
  chunks all render at full alpha while it's still being raked, and only
  start their hold/fade clock together once the gesture ends. The eraser
  reverts to whole-chunk removal (hit-testing each chunk's raw points
  against a radius) rather than a pixel wipe, since there's no persistent
  layer left to wipe into; blossoms stay object-based (React state) and
  are removed whole when the eraser passes near enough. Resize clears all
  live chunks and cancels the in-progress gesture — raked sand resets to
  smooth across a breakpoint change rather than warping old paths into new
  plot geometry, and since every chunk fades out within 13s regardless,
  this is never a jarring loss.

  **Raked rest state (2026-12-17):** the sand is never blank. Rings of grooves sit around each stone
  (`[data-stone]`), drawn under the live grooves from Kai's saved keeper `src/lib/rest-pattern.json`
  (`renderRest` in `src/lib/restPattern.ts`, seeded, a pure function of the config). The rake carves
  through them and they heal back in as the groove fades; the eraser restores them at once. Each stone
  has a soft contact shadow (`--rest-shadow`). Tune on `/proto/raked-rest` (Save rewrites the keeper);
  field line modes exist there but Kai kept rings only. Groove anatomy lives in `src/lib/grooves.ts`.
  Notes: `design-intent/raked-rest-exploration/NOTES.md`.

  **Pulled, not pushed (2026-07-13):** the rake/eraser head is a towed
  point, not the raw pointer. It trails `RAKE_FOLLOW_DIST` (24px) behind
  the pointer along the head→pointer line — caster/tractrix follow, the
  same math as a trailer behind a car — recomputed on every pointer sample
  including coalesced ones (`stepHead` in `ZenGarden.tsx`). Grooves are
  generated from the head's path, not the pointer's, so a fast zigzag hand
  motion sweeps into arcs instead of snapping to sharp corners. The cursor
  renders at the head position, rotated so the handle points from the head
  toward the pointer (`CURSOR_HANDLE_OFFSET_DEG`, -90° — the mirror of the
  old push-mode +90°, since pulling swaps which end leads). On every
  (re)arm — `pointerenter`, tool switch, resize — the head is reset to
  `null`, a signal consumed by the next `pointermove` sample to snap the
  head onto the pointer rather than stepping from a stale position; it
  then falls behind naturally as the pointer pulls away. A second gate,
  `HEAD_MIN_TRAVEL` (6px), withholds the first groove point until the head
  has accumulated that much of its own travel, so the moment it starts
  moving can't stamp a short stub. The eraser uses the same towed head
  (`eraseAt` receives head positions, not raw pointer positions); blossom
  stamping is untouched — still a discrete click at the raw pointer. All
  of this is isolated to `stepHead` + three constants at the top of the
  file plus the towed branch in `handlePointerMove`, so it's revertible
  without touching the groove rendering system described above.

  **Erase-the-name reveal (2026-09-29; on phones too in the full-bleed homepage since
  2026-11-02, with both hints, the title's top at 184px and the principle centered on it):** sweeping the eraser
  over the hero title wipes it away, then — after a 1s beat of
  bare sand (`REVEAL_DELAY_MS`, 2026-10-08) — plays one of Kai's five
  hand-written principles as a write-on video, holds, and fades back to the
  title (shuffled bag, no repeat at the seam). **Pixel erase** (2026-10-28,
  `design-intent/eraser-reveal-exploration/NOTES.md`): the title is drawn in
  an `EraseCanvas` (same still + boil strip, stepped in JS) and the eraser cuts
  out only what the towed head's swept SEGMENT passes over, with a soft grainy
  dab; erased strokes live on their own layer so the rest keeps boiling.
  Progress is real ink gone (alpha × erase on a 96px copy); 60% triggers
  (`ERASE_THRESHOLD`). This replaced a 16×6 grid that faded the whole title at
  once. Title and principles are 15% larger since (title 67u, principle 77u). A
  returning title isn't erasable until the eraser has left its box once, or the
  stroke that cleared the principle carves into it. A caption under the title ("psst, try the eraser above") fades in
  after 4s and leaves for good once the eraser first touches the title; halfway
  to the reveal it says "keep going, try an infinity pattern"
  until the reveal fires (`design-intent/hint-exploration/NOTES.md`). The 4s read clock starts when the video ends; the returns use an
  even ease-in-out, since the shared strong ease-out made a 900ms fade look
  like a snap.
  **Phones have their own set** (2026-12-12): below 768px, `PHONE_PRINCIPLES` swaps in Kai's three
  and four line redraws from `public/principles/phone/` (720×480, shown 3:2 at up to 300px wide,
  centered on the title), with their own alt text ("rather than add to it", "shine and shimmer").
  All five are cut from one video, `portfolio-mobile-loop.mp4` in Kai's iCloud `Content-hub/Portfolio`:
  art in the 816×544 band from y=272; frames delight 55–114, content 116–167, removefriction 170–217,
  solidsystems 221–262, simple 265–302 then 0. Levelled with `255*((v-25)/217)^1.15`, each block
  centered on its ink.
  Videos live in `public/principles/` (`.mp4` + final-frame `.webp` poster,
  which is the whole reveal under reduced motion). They're blended onto the
  sand with `mix-blend-multiply` on the **wrapper**, not the `<video>` — the
  wrapper's opacity isolates it, so a child blend leaves a white box.
  `filter: blur` over a `<video>` draws a dark frame at the layer edges
  (multiply makes it visible), so when the write-on ends the video is swapped
  for its identical still (an `EraseCanvas` of the `.webp`, ink measured as
  darkness), and blur is only ever applied to the still.
  The principle is **erasable** like the title (pixel erase) — but only once
  its writing has finished, because the wipe that erased the title is usually
  still moving over the same spot. 60% erased → title
  returns; partly erased then left alone for 2.5s → finishes on its own;
  never touched → the 4s read timer returns it.
  Sources are `design-intent/principles-v2/*` (bolder brush, two lines,
  2026-10-08; v1 single-line originals stay in `design-intent/principles/`).
  v2 clips already start blank, so regenerate by dropping any leading blank
  frames, `hue=s=0` + `curves=all='0/0 0.88/1 1/1'` to level the paper to pure
  white, then padding white and cropping at native scale to a shared 1440×540
  frame centered on each ink bbox so the handwriting scale matches. Verifying
  with synthetic events: React's `onPointerEnter` is driven by `pointerover`,
  not `pointerenter`.

## Case study content (source of record, 2026-10-28)

`src/content/case-studies/<case>.ts` **is** the shipped copy. The drafts in
`~/Desktop/Claude-Workspace/projects/2026-10-PortfolioSprint/case-studies/<case>/`
are the reading copy, the build plan and the reasoning behind each decision.
Change the `.ts` first; if the two disagree, the `.ts` wins.

- Every stat on a page is backed by that folder's `data/DATA-SUMMARY.md`. Don't
  add or change a number here without it being there first.
- Reviewer notes and sign-offs live in that folder's `FEEDBACK.md`.
- Case study images are published with
  `python3 tools/publish-visual.py <src> --chapter <slug>` from the sprint folder,
  which writes webp into `public/works/<case>/<chapter>/` and prints the `src`,
  width and height. Don't hand-copy art in.
- Design Garden's built visuals are native components in Design Garden's own design
  system (Enriqueta/Inter, the app's colors), not captures: `match-card` and, for the
  garden chapter, `garden-compare` (`src/components/case-study/design-garden/`, a live
  before and after of the check in; decisions in
  `design-intent/garden-checkin-exploration/NOTES.md`). Its "before" is a faithful port of
  DesignGardenTool today, so don't restyle it. Seeded demo pair only (you and Robin).
  DesignGardenTool itself is read only from here.

- **Hero panel (2026-11-16):** a hero's tag panel (`cs-panel` inside `cs-hero`) wears the /works
  cards' blue paint (`cover-paint.webp`) instead of beige, with muted text darkened to #4A4236 for
  contrast. Chapter panels stay beige. Brand System and Video System heroes have no tag panel.
  Its outside link is a dark ink pill (`.cs-cta`, `VisualLink cta`), 40px tall with a mouse, 44 on touch.
- **Cal quiz hero (2026-12-12):** the live quiz is no longer public, so don't link to it. "See it full
  size" grows the tap-through demo to fill the window (`StepGrow`, decision record
  `design-intent/quiz-view-exploration/NOTES.md`). Its sharp desktop screens are the `-large` webps in
  `public/works/cal/hero/`; re-export both sizes if a screen changes.
- **Phone images (2026-11-15, ApolloEd):** a `src` visual or a `pair` item can carry `mobile`
  (`MobileImage` in `types.ts`): a phone version that swaps in under 640px (src) or 1024px (pair item),
  since desktop captures shrink to about a quarter on a phone. `device: true` marks a phone screen with
  a transparent outside, shown without the card outline and at most 300px wide. The shared stat strip
  is one row per stat under 640px. Shelf pages' `<main>` clips sideways overflow (`overflow-x-clip`);
  the case study backdrop used to make pages scroll sideways at 768 and 1024.
- Crop Lovable and app exports with a 24px margin around the panel outline, never flush: a flush crop
  lets the card's rounded corner and cover fit eat the outline (ApolloEd ch 7 and 8, 2026-11-15).

## Assets

- `public/garden/`, `public/nav/`, `public/hero/` — WebP, converted from
  `design-intent/` sources via `cwebp` (no new npm dependency for this).
  Garden payload budget is ~400KB total; check with
  `python3 -c "import os; print(sum(os.path.getsize(f'public/garden/{f}') for f in os.listdir('public/garden')))"`
  before adding new garden assets.

## Verifying changes

Dev server: `.claude/launch.json` has a `portfolio-dev` config
(`npm run dev`, port 3000, `autoPort: true` so it falls back to a free port
when another session holds 3000) for the Browser pane / `preview_start`.
Note: two `next dev` instances can't share this working tree (they fight
over `.next/dev/lock`) — reuse a running server via `preview_start {url}`,
or run a second server from an isolated git worktree. Always check both
1440px and 390px — desktop and mobile frequently need different values (see
`ZenGarden`'s responsive `left-[X%] md:left-[Y%]` pattern). Canvas behavior
(groove timing, fade) must be verified with in-page scripts and real
timestamps, not screenshot round-trips.
