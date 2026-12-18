// The raked rest state: the pattern the garden holds before anyone touches it (samon, the raked sand
// of a dry garden). Tuned on /proto/raked-rest; the homepage draws the keeper in src/lib/rest-pattern.json
// (Kai, 2026-12-17: rings around the stones only, the open sand left smooth).
//
// renderRest(ctx, scene, config, theme) is a pure function of its inputs: every random choice comes
// from a mulberry32 seeded with config.seed, so a saved config redraws the same pattern for the same
// scene (the plot size and where the stones and title sit).
//
// Rules (fixed, the idea itself):
// - Lines sit one rake tine apart (TINE_PITCH) and use the live groove's anatomy and colors, so the
//   pattern and a fresh rake mark read as the same sand.
// - Every stone and the title get rings at an even spacing, and field lines (when a mode has them)
//   stop at the outer ring, never crossing it. Where two stones' rings meet, each point belongs to the nearer stone.
// - Nothing is drawn under the title block (its clearing), or under any stone.
// - The light lip falls on the same side as the live grooves' (one light).

import { GROOVES, GROOVE_OFFSET, LIGHT_WIDTH, TINE_PITCH, VALLEY_SOFTNESS, VALLEY_WIDTH } from '@/lib/grooves'

export type RestMode = 'rings' | 'lines' | 'flow' | 'ichimatsu'

export type RestConfig = {
  seed: number
  mode: RestMode
  /** Field line direction, degrees from horizontal. */
  angle: number
  /** Groove darkness, × the live rake's. */
  depth: number
  /** Light lip strength, × the live rake's. */
  lip: number
  /** Swell of the field lines, px. */
  wave: number
  /** Length of one swell, px. */
  wavelength: number
  /** How much the swell's phase drifts from line to line (0 keeps every line in step). */
  drift: number
  /** Hand-raked wobble, 0 machine perfect to 1 loose. */
  hand: number
  stoneRings: number
  /** Space between rings, in tine pitches (1 = rings touch like one wide rake pass). */
  ringGap: number
  /** Bare sand between a stone's base and its first ring, px. */
  stonePad: number
  /** How flat the rings sit, 1 a circle seen from above, lower tilts them away. */
  squash: number
  titleRings: number
  titlePadX: number
  titlePadY: number
  /** Title clearing shape: 2 an ellipse, higher squares it off toward a rounded rectangle. */
  titleSquare: number
  /** Flow mode: how far field lines bow out around stones. */
  flow: number
  /** Ichimatsu mode: checker square size, px. */
  cell: number
  /** Contact shadow under each object, 0 none. Drawn in CSS (sandbox-home.css), not here. */
  shadow: number
  /** Keep the grid paper printed over the sand. */
  grid: boolean
}

export const REST_DEFAULTS: RestConfig = {
  seed: 1,
  mode: 'rings',
  angle: 0,
  depth: 0.7,
  lip: 0.8,
  wave: 1.5,
  wavelength: 520,
  drift: 0.15,
  hand: 0.35,
  stoneRings: 8,
  ringGap: 1,
  stonePad: 6,
  squash: 0.78,
  titleRings: 4,
  titlePadX: 36,
  titlePadY: 18,
  titleSquare: 3,
  flow: 0.6,
  cell: 140,
  shadow: 0.5,
  grid: true,
}

/** Knob ranges, tested on the homepage at 1440, 1992 and 390. */
export const REST_KNOBS: { key: keyof RestConfig; label: string; min: number; max: number; step: number; modes?: RestMode[] }[] = [
  { key: 'angle', label: 'Line angle', min: -30, max: 30, step: 1, modes: ['lines', 'flow', 'ichimatsu'] },
  { key: 'depth', label: 'Depth', min: 0.3, max: 1.4, step: 0.05 },
  { key: 'lip', label: 'Light lip', min: 0, max: 1.5, step: 0.05 },
  { key: 'wave', label: 'Swell', min: 0, max: 14, step: 0.5, modes: ['lines', 'flow', 'ichimatsu'] },
  { key: 'wavelength', label: 'Swell length', min: 120, max: 1200, step: 10, modes: ['lines', 'flow', 'ichimatsu'] },
  { key: 'drift', label: 'Swell drift', min: 0, max: 1, step: 0.05, modes: ['lines', 'flow', 'ichimatsu'] },
  { key: 'hand', label: 'Hand wobble', min: 0, max: 1, step: 0.05 },
  { key: 'stoneRings', label: 'Stone rings', min: 0, max: 16, step: 1 },
  { key: 'ringGap', label: 'Ring spacing', min: 1, max: 3, step: 0.1 },
  { key: 'stonePad', label: 'Stone margin', min: 0, max: 30, step: 1 },
  { key: 'squash', label: 'Ring tilt', min: 0.5, max: 1, step: 0.02 },
  { key: 'titleRings', label: 'Title rings', min: 0, max: 12, step: 1 },
  { key: 'titlePadX', label: 'Title clearing wide', min: 0, max: 140, step: 2 },
  { key: 'titlePadY', label: 'Title clearing tall', min: 0, max: 80, step: 2 },
  { key: 'titleSquare', label: 'Title clearing shape', min: 2, max: 8, step: 0.25 },
  { key: 'flow', label: 'Bow around stones', min: 0, max: 1.4, step: 0.05, modes: ['flow'] },
  { key: 'cell', label: 'Checker size', min: 60, max: 260, step: 5, modes: ['ichimatsu'] },
  { key: 'shadow', label: 'Contact shadow', min: 0, max: 1, step: 0.05 },
]

/** A place the rake goes around: a superellipse footprint (n = 2 is an ellipse). A title's is its
 * bare block; the config adds its clearing. */
export type Obstacle = { cx: number; cy: number; rx: number; ry: number; n: number; kind: 'stone' | 'title' }
export type RestScene = { width: number; height: number; obstacles: Obstacle[] }

// Where each garden object meets the sand, as fractions of its box, measured off the art's alpha
// (public/garden/*.webp): rocks sit on their lower half, the moss is seen from above, the bonsai
// stands on its trunk. The boxes come from SandGarden's [data-stone] wrappers.
const FOOTPRINTS: Record<string, { x: number; y: number; rx: number; ry: number; ryOfW?: true }> = {
  rock: { x: 0.52, y: 0.6, rx: 0.42, ry: 0.33 },
  moss: { x: 0.5, y: 0.52, rx: 0.45, ry: 0.42 },
  bonsai: { x: 0.53, y: 0.95, rx: 0.15, ry: 0.07, ryOfW: true },
}

/** The stones and the title block inside the plot, in plot pixels. */
export function measureScene(plot: HTMLElement): RestScene {
  const pr = plot.getBoundingClientRect()
  const obstacles: Obstacle[] = []
  plot.querySelectorAll<HTMLElement>('[data-stone]').forEach((el) => {
    const f = FOOTPRINTS[el.dataset.stone ?? '']
    const r = el.getBoundingClientRect()
    if (!f || !r.width) return
    obstacles.push({
      cx: r.left - pr.left + r.width * f.x,
      cy: r.top - pr.top + r.height * f.y,
      rx: r.width * f.rx,
      ry: (f.ryOfW ? r.width : r.height) * f.ry,
      n: 2,
      kind: 'stone',
    })
  })
  // The title block: sub line, drawn title and the line under it.
  const hero = plot.querySelector<HTMLElement>('.hero-enter')
  const rects = hero ? [hero, ...hero.querySelectorAll<HTMLElement>(':scope > p')].map((el) => el.getBoundingClientRect()).filter((r) => r.width) : []
  if (rects.length) {
    const left = Math.min(...rects.map((r) => r.left))
    const right = Math.max(...rects.map((r) => r.right))
    const top = Math.min(...rects.map((r) => r.top))
    const bottom = Math.max(...rects.map((r) => r.bottom))
    obstacles.push({ cx: (left + right) / 2 - pr.left, cy: (top + bottom) / 2 - pr.top, rx: (right - left) / 2, ry: (bottom - top) / 2, n: 2, kind: 'title' })
  }
  return { width: pr.width, height: pr.height, obstacles }
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Smooth 1D noise from a few seeded sines: cheap, periodic enough not to matter, roughly -1..1.
function makeWobble(rand: () => number) {
  const parts = Array.from({ length: 3 }, (_, i) => ({ f: (0.6 + rand() * 0.8) * (i + 1), p: rand() * Math.PI * 2 }))
  return (t: number) => parts.reduce((s, q, i) => s + Math.sin(t * q.f + q.p) / (i + 1), 0) / 1.83
}

type Ring = { o: Obstacle; ringO: number[]; outer: number; sy: number; wob: (t: number) => number }

export function renderRest(ctx: CanvasRenderingContext2D, scene: RestScene, c: RestConfig, theme: 'light' | 'dark') {
  const { width: W, height: H } = scene
  ctx.clearRect(0, 0, W, H)
  const rand = mulberry32(c.seed)
  const P = TINE_PITCH
  const gap = P * c.ringGap

  // Each obstacle's ring offsets (px out from its footprint) and its outer edge, where field lines stop.
  // The title's clearing is its block plus the padding knobs, squared off by titleSquare.
  const rings: Ring[] = scene.obstacles.map((o0) => {
    const stone = o0.kind === 'stone'
    const o = stone ? o0 : { ...o0, rx: o0.rx + c.titlePadX, ry: o0.ry + c.titlePadY, n: c.titleSquare }
    const count = stone ? c.stoneRings : c.titleRings
    const pad = stone ? c.stonePad : 0
    const ringO = Array.from({ length: count }, (_, k) => pad + gap * (k + 0.5))
    const outer = pad + gap * count + (count ? P * 0.5 : 0)
    return { o, ringO, outer, sy: stone ? c.squash : 1, wob: makeWobble(rand) }
  })

  // How far out from obstacle r's footprint point (x, y) sits, as the offset of the ring through it,
  // or Infinity past its outer ring (all any caller needs). Rings grow rx by o and ry by o × sy, so
  // solve for o by bisection.
  const offsetAt = (r: Ring, x: number, y: number) => {
    const { cx, cy, rx, ry, n } = r.o
    const dx = Math.abs(x - cx)
    const dy = Math.abs(y - cy)
    if (dx > rx + r.outer || dy > ry + r.outer * r.sy) return Infinity
    const inside = (o: number) => (dx / Math.max(1, rx + o)) ** n + (dy / Math.max(1, ry + o * r.sy)) ** n <= 1
    if (inside(0)) return 0
    if (!inside(r.outer)) return Infinity
    let lo = 0
    let hi = r.outer
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2
      if (inside(mid)) hi = mid
      else lo = mid
    }
    return hi
  }
  const cleared = (x: number, y: number) => rings.some((r) => offsetAt(r, x, y) < r.outer)

  const colors = GROOVES[theme]
  const valleys = new Path2D()
  const lights = new Path2D()
  const L = GROOVE_OFFSET
  const addPolyline = (pts: [number, number][]) => {
    if (pts.length < 2) return
    pts.forEach(([x, y], i) => (i ? valleys.lineTo(x, y) : valleys.moveTo(x, y)))
    pts.forEach(([x, y], i) => (i ? lights.lineTo(x - L, y - L) : lights.moveTo(x - L, y - L)))
  }

  // --- Field lines ---
  const step = 3
  const wavePhase = rand() * Math.PI * 2
  // Draws one family of parallel lines at `deg`, keeping points that pass `keep`.
  const field = (deg: number, keep: (x: number, y: number) => boolean) => {
    const a = (deg * Math.PI) / 180
    const ux = Math.cos(a)
    const uy = Math.sin(a)
    const vx = -uy
    const vy = ux
    const cx = W / 2
    const cy = H / 2
    const reach = Math.hypot(W, H) / 2 + 40
    for (let v = -reach; v <= reach; v += P) {
      const wob = makeWobble(rand)
      const vJit = (rand() - 0.5) * P * 0.16 * c.hand
      const phase = wavePhase + (v / Math.max(60, c.wavelength)) * Math.PI * 2 * c.drift
      let seg: [number, number][] = []
      for (let u = -reach; u <= reach; u += step) {
        let off = v + vJit + c.wave * Math.sin((u / c.wavelength) * Math.PI * 2 + phase) + wob(u / 90) * P * 0.12 * c.hand
        let x = cx + ux * u + vx * off
        let y = cy + uy * u + vy * off
        if (c.mode === 'flow' && c.flow > 0) {
          // Bow away from each obstacle: strongest beside its outer ring, falling off along and across the line.
          let push = 0
          for (const r of rings) {
            const ox = r.o.cx - cx
            const oy = r.o.cy - cy
            const ou = ox * ux + oy * uy
            const ov = ox * vx + oy * vy
            const span = Math.max(r.o.rx + r.outer, 8)
            const half = Math.max(r.o.ry + r.outer * r.sy, 8)
            const across = off - ov
            const gu = Math.exp(-(((u - ou) / (span * 1.25)) ** 2))
            const gv = Math.exp(-Math.max(0, Math.abs(across) - half * 0.6) / (half * 1.3))
            push += Math.sign(across || 1) * c.flow * half * 0.55 * gu * gv
          }
          off += push
          x = cx + ux * u + vx * off
          y = cy + uy * u + vy * off
        }
        const inView = x > -20 && x < W + 20 && y > -20 && y < H + 20
        if (inView && keep(x, y) && !cleared(x, y)) seg.push([x, y])
        else {
          addPolyline(seg)
          seg = []
        }
      }
      addPolyline(seg)
    }
  }

  // Rings mode: only the rings, the open sand between stones left smooth (Kai, 2026-12-17: field
  // lines over the whole background were too much).
  if (c.mode === 'rings') {
    // no field lines
  } else if (c.mode === 'ichimatsu') {
    // Checkerboard: alternate squares raked across and along, like a tatami of sand.
    const size = c.cell
    const cellOf = (x: number, y: number) => (Math.floor(x / size) + Math.floor(y / size)) & 1
    field(c.angle, (x, y) => cellOf(x, y) === 0)
    field(c.angle + 90, (x, y) => cellOf(x, y) === 1)
  } else {
    field(c.angle, () => true)
  }

  // --- Rings: each point drawn only where this obstacle is the nearest, so neighbours merge ---
  for (const r of rings) {
    const { cx, cy, rx, ry, n } = r.o
    for (const o of r.ringO) {
      const a = rx + o
      const b = ry + o * r.sy
      const steps = Math.max(48, Math.ceil(((a + b) * Math.PI) / step))
      let seg: [number, number][] = []
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2
        const ct = Math.cos(t)
        const st = Math.sin(t)
        const k = 1 + r.wob(t * 2 + o * 0.05) * 0.018 * c.hand
        const x = cx + a * k * Math.sign(ct) * Math.abs(ct) ** (2 / n)
        const y = cy + b * k * Math.sign(st) * Math.abs(st) ** (2 / n)
        const mine = rings.every((q) => q === r || offsetAt(q, x, y) > o)
        const inView = x > -20 && x < W + 20 && y > -20 && y < H + 20
        if (mine && inView) seg.push([x, y])
        else {
          addPolyline(seg)
          seg = []
        }
      }
      addPolyline(seg)
    }
  }

  // Same anatomy as a live groove: faint wide halo, darker core, light lip toward the top left.
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.globalAlpha = Math.min(1, c.depth)
  const boost = Math.max(1, c.depth)
  const scaleAlpha = (rgba: string, m: number) => rgba.replace(/,([\d.]+)\)$/, (_, al) => `,${Math.min(1, parseFloat(al) * m)})`)
  ctx.strokeStyle = scaleAlpha(colors.halo, boost)
  ctx.lineWidth = VALLEY_WIDTH + VALLEY_SOFTNESS * 2
  ctx.stroke(valleys)
  ctx.strokeStyle = scaleAlpha(colors.core, boost)
  ctx.lineWidth = VALLEY_WIDTH
  ctx.stroke(valleys)
  ctx.globalAlpha = 1
  ctx.strokeStyle = scaleAlpha(colors.light, c.lip)
  ctx.lineWidth = LIGHT_WIDTH
  ctx.stroke(lights)
  ctx.restore()
}
