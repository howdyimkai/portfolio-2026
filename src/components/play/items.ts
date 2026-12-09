// The /play lineup (Kai, 2026-11-02; two prototype links replaced the wide Ruler nav on 2026-11-28;
// Little Feltlings leads since 2026-12-09, Bootcamp entry removed): ten tiles in four rows. Copy is Kai's, from the playground brief (Claude-Workspace projects/2026-10-PortfolioSprint/playground/
// IMPLEMENTATION_Playground.md); decisions in design-intent/play-exploration/NOTES.md. Media lives in
// public/play/. Only the four live prototypes (Feltlings, Tastebook, timer, Lightning Round) link out; every other tile is the whole story.

export type Loop = { src: string; poster: string; w: number; h: number; alt: string }
export type Still = { src: string; w: number; h: number; alt: string }

// How a piece sits in its tile: full bleed, contained on its own surface (Gengar), or an object with room around it.
export type Fit = 'bleed' | 'contain' | 'object'
export type Piece =
  | { kind: 'loop'; loop: Loop; fit: Fit }
  | { kind: 'still'; still: Still; fit: Fit }
  // A roast: before and after on one canvas, swapped by the case study toggle; opens on after.
  | { kind: 'compare'; before: Still; after: Loop }

export type Item = {
  id: string
  name: string
  type: string
  year: string
  wide?: boolean
  // The tile's own surface, where the art brings one (Gengar's navy), in place of the tint.
  surface?: string
  line?: string
  // A tile that opens a live prototype in a new tab, framed as a zoomed in phone or a screen.
  link?: { href: string; frame: 'phone' | 'screen' }
  piece: Piece
}

const loop = (name: string, w: number, h: number, alt: string): Loop => ({
  src: `/play/${name}`,
  poster: `/play/${name}-poster.webp`,
  w,
  h,
  alt,
})

export const ITEMS: Item[] = [
  {
    id: 'feltlings',
    name: 'Little Feltlings',
    type: 'Prototype',
    year: '2026',
    surface: '#f6e1dc', // PLACEHOLDER tint, Kai to confirm
    link: { href: 'https://lab.howdyimkai.com/p/felt-pet-ornament', frame: 'screen' },
    // PLACEHOLDER line, Kai to write.
    line: 'Pick a pet, color its felt, print the pattern.',
    // PLACEHOLDER: a still of the finished ornament until the coloring loop exists.
    piece: {
      kind: 'still',
      fit: 'object',
      still: { src: '/play/feltlings-cover.webp', w: 700, h: 720, alt: 'Little Feltlings on a green cutting mat: a calico cat peeks out of a mustard felt star ornament with orange stitching and a red loop.' },
    },
  },
  {
    id: 'tastebook',
    name: 'Taiyaki Tastebook',
    type: 'Prototype',
    year: '2026',
    surface: '#f4ece3',
    link: { href: 'https://lab.howdyimkai.com/tastebook', frame: 'phone' },
    line: 'Family recipes get buried in group chats. Here, each one becomes a card to share.',
    piece: {
      kind: 'loop',
      fit: 'object',
      loop: loop('tastebook', 720, 1154, 'Taiyaki Tastebook on a phone. A taiyaki chef blinks and waves above the words "collect recipes, send them to friends".'),
    },
  },
  {
    id: 'timer',
    name: 'Kitchen timer',
    type: 'Prototype',
    year: '2026',
    surface: '#dff2ec',
    link: { href: 'https://lab.howdyimkai.com/p/kitchen-timer', frame: 'screen' },
    line: "A tide rises as your time runs out. When it reaches Chef Sammy at the top, time's up.",
    piece: {
      kind: 'loop',
      fit: 'object',
      loop: loop('timer-run', 750, 900, 'A ten second kitchen timer counting down while the tide rises behind a taiyaki chef, ending on "Time\u2019s up!"'),
    },
  },
  {
    id: 'lenny',
    name: "Lenny's Lightning Round",
    type: 'Replit buildathon',
    year: '2026',
    surface: '#e3a780',
    link: { href: 'https://lab.howdyimkai.com/lightning', frame: 'phone' },
    line: "You answer first, then see who said it and why. Now you're comparing instead of nodding.",
    piece: {
      kind: 'still',
      fit: 'object',
      still: { src: '/play/lightning-cover.webp', w: 720, h: 1154, alt: "Lenny's Lightning Round on a phone: an embroidered campfire badge above the words \"5 real quotes. 5 guesses. Can you trust your gut?\"" },
    },
  },
  {
    id: 'aih',
    name: 'AI for Humans',
    type: 'Concept roast',
    year: '2024',
    wide: true,
    line: 'I love how animated Gavin and Kevin are in their show, so I decided to amp that up.',
    piece: {
      kind: 'compare',
      before: { src: '/play/aih-before.webp', w: 1438, h: 691, alt: 'Before: the AI for Humans site as it was, a dark hero with an episode headline and a thumbnail of the hosts.' },
      after: loop('aih-after', 1438, 690, 'After: a bright podcast hero where the two hosts are big cartoon heads bouncing on either side of the headline.'),
    },
  },
  {
    id: 'hobonichi',
    name: 'Hobonichi Techo',
    type: 'Concept roast',
    year: '2025',
    wide: true,
    line: 'Hobonichi fans cover their planners in stickers and doodles, so I gave the site that same scrapbook feel.',
    piece: {
      kind: 'compare',
      before: { src: '/play/hobonichi-before.webp', w: 1438, h: 836, alt: 'Before: the Hobonichi store homepage, a grey bar over a carousel of planner colors and centered body copy.' },
      after: loop('hobonichi-after', 1200, 698, 'After: a scrapbook collage homepage with a sticky note nav. Hovered notes turn yellow and stickers sparkle.'),
    },
  },
  {
    id: 'curiosity',
    name: 'Curiosity creates possibilities',
    type: 'Motion illustration',
    year: '2025',
    piece: {
      kind: 'loop',
      fit: 'bleed',
      loop: loop('curiosity', 900, 898, 'Red paper stars tumble around the words "curiosity creates possibilities" on a peach gradient, with a thin orbit line.'),
    },
  },
  {
    id: 'moodeng',
    name: 'Moo Deng is iconic',
    type: 'Animated icon',
    year: '2024',
    piece: {
      kind: 'loop',
      fit: 'object',
      loop: loop('moodeng', 900, 896, 'Moo Deng the baby hippo as a pink app icon, opening her mouth and sticking out her tongue.'),
    },
  },
  {
    id: 'poster',
    name: 'Claude & Cursor 101 for designers',
    type: 'Workshop + poster',
    year: '2025',
    line: 'I designed the poster and hosted this hands-on workshop with Ashita Achuthan.',
    piece: {
      kind: 'still',
      fit: 'bleed',
      still: { src: '/play/claude-cursor-101.webp', w: 900, h: 900, alt: 'Poster for "Claude & Cursor 101 for designers, hands-on workshop with Ashita Achuthan": four halftone tiles of a starburst, a sun, a cube and an arrow.' },
    },
  },
  {
    id: 'gengar',
    name: 'Gengar Clefairy mirror',
    type: 'Illustration',
    year: '2025',
    line: 'Opposite of an identity crisis.',
    surface: '#100C3F',
    piece: {
      kind: 'still',
      fit: 'contain',
      still: { src: '/play/gengar-clefairy.webp', w: 773, h: 1000, alt: 'Gengar stands at a mirror in a small isometric room and sees Clefairy smiling back, above the words "not feeling like me, and I like it hehe".' },
    },
  },
]
