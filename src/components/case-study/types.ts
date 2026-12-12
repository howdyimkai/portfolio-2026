// The shared case study template's content model (sprint plan, 2026-10-20): a stat strip of three,
// a chapter bar, and one visual per chapter. Each case study is one of these, in src/content/.

// A visual with no src renders as a labeled placeholder, so the page can be read before the
// recordings and exports exist. The label says what goes there.
export type Visual = {
  label: string
  src?: string
  // Animated sources get a first frame for reduced motion.
  still?: string
  // A muted loop in place of src (Design Garden's landing page), on the tag panel like the Cal quiz
  // hero. still is its poster and the whole visual under reduced motion. mask is an image whose alpha
  // cuts the loop to its device frame, so the panel shows through around it.
  video?: { webm: string; mp4: string; mask?: string }
  // Opens the real thing in a new tab, under the visual (like a flow's link).
  link?: { label: string; href: string }
  alt?: string
  caption?: string
  // Renders a photo (src) as the closing taped print, like Cal's, without photoQuote's closing lines.
  print?: boolean
  // The print's max width in px (600 by default). A smaller print keeps a short chapter from
  // being mostly photo (Design Garden's Buildspace photo).
  printWidth?: number
  // CSS aspect ratio, e.g. '16 / 10'. Defaults to 16 / 10.
  aspect?: string
  // Placeholder shape only, ignored once there's a src. tiles lays the slot out as several pieces
  // (a row of four phones, a strip of frames) so page length reads true before the art exists;
  // cols is [phones, md and up]. frame: 'browser' draws a toolbar on the slot.
  tiles?: { aspect: string; label?: string }[]
  cols?: [number, number]
  frame?: 'browser' | 'screen' | 'device'
  // A product flow you can step through by tapping, in place of a still (the Cal quiz hero).
  flow?: Flow
  // Captures of one page in a browser frame with a switch between them (a before and after). They
  // share the visual's aspect, so crop them to the same size and zoom. A caption under the frame
  // swaps with the tab. A view with `with` shows its image and those beside it, side by side (each
  // image takes the visual's aspect, so set it to the whole row's).
  compare?: { label: string; src: string; alt: string; caption?: string; with?: { src: string; alt: string }[] }[]
  // A row of art on one baseline, each with a caption, that opens larger on tap (Calvolution). The
  // pieces share the visual's aspect and lay out by cols, like placeholder tiles. With frame
  // 'screen' they're product screens instead: a second caption line (note), and a mark that rings
  // a part of the screen.
  // With frame 'device' they're screens in their own mockup bezel, shown as they are.
  // An item's own aspect overrides the visual's, for a row of different shapes (Brand System's
  // outputs). An href makes the piece a link out with a play badge (a video cover) instead of an
  // enlarge, and a visible link under the caption (hrefLabel, 'Watch on YouTube' by default). fill is the piece's own edge color, behind it where a feature strip letterboxes it.
  strip?: { src: string; alt: string; caption: string; note?: string; mark?: Box; aspect?: string; href?: string; hrefLabel?: string; fill?: string }[]
  // Several captures, each in its own browser frame with a label above and a caption under (Cal
  // chapter 8, one per month). Laid out by cols; a link or a small note can follow a caption.
  browsers?: { label: string; src: string; alt: string; caption: string; note?: string; link?: { label: string; href: string } }[]
  // Two or so pieces side by side at one height, each with a label over it (Cal chapter 9: what
  // shipped beside what didn't). width and height are the image's own, which set each column's
  // share. 'device' is a screen in its own bezel, drawn as is; 'card' gets a hairline edge. credit
  // is a small line under the piece.
  pair?: { label: string; src: string; alt: string; width: number; height: number; look: 'device' | 'card'; credit?: string; mobile?: MobileImage }[]
  // A phone version of a src visual (ApolloEd, 2026-11-15): a desktop capture shrinks to about a
  // quarter on a phone, so under 640px this image shows instead, at its own shape. On a pair item it
  // swaps under 1024px, where a pair's columns get too narrow to read.
  mobile?: MobileImage
  // A built component from the registry in brand-system/ (the Brand System case study's hero and
  // visuals). Until its key has a component, the visual renders as a labeled placeholder.
  custom?: string
}

// A phone version of an image, with its own size. device marks a phone screen in its own frame (with
// a transparent outside): it shows without the card's outline, at most 300px wide, so it doesn't run
// a screen and a half tall.
export type MobileImage = { src: string; width: number; height: number; device?: boolean }

// A box on a screen image as % of the image: [left, top, width, height]. Percentages, so hotspots
// sit over the <img> at any size with no measuring.
export type Box = [number, number, number, number]

export type Screen = {
  // Read out when the step changes, like "Path 3 question".
  name: string
  src: string
  // A sharper copy for the grown view (see Flow.expand).
  large?: string
  alt: string
  // 'next' advances (the green button). 'select' marks one choice and stays put, no scoring.
  targets?: { label: string; box: Box; does: 'next' | 'select' }[]
  // A decorative layer over the screen that floats on its own (Cal on the welcome screen).
  float?: { src: string; large?: string; box: Box }
}

// Width and height are the screens' size in design px (the Paper artboard), which the frame uses
// to draw on top of them at the right scale. select is how a picked option looks, in the same px:
// the option's corner radius and where its radio sits (inset from the right edge, diameter).
export type ScreenSet = {
  width: number
  height: number
  select?: { radius: number; radio: { right: number; size: number } }
  screens: Screen[]
}

// One flow, captured twice: desktop screens in a browser frame from md up, mobile screens in a
// phone frame under md. Both lists are the same steps in the same order, so the current step
// survives a resize across the breakpoint.
export type Flow = {
  desktop: ScreenSet
  mobile: ScreenSet
  // The label of the button under the frame that grows the demo to fill the window.
  expand?: string
  // Says what the demo leaves out, under the frame until the last step (in place of "Tap to try it").
  note?: string
}

export type Block =
  // lead is a semibold first sentence. text takes `code` spans and [text](url) links.
  | { kind: 'p'; text: string; lead?: string }
  // Verbatim code, straight quotes kept.
  | { kind: 'code'; lang?: string; text: string }
  // "What I owned": numbered 01, 02, 03.
  | { kind: 'owned'; items: string[] }
  // A place and year heading, like a slug line in a script.
  | { kind: 'scene'; slug: string; text: string } // text takes [text](url) links, like p
  | { kind: 'quote'; text: string; cite?: string }
  // A link out on its own line, in place of a visual (Design Garden's Almanac), styled like a
  // visual's link. Opens in a new tab.
  | { kind: 'link'; label: string; href: string }
  // A labeled one liner set apart from the body, like a "how might we".
  | { kind: 'callout'; label?: string; text: string }
  // A short list of named rules, each with what it drove. With poses, each rule is a card with its
  // character beside it, the poses reading in order down the list.
  | { kind: 'rules'; items: { title: string; text: string; pose?: { src: string; alt: string } }[] }
  // Short cards in a row, each with its own small visual (Cal's rules, one pose per card).
  | { kind: 'cards'; items: { text: string; visual: Visual }[] }
  // Several short quotes together, quieter than a single pull quote.
  | { kind: 'quotes'; items: { text: string; cite?: string }[] }
  // A funnel of shares, not counts (case studies show percentages and ratios only). share is % of
  // the first step and sets the bar; value is what's printed when it isn't exact, like "about 30%".
  | { kind: 'funnel'; steps: { label: string; share: number; value?: string }[]; caption?: string }
  | { kind: 'visual'; visual: Visual }
  // A photo with closing lines beside it in the quote style (Cal's last chapter); stacked on phones.
  | { kind: 'photoQuote'; visual: Visual; text: string; label?: string }
  // A character's style kit laid out as one stacked sheet (Cal chapter 6).
  | { kind: 'kit'; kit: Kit }

// A mascot's kit: who it can be, how it talks, how it feels, what it carries, its colors, and where
// it showed up. Character art is on white or flat panel grey and multiplies onto the page.
export type Kit = {
  label: string
  intro: string
  personas: { name: string; type: string; src: string; alt: string }[]
  // One line per row of the type specimen. scale is the line height, as the spec names it.
  specimen: { scale: string; text: string; face: 'adamina' | 'hubballi' | 'inter'; note: string }[]
  expressions: { name: string; src: string }[]
  expressionsNote: string
  props: { name: string; src: string }[]
  propsNote: string
  palette: { name: string; hex: string }[]
  paletteNote: string
  inUse: {
    note: string
    image: { src: string; alt: string; width: number; height: number }
    // Click to load: nothing from YouTube loads until it's asked for.
    video: { youtubeId: string; title: string; poster: string }
  }
}

export type Chapter = {
  id: string
  // The short label: the chapter bar, and the label above the heading.
  title: string
  // The big heading, when it's a hook rather than the label ("Only 3 in 100 made it to the starting
  // line"). The label above then reads "02 THE PROBLEM".
  hook?: string
  // Leaves the chapter out of the 01, 02, 03 count (a TL;DR ahead of chapter 1).
  unnumbered?: boolean
  blocks: Block[]
}

export type Stat = {
  value: string
  label: string
  // A definition printed under the strip, so the number never needs a hover to make sense.
  note?: string
}

export type CaseStudy = {
  // A small label above the title, like "Case study · Product design". Optional.
  eyebrow?: string
  title: string
  hook: string
  // One honest line above everything else. Optional.
  coldOpen?: { text: string; source?: string }
  meta: { label: string; value: string }[]
  hero: Visual
  stats: [Stat, Stat, Stat]
  // A link out under the stat strip and its notes (Design Garden's Almanac). Opens in a new tab.
  statsLink?: { label: string; href: string }
  // A pull quote under the stat strip. Optional. doc is a piece the quoted person made, shown above
  // the quote with its lower part blurred.
  quote?: { text: string; cite?: string; doc?: NonNullable<Visual['strip']>[number] }
  chapters: Chapter[]
}
