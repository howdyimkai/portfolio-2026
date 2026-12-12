'use client'

// The homepage sandbox ('bleed', picked 2026-10-13): ZenGarden with a layout prop. The other
// layouts stay for the /proto/garden-full comparison; drop them once that proto goes.

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import EraseCanvas, { loadImage, type EraseHandle } from './EraseCanvas'
import { play, playBlossom, sandVoice, type SandVoice } from '@/lib/sfx'

type Tool = 'rake' | 'eraser' | 'blossom'

type Point = { x: number; y: number }
type TinePath = { light: Path2D; valley: Path2D; lastLight: Point | null; lastValley: Point | null }
// A gesture is one continuous rake hover (pointerenter to pointerleave, or until the
// tool switches away). It owns the hold/fade clock: while `active` is true every chunk
// belonging to it renders at full alpha no matter how long the hover lasts; the clock
// starts only when the gesture ends, at which point every chunk born under it holds and
// fades together (see HOLD_MS/FADE_MS below).
type Gesture = { active: boolean; born: number }
// A stroke is one chunk of a rake gesture: per-tine groove paths plus a center path
// used to carve (erase) older chunks it crosses before its own grooves are drawn. Raw
// points and accumulated path length drive the rolling chunk split; every chunk of a
// gesture shares that gesture's alpha/aging state by reference.
type Stroke = {
  tines: TinePath[]
  center: Path2D
  lastCenter: Point | null
  points: Point[]
  length: number
  gesture: Gesture
}
type Blossom = { id: number; x: number; y: number; rotation: number; scale: number }
type Rect = { left: number; top: number; width: number; height: number }

// Groove anatomy: a soft valley down each tine's center plus a faint light lip offset
// 1px toward the top-left. The valley is a faint wide halo under a darker core, so it
// reads as a shallow dip pressed into the sand rather than the old crisp dark pinstripe
// (Kai picked it from /proto/groove, 2026-10-24, after studying
// design-intent/zenvideorake-example.mp4; notes in design-intent/groove-exploration/).
// Still well short of the heavy trench+ridge stack reverted on 2026-07-13.
//
// TINES/TINE_PITCH/CARVE_WIDTH stay from that carve-over iteration: the mark must look
// like it was made by the ~40px 4-prong cursor asset (design-intent/Teethrake4prongs-2x.png,
// 198x348 @2x). That asset has 4 prongs; at the cursor's 40x40 object-contain box
// (scale ≈ 40/348 ≈ 0.115) the outer prong centers land ≈13.4px apart, hence 4 tines at
// a 4.4px pitch (3 * 4.4 ≈ 13.2px outer span). Values are fixed CSS px at every
// breakpoint because the cursor is too. Rake and eraser were scaled up 20% (Kai,
// 2026-10-24): the cursor box is 48px for them (blossom stays 40px), so the pitch and
// erase radius carry the same 1.2x.
const TINES = 4
const RAKE_SCALE = 1.2
const TINE_PITCH = 4.4 * RAKE_SCALE // outer tine centers ≈ 3 * 5.28 ≈ 15.8px apart, matching the 48px asset
const GROOVE_OFFSET = 1 // the light lip shifts -x/-y off the tine center
// Valley: core width, peak darkness and halo spread (px either side of the core). The
// halo and core overlap to about VALLEY_DEPTH at the center. Two plain strokes, not a
// canvas blur filter: blur redrawn for every live chunk every frame made the rake lag.
const VALLEY_WIDTH = 1.6
const VALLEY_DEPTH = 0.24
const VALLEY_SOFTNESS = 0.8
// Groove colors per theme. A canvas can't read CSS variables, and every chunk is redrawn each frame,
// so reading the theme at draw time also recolors live grooves the moment it changes. On the umber
// sand the brown valley vanishes, so it goes near black and the ridge light softens (2026-11-28).
const groove = (valley: string, light: string) => ({
  halo: `rgba(${valley},${VALLEY_DEPTH * 0.45})`,
  core: `rgba(${valley},${VALLEY_DEPTH * 0.6})`,
  light,
})
const GROOVES = {
  light: groove('70,55,38', 'rgba(255,248,232,0.21)'),
  dark: { ...groove('0,0,0', 'rgba(255,248,232,0.12)'), halo: `rgba(0,0,0,${VALLEY_DEPTH * 0.9})`, core: `rgba(0,0,0,${VALLEY_DEPTH * 1.3})` },
}
const LIGHT_WIDTH = 1.2
// The rake head flattens a band slightly wider than the tine span as it carves,
// erasing whatever pattern it crosses (the carve-over moment in the study video).
const CARVE_WIDTH = (TINES - 1) * TINE_PITCH + 4

// Hold/fade timing (884bd59): a finished gesture holds at full strength, then fades
// linearly to nothing. Aging is per GESTURE, not per chunk — see the Gesture type.
const HOLD_MS = 10000
const FADE_MS = 3000

// Rolling chunk split: a long gesture is cut into ~120px chunks so raking over an
// *earlier part of the same gesture* still carves it away (hover raking makes a single
// gesture arbitrarily long, so self-crossing is the common case). The next chunk starts
// exactly at the previous chunk's last point with its direction preserved, so the seam
// is a butt joint of identical geometry — and butt caps on the carve pass keep a
// chunk's erase from reaching backward past that seam. Bonus: per-frame draw cost is
// bounded by the live population (everything fades out within HOLD_MS + FADE_MS)
// instead of growing with how long the page has been open.
const CHUNK_COMMIT_LEN = 120

const ERASE_RADIUS = 28 * RAKE_SCALE
const BLOSSOM_ERASE_RADIUS = 34
// Quiet zone (Kai, 2026-10-24, from /proto/tool-exit): within this many px of a shelf
// piece the held tool goes quiet (normal cursor, no raking/erasing/stamping), so the nav
// floating over the sand can be reached without raking the gaps between cubbies.
// Notes: design-intent/tool-exit-exploration/NOTES.md.
const QUIET_ZONE_PAD = 32
// The résumé bookmark (.rb) hangs beside the shelf, so it gets the same room (2026-10-27).
const QUIET_ZONE_SELECTOR = '.shelf-wordmark, .shelf-cubby, .shelf-broom, .shelf-theme, .rb, [data-tool-quiet]'
// Principles hint (Kai, 2026-10-24, "Whisper" from /proto/hint): after this long on the
// page a hint fades in beside the title pointing at the erase reveal, and it leaves for
// good the first time the eraser touches the title. Since 2026-11-16 it's Kai's drawn
// "psst try erasing me" note with an arrow at the title (ashita misread the text caption).
// Notes: design-intent/hint-exploration/NOTES.md, source art in design-intent/psst-hint/.
const HINT_DELAY_MS = 4000
const PSST_SRC = '/hero/psst-hint.webp' // 520×588, transparent
// Second hint, in the same spot: once an erase gets this far toward the reveal (halfway,
// 40% of the title's ink; 0.75 felt too late, Kai 2026-10-24) without finishing, nudge the visitor on with the stroke that
// clears it best (Kai, 2026-10-24). Leaves for good once the reveal fires.
const KEEP_GOING_AT = 0.5
// Typed sub line under the drawn title (Kai, 2026-10-25): the drawing says who Kai is, this
// line gives a skimming recruiter the job title. Static on purpose, and it sits outside the
// title element so erasing the title leaves it alone. Kai, 2026-10-29: name plus title, then the
// page's tools as verbs. Replaced "Product designer. Head of Creative at Tallo." (role ends Nov 2026).
const TITLE_SUBLINE = 'Kai Tran, product designer. Remote or Austin, Texas.'
const TITLE_SUBLINE_PHONE = 'Kai Tran, product designer'
// Phones get the location as its own line under the name (Robin, 2026-11-16: state the target above the fold).
const TITLE_LOCATION_PHONE = 'Remote or Austin, Texas.'
// Under the title: "Plant, rake, ship." always shows; the halfway line swaps in while erasing (it renders with
// InfinityTrace before "infinity"). The first "psst, try the eraser" text hint was removed 2026-11-16.
const TAGLINE = 'Plant, rake, ship.'
// Joins the tagline once the first erase has revealed a principle, for visitors who want all five at
// once: it goes to the "how I work" board on /about (Kai, 2026-11-28, from reviewer feedback).
const PRINCIPLES_LINK = 'See how I work'
const PRINCIPLES_HREF = '/about#how-i-work'
// Where the drawn psst note doesn't fit (under 1280px), this line under the title says it instead (Kai, 2026-11-16).
const ERASE_PROMPT = 'try to erase above'
// Single-key tool shortcuts. Pressing the held tool's key puts it down, like clicking it.
const TOOL_KEYS: Record<string, Tool> = { r: 'rake', e: 'eraser', b: 'blossom' }
// Cursor rotation eases toward its target each frame instead of snapping (0-1, higher = snappier).
const CURSOR_ANGLE_LERP = 0.35

// --- Towed-head rake mechanic (2026-07-13 feel experiment) ---
// A real rake is pulled, not pushed: the hand leads, the head drags behind on a fixed
// leash, and grooves flow out from under the trailing head. The rake/eraser head is
// modeled as a towed point — a caster/tractrix follow, the same math as a trailer
// behind a car — recomputed every pointer sample (including coalesced ones). Grooves
// come from the HEAD's path, not the raw pointer path, so a fast zigzag hand motion
// sweeps into arcs instead of snapping to sharp corners. Isolated here (constants +
// stepHead + the towed branch in handlePointerMove) so it's trivially revertible/tunable
// without touching the groove rendering system below, which is unchanged.
const RAKE_FOLLOW_DIST = 24 // px the head trails behind the pointer, once it's moving
// The head starts coincident with the pointer on every (re)arm and only begins moving
// once the pointer has pulled farther than RAKE_FOLLOW_DIST away — that alone prevents
// most entry dots. HEAD_MIN_TRAVEL is a second, explicit gate: no groove point is pushed
// until the head has accumulated this much of its own travel, so the very first sliver
// of head movement can't stamp a short stub either.
const HEAD_MIN_TRAVEL = 6
// Cursor renders at the HEAD position, rotated so the handle points from the head
// toward the pointer (handle toward the hand, head trailing). Verified visually in the
// browser against the actual asset — see iteration-5-report.md. The old push-mode
// offset was +90 (tines lead, in the direction of travel); pulling needs the opposite
// tines/handle assignment for the same on-screen angle, hence -90 here, not +90.
const CURSOR_HANDLE_OFFSET_DEG = -90

// Moves `head` toward `pointer` along the head->pointer line so it ends up exactly
// `follow` behind. If the pointer is already within `follow`, the head doesn't move at
// all (this is what makes it fall behind naturally instead of snapping to a fixed lag).
function stepHead(head: Point, pointer: Point, follow: number): Point {
  const dx = pointer.x - head.x
  const dy = pointer.y - head.y
  const dist = Math.hypot(dx, dy)
  if (dist <= follow) return head
  const t = (dist - follow) / dist
  return { x: head.x + dx * t, y: head.y + dy * t }
}

const ROCKS = [
  {
    src: '/garden/rock-1.webp',
    ratio: 378 / 304,
    className: 'left-[2%] top-[53%] w-[34%] md:left-[4%] md:top-[68%] md:w-[17%]',
  },
  {
    src: '/garden/rock-2.webp',
    ratio: 346 / 296,
    className: 'hidden md:block md:left-[77%] md:top-[13%] md:w-[14%]',
  },
  {
    src: '/garden/rock-3.webp',
    ratio: 356 / 394,
    className: 'left-[20%] top-[30%] w-[17%] md:left-[26%] md:top-[81%] md:w-[9%]',
  },
]

const BAMBOO = [
  { src: '/garden/bamboo-1.webp', ratio: 292 / 574, style: { left: '-4%', top: '10%', width: '7%' } },
  { src: '/garden/bamboo-2.webp', ratio: 298 / 566, style: { left: '-2%', top: '62%', width: '6%' } },
  { src: '/garden/bamboo-3.webp', ratio: 274 / 552, style: { right: '-4%', top: '2%', width: '7%' } },
  { src: '/garden/bamboo-4.webp', ratio: 244 / 420, style: { right: '-2%', top: '58%', width: '5%' } },
]

const TOOLS: { key: Tool; label: string; icon: string; ratio: number }[] = [
  { key: 'rake', label: 'TEETH RAKE', icon: '/garden/tool-teethrake.webp', ratio: 198 / 348 },
  { key: 'eraser', label: 'ERASER RAKE', icon: '/garden/tool-eraserrake.webp', ratio: 174 / 304 },
  { key: 'blossom', label: 'BLOSSOM', icon: '/garden/tool-blossom.webp', ratio: 336 / 356 },
]

// --- Erase-the-name reveal (desktop only, 2026-07-19) ---
// Kai's hand-written principles (same asset-not-CSS-type rule as the hero title):
// write-on videos from design-intent/principles-v2/ (bolder brush, two lines; 2026-10-08),
// background levelled to pure white and cropped at native scale to a shared 1440x540 frame
// centered on each ink bbox, so the handwriting scale matches across all five. They sit on the sand via mix-blend-mode: multiply, so white
// drops out and only ink shows. The .webp is each video's final frame — the poster, and
// the whole reveal under prefers-reduced-motion (the video is never played there).
const PRINCIPLES = [
  { text: 'learning should feel like discovery, and discovery should be delightful', src: '/principles/delight' },
  { text: 'the best designs remove friction rather than add', src: '/principles/removefriction' },
  { text: 'great designs can be both genius and stupid simple', src: '/principles/simple' },
  { text: 'solid systems should be practical and save time', src: '/principles/solidsystems' },
  { text: 'i design interfaces to fade, so content can shimmer and shine', src: '/principles/content' },
]

// Phones get Kai's three and four line redraws (2026-12-12), in the same order, cut from one
// write-on video into 720x480 clips. Their wording differs a little, so each carries its own text.
const PHONE_PRINCIPLES: typeof PRINCIPLES = [
  { text: 'learning should feel like discovery, and discovery should be delightful', src: '/principles/phone/delight' },
  { text: 'the best designs remove friction rather than add to it', src: '/principles/phone/removefriction' },
  { text: 'great designs can be genius and stupid simple', src: '/principles/phone/simple' },
  { text: 'solid systems should be practical and save time', src: '/principles/phone/solidsystems' },
  { text: 'i design interfaces to fade, so content can shine and shimmer', src: '/principles/phone/content' },
]

const PHONE_QUERY = '(max-width: 767px)'
function subscribePhone(onChange: () => void) {
  const mq = window.matchMedia(PHONE_QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

// Pixel erase (picked from /proto/eraser-reveal, 2026-10-28): on desktop the title and each
// principle's still are drawn into canvases (EraseCanvas) and the eraser wipes only the pixels
// its towed head passes over, with a soft, grainy edge. Progress is the share of real ink gone,
// which replaced a 16x6 swept-cell grid that faded the whole title at once. On desktop, and on
// phones in the full-bleed homepage (Kai, 2026-11-02): the other layouts show phones a static
// title, so the mechanic is gated behind an explicit check (revealOnRef) rather than a hidden
// element's getBoundingClientRect.
//
// The title is Kai's October hero (design-intent/Kai-October-Hero.GIF, 2026-10-08), a
// line-boil loop. The GIF ping-pongs 7 drawings (1-7-2); here they're a sprite strip in
// a scrambled order (1-4-2-6-3-7-5) so the boil reads as redrawn rather than as a
// wobble, stepped by a CSS animation whose play state we own: an animated image can't
// be paused or restarted. The still is frame 1 — painted first (the strip is ~4x the
// bytes), the ink baseline, and what rests underneath until the strip has loaded.
const TITLE_STILL_SRC = '/hero/kai-hero-october-still.webp'
const TITLE_BOIL_SRC = '/hero/kai-hero-october-boil.webp'
const TITLE_BOIL_FRAMES = 7
const TITLE_ALT = 'Kai Tran, designer and tinkerer. I make learning feel like play.'

// The title rests and wiggles (boils) only while the pointer is over it — Kai, 2026-10-08:
// boiling on load / whenever the garden was entered "feels kinda abrupt". It finishes one
// loop after the pointer leaves rather than stopping dead. Pausing freezes on whatever
// drawing is up — every frame is a whole title, so there's no snap back to frame 1.
// One loop = 7 frames at the GIF's 140ms (matches .title-boil in globals.css).
const BOIL_LOOP_MS = 980
const BOIL_TAIL_MS = BOIL_LOOP_MS
// Share of the ink to wipe before the title gives way to a principle, and a principle back to the
// title. Real ink takes more wiping than the old grid's 80% of cells (5 passes for the title at
// 0.8); Kai, 2026-10-28: 70%, then 60% once the art grew 15%.
const ERASE_THRESHOLD = 0.6

// Sequence timings. The reading clock starts when the write-on video FINISHES, not when
// the reveal starts — a fixed hold from the start ate 1.3-2.1s of it on the writing and
// left ~2.5s to read (Kai, 2026-09-29: "snaps back too fast"). The return is a slow
// settle with a beat of empty sand between principle and title, not a swap.
const REVEAL_DELAY_MS = 1000
const PRINCIPLE_ENTER_MS = 380
const PRINCIPLE_READ_MS = 4000
const PRINCIPLE_EXIT_MS = 600
const TITLE_RETURN_GAP_MS = 300
const TITLE_ENTER_MS = 900
// The returns use an even ease-in-out, not the shared ease-out: a strong ease-out
// front-loads the change (the title hit 90% opacity ~250ms into a 900ms transition),
// which reads as a snap no matter how long the duration is.
const SETTLE_EASE = 'cubic-bezier(0.45, 0, 0.55, 1)'

// The principle erases like the title (Kai, 2026-09-29; pixel erase 2026-10-28). Once erasing
// starts, the read timer is replaced by PRINCIPLE_IDLE_MS of inactivity, so a half-erased
// principle finishes its return on its own instead of sitting there partly wiped.
const PRINCIPLE_IDLE_MS = 2500

// Still first, then the sprite strip over it once loaded (the still is hidden then, or its
// ink would show through the other frames). The strip is 7 cells wide, so one cell fills
// the box; title-boil steps it across them. Reduced motion: the strip rests on cell 1.
// A small figure eight drawn inline in the keep-going hint, tracing the stroke it asks
// for. Line-height sized so it sits on the caption's text line.
function InfinityTrace() {
  const d = 'M12 6C9.5 2.2 3 2.2 3 6s6.5 3.8 9 0 9-3.8 9 0-6.5 3.8-9 0Z'
  return (
    <svg aria-hidden viewBox="0 0 24 12" className="inline-block h-[12px] w-[24px] -translate-y-px align-middle">
      <path d={d} pathLength={100} fill="none" stroke="currentColor" strokeWidth={1.4} opacity={0.3} />
      <path d={d} pathLength={100} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" className="infinity-trace" />
    </svg>
  )
}

function TitleArt({ boiling }: { boiling: boolean }) {
  const [stripReady, setStripReady] = useState(false)
  const markReady = useCallback(() => setStripReady(true), [])
  return (
    <div role="img" aria-label={TITLE_ALT} className="absolute inset-0 overflow-hidden">
      <Image
        src={TITLE_STILL_SRC}
        alt=""
        fill
        unoptimized
        priority
        draggable={false}
        className={`object-contain ${stripReady ? 'invisible' : ''}`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        // A cached strip can finish before hydration attaches onLoad, so check on mount too.
        ref={(el) => {
          if (el?.complete && el.naturalWidth > 0 && !stripReady) markReady()
        }}
        src={TITLE_BOIL_SRC}
        alt=""
        draggable={false}
        onLoad={markReady}
        className={`title-boil absolute top-0 left-0 h-full max-w-none ${stripReady ? '' : 'invisible'}`}
        style={{ width: `${TITLE_BOIL_FRAMES * 100}%`, animationPlayState: boiling ? 'running' : 'paused' }}
      />
    </div>
  )
}

// Fisher-Yates shuffle of principle indices, with a guard so a fresh reshuffle never
// starts with the same principle that just finished — otherwise "shuffled bag" can still
// feel like a repeat right at the seam between bags.
function shuffledPrincipleIndices(avoid?: number): number[] {
  const arr = PRINCIPLES.map((_, i) => i)
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  if (avoid !== undefined && arr[0] === avoid && arr.length > 1) {
    const swapWith = 1 + Math.floor(Math.random() * (arr.length - 1))
    ;[arr[0], arr[swapWith]] = [arr[swapWith], arr[0]]
  }
  return arr
}

type SequencePhase = 'idle' | 'principle-in' | 'principle-hold' | 'principle-out' | 'title-in'

let blossomIdCounter = 0

function createStroke(gesture: Gesture): Stroke {
  return {
    tines: Array.from({ length: TINES }, () => ({
      light: new Path2D(),
      valley: new Path2D(),
      lastLight: null,
      lastValley: null,
    })),
    center: new Path2D(),
    lastCenter: null,
    points: [],
    length: 0,
    gesture,
  }
}

function extendPath(path: Path2D, last: Point | null, next: Point): Point {
  if (!last) {
    path.moveTo(next.x, next.y)
  } else {
    // Midpoint-quadratic smoothing: control point = previous raw sample, endpoint =
    // midpoint to the new sample, so fast angular motion still reads as a calm curve.
    path.quadraticCurveTo(last.x, last.y, (last.x + next.x) / 2, (last.y + next.y) / 2)
  }
  return next
}

// Appends one raking sample to the stroke's per-tine groove paths and its carve path.
// Incremental (points are appended once, never rebuilt), so per-frame draw cost does
// not grow with how long the gesture has been going — only with the current chunk.
function pushRakePoint(stroke: Stroke, p: Point, prev: Point) {
  const dx = p.x - prev.x
  const dy = p.y - prev.y
  const dist = Math.hypot(dx, dy)
  const len = dist || 1
  const perpx = -dy / len
  const perpy = dx / len

  for (let i = 0; i < TINES; i++) {
    const tineOff = (i - (TINES - 1) / 2) * TINE_PITCH
    const cx = p.x + perpx * tineOff
    const cy = p.y + perpy * tineOff
    const tine = stroke.tines[i]
    tine.lastLight = extendPath(tine.light, tine.lastLight, { x: cx - GROOVE_OFFSET, y: cy - GROOVE_OFFSET })
    tine.lastValley = extendPath(tine.valley, tine.lastValley, { x: cx, y: cy })
  }
  stroke.lastCenter = extendPath(stroke.center, stroke.lastCenter, p)
  stroke.points.push(p)
  stroke.length += dist
}

// The quadratic-midpoint technique always stops half a segment short of the last real
// sample. Cap each path with a final line to its true last position so a chunk doesn't
// visibly stop short when it's committed (chunk rollover, gesture end, or tool switch).
function finalizeStroke(stroke: Stroke) {
  stroke.tines.forEach((tine) => {
    if (tine.lastLight) tine.light.lineTo(tine.lastLight.x, tine.lastLight.y)
    if (tine.lastValley) tine.valley.lineTo(tine.lastValley.x, tine.lastValley.y)
  })
  if (stroke.lastCenter) stroke.center.lineTo(stroke.lastCenter.x, stroke.lastCenter.y)
}

// Carve-over + grooves for one chunk. First flattens the sand under the rake head
// (destination-out along the center path, butt cap so the erase can't reach backward
// past a chunk seam), erasing any older chunk it crosses, then draws each tine's paired
// valley and light lip at the gesture's current alpha. The carve pass always runs at full
// strength regardless of alpha — every chunk only ever draws over strictly older chunks
// (strokesRef is chronological), so a fading chunk carving at full strength can never
// wipe something newer.
function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke, alpha: number) {
  ctx.save()
  ctx.lineJoin = 'round'

  ctx.lineCap = 'butt'
  ctx.globalCompositeOperation = 'destination-out'
  ctx.strokeStyle = '#000'
  ctx.lineWidth = CARVE_WIDTH
  ctx.stroke(stroke.center)
  ctx.globalCompositeOperation = 'source-over'

  ctx.lineCap = 'round'
  ctx.globalAlpha = alpha
  // All four tines in one path so the valley is two stroke calls per chunk, not eight.
  const valleys = new Path2D()
  stroke.tines.forEach((tine) => valleys.addPath(tine.valley))
  const colors = GROOVES[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light']
  ctx.strokeStyle = colors.halo
  ctx.lineWidth = VALLEY_WIDTH + VALLEY_SOFTNESS * 2
  ctx.stroke(valleys)
  ctx.strokeStyle = colors.core
  ctx.lineWidth = VALLEY_WIDTH
  ctx.stroke(valleys)

  ctx.strokeStyle = colors.light
  ctx.lineWidth = LIGHT_WIDTH
  stroke.tines.forEach((tine) => ctx.stroke(tine.light))
  ctx.restore()
}

export type Layout = 'home' | 'bleed' | 'tray' | 'expand'

export default function Garden({ layout }: { layout: Layout }) {
  const [tool, setTool] = useState<Tool | null>(null)
  // The principle videos (~190KB) only play after an erase, so they wait until the eraser is first
  // picked up instead of downloading with the page (perf pass, 2026-11-16).
  const [revealMedia, setRevealMedia] = useState(false)
  if (tool === 'eraser' && !revealMedia) setRevealMedia(true)
  // null until the screen width is known, so a phone never fetches the desktop principles.
  const isPhone = useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE_QUERY).matches, () => null)
  const principles = isPhone ? PHONE_PRINCIPLES : PRINCIPLES
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  // The sand sound (src/lib/sfx.ts): lives while the rake or eraser is held, silent at rest.
  const sandRef = useRef<SandVoice | null>(null)
  const sandMoveRef = useRef<{ t: number; idle: number }>({ t: 0, idle: 0 })
  const sandTraveledRef = useRef(0)
  useEffect(() => () => sandRef.current?.stop(), [])
  // Every live chunk (from any gesture, finished or in-progress-but-rolled-over) in
  // chronological insertion order. No persistent bake layer — the whole population is
  // redrawn from scratch every frame, oldest first, so later chunks' carve passes erase
  // earlier ones where they cross. Population stays bounded because every chunk expires
  // (filtered out) within HOLD_MS + FADE_MS of its gesture ending.
  const strokesRef = useRef<Stroke[]>([])
  const activeStrokeRef = useRef<Stroke | null>(null)
  const activeGestureRef = useRef<Gesture | null>(null)
  const hoveringRef = useRef(false)
  const lastPointRef = useRef<Point | null>(null)
  // Current towed-head position for rake/eraser, in the same plot-local coords as
  // everything else. `null` is the "(re)arm" signal: the next pointermove sample snaps
  // the head to the raw pointer instead of stepping it, so every arm starts coincident
  // and falls behind naturally. headTraveledRef accumulates the head's own path length
  // since the last (re)arm, for the HEAD_MIN_TRAVEL entry-dot guard.
  const headPosRef = useRef<Point | null>(null)
  const headTraveledRef = useRef(0)
  const toolRef = useRef<Tool | null>(tool)
  const blossomImgRef = useRef<HTMLImageElement | null>(null)
  const [blossoms, setBlossoms] = useState<Blossom[]>([])
  const blossomsRef = useRef<Blossom[]>([])
  const rafRef = useRef<number>(0)
  // Cached plot geometry, refreshed only on resize — avoids forced layout reads
  // (getBoundingClientRect) in the pointermove/draw hot paths.
  const rectRef = useRef<Rect>({ left: 0, top: 0, width: 0, height: 0 })
  // Cursor position is applied immediately (translate); rotation eases toward its
  // target every animation frame so fast direction changes don't snap.
  const cursorPosRef = useRef<Point>({ x: 0, y: 0 })
  const cursorAngleRef = useRef(0)
  const cursorTargetAngleRef = useRef(0)

  // Erase-the-name reveal state (desktop only — see PRINCIPLES block above).
  const titleElRef = useRef<HTMLDivElement>(null)
  const titleCanvasRef = useRef<EraseHandle>(null)
  const principleCanvasRef = useRef<EraseHandle>(null)
  const principleErasedRef = useRef(0)
  const titleErasedRef = useRef(0)
  // A returning title isn't erasable until the eraser has left its box once, or the wipe that
  // just cleared the principle (same spot) would carve straight into it.
  const titleArmedRef = useRef(true)
  const [hintOn, setHintOn] = useState(false)
  const hintDoneRef = useRef(false)
  const endHint = useCallback(() => {
    if (hintDoneRef.current) return
    hintDoneRef.current = true
    setHintOn(false)
  }, [])
  const [keepGoing, setKeepGoing] = useState(false)
  const [hasRevealed, setHasRevealed] = useState(false)
  const keepGoingShownRef = useRef(false)

  // Title boil (see BOIL_* above). Tracked apart from hoveringRef, which only follows
  // hover while a tool is armed — the title wiggles under a bare pointer too.
  const [titleBoiling, setTitleBoiling] = useState(false)
  const boilTimerRef = useRef<number | null>(null)
  const overTitleRef = useRef(false)
  // Boil now; settle after `ms`, or keep going until told otherwise when null.
  const boilFor = useCallback((ms: number | null) => {
    if (boilTimerRef.current !== null) window.clearTimeout(boilTimerRef.current)
    boilTimerRef.current = ms === null ? null : window.setTimeout(() => setTitleBoiling(false), ms)
    setTitleBoiling(true)
  }, [])
  useEffect(
    () => () => {
      if (boilTimerRef.current !== null) window.clearTimeout(boilTimerRef.current)
    },
    []
  )
  const revealOnRef = useRef(false)
  const titleRectRef = useRef<Rect>({ left: 0, top: 0, width: 0, height: 0 })
  // Desktop: the title sits in a pointer-events-none layer over the plot, so hover is a
  // hit-test of plot-local points against its box (titleRectRef is zeroed on mobile).
  const updateTitleHover = useCallback(
    (p: Point | null) => {
      const r = titleRectRef.current
      const over = p !== null && p.x >= r.left && p.x <= r.left + r.width && p.y >= r.top && p.y <= r.top + r.height
      if (over === overTitleRef.current) return
      overTitleRef.current = over
      boilFor(over ? null : BOIL_TAIL_MS)
    },
    [boilFor]
  )
  const prevEraseHeadRef = useRef<Point | null>(null)
  const sequenceActiveRef = useRef(false)
  const principleQueueRef = useRef<number[]>(shuffledPrincipleIndices())
  const lastPrincipleRef = useRef<number | undefined>(undefined)
  const sequenceTimeoutsRef = useRef<number[]>([])
  const autoReturnRef = useRef<number | null>(null)
  const [sequencePhase, setSequencePhase] = useState<SequencePhase>('idle')
  const [principleIndex, setPrincipleIndex] = useState(0)
  const principleVideoRefs = useRef<(HTMLVideoElement | null)[]>([])
  // The principle is erasable too, once its writing is done.
  const principleElRef = useRef<HTMLDivElement>(null)
  const principleRectRef = useRef<Rect>({ left: 0, top: 0, width: 0, height: 0 })
  const principleErasableRef = useRef(false)
  // Once the write-on finishes, the video is swapped for its identical final-frame still (an
  // EraseCanvas). Blur is only safe on the still — filter: blur over a <video> layer draws a
  // dark frame at its edges, which the multiply blend makes visible.
  const [principleStill, setPrincipleStill] = useState(false)
  const principleStillRef = useRef(false)

  const clearSequenceTimeouts = useCallback(() => {
    sequenceTimeoutsRef.current.forEach((id) => window.clearTimeout(id))
    sequenceTimeoutsRef.current = []
    if (autoReturnRef.current !== null) window.clearTimeout(autoReturnRef.current)
    autoReturnRef.current = null
  }, [])

  const showPrincipleStill = useCallback((still: boolean) => {
    principleStillRef.current = still
    setPrincipleStill(still)
  }, [])

  const resetTitleErase = useCallback(() => {
    clearSequenceTimeouts()
    titleErasedRef.current = 0
    titleArmedRef.current = true
    titleCanvasRef.current?.reset()
    sequenceActiveRef.current = false
    principleErasableRef.current = false
    setSequencePhase('idle')
    if (titleElRef.current) {
      titleElRef.current.style.opacity = ''
      titleElRef.current.style.filter = ''
      titleElRef.current.style.transitionDuration = ''
      titleElRef.current.style.transitionTimingFunction = ''
    }
  }, [clearSequenceTimeouts])

  // principle-out -> (gap) -> title-in -> idle. Called by the auto-return timer when the
  // principle is left alone, or by the eraser once it's wiped away. \`erased\` skips the
  // exit wait, since the principle is already gone.
  const beginReturn = useCallback(
    (erased: boolean) => {
      clearSequenceTimeouts()
      principleErasableRef.current = false
      setSequencePhase('principle-out')
      const titleAt = (erased ? 0 : PRINCIPLE_EXIT_MS) + TITLE_RETURN_GAP_MS
      sequenceTimeoutsRef.current.push(
        window.setTimeout(() => {
          // Coverage resets here, not at the end — by the time the title is visible again
          // it requires fresh erasing, so a cursor still lingering over it can't instantly
          // re-trigger the sequence.
          titleErasedRef.current = 0
          titleCanvasRef.current?.reset()
          titleArmedRef.current = false
          const el = titleElRef.current
          if (el) {
            // Slow settle for the return only; the 320ms class duration stays for the fade
            // that takes what's left of the title when the reveal fires.
            el.style.transitionDuration = `${TITLE_ENTER_MS}ms`
            el.style.transitionTimingFunction = SETTLE_EASE
            el.style.opacity = ''
            el.style.filter = ''
          }
          setSequencePhase('title-in')
        }, titleAt),
        window.setTimeout(() => {
          if (titleElRef.current) {
            titleElRef.current.style.transitionDuration = ''
            titleElRef.current.style.transitionTimingFunction = ''
          }
          sequenceActiveRef.current = false
          setSequencePhase('idle')
        }, titleAt + TITLE_ENTER_MS)
      )
    },
    [clearSequenceTimeouts]
  )

  const scheduleAutoReturn = useCallback(
    (ms: number) => {
      if (autoReturnRef.current !== null) window.clearTimeout(autoReturnRef.current)
      autoReturnRef.current = window.setTimeout(() => {
        autoReturnRef.current = null
        beginReturn(false)
      }, ms)
    },
    [beginReturn]
  )

  // Fires once the title's erased share crosses ERASE_THRESHOLD: plays a principle, which then
  // either gets erased (see updateErase) or returns to the title on its own after the read.
  const triggerReveal = useCallback(() => {
    if (sequenceActiveRef.current) return
    sequenceActiveRef.current = true
    keepGoingShownRef.current = true
    setKeepGoing(false)
    setHasRevealed(true)
    if (titleElRef.current) {
      titleElRef.current.style.opacity = '0'
      titleElRef.current.style.filter = 'blur(3px)'
    }

    // A beat of bare sand between the wiped title and the principle writing in (Kai,
    // 2026-10-08: it came in too soon after the erase). Queued with the other sequence
    // timeouts so a reset mid-beat cancels it.
    sequenceTimeoutsRef.current.push(
      window.setTimeout(() => {
        if (principleQueueRef.current.length === 0) {
          principleQueueRef.current = shuffledPrincipleIndices(lastPrincipleRef.current)
        }
        const nextIndex = principleQueueRef.current.shift()!
        lastPrincipleRef.current = nextIndex
        setPrincipleIndex(nextIndex)

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const video = principleVideoRefs.current[nextIndex]
        showPrincipleStill(reduceMotion)
        if (video && !reduceMotion) {
          video.currentTime = 0
          // Autoplay of a muted inline video can still be refused; the poster (final frame)
          // is already showing, so a rejected play() degrades to the static principle.
          video.play().catch(() => {
            showPrincipleStill(true)
            principleErasableRef.current = true
          })
        }
        setSequencePhase('principle-in')
        void play('reveal', { fromGesture: false })

        // Principle hit area: the wrapper's untransformed box (it rests at scale 0.98 while
        // hidden, so the bounding rect alone would be 2% small), centered on its layout center.
        // Not erasable yet: the wipe that erased the title is usually still moving over this
        // same spot, and would start wiping the principle the instant it appears. It opens
        // up once the writing is done (video 'ended', or the hold timer for a still).
        principleErasedRef.current = 0
        principleCanvasRef.current?.reset()
        principleErasableRef.current = false
        const pEl = principleElRef.current
        if (pEl) {
          const b = pEl.getBoundingClientRect()
          const w = pEl.offsetWidth
          const h = pEl.offsetHeight
          principleRectRef.current = {
            left: b.left + b.width / 2 - w / 2 - rectRef.current.left,
            top: b.top + b.height / 2 - h / 2 - rectRef.current.top,
            width: w,
            height: h,
          }
        }

        // The reading clock starts when the write-on video finishes.
        const writeMs = !reduceMotion && video && Number.isFinite(video.duration) ? video.duration * 1000 : 0
        sequenceTimeoutsRef.current.push(
          window.setTimeout(() => {
            setSequencePhase('principle-hold')
            if (principleStillRef.current) principleErasableRef.current = true
          }, PRINCIPLE_ENTER_MS)
        )
        scheduleAutoReturn(Math.max(PRINCIPLE_ENTER_MS, writeMs) + PRINCIPLE_READ_MS)
      }, REVEAL_DELAY_MS)
    )
  }, [showPrincipleStill, scheduleAutoReturn])

  // Pixel erase for both the title and the principle: each towed-head step wipes the SEGMENT
  // from the previous head to the new one out of the target's canvas, which reports the share
  // of its ink gone. Segments, not sample points: a fast straight wipe moves ~30px between
  // samples and would leave gaps a slow, turning stroke wouldn't.
  const updateErase = useCallback(
    (p: Point) => {
      const prev = prevEraseHeadRef.current ?? p
      prevEraseHeadRef.current = p
      if (!revealOnRef.current) return

      if (!sequenceActiveRef.current) {
        const rect = titleRectRef.current
        const canvas = titleCanvasRef.current
        if (!canvas || rect.width <= 0) return
        if (!titleArmedRef.current) {
          const m = ERASE_RADIUS
          const outside = p.x < rect.left - m || p.x > rect.left + rect.width + m || p.y < rect.top - m || p.y > rect.top + rect.height + m
          if (outside) titleArmedRef.current = true
          return
        }
        const local = (q: Point) => ({ x: q.x - rect.left, y: q.y - rect.top })
        const erased = canvas.erase(local(prev), local(p), ERASE_RADIUS)
        if (erased <= titleErasedRef.current) return
        titleErasedRef.current = erased
        endHint()
        // The title keeps full opacity while it's wiped; the reveal fades what's left.
        const coverage = Math.min(1, erased / ERASE_THRESHOLD)
        if (coverage >= 1) triggerReveal()
        else if (coverage >= KEEP_GOING_AT && !keepGoingShownRef.current) {
          keepGoingShownRef.current = true
          setKeepGoing(true)
        }
        return
      }

      if (!principleErasableRef.current) return
      const rect = principleRectRef.current
      const canvas = principleCanvasRef.current
      if (!canvas || rect.width <= 0) return
      const local = (q: Point) => ({ x: q.x - rect.left, y: q.y - rect.top })
      const erased = canvas.erase(local(prev), local(p), ERASE_RADIUS)
      if (erased <= principleErasedRef.current) return
      principleErasedRef.current = erased
      if (erased >= ERASE_THRESHOLD) beginReturn(true)
      // Erasing has started: the reveal is in the visitor's hands now. If they stop partway,
      // finish the return on its own rather than leaving it half-erased.
      else scheduleAutoReturn(PRINCIPLE_IDLE_MS)
    },
    [triggerReveal, beginReturn, scheduleAutoReturn, endHint]
  )

  // Decode each principle's still now, so its canvas paints on its first frame.
  useEffect(() => {
    if (isPhone === null) return
    principles.forEach((pr) => loadImage(`${pr.src}.webp`).catch(() => {}))
  }, [isPhone, principles])

  // Finalize the active chunk, push it into the live list, and stamp the gesture's
  // aging clock (gesture over — every chunk it owns starts holding/fading together).
  const commitGesture = useCallback(() => {
    const stroke = activeStrokeRef.current
    const gesture = activeGestureRef.current
    if (stroke) {
      finalizeStroke(stroke)
      strokesRef.current.push(stroke)
    }
    if (gesture) {
      gesture.active = false
      gesture.born = Date.now()
    }
    activeStrokeRef.current = null
    activeGestureRef.current = null
  }, [])

  // Mid-gesture chunk rollover: finalize the current chunk into the live list, then
  // start the next one at the same point with the same direction, so the seam is a
  // butt joint of identical geometry (no gap, no double-composite). The new chunk keeps
  // the same gesture reference, so it stays exempt from aging until the gesture ends.
  const rolloverActiveStroke = useCallback(() => {
    const stroke = activeStrokeRef.current
    const gesture = activeGestureRef.current
    if (!stroke || !gesture || stroke.points.length < 2) return
    const pts = stroke.points
    const last = pts[pts.length - 1]
    const prev = pts[pts.length - 2]

    finalizeStroke(stroke)
    strokesRef.current.push(stroke)

    const next = createStroke(gesture)
    pushRakePoint(next, last, prev)
    next.length = 0
    activeStrokeRef.current = next
  }, [])

  useEffect(() => {
    commitGesture()
    toolRef.current = tool
    // Re-arm the towed head on every tool switch (rake<->eraser included) so it starts
    // coincident with the current pointer rather than carrying over a lag computed for
    // a different tool/gesture.
    headPosRef.current = null
    prevEraseHeadRef.current = null
    headTraveledRef.current = 0
    // Switching to rake while already hovering the plot should start drawing
    // immediately rather than waiting for the next pointer enter.
    if (tool === 'rake' && hoveringRef.current) {
      const gesture: Gesture = { active: true, born: Date.now() }
      activeGestureRef.current = gesture
      activeStrokeRef.current = createStroke(gesture)
    }
  }, [tool, commitGesture])

  useEffect(() => {
    blossomsRef.current = blossoms
  }, [blossoms])

  useEffect(() => {
    const img = new window.Image()
    img.src = '/garden/tool-blossom.webp'
    blossomImgRef.current = img
  }, [])

  const resizeRef = useRef<() => void>(() => {})
  const resize = useCallback(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    // ShelfNav grows/shrinks the plot with a FLIP transform when its header collapses, and
    // the ResizeObserver fires on that animation's first frame — getBoundingClientRect would
    // report the in-between size. Measure once the transform has settled instead.
    const running = wrap.getAnimations()
    if (running.length) {
      const again = () => resizeRef.current()
      Promise.all(running.map((a) => a.finished)).then(again, again)
      return
    }
    const rect = wrap.getBoundingClientRect()
    rectRef.current = { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // Live chunks are vector paths in plot-local coordinates; a breakpoint change swaps
    // the sand image (landscape ↔ portrait) and its coordinate space entirely, so old
    // paths would land in the wrong place. Simplest correct behavior: drop them. They
    // would fade out within HOLD_MS + FADE_MS on their own anyway, so this is never a
    // jarring loss.
    strokesRef.current = []
    activeStrokeRef.current = null
    activeGestureRef.current = null
    // lastPointRef is in the same stale coordinate space — drop it so the next sample
    // starts a fresh segment instead of drawing a long streak from the old position.
    lastPointRef.current = null
    // Same reasoning for the towed head: null re-arms it, so the next sample snaps the
    // head to the pointer in the new coordinate space instead of stepping from a
    // position that belongs to the old plot geometry.
    headPosRef.current = null
    prevEraseHeadRef.current = null
    headTraveledRef.current = 0
    // If the pointer is already hovering with the rake selected when a resize lands
    // (e.g. a breakpoint change mid-gesture), no new pointerenter will ever fire — the
    // cursor never actually left the element — so without this, activeStrokeRef would
    // stay null and raking would silently stop until the pointer leaves and re-enters.
    // Re-arm immediately instead, exactly like the tool-switch effect does.
    if (hoveringRef.current && toolRef.current === 'rake') {
      const gesture: Gesture = { active: true, born: Date.now() }
      activeGestureRef.current = gesture
      activeStrokeRef.current = createStroke(gesture)
    }

    // Erase-the-name reveal: the title lives inside the interactive plot at md+, and at every
    // width in the full-bleed layout (see the title block in the JSX). A breakpoint change swaps
    // coordinate spaces same as the rake grooves above, so drop any in-progress sequence
    // rather than let it resolve against stale geometry.
    revealOnRef.current = layout === 'bleed' || window.matchMedia('(min-width: 768px)').matches
    resetTitleErase()
    if (revealOnRef.current && titleElRef.current) {
      const tRect = titleElRef.current.getBoundingClientRect()
      titleRectRef.current = {
        left: tRect.left - rect.left,
        top: tRect.top - rect.top,
        width: tRect.width,
        height: tRect.height,
      }
    } else {
      titleRectRef.current = { left: 0, top: 0, width: 0, height: 0 }
    }
  }, [resetTitleErase, layout])

  useEffect(() => {
    resizeRef.current = resize
    resize()
    const ro = new ResizeObserver(resize)
    if (wrapRef.current) ro.observe(wrapRef.current)
    return () => {
      ro.disconnect()
      clearSequenceTimeouts()
    }
  }, [resize, clearSequenceTimeouts])

  useEffect(() => {
    const draw = () => {
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (canvas && ctx) {
        const { width, height } = rectRef.current
        ctx.clearRect(0, 0, width, height)

        const now = Date.now()
        // A gesture's chunks never age while it's still active (gesture.active stays
        // true until the gesture ends), so a groove still being carved can't be
        // filtered out or start fading mid-draw no matter how long the hover lasts.
        strokesRef.current = strokesRef.current.filter((chunk) => {
          const g = chunk.gesture
          return g.active || now - g.born < HOLD_MS + FADE_MS
        })
        // Chronological order: every chunk's carve pass erases only chunks drawn
        // before it, so later (newer) chunks always carve over earlier ones —
        // including a gesture crossing its own earlier path.
        strokesRef.current.forEach((chunk) => {
          const g = chunk.gesture
          const age = g.active ? 0 : now - g.born
          const alpha = age < HOLD_MS ? 1 : Math.max(0, 1 - (age - HOLD_MS) / FADE_MS)
          if (alpha <= 0) return
          drawStroke(ctx, chunk, alpha)
        })
        const active = activeStrokeRef.current
        if (active) drawStroke(ctx, active, 1)

        // Blossoms rest on top of the sand; the rake carve passes beneath them.
        const blossomImg = blossomImgRef.current
        if (blossomImg && blossomImg.complete) {
          blossomsRef.current.forEach((b) => {
            const w = 46 * b.scale
            const h = (blossomImg.naturalHeight / blossomImg.naturalWidth) * w
            ctx.save()
            ctx.translate(b.x, b.y)
            ctx.rotate(b.rotation)
            ctx.drawImage(blossomImg, -w / 2, -h / 2, w, h)
            ctx.restore()
          })
        }

        const cursorEl = cursorRef.current
        if (cursorEl) {
          let diff = cursorTargetAngleRef.current - cursorAngleRef.current
          diff = ((diff + 180) % 360 + 360) % 360 - 180
          cursorAngleRef.current += diff * CURSOR_ANGLE_LERP
          const { x, y } = cursorPosRef.current
          cursorEl.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${cursorAngleRef.current}deg)`
        }
      }
      rafRef.current = requestAnimationFrame(draw)
    }
    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const getPoint = (e: { clientX: number; clientY: number }): Point => {
    const rect = rectRef.current
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  // Read live rather than cached, so the shelf's hover motion and resizes never go stale.
  const quietRef = useRef(false)
  const inQuietZone = (x: number, y: number) => {
    for (const el of document.querySelectorAll(QUIET_ZONE_SELECTOR)) {
      const r = el.getBoundingClientRect()
      const pad = el.getAttribute('data-tool-quiet') === 'tight' ? 0 : QUIET_ZONE_PAD
      if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) return true
    }
    return false
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!toolRef.current) return
    if (inQuietZone(e.clientX, e.clientY)) return
    const p = getPoint(e)
    // Rake/eraser act on hover alone; only the blossom stamp is a discrete click.
    if (toolRef.current === 'blossom') {
      stampBlossom(p)
    }
  }

  // Whole-chunk removal (884bd59): hit-test each live chunk's raw points against the
  // eraser radius and drop any chunk that has a point in range. A per-frame full redraw
  // has no persistent layer to wipe into, so the eraser goes back to removing whole
  // chunks rather than a soft pixel-radius wipe. Blossoms stay object-based and are
  // removed whole when the eraser passes near enough.
  const eraseAt = (p: Point) => {
    strokesRef.current = strokesRef.current.filter((chunk) => {
      for (const pt of chunk.points) {
        if (Math.hypot(pt.x - p.x, pt.y - p.y) < ERASE_RADIUS) return false
      }
      return true
    })
    // Only touch React state when a blossom is actually in range — avoids a
    // setState (and re-render) on every pointermove while erasing empty sand.
    const hasBlossomToRemove = blossomsRef.current.some(
      (b) => Math.hypot(b.x - p.x, b.y - p.y) < BLOSSOM_ERASE_RADIUS
    )
    if (hasBlossomToRemove) {
      setBlossoms((prev) => prev.filter((b) => Math.hypot(b.x - p.x, b.y - p.y) >= BLOSSOM_ERASE_RADIUS))
    }
  }

  const stampBlossom = (p: Point) => {
    blossomIdCounter += 1
    const next: Blossom = {
      id: blossomIdCounter,
      x: p.x,
      y: p.y,
      rotation: (Math.random() - 0.5) * 0.6,
      scale: 0.85 + Math.random() * 0.3,
    }
    setBlossoms((prev) => [...prev, next])
    playBlossom()
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    updateTitleHover(getPoint(e))
    if (!toolRef.current) return

    // Entering the quiet zone ends the gesture like leaving the plot; leaving it re-arms
    // like entering. The tool stays selected throughout.
    const inZone = inQuietZone(e.clientX, e.clientY)
    if (inZone !== quietRef.current) {
      quietRef.current = inZone
      ;(e.currentTarget as HTMLElement).style.cursor = inZone ? 'auto' : ''
      if (inZone) handlePointerLeave()
      else handlePointerEnter(e)
      return
    }
    if (inZone) return

    // Use getCoalescedEvents when available so fast strokes get every intermediate
    // sample the OS actually captured, instead of just one point per rendered frame.
    const native = e.nativeEvent as PointerEvent & { getCoalescedEvents?: () => PointerEvent[] }
    const samples = native.getCoalescedEvents?.() ?? [native]
    const events = samples.length > 0 ? samples : [native]

    let prev = lastPointRef.current
    let finalPoint: Point | null = null
    let finalAngle: number | undefined

    for (const ne of events) {
      const p = getPoint(ne)
      const isTowedTool = toolRef.current === 'rake' || toolRef.current === 'eraser'

      if (isTowedTool) {
        // Towed-head physics. headPosRef.current === null is the (re)arm signal (set on
        // pointerenter, tool switch, and resize) — the head snaps to the raw pointer on
        // that first sample instead of stepping, so every arm starts coincident with the
        // pointer and only starts trailing once the pointer has pulled away.
        const head = headPosRef.current ?? p
        const newHead = stepHead(head, p, RAKE_FOLLOW_DIST)
        const moved = Math.hypot(newHead.x - head.x, newHead.y - head.y)
        headPosRef.current = newHead
        if (moved > 0) headTraveledRef.current += moved

        // Handle points from the head toward the pointer (toward the hand), recomputed
        // every sample so it stays live even while the head itself is anchored.
        const hdx = p.x - newHead.x
        const hdy = p.y - newHead.y
        if (Math.hypot(hdx, hdy) > 0.5) {
          finalAngle = (Math.atan2(hdy, hdx) * 180) / Math.PI + CURSOR_HANDLE_OFFSET_DEG
        }

        if (moved > 0 && hoveringRef.current) {
          if (toolRef.current === 'rake') {
            // HEAD_MIN_TRAVEL: don't push a groove point until the head has accumulated
            // real travel of its own, so the moment it starts pulling away doesn't stamp
            // a short stub at the arm point.
            if (headTraveledRef.current > HEAD_MIN_TRAVEL) {
              const stroke = activeStrokeRef.current
              if (stroke) {
                pushRakePoint(stroke, newHead, head)
                if (stroke.length > CHUNK_COMMIT_LEN) rolloverActiveStroke()
              }
            }
          } else {
            // Eraser is also a rake — it erases from the towed head, not the raw pointer.
            eraseAt(newHead)
            updateErase(newHead)
          }
        }

        finalPoint = newHead
      } else {
        // Blossom is untouched: cursor follows the raw pointer, travel-direction rotation.
        if (prev) {
          const dx = p.x - prev.x
          const dy = p.y - prev.y
          if (Math.hypot(dx, dy) > 0.5) {
            finalAngle = (Math.atan2(dy, dx) * 180) / Math.PI + 90
          }
        }
        finalPoint = p
      }

      prev = p
    }

    if (finalPoint) {
      cursorPosRef.current = finalPoint
      if (finalAngle !== undefined) cursorTargetAngleRef.current = finalAngle
    }

    // Sand follows the towed head's speed, and rests once samples stop coming (pointer still).
    const sand = sandRef.current
    if (sand && (toolRef.current === 'rake' || toolRef.current === 'eraser') && hoveringRef.current) {
      const m = sandMoveRef.current
      const dt = e.timeStamp - m.t
      // headTraveledRef restarts at 0 on every re-arm, so a negative step is just that reset.
      const step = Math.max(0, headTraveledRef.current - sandTraveledRef.current)
      if (m.t && dt > 0 && dt < 120) sand.move(step / dt, cursorPosRef.current.x / (rectRef.current.width || 1))
      m.t = e.timeStamp
      sandTraveledRef.current = headTraveledRef.current
      window.clearTimeout(m.idle)
      m.idle = window.setTimeout(() => sand.rest(), 70)
    }

    // lastPointRef always tracks the raw pointer (used by the blossom branch above),
    // independent of the towed head's position.
    lastPointRef.current = prev
  }

  const handlePointerEnter = (e: React.PointerEvent) => {
    updateTitleHover(getPoint(e))
    if (!toolRef.current) return
    hoveringRef.current = true
    if (cursorRef.current) cursorRef.current.style.opacity = '1'

    const p = getPoint(e)
    cursorPosRef.current = p
    lastPointRef.current = p
    // Re-arm the towed head: it snaps to this pointer position on the next sample.
    headPosRef.current = null
    prevEraseHeadRef.current = null
    headTraveledRef.current = 0

    if (toolRef.current === 'rake') {
      const gesture: Gesture = { active: true, born: Date.now() }
      activeGestureRef.current = gesture
      activeStrokeRef.current = createStroke(gesture)
    }
  }

  const handlePointerLeave = () => {
    updateTitleHover(null)
    hoveringRef.current = false
    sandRef.current?.rest()
    sandMoveRef.current.t = 0
    commitGesture()
    lastPointRef.current = null
    // The head does not keep coasting toward a pointer that's no longer over the plot —
    // drop it too so the next entry re-arms cleanly.
    headPosRef.current = null
    prevEraseHeadRef.current = null
    headTraveledRef.current = 0
    if (cursorRef.current) cursorRef.current.style.opacity = '0'
  }

  const activeToolIcon = tool ? TOOLS.find((t) => t.key === tool)?.icon : undefined

  // --- Prototype layout plumbing ---
  // 'expand' is the home composition until a tool is picked, then the garden grows to
  // fill the screen (FLIP from the old box), and 'done' / Esc puts it back.
  const expanded = layout === 'expand' && tool !== null
  const mode: 'home' | 'bleed' | 'tray' = layout === 'expand' ? (expanded ? 'bleed' : 'home') : layout
  const flipFromRef = useRef<DOMRect | null>(null)

  // Picking the held tool again puts it down.
  const pickTool = (picked: Tool | null) => {
    const t = picked === tool ? null : picked
    if (t) void play('tool')
    else if (tool) void play('tool', { rate: 0.8 }) // putting it down: the same knock, lower
    // A new voice per tool: the eraser's hiss is softer than the rake's.
    if (t !== tool) {
      sandRef.current?.stop()
      sandRef.current = t === 'rake' || t === 'eraser' ? sandVoice(t) : null
    }
    if (layout === 'expand' && (t === null) !== (tool === null)) {
      flipFromRef.current = wrapRef.current?.getBoundingClientRect() ?? null
      // Blossoms are placed in plot pixels; a new plot size would strand them.
      setBlossoms([])
    }
    setTool(t)
  }

  useLayoutEffect(() => {
    const from = flipFromRef.current
    flipFromRef.current = null
    const el = wrapRef.current
    if (!from || !el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const to = el.getBoundingClientRect()
    if (!to.width) return
    el.animate(
      [
        {
          transformOrigin: '0 0',
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
          ...(expanded && { borderRadius: '34px' }),
        },
        { transformOrigin: '0 0', transform: 'none', ...(expanded && { borderRadius: '0px' }) },
      ],
      { duration: 420, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }
    )
  }, [expanded])

  // The psst note waits HINT_DELAY_MS in each idle state, and hides while a principle plays.
  useEffect(() => {
    setHintOn(false)
    if (hintDoneRef.current || !revealOnRef.current || sequencePhase !== 'idle') return
    const id = window.setTimeout(() => setHintOn(true), HINT_DELAY_MS)
    return () => window.clearTimeout(id)
  }, [tool, sequencePhase])

  useEffect(() => {
    // R, E and B pick (or drop) a tool; Escape drops the held tool.
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const t = e.target as HTMLElement
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return
      const picked = TOOL_KEYS[e.key.toLowerCase()]
      if (picked) pickTool(picked)
      else if (e.key === 'Escape' && tool) pickTool(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Object sizes are in --u: 1% of the plot up to the plot's old max width (900px desktop,
  // ~390px phone), so a bigger plot means more open sand, not bigger rocks.
  const D = DECOR[mode]

  return (
    <div
      className={
        mode === 'home'
          ? 'w-full'
          : mode === 'bleed'
            ? expanded
              ? 'fixed inset-0 z-[60] bg-page'
              : 'relative h-full w-full'
            : 'flex h-full w-full flex-col gap-3 px-4 pb-4 md:flex-row md:gap-5 md:px-6 md:pb-6'
      }
    >
      {mode === 'home' && (
        <div
          className="relative mx-auto mb-6 aspect-[900/436] w-[90%] max-w-[368px] md:hidden"
          onPointerEnter={() => boilFor(null)}
          onPointerLeave={() => boilFor(BOIL_TAIL_MS)}
        >
          <TitleArt boiling={titleBoiling} />
        </div>
      )}

      <div
        ref={wrapRef}
        className={`garden-plot touch-none [container-type:inline-size] [--u:min(1cqw,3.9px)] md:[--u:min(1cqw,9px)] ${
          mode === 'home'
            ? 'relative aspect-[592/926] overflow-visible rounded-[22px] md:aspect-[803/517] md:rounded-[34px]'
            : mode === 'bleed'
              ? 'absolute inset-0 overflow-hidden'
              : 'relative min-h-0 flex-1 overflow-hidden rounded-[22px] md:rounded-[34px]'
        } ${tool ? 'has-tool' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        {mode === 'home' &&
          BAMBOO.map((b, i) => (
            <div key={i} className="pointer-events-none absolute z-0 opacity-40" style={{ ...b.style, aspectRatio: b.ratio }}>
              <Image src={b.src} alt="" fill draggable={false} sizes="80px" className="object-contain" />
            </div>
          ))}

        {/* Full bleed: the sand is a solid texture cropped to the window, and the feathered
            edge is a separate mask stretched to the window, so the soft frame hugs every edge
            at any window shape. The canvas sits inside so grooves fade into the frame too. */}
        <div
          className="pointer-events-none absolute inset-0"
          style={
            mode === 'bleed'
              ? {
                  maskImage: 'url(/garden/sand-feather.webp)',
                  maskSize: `100% calc(100% - ${FEATHER_TOP})`,
                  maskPosition: `0 ${FEATHER_TOP}`,
                  maskRepeat: 'no-repeat',
                  WebkitMaskImage: 'url(/garden/sand-feather.webp)',
                  WebkitMaskSize: `100% calc(100% - ${FEATHER_TOP})`,
                  WebkitMaskPosition: `0 ${FEATHER_TOP}`,
                  WebkitMaskRepeat: 'no-repeat',
                }
              : undefined
          }
        >
          <Image
            src="/garden/sand-portrait.webp"
            alt=""
            fill
            priority
            draggable={false}
            sizes="100vw"
            className={`object-cover md:hidden ${mode === 'bleed' ? '' : 'rounded-[22px]'}`}
          />
          <Image
            src={mode === 'bleed' ? '/garden/sand-full-v6.webp' : '/garden/sand.webp'}
            alt=""
            fill
            priority
            draggable={false}
            sizes="100vw"
            className={`hidden object-cover md:block ${mode === 'bleed' ? '' : 'rounded-[34px]'}`}
          />

          {/* Dark only: multiplies the beige sand down to deep umber, under the grooves (dark.css). */}
          <div className="garden-umber absolute inset-0 hidden mix-blend-multiply" aria-hidden />

          <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

          {/* Grid paper printed over the sand, viewport-fixed so its lines run straight on
              from the page grid through the feathered edge. */}
          {mode === 'bleed' && <div className="grid-paper absolute inset-0 mix-blend-multiply" />}
        </div>

        {/* Phones in the tray layout: the title sits on the sand (no erase reveal). */}
        {mode === 'tray' && (
          <div className={`pointer-events-none absolute left-1/2 z-10 aspect-[900/436] w-[90%] max-w-[368px] -translate-x-1/2 md:hidden ${D.mobileTitle}`}>
            <TitleArt boiling={titleBoiling} />
            <p className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap font-body text-[18px] font-bold text-ink-primary">
              {TITLE_SUBLINE_PHONE}
              <span className="block text-center text-[15px] font-medium">{TITLE_LOCATION_PHONE}</span>
            </p>
          </div>
        )}

        {/* Full bleed on phones (Kai, 2026-11-02): the same erasable title, hints and principles,
            the title's top at 184px like the tray layout's static one, under the paper bar. */}
        <div
          className={`pointer-events-none absolute inset-0 flex-col items-center md:flex md:justify-center md:pt-0 ${
            mode === 'bleed' ? 'flex justify-start pt-[148px]' : 'hidden'
          }`}
        >
          {/* The caption sits beside the title, not inside it, so it doesn't fade as the
              title is erased. hero-enter: the first-load fade (HomeFog). */}
          <div className="hero-enter relative">
            {/* Above the title in mono bold, 20% up from 13px (Kai, 2026-10-29), a step up to 18px
                on 2026-11-16 for legibility on the sand. Below 1280 the location goes on a second, lighter
                line: one long line is wider than a phone, and from 768 to 1279 the moss covers its start. */}
            <p className="mb-3 text-center font-body text-[18px] font-bold text-ink-primary">
              <span className="xl:hidden">
                {TITLE_SUBLINE_PHONE}
                <span className="block text-[15px] font-medium">{TITLE_LOCATION_PHONE}</span>
              </span>
              <span className="max-xl:hidden">{TITLE_SUBLINE}</span>
            </p>
            <div
              ref={titleElRef}
              data-fog-origin=""
              className={`relative aspect-[900/436] ${
                // Title and principles 15% larger with pixel erase (Kai, 2026-10-28).
                mode === 'bleed' ? 'w-[min(90vw,368px)] md:w-[calc(var(--u)*67)] md:min-w-[320px]' : 'w-[calc(var(--u)*61)] min-w-[291px]'
              } transition-[opacity,filter] duration-[320ms] ease-[cubic-bezier(0.23,1,0.32,1)]`}
            >
              {/* A canvas, so the eraser wipes only what it passes over (EraseCanvas). */}
              <div role="img" aria-label={TITLE_ALT} className="absolute inset-0">
                <EraseCanvas ref={titleCanvasRef} stillSrc={TITLE_STILL_SRC} stripSrc={TITLE_BOIL_SRC} frames={TITLE_BOIL_FRAMES} ink="alpha" boiling={titleBoiling} className="garden-ink" />
              </div>
            </div>
            {/* Under the title, in the subline's style (mono, ink-primary: 7.7:1 on the sand), a
                step up to 16px. "Plant, rake, ship." stays; the halfway line
                swaps in while erasing. */}
            {/* Kai's drawn psst note, its arrow aimed at the title from the left. Fades in after
                HINT_DELAY_MS, gone for good once the eraser touches the title. From 1280px only for
                now: narrower, it runs under the tool rail, and on phones the moss sits under the title. */}
            <Image
              src={PSST_SRC}
              alt="psst, try erasing me"
              aria-hidden={!hintOn}
              width={520}
              height={588}
              draggable={false}
              unoptimized
              className={`garden-ink pointer-events-none absolute right-full top-[34%] mr-[calc(var(--u)*1)] h-auto w-[calc(var(--u)*13)] min-w-[104px] select-none transition-opacity duration-500 ease-out max-xl:hidden ${
                hintOn ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <p className="absolute left-1/2 top-full mt-4 -translate-x-1/2 whitespace-nowrap font-body text-[16px] font-medium text-ink-primary">
              {keepGoing ? (
                <>
                  keep going, try an <InfinityTrace /> infinity pattern
                </>
              ) : hasRevealed ? (
                <>
                  {TAGLINE}{' '}
                  {/* The caption's layer ignores the pointer, so the link opts back in. A held tool goes
                      quiet right on it, with no wider margin: that would cover the title it erases. */}
                  <Link
                    href={PRINCIPLES_HREF}
                    data-tool-quiet="tight"
                    className="pointer-events-auto -my-2.5 inline-block cursor-pointer py-2.5 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary [touch-action:manipulation]"
                  >
                    {PRINCIPLES_LINK}
                  </Link>
                </>
              ) : (
                <>
                  <span className="max-xl:hidden">{TAGLINE}</span>
                  <span className="xl:hidden">{ERASE_PROMPT}</span>
                </>
              )}
            </p>
          </div>

          <div
            ref={principleElRef}
            role="img"
            aria-label={principles[principleIndex].text}
            aria-hidden={sequencePhase === 'idle'}
            // Phones: the three and four line art in a 3:2 box up to 300px wide, its middle on the
            // title's middle. The title starts 66px into the column, under the two line subline.
            className={`absolute aspect-[3/2] w-[min(80vw,300px)] mt-[calc(66px+min(90vw,368px)*0.2422-min(80vw,300px)/3)] md:mt-0 md:aspect-[1440/540] md:w-[calc(var(--u)*77)] garden-principle mix-blend-multiply transition-[opacity,transform,filter] motion-reduce:scale-100 motion-reduce:blur-[0px] ${
              sequencePhase === 'principle-in' || sequencePhase === 'principle-hold'
                ? 'scale-100 opacity-100 blur-[0px] duration-[380ms] ease-[cubic-bezier(0.23,1,0.32,1)]'
                : `scale-[0.98] opacity-0 duration-[600ms] ease-[cubic-bezier(0.45,0,0.55,1)] ${principleStill ? 'blur-[3px]' : ''}`
            }`}
          >
            {/* The still is a canvas (erasable), mounted per principle while the video writes. */}
            {isPhone !== null && (
              <EraseCanvas
                key={principles[principleIndex].src}
                ref={principleCanvasRef}
                stillSrc={`${principles[principleIndex].src}.webp`}
                ink="dark"
                className={principleStill ? '' : 'invisible'}
              />
            )}
            {principles.map((p, i) => (
              <video
                key={p.src}
                ref={(el) => {
                  principleVideoRefs.current[i] = el
                }}
                src={isPhone === null ? undefined : `${p.src}.mp4`}
                poster={isPhone === null ? undefined : `${p.src}.webp`}
                muted
                playsInline
                preload={revealMedia ? 'auto' : 'none'}
                disablePictureInPicture
                onEnded={() => {
                  if (i !== lastPrincipleRef.current) return
                  showPrincipleStill(true)
                  if (sequenceActiveRef.current && autoReturnRef.current !== null) principleErasableRef.current = true
                }}
                className={`absolute inset-0 h-full w-full ${i === principleIndex && !principleStill ? '' : 'invisible'}`}
              />
            ))}
          </div>
        </div>

        <div className={`pointer-events-none absolute z-10 ${D.moss}`} style={{ aspectRatio: 268 / 248 }}>
          <Image src="/garden/mossy-island-rock.webp" alt="" fill draggable={false} sizes="210px" className="object-contain" />
        </div>

        {ROCKS.map((r, i) => (
          <div key={i} className={`rock pointer-events-none absolute z-10 ${D.rocks[i]}`} style={{ aspectRatio: r.ratio }}>
            <Image src={r.src} alt="" fill draggable={false} sizes="180px" className="object-contain" />
          </div>
        ))}

        <div className={`pointer-events-none absolute z-20 ${D.bonsai}`} style={{ aspectRatio: 674 / 522 }}>
          <Image src="/garden/bonsai.webp" alt="" fill draggable={false} sizes="440px" className="object-contain" />
        </div>

        {tool && (
          <div
            ref={cursorRef}
            aria-hidden
            className={`garden-cursor pointer-events-none absolute left-0 top-0 z-30 opacity-0 ${tool === 'blossom' ? 'h-10 w-10' : 'h-12 w-12'}`}
            style={{ transition: 'opacity 150ms ease' }}
          >
            <Image src={activeToolIcon!} alt="" fill draggable={false} sizes="48px" className="object-contain" />
          </div>
        )}
      </div>

      {mode === 'home' ? (
        <div data-home-tools className="mt-10 flex justify-center gap-6 md:gap-8">
          {TOOLS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => pickTool(t.key)}
              aria-pressed={tool === t.key}
              className={`tool-card press-scale flex w-32 flex-col items-center gap-4 overflow-hidden rounded-2xl border border-hairline bg-page px-4 pt-5 font-body text-[14px] text-ink-body md:w-[140px] md:gap-3 md:pt-4 ${
                tool === t.key ? 'is-selected' : ''
              }`}
            >
              {t.label}
              <span className="relative w-20 md:w-[90px]" style={{ aspectRatio: t.ratio }}>
                <Image src={t.icon} alt="" fill sizes="112px" className="object-contain" />
              </span>
            </button>
          ))}
        </div>
      ) : (
        <ToolRail
          floating={mode === 'bleed'}
          tool={tool}
          onPick={pickTool}
          onDone={() => pickTool(null)}
        />
      )}
    </div>
  )
}

// The mask's top fade is solid 7.9% of the way down. Shift the mask so that point always
// lands ~3px above the shelf box (--bleed-top + 56px·zoom; both set in sandbox-home.css), or just under the
// phone's 56px paper bar (--feather-y): the wordmark sits on the page
// color and the shelf sits on the sand at every window height (Kai, 2026-10-13, from the
// 1000×1200 framing). Negative at tall heights — the mask just starts above the window.
const FEATHER_TOP = 'calc((var(--feather-y, calc(var(--bleed-top, 36px) - 3px + 56px * var(--shelf-zoom, 0.86))) - 7.9dvh) / 0.921)'

const SHORT_LABEL: Record<Tool, string> = { rake: 'rake', eraser: 'eraser', blossom: 'blossom' }
const SHORTCUT: Record<Tool, string> = { rake: 'r', eraser: 'e', blossom: 'b' }

// Compact tool picker for the full-screen layouts. Floating = a panel sitting on the sand
// (left edge on desktop, bottom on phones); otherwise it sits on the page beside the tray.
function ToolRail({
  floating,
  tool,
  onPick,
  onDone,
}: {
  floating: boolean
  tool: Tool | null
  onPick: (t: Tool) => void
  onDone?: () => void
}) {
  return (
    <div
      role="toolbar"
      aria-label="Garden tools"
      // Desktop: while the drop slot is open the rail moves down by half its height (95px),
      // in step with it, so the tools stay put under the cursor and the slot grows below them.
      className={`flex items-center gap-1 ${
        floating
          ? `absolute bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 z-40 w-max -translate-x-1/2 rounded-[22px] border border-hairline bg-page/85 p-1.5 shadow-[0_1px_2px_rgba(58,50,38,0.06),0_8px_24px_rgba(58,50,38,0.12)] backdrop-blur-md transition-[translate] duration-200 ease-[var(--ease-out-strong)] motion-reduce:transition-none md:bottom-auto md:left-6 md:top-1/2 md:-translate-x-0 md:flex-col ${
              onDone && tool ? 'md:translate-y-[calc(-50%+47.5px)]' : 'md:-translate-y-1/2'
            }`
          : 'shrink-0 justify-center md:flex-col md:justify-center'
      }`}
    >
      {TOOLS.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onPick(t.key)}
          aria-pressed={tool === t.key}
          aria-keyshortcuts={SHORTCUT[t.key].toUpperCase()}
          className={`press-scale flex w-[76px] flex-col items-center gap-1.5 rounded-2xl max-[359px]:w-[68px] px-0.5 pb-2 pt-2.5 font-body text-[14px] uppercase md:w-[104px] text-ink-body transition-[background-color,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary [touch-action:manipulation] ${
            tool === t.key
              ? 'bg-sand-light/70 shadow-[inset_0_0_0_1px_var(--color-accent-washi-blue)]'
              : 'hover:bg-sand-light/40'
          }`}
        >
          <span className="relative h-11 w-11">
            <Image src={t.icon} alt="" fill sizes="44px" className="object-contain" />
          </span>
          <span className="flex items-center gap-1">
            {SHORT_LABEL[t.key]}
            <kbd className="hidden rounded border border-hairline px-1 font-body text-[14px] leading-[18px] text-ink-muted [@media(hover:hover)_and_(pointer:fine)]:inline">
              {SHORTCUT[t.key]}
            </kbd>
          </span>
        </button>
      ))}
      {onDone && (
        // Folded away until a tool is held, then opens beside the tools (below them on
        // desktop, to their right on phones). Kai, 2026-11-02: no empty slot by default.
        <div
          inert={!tool}
          className={`-ml-1 grid shrink-0 transition-[grid-template-columns,grid-template-rows,opacity] duration-200 ease-[var(--ease-out-strong)] motion-reduce:transition-none md:-mt-1 md:ml-0 ${
            tool
              ? 'grid-cols-[1fr] grid-rows-[1fr] opacity-100'
              : 'grid-cols-[0fr] opacity-0 md:grid-cols-[1fr] md:grid-rows-[0fr]'
          }`}
        >
          <div className="flex min-h-0 min-w-0 items-center overflow-hidden pl-1 md:flex-col md:pl-0 md:pt-1">
            <span aria-hidden className="mx-1 h-8 w-px shrink-0 bg-hairline md:mx-0 md:my-1 md:h-px md:w-8" />
            <button
              type="button"
              onClick={(e) => {
                // The button hides itself; hand focus back to the tool it dropped, not <body>.
                const held = e.currentTarget.closest('[role="toolbar"]')?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
                onDone()
                held?.focus()
              }}
              aria-label="Drop the tool"
              aria-keyshortcuts="Escape"
              // Inset focus ring: the folding wrapper clips anything drawn outside the button.
              className="press-scale flex min-h-11 w-[76px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl py-1 max-[359px]:w-[68px] text-center font-body text-[14px] uppercase leading-[1.3] md:w-[104px] text-ink-muted transition-[background-color,color] duration-150 ease-out hover:bg-sand-light/40 hover:text-ink-body focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink-primary [touch-action:manipulation]"
            >
              {/* Central Icons' IconCrossMedium (round outlined, radius 2, stroke 1.5). */}
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M6.25 6.25L17.75 17.75M17.75 6.25L6.25 17.75" />
              </svg>
              {/* Two lines in the phone rail, one in the wider desktop column. */}
              <span>
                drop <br className="md:hidden" />
                tool
              </span>
              <kbd className="hidden rounded border border-hairline px-1 font-body text-[14px] leading-[18px] text-ink-muted [@media(hover:hover)_and_(pointer:fine)]:block">
                esc
              </kbd>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// Per-layout positions. Home = the production values; the full-screen layouts spread the
// same objects toward the edges so the middle stays open sand.
const DECOR: Record<'home' | 'bleed' | 'tray', { mobileTitle: string; moss: string; rocks: string[]; bonsai: string }> = {
  home: {
    mobileTitle: '',
    moss: 'w-[calc(var(--u)*30)] md:w-[calc(var(--u)*14)] left-[57%] top-[2%] md:left-[9%] md:top-[13%]',
    rocks: [
      'w-[calc(var(--u)*34)] left-[2%] top-[53%] md:w-[calc(var(--u)*17)] md:left-[4%] md:top-[68%]',
      'hidden md:block md:w-[calc(var(--u)*14)] md:left-[77%] md:top-[13%]',
      'w-[calc(var(--u)*17)] left-[20%] top-[30%] md:w-[calc(var(--u)*9)] md:left-[26%] md:top-[81%]',
    ],
    bonsai: 'w-[calc(var(--u)*56)] md:w-[calc(var(--u)*38)] left-[34%] top-[58%] md:left-[62%] md:top-[58%]',
  },
  // Plot starts at the top of the screen, under the floating shelf. Desktop moss, near rock
  // and bonsai follow Kai's red-circle pass (2026-10-14): in from the corners, bigger.
  bleed: {
    mobileTitle: 'top-[184px]', // room above for the sub line, under the shelf's 146px bottom
    // Phones (Kai's mock, 2026-11-02): a small rock up top right, 10px above where the sand turns
    // solid under its white grid band (sandbox-home.css), beside the sub line; the moss
    // 40px under the title (room for the eraser hint) (which ends at 184px + min(90vw, 368px) × 436/900), the bonsai big on
    // the right and the wide rock low on the left. 2026-11-16: the sub line went to two lines and
    // pushed the title to 210px, so the moss offset went 224 → 260px and the bonsai's 487 → 523px. The bonsai and that rock are anchored to the
    // works pill (its top is 159px above the safe bottom), so they never sit on it. The bonsai
    // shrinks so its top stays 80px under the moss's top. The smallest rock stays off phones. Below
    // 767px tall the moss steps out and the bonsai drops to 40u, 8px closer to the pill, to clear the hint.
    moss: 'w-[calc(var(--u)*33)] left-[9%] top-[max(45%,calc(260px+min(90vw,368px)*0.4844))] [@media(max-width:767px)_and_(max-height:766px)]:hidden md:max-lg:hidden md:w-[calc(var(--u)*23)] md:left-[9.6%] md:top-[15.2%]',
    rocks: [
      'w-[calc(var(--u)*20)] left-[8%] bottom-[calc(max(16px,env(safe-area-inset-bottom))+153px)] md:bottom-auto md:left-[9.5%] md:top-[70.6%]',
      // Kai, 2026-10-29: down and left of 81%/12% (his circle), so the résumé ribbon never hangs over it.
      'w-[calc(var(--u)*16)] left-[83%] top-[calc(23.2px+7.9dvh)] md:w-[calc(var(--u)*14)] md:left-[76.5%] md:top-[24%]',
      'hidden md:block md:w-[calc(var(--u)*9)] md:left-[27%] md:top-[82%]',
    ],
    bonsai: 'w-[min(calc(var(--u)*71),calc((100dvh-523px-min(90vw,368px)*0.4844)*1.291))] right-[5%] bottom-[calc(max(16px,env(safe-area-inset-bottom))+167px)] [@media(max-width:767px)_and_(max-height:766px)]:w-[calc(var(--u)*40)] [@media(max-width:767px)_and_(max-height:766px)]:bottom-[calc(max(16px,env(safe-area-inset-bottom))+151px)] md:bottom-auto md:right-auto md:w-[calc(var(--u)*48)] md:left-[69.2%] md:top-[57.2%]',
  },
  // Plot starts under the shelf, framed by the page.
  tray: {
    mobileTitle: 'top-[4%]',
    moss: 'w-[calc(var(--u)*30)] md:w-[calc(var(--u)*14)] left-[60%] top-[36%] md:left-[6%] md:top-[9%]',
    rocks: [
      'w-[calc(var(--u)*34)] left-[2%] top-[56%] md:w-[calc(var(--u)*17)] md:left-[4%] md:top-[66%]',
      'hidden md:block md:w-[calc(var(--u)*14)] md:left-[80%] md:top-[9%]',
      'w-[calc(var(--u)*17)] left-[14%] top-[40%] md:w-[calc(var(--u)*9)] md:left-[27%] md:top-[80%]',
    ],
    bonsai: 'w-[calc(var(--u)*56)] md:w-[calc(var(--u)*38)] left-[38%] top-[62%] md:left-[66%] md:top-[56%]',
  },
}
