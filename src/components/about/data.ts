// One data file drives the About shelf (design-intent/about-exploration/NOTES.md). Moving an object
// is changing its `shelf`; swapping one (the pumpkin becomes a seed packet later) is editing its entry.
// Card copy of record: about-me/ABOUT_Final.md, "On my shelf" (updated 2026-11-02).

export type Hover = 'hop' | 'stretch' | 'swing' | 'tilt-out' | 'flicker' | 'lamp' | 'wiggle' | 'tilt-glow' | 'bounce-notes'

export type ShelfObject = {
  id: string
  card: string // card id; both cats open the same card
  shelf: 0 | 1 | 2
  src: string
  w: number // intrinsic px
  h: number
  height: number // display height in shelf units (1 unit = 1px at --zoom 1)
  alt: string
  hover: Hover
  lift?: number // nudge up off the plank, shelf units
  flip?: boolean // mirror the art, hover moment and all
  // Art shown while the object's card is open, and where it sits as [left, top, width, height] in % of the
  // closed art's box (registered by the body, so parts that swing out overflow it).
  open?: { src: string; w: number; h: number; box: [number, number, number, number] }
  // Art that grows out of the object while its card is open, placed like `open`.
  bloom?: { src: string; w: number; h: number; box: [number, number, number, number] }
}

export type Card = {
  id: string
  category: string
  title: string
  subtitle: string
  image: string
  note: string
  tags: string[]
  date: string
  cta?: { label: string; href: string }
  draft?: boolean
}

const p = (n: string) => `/about/${n}.webp`

export const OBJECTS: ShelfObject[] = [
  { id: 'tv', card: 'watching', shelf: 0, src: p('tv'), w: 345, h: 360, height: 78, alt: 'Clay TV', hover: 'flicker' },
  { id: 'lamp', card: 'tinkering', shelf: 0, src: p('lamp'), w: 339, h: 420, height: 104, alt: 'Felt desk lamp', hover: 'lamp', flip: true },
  { id: 'archie', card: 'cats', shelf: 1, src: p('archie'), w: 165, h: 252, height: 62, alt: 'Clay figurine of Archie, a cream cat', hover: 'hop' },
  { id: 'spine', card: 'notes', shelf: 1, src: p('spine'), w: 124, h: 339, height: 84, alt: 'Sage green felt notebook', hover: 'tilt-out' },
  { id: 'book', card: 'reading', shelf: 1, src: p('book'), w: 261, h: 338, height: 80, alt: 'Cream felt book with a star', hover: 'swing' },
  { id: 'toph', card: 'cats', shelf: 1, src: p('toph'), w: 253, h: 185, height: 42, alt: 'Clay figurine of Toph, a sleepy tabby cat', hover: 'stretch' },
  { id: 'cactus', card: 'growing', shelf: 2, src: p('cactus'), w: 241, h: 356, height: 82, alt: 'Felt cactus pincushion in a clay pot', hover: 'wiggle',
    // Kai's dusty pink felt flower (2026-11-02) opens on top of the right pad while the card is open.
    bloom: { src: p('cactus-bloom'), w: 120, h: 140, box: [62, -19, 38, 30] } },
  { id: 'pumpkin', card: 'garden', shelf: 2, src: p('pumpkin'), w: 309, h: 311, height: 68, alt: 'Clay pumpkin with a smiling face', hover: 'tilt-glow' },
  { id: 'cassette', card: 'listening', shelf: 2, src: p('cassette'), w: 361, h: 272, height: 56, alt: 'Pale blue clay cassette player', hover: 'bounce-notes',
    // Kai's open recorder (2026-10-30), registered to the closed one by its buttons and body edges.
    open: { src: p('cassette-open'), w: 454, h: 366, box: [-9.67, -12.35, 117.7, 125.9] } },
]

export const CARDS: Card[] = [
  {
    id: 'cats',
    category: 'living with',
    title: 'Archie and Toph',
    subtitle: 'the two bosses of the house',
    image: p('archie'),
    note: "Archie is the cream one who hops at anything that moves. Toph is the tabby who would like you to leave. They have their own TikTok, and it does better than anything I've ever posted.",
    tags: ['cats', 'chaos'],
    date: 'since 2021',
    cta: { label: 'watch on TikTok', href: 'https://www.tiktok.com/@thebeifongcats' },
  },
  {
    id: 'reading',
    category: 'reading',
    title: 'The Art of Strategy',
    subtitle: 'Avinash Dixit and Barry Nalebuff',
    image: p('book'),
    note: 'Picked this up to sharpen my strategic thinking. It fuses history, economics and bite sized case studies, which beats a dry game theory textbook.',
    tags: ['strategy', 'nonfiction'],
    date: 'reading now',
  },
  {
    id: 'notes',
    category: 'writing',
    title: 'Field notes',
    subtitle: 'what tinkering teaches me',
    image: p('spine'),
    note: 'I build first and write second. Most notes start as something I made in code with AI as my build partner, then turn into a few paragraphs on what it taught me.',
    tags: ['substack', 'process'],
    date: 'new posts monthly',
    cta: { label: 'read the notes', href: 'https://howdyimkai.substack.com/' },
  },
  {
    id: 'watching',
    category: 'watching',
    title: 'The Midnight Club',
    subtitle: 'Mike Flanagan and Leah Fong, Netflix',
    image: p('tv'),
    note: 'A horror mystery mini series. I love a good spooky show, just not too spooky for my scaredy cat self.',
    tags: ['tv', 'horror'],
    date: 'this week',
  },
  {
    id: 'tinkering',
    category: 'tinkering on',
    title: 'This site',
    subtitle: 'a zen garden you can rake',
    image: p('lamp'),
    note: "The homepage is a sand tray you can rake and erase. I'm building it in Next and React with Claude as my pair, one felt toy at a time. You're standing in it.",
    tags: ['react', 'motion'],
    date: 'Oct 2026',
  },
  {
    id: 'growing',
    category: 'growing',
    title: 'A small fall garden',
    subtitle: 'cacti, green onions, strawberries, rosemary',
    image: p('cactus'),
    note: 'Cold weather means bringing it inside soon. The green onions move to a jar of water for winter.',
    tags: ['plants', 'garden'],
    date: 'fall 2026',
  },
  {
    id: 'garden',
    category: 'hosting',
    title: 'Design Garden fall showcase',
    subtitle: 'virtual',
    image: p('pumpkin'),
    note: "A sprint community for designers who ship. Every season we get together, show what we made, and eat too many snacks. Next one's brewing, follow along.",
    tags: ['community', 'design garden'],
    date: 'fall 2026',
    cta: { label: 'follow on Luma', href: 'https://luma.com/gayefojt' },
  },
  {
    id: 'listening',
    category: 'listening',
    title: "Life's a Beach",
    subtitle: 'hard life',
    image: p('cassette'),
    note: "This season's comfort album. Simple, candid lyrics that swing between sad and disco, pop and hip hop.",
    tags: ['music'],
    date: 'on repeat',
  },
]

export const cardById = (id: string) => CARDS.find((c) => c.id === id)!

// Kai, 2026-10-18: the intro and hero sentence open the bio panel, the paragraphs follow.
// Kai, 2026-10-29: "I'm Kai Tran" and the cat are Kai's handwriting (NAME_ART). Tallo is past
// tense from 2026-10-29 (role ends Nov 2026; the site goes public after that). Kai, 2026-10-30: the
// typed intro lines are gone, so the hero follows the name, and St. Louis moved into the first bio
// paragraph. Copy of record: about-me/ABOUT_Final.md in the workspace.
export const NAME_ART = { src: p('name-hand'), w: 600, h: 147, alt: "I'm Kai Tran" }
// Kai's handwritten note above the shelves, 2026-10-30.
export const LOOK_ART = { src: p('look-around'), w: 600, h: 322, alt: 'plz have a look around' }
export const HERO = 'I design learning experiences where brand & product play a duet.'

export const BIO = [
  "I'm currently chronically tinkering and daydreaming in St. Louis, and I'm open for remote work or willing to relocate to Austin, Texas. Most recently I shaped brand and product at Tallo, an edtech platform for early career explorers. I designed the brand system, created Cal and the career quiz, and ran experiments in social and content that fed back into the product. Growth loops are my jam.",
  'After hours, I tend Design Garden, a sprint platform I built and run where designers ship work together.',
  'I tinker first and write second. Most of my field notes start as something I built in code with AI as my build partner, including this site. I care about the little moments that make something feel alive: a character, a transition, a phrase that tugs at you.',
  "On teams I'm the resident translator. I turn technical ideas into stories people actually get, and what people say back into product decisions. Give me a problem and I'll mull it over on a Sunday night, in the grocery line, in all the boring spaces where thoughts get room to breathe.",
]

export const PRINCIPLES = [
  'Learning should feel like discovery, and discovery should be delightful.',
  'I design interfaces to fade, so content can shine and shimmer.',
  'The best designs remove friction rather than add to it.',
  'Solid systems should be practical and save time.',
  'Great designs can be genius and stupid simple.',
]

export const YOUNG_PHOTO = { src: p('kai-horse-flat'), w: 215, h: 292, alt: 'Kai as a kid in a cowboy hat, sitting on a saddle' }
export const PHOTO = { src: p('kai-focus-flat'), w: 368, h: 522, alt: 'Kai smiling under blossoming trees' }

// ── My career rodeo ──────────────────────────────────────────────────────────────────────
// Four eras on a rope, opened from the cowboy hat on the top shelf ("Reel", picked from
// /proto/career-rodeo 2026-10-30; design-intent/career-rodeo-exploration/NOTES.md). Copy of record:
// about-me/ABOUT_Final.md, "My career rodeo". Labels and the title are Kai's handwriting.

const r = (n: string) => `/about/rodeo/${n}`

export type RodeoImage = { src: string; w: number; h: number; alt: string }
export type RodeoArt =
  | { kind: 'video'; webm: string; mp4: string; poster: string; w: number; h: number; alt: string }
  | ({ kind: 'image' } & RodeoImage)
  | { kind: 'pair'; back: RodeoImage; front: RodeoImage }

export type Era = {
  id: string
  name: string
  label: { src: string; w: number; h: number }
  line: string
  art: RodeoArt
}

export const ERAS: Era[] = [
  {
    id: 'story',
    name: 'Story',
    label: { src: r('hand-story.webp'), w: 246, h: 150 },
    line: 'I started in film school and cut cinematics for BioWare and Trion Worlds. I learned how to make someone feel something in under a minute.',
    art: {
      kind: 'video',
      webm: r('swtor.webm'),
      mp4: r('swtor.mp4'),
      poster: r('swtor-poster.webp'),
      w: 640,
      h: 640,
      alt: 'A Star Wars: The Old Republic cinematic: an armored Sith warrior in a red lit hall',
    },
  },
  {
    id: 'systems',
    name: 'Systems',
    label: { src: r('hand-systems.webp'), w: 283, h: 128 },
    line: "At Go! Retail one design had to work in more than 1,000 stores. That's where brand became a system for me.",
    art: {
      kind: 'pair',
      back: { src: r('go-window.webp'), w: 580, h: 600, alt: 'Toys and Games window posters for Go! Retail, with two cartoon kid heroes' },
      front: { src: r('go-fixture.webp'), w: 363, h: 714, alt: "Kai hanging a Rubik's color grid backer on a store fixture" },
    },
  },
  {
    id: 'learning',
    name: 'Learning',
    label: { src: r('hand-learning.webp'), w: 321, h: 151 },
    line: 'At UT Austin and Innovare I designed for students, faculty and school leaders, and watched how people actually take in something new.',
    art: { kind: 'image', src: r('innovare.webp'), w: 1200, h: 680, alt: 'The Innovare school data dashboard on a laptop' },
  },
  {
    id: 'building',
    name: 'Building',
    label: { src: r('hand-building.webp'), w: 295, h: 154 },
    line: 'Now I design the story, build the thing, and share what I learn: Cal at Tallo, and the sprint app Design Garden crews use every week.',
    art: {
      kind: 'image',
      src: r('dsg.webp'),
      w: 720,
      h: 960,
      alt: 'Design Garden "what I shipped, what I learned" graphic for Summer 2026: a beach shadow photo with the cowboy hat avatar and stickers',
    },
  },
]

// Kai's stamp (the girl in the cowboy hat), under the closing line beside Copy email.
export const STAMP = { src: p('stamp'), w: 188, h: 201, alt: 'Kai\'s stamp: a girl with glasses in a cowboy hat' }
export const RODEO_TITLE = { src: r('hand-my-career-rodeo.webp'), w: 610, h: 110, alt: 'My career rodeo' }
// STANDIN: the shelf nav's felt hat (139×84). Kai's About shelf hat drops in 1:1.
export const RODEO_HAT = { src: '/nav/shelf/hat.webp', w: 139, h: 84 }
// Kai, 2026-10-30: the closing line grew a call to work together.
export const RODEO_CLOSING =
  "Along the way I've spoken at UC Berkeley Haas and UX Camp about how people learn design. If your team needs someone who makes brand and product work as one, and builds the thing to prove it, let's work together."
