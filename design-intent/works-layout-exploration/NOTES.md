# Selected works layout — decided from /proto/works-deck (2026-11-09)

Problem (Kai): on /works the product image with the blossoms was too small to be
compelling. Three cards across at up to 440px left the cover window about 350px wide.

- Direction: 2×2. Two columns from 768px, one column below, in a 1200px container
- The card keeps its stacked shape: cover on top, chalkboard under it, ledge between
- Cover window fills the cover (480px wide at 1440, about 1.4× the old one)
- Name and role · year moved off the cover onto the top of the chalkboard, so the cover
  is only the product
- Browser bar redrawn for the larger window (26px, 8px dots); blossoms held to 13% and
  9.5% of the window so they stay accents
- Hook 23px from 768px (21px below), story and CTA unchanged
- Hover and keyboard focus paint the cover's background blue (`CoverPaint.tsx`):
  - texture: the painted frame of the sprint's `inspiration/Paintloop.mp4`
    (`public/works/cover-paint.webp`)
  - mask: six hand-drawn strokes of different widths and wobble, alternating direction,
    edges frayed by a noise filter
  - enter, all together: pull in 420ms (`--ease-out-strong`), fade up 240ms, and swell
    from 42% to full width over 540ms on `cubic-bezier(0.65, 0, 0.35, 1)`, so the cover
    is zebra stripes of blue and paper for a moment; a last coat fades in over 300ms
    from 260ms to close the gaps
  - exit: everything pulls off at once in 260ms
  - reduced motion: the fill appears with no transition. Touch never sees it

Rejected:
- Rows (one wide card per row, cover beside the board, 625px window): biggest cover, but
  a long page, and Kai preferred seeing two at a time
- Flashcards (the scroll deals a pinned deck, after `inspiration/flashcardmotion.mov`,
  with the top card tucking behind the stack instead of leaving the screen): pins the
  page for two screens of scroll and shows one project at a time. A card this size
  can't clear the stack without leaving the screen, so it lifted 40% and faded through
  the swap
- Shuffle (the same deck dealt by buttons, arrow keys or a tap on the stack): hides
  three projects behind a click
- Slowing Paintloop.mp4 itself: it is a still with a six frame wipe, so it would stutter
- Paint as five even gradient bands: too uniform, read as a machine wipe
- Paint strokes one after another over about 1s (280, 200, 310, 225, 290, 175ms starting
  at 0, 175, 295, 510, 630, 810ms): natural, but slow
- Exit as a stroke by stroke rewind: slower still, and crossing the grid left several
  cards unpainting at once
- Swell starting after the pull-in (at 220ms): read as two moves and stuttered

Review pass (2026-11-09, emil-ui-review):
- Cover and board sit on the page grid's rows (subgrid), so a row shares one cover height
  and the ledges line up. Before, Design Garden's cover was 18px shorter than Cal's
- Page top padding 56 → 24px and cover padding 44/36 → 36/32px from 768px: at 1440 the
  first row's hooks end at y=783, inside a browser window on a 900px screen. The story and
  link stay below the fold on purpose; the whole card is the link
- Browser screens hold 800×448 in CSS, so the cover keeps its height before the image loads
- Cal and Brand System covers re-exported at 1200px (Cal from the hero's 1600px plate; the
  setup walkthrough recaptured at 883px wide, role step, 3×)

Five cards (2026-11-16, explore/apolloed, 1ced297..d7bfe13):
- ApolloEd is the fifth card. Its cover is the case study hero's laptop lid with the corner mask,
  playing on hover only (`video.hover`), like the Video System teaser
- Layout: tried the fifth card alone and centered under a 2×2; Kai: "weird". Now three over two
  from 1024px, the two centered (six column `.wk-grid`, page max 1200 → 1440). Two up (768 to
  1023) keeps the lone centered last card. At 1024 the cards are ~290px and hooks run 4 to 5
  lines; starting three up at 1280 is the fallback if that feels cramped
- Balance pass (emil-unslop-design), Kai picked fixes 1 to 4 of 5:
  1. Video System's still: the teaser is flat blue in every frame, the heaviest thing on the page.
     Tried episode one's thumbnail; Kai preferred the cards fanning out, so it's the teaser's
     2.25s frame (`cover-reel-fan.webp`). Cropping in to make the fan bigger was offered, not done
     (the hover teaser would jump in scale)
  2. Every product screen shows at 86% of its cover: `video.screen` is a laptop's screen share
     of its image (Design Garden 0.76, ApolloEd 0.97), so the laptop grows into the padding
  3. Hooks wrap `pretty`, and the yellow highlight may now wrap (box-decoration-break: clone).
     Kept in one piece it forced short first lines like "Helping designers". Reverses the old
     "never split" rule
  4. One blossom per card, alternating corners, pinned to the screen's corner
  5. Not done: bottom two cards spanning half the row each
- Case study heroes (Cal, Design Garden, ApolloEd): the beige tag panel wears this page's blue
  paint (`cover-paint.webp`), muted text in it darkened to 5.8:1, and the outside link is a dark
  ink pill (`.cs-cta`). Brand System and Video System heroes have no tag panel

Open:
- Not checked in Safari (a filter inside an SVG mask) or on a real phone
- The five card layout and the hero button not checked on a real phone or in Safari

# Bento — decided from /proto/works-bento (2026-11-28)

Problem (Kai): five cards as three over two "feels strange". Replaces the three over two layout above.

- Direction: "Cal steps out". From 1024px the Cal Quiz is a featured card two columns wide with
  Design Garden beside it, and Brand System, Video System and ApolloEd below. 768 to 1023: Cal takes
  the first row, the other four two by two. Phones: one column, Cal first, the regular card
- Cal now comes before Design Garden (`PROJECTS` order; was Design Garden first since 2026-10-10)
- The window is centered (76% of the cover inside 7.5% side padding), so the quiz intro is the focus.
  It uses the hero's 1600px plate, and the welcome screen keeps the default Cal, bobbing
- The artist persona (the Creator, `tallo-cover-artist.webp`) stands on the ledge at the right, 28%
  of the cover, its glove 7.5% from the edge, starting about 78% across the window, clear of the
  welcome copy. Not flipped, so the compass letters still read. Hops and tilts 3° on mouse hover.
  Hidden below 768px
- The featured card's one blossom is on the window's top left corner, away from the persona
- Featured hook 32px, max 21em. Its board art is stretched sideways only, to one column's height
  (`--wk-col`), so the wooden ledge matches its neighbor's

Rejected:
- Wide board (the same card two columns wide): calmest, but Cal Quiz didn't read as special enough
- Side board (chalkboard left, screen right): fit above the fold, but the first row's ledges broke
  and the screen was the smallest of the three
- On "Cal steps out": the default Cal outside the window (it left the welcome screen empty); the
  persona at 34% (too big); the persona on the left; the window pushed to the side opposite the
  persona with only a slight overlap (the intro stopped being the focus, with spare white space)

Open:
- Not checked in Safari or on a real phone

