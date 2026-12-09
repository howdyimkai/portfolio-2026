# Playground tiles — decided from /proto/play (Kai, 2026-11-02)

Brief: `~/Desktop/Claude-Workspace/projects/2026-10-PortfolioSprint/playground/IMPLEMENTATION_Playground.md`
(lineup, copy, Round 2 additions). Media sources and processed files are in that folder's
`artifacts/` and `processed/`.

## Picked: Gallery
- Raised rounded tiles on `--color-page` (#F2EBE1), the piece centered inside, caption row underneath:
  name (display font) left, `type · year` (small mono) right, the second line below in body mono.
- Rounded top, square bottom: each tile stands on the wooden ledge from the /works chalkboard
  (`public/play/ledge.webp`, the top 52 of `case-study-chalk-large.webp`'s 706px), at 50% of the
  /works ledge's height (52/706 of one column × 0.5, so wide and normal tiles match). Full /works
  height was tried and felt too heavy here.
- radius 22px (the /works cards') · gap 32px (rows 40px) · lift 3px on hover (fine pointer only) ·
  caption 13px · tile height 1.06 × column · inner padding 28px.
- Roasts use the case study Toggle's control and crossfade (`tg-seg` / `tg-view`), opening on
  after. Both captures are cropped to one canvas so nothing jumps; the hidden after loop pauses.
- Title: Kai's hand-drawn "playground" line boil, shipped like the hero title (7-drawing strip in
  1-4-2-6-3-7-5 order, 140ms steps), resting and boiling only on hover. Inked like the shelf
  wordmark (black at 85%), 208px wide (160px on phones), 20% under the first size so it doesn't
  compete with the wordmark.

## Lineup (9 tiles, 4 rows; phones are one column in the same order)
Ruler (wide) + Lightning Round · Curiosity + AI for Humans (wide) · Hobonichi (wide) + Gengar
Clefairy · Moo Deng + Claude & Cursor poster + Bootcamp.

## Rejected
- **Cubby** (recessed shadow boxes like the shelf's cubbies, chalk name labels, the piece lifting
  out of its box): belonged to the site's toy world, but eight dark recessed boxes read heavier
  than the work, and blended pieces (Moo Deng) went muddy on the darker box.
- **Graphite nav** loop: cut; Ruler took the wide tile, which also fixed its tiny labels.
- **Meow Memory Lane**: cut, didn't hold up next to the rest. Its "before" (someone else's
  memorial site) was never shipped.
- **Stacked / side by side before and after** for the roasts: replaced by the toggle, which gives
  each capture the whole tile.
- **Hobonichi's "The Latest Collections" row**: cropped off so the collage shows ~30% bigger.
- **Design Garden Harvest video**: never used (crew faces and a crew member's post).

## Copy sign-off (Kai, 2026-11-02)
Approved as shipped: the Claude & Cursor 101 line ("I designed the poster and hosted this hands-on
workshop with Ashita Achuthan."), the meta description ("Interactions, concept roasts and
illustrations by Kai Tran."), and "Ruler nav" as the nav tile's name. Media pipeline notes and open
items: the brief's "Status" section (sprint folder, `playground/IMPLEMENTATION_Playground.md`).

## Prototype link cards — "Paint", decided from /proto/play-links (Kai, 2026-11-28)
The wide Ruler nav tile is gone. Two normal tiles took its place, so row one is Taiyaki Tastebook,
Kitchen timer and Lenny's Lightning Round (ten tiles, still four rows). These two are the only tiles
that link: they open the live prototypes in a new tab.
- `https://lab.howdyimkai.com/tastebook` and `https://lab.howdyimkai.com/p/kitchen-timer`.
- Hover and keyboard focus paint the /works blue behind the piece (`CoverPaint`; its CSS now lives
  in `components/works/cover-paint.css`). The name carries a ↗ that nudges 2px. Press: tile 0.985.
- **Tastebook:** zoomed in on a phone with a dark outline like Lightning Round's. Square bottom: the
  frame runs on past the ledge, so it reads as a zoom, not a short phone. The loop is the app's own
  chef blinking and waving. Tile #f4ece3, 4:5 below 1024px so the subtitle stays readable.
- **Kitchen timer:** a 10 second run counting down while the tide rises, "Time's up!" and the wave,
  a half second fade back (about 12s). A framed screen, so the paint has somewhere to show. Tile #dff2ec.
- **Media** (`public/play/tastebook*`, `timer-run*`): frames captured from the live prototypes on
  2026-11-28 (the timer with its clock slowed to a quarter). Encode yuv420p, tv range, bt709, H.264
  level 4.0; full range JPEG colour looked washed out and threw a decode error at phone width.
  Record again if either prototype's look changes.
- **Rejected:** Quiet (only the caption said it was a link) and Pill (a resting "try it ↗" button on
  the art). A still phone screenshot, a phone with rounded bottom corners, and a still timer.

### Lenny's Lightning Round joins the link cards (2026-11-28)
Links to `https://lab.howdyimkai.com/lightning`. The two phones over a campfire are replaced by the
Tastebook zoom (dark phone, square bottom) on muted orange `#e3a780`, a softer echo of the badge.
A still, not a video, so the title and "5 real quotes. 5 guesses." always read. `play/lightning-cover.webp`
(720×1154) is the live home screen captured at a 360×577 viewport so the type is larger; capture it
again if that screen changes. The tile keeps its type, year and second line.
Blurbs (Claude drafted, Kai approved 2026-11-28): all three link cards carry a two line blurb so the
first row balances at 1440. Keep new ones to about 85 characters.

Lenny's game itself lives in the separate `playground` repo (`app/prototypes/lightning-round`, live at
`lab.howdyimkai.com/lightning` since 2026-11-28); its HOW_IT_WORKS.md holds the quote, title and
photo record. Still to check for these three cards: Safari and a real phone.

## Feltlings leads (2026-12-09)
Lineup is now Feltlings · Tastebook · Kitchen timer / Lenny's Lightning Round · AI for Humans (wide) /
Hobonichi (wide) · Curiosity / Moo Deng · Claude & Cursor poster · Gengar Clefairy. Bootcamp Sprint
Design book removed from `items.ts` (confirmed by Kai; `bootcamp-shoe.webp` is kept in
`public/play/` to restore it). Feltlings URL is live (lab.howdyimkai.com/p/felt-pet-ornament); Bootcamp removal confirmed by Kai. Placeholders: line, still (stand-in for a coloring loop)
and tint. Don't ship until the app is deployed and its footer credit line is live.

## Sparkle cursor (Kai, 2026-12-09)
Little Feltlings' glitter cursor and star trail run on /play only, for whimsy. `SparkleTrail.tsx` is a
port of the prototype's `sparkle-trail.tsx` (playground repo); art is `public/play/cursor-glitter*.png`.
Mouse and 1024px+ only; reduced motion drops both. It flags `<html>` with `.play-sparkle` while mounted.
Copied, not shared: a change in the prototype won't follow. Gold was tuned for the green mat; check it on cream.
