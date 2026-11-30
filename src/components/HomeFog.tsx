'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'

// The homepage's first load (2026-11-07, after the "rug reveal" reference in the sprint's
// inspiration folder): the garden develops out of the grid paper instead of popping in. The
// paper clears outward from the hero title in soft, blotchy clumps, so the title lands first and
// the edges of the screen arrive last. It plays on a fresh load of `/`, and replays when the
// wordmark is clicked while already home (Kai, 2026-11-29); a click back home from another page
// gets AppShell's usual page fade, so the fog keeps its sense of arrival. Nothing under reduced motion.
//
// How it draws: a coarse mask (one cell per CELL px) holds how much paper is left at each spot,
// from distance to the title plus fractal noise, and is stretched over the screen with smoothing,
// which is what gives the clumps their smeared, slightly blocky edge. The paper drawn through
// that mask is the same texture as the page's .grid-paper, pinned to the window, so it lines up
// with the paper underneath and only the garden appears to change.

const DURATION = 1500
const CELL = 12
const EDGE = 0.09 // how soft the frontier is, in reveal units
const NOISE = 0.42 // noise share of the reveal order; the rest is distance from the title
const GRID_SRC = '/textures/grid-paper.webp'
const GRID_WIDTH = 336 // matches .grid-paper's background-size
// Dark: the same tile dark.css prints, over the dark page color.
const DARK_GRID_SRC = `data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='84' height='84'><path d='M.5 0V84M17.3 0V84M34.1 0V84M50.9 0V84M67.7 0V84M0 .5H84M0 17.3H84M0 34.1H84M0 50.9H84M0 67.7H84' stroke='#A59169' stroke-opacity='.09' fill='none'/><path d='M0 .5H6M78 .5H84M.5 0V6M.5 78V84' stroke='#A59169' stroke-opacity='.2' fill='none'/></svg>")}`
const DARK_GRID_WIDTH = 84
// No JS by then (slow hydration, an error): the CSS fallback has already started fading the paper,
// so don't cover it again. Once the script is running before then, it stops the fallback and owns
// the paper, so slow images can't push the reveal past this and lose it (seen on the Vercel preview,
// 2026-11-08: the garden images held the reveal to 2.2s, a hair under the old second check).
// 3.5s since 2026-11-16 (was 2.6s): cold first visits to a fresh deployment started the script just
// past 2.6s and got only the fallback fade, which reads as no fog.
const LATE_MS = 3500
// The longest the script holds the paper for the garden's images and the grid texture.
const WAIT_MS = 1200
// Share of the window cleared when the résumé bookmark starts its enter.
const RB_AT = 0.8

// On a replay the paper isn't there yet, so it fades in over the garden before clearing.
const COVER_MS = 200
const REPLAY_EVENT = 'home-fog-replay'

// For the wordmark links. HomeFog is only mounted on `/` and claims the event there, so the click
// replays the fog; anywhere else nothing claims it and the link goes home as usual. Modified
// clicks (new tab or window) are left alone.
export function replayHomeFog(e: MouseEvent) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  if (!window.dispatchEvent(new Event(REPLAY_EVENT, { cancelable: true }))) e.preventDefault()
}

// Seen the first load already in this document: client navigations back home skip the fog.
let firstLoad = true

// The résumé bookmark waits hidden under the paper and plays its enter (resume.css, `rb-enter`)
// once most of the garden is showing (RB_AT), so the motion is seen instead of spent under the fog.
// `<html data-rb-enter>`: 'wait', then 'go'; the bookmark
// clears it when its animation ends, so a later remount doesn't replay it.
const setBookmark = (v?: 'wait' | 'go') => {
  if (v) document.documentElement.dataset.rbEnter = v
  else delete document.documentElement.dataset.rbEnter
}

// The hero title (with its "Plant, rake, ship." line) fades in gently as the paper starts clearing
// from it (Kai, 2026-11-08), so it develops instead of being uncovered crisp. sandbox-home.css,
// `hero-enter`. `<html data-hero-enter>`: 'wait' while the paper covers it, 'go' when it clears.
const setHero = (v?: 'wait' | 'go') => {
  if (v) document.documentElement.dataset.heroEnter = v
  else delete document.documentElement.dataset.heroEnter
}

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)

function makeNoise(cols: number, rows: number) {
  const out = new Float32Array(cols * rows)
  const octaves: [number, number][] = [
    [9, 0.55],
    [4, 0.3],
    [2, 0.15],
  ]
  for (const [period, weight] of octaves) {
    const gw = Math.ceil(cols / period) + 2
    const gh = Math.ceil(rows / period) + 2
    const g = new Float32Array(gw * gh).map(() => Math.random())
    for (let y = 0; y < rows; y++) {
      const fy = y / period
      const y0 = Math.floor(fy)
      const ty = fy - y0
      const sy = ty * ty * (3 - 2 * ty)
      for (let x = 0; x < cols; x++) {
        const fx = x / period
        const x0 = Math.floor(fx)
        const tx = fx - x0
        const sx = tx * tx * (3 - 2 * tx)
        const a = g[y0 * gw + x0]
        const b = g[y0 * gw + x0 + 1]
        const c = g[(y0 + 1) * gw + x0]
        const d = g[(y0 + 1) * gw + x0 + 1]
        out[y * cols + x] += weight * (a + (b - a) * sx + (c - a + (a - b - c + d) * sx) * sy)
      }
    }
  }
  return out
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

// Wait for the garden's own images so the paper clears onto sand, not onto blanks. Capped, so a
// slow image never holds the page behind paper.
function gardenPainted(cap: number) {
  // Lazy images (and the hidden other breakpoint's) may never load, so only the eager ones count.
  const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('main img:not([loading="lazy"])')).filter(
    (img) => img.offsetParent !== null,
  )
  const all = Promise.all(imgs.map((img) => img.decode().catch(() => {})))
  return Promise.race([all, new Promise((r) => setTimeout(r, cap))])
}

export default function HomeFog() {
  // Only when this document opened on `/`. Hydrating `/` reads true, matching the server HTML; a
  // click home from another page mounts with false.
  const [on, setOn] = useState(() => {
    if (typeof window === 'undefined') return true
    const entry = performance.getEntriesByType('navigation')[0]
    return firstLoad && new URL(entry?.name ?? location.href).pathname === '/'
  })
  const [handoff, setHandoff] = useState(false)
  const [replay, setReplay] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const running = useRef(on)
  useEffect(() => {
    running.current = on
  }, [on])

  // Clicks during a run are swallowed, so the paper never snaps back mid reveal.
  useEffect(() => {
    const onReplay = (e: Event) => {
      e.preventDefault()
      if (running.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      running.current = true
      setHandoff(true)
      setOn(true)
      setReplay((n) => n + 1)
    }
    window.addEventListener(REPLAY_EVENT, onReplay)
    return () => window.removeEventListener(REPLAY_EVENT, onReplay)
  }, [])

  useEffect(() => {
    const dark = document.documentElement.dataset.theme === 'dark'
    if (!replay) {
      if (!on || !firstLoad) return
      firstLoad = false
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || performance.now() > LATE_MS) {
        setOn(false)
        return
      }
    }

    // The script is here in time: the paper now waits for it instead of fading by itself.
    const paper = document.querySelector<HTMLElement>('.home-fog-paper')
    if (paper) paper.style.animation = 'none'
    if (!replay) setHero('wait')
    let raf = 0
    let cancelled = false
    let finished = false
    ;(async () => {
      const late = new Promise<null>((r) => setTimeout(() => r(null), WAIT_MS))
      // A replay's garden is already on screen, so only the grid texture is waited for.
      const [grid] = await Promise.all([
        Promise.race([loadImage(dark ? DARK_GRID_SRC : GRID_SRC), late]),
        replay ? null : gardenPainted(WAIT_MS),
      ])
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (cancelled) return
      if (!canvas || !ctx) {
        setHero()
        return setOn(false)
      }

      const W = window.innerWidth
      const H = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const cols = Math.ceil(W / CELL) + 1
      const rows = Math.ceil(H / CELL) + 1
      const mask = document.createElement('canvas')
      mask.width = cols
      mask.height = rows
      const mctx = mask.getContext('2d')!
      const data = mctx.createImageData(cols, rows)
      for (let i = 0; i < cols * rows; i++) {
        data.data[i * 4] = data.data[i * 4 + 1] = data.data[i * 4 + 2] = 255
      }

      // Reveal order per cell: 0 clears first, 1 last.
      const r = document.querySelector('[data-fog-origin]')?.getBoundingClientRect()
      const ox = r && r.width ? r.left + r.width / 2 : W / 2
      const oy = r && r.width ? r.top + r.height / 2 : H / 2
      const far = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy))
      const noise = makeNoise(cols, rows)
      let lo = Infinity
      let hi = -Infinity
      for (const n of noise) {
        lo = Math.min(lo, n)
        hi = Math.max(hi, n)
      }
      const order = new Float32Array(cols * rows)
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          const d = Math.hypot(x * CELL - ox, y * CELL - oy) / far
          order[i] = (1 - NOISE) * d + NOISE * ((noise[i] - lo) / (hi - lo))
        }
      }

      // The bookmark enters once 80% of the window has cleared (Kai, 2026-11-08): the cell order
      // that 80% of cells sit under is where the frontier is at that moment.
      let rbAt = -1
      if (document.querySelector('.rb')) {
        const sorted = Float32Array.from(order).sort()
        rbAt = sorted[Math.floor(sorted.length * RB_AT)]
      }

      const pattern = grid ? ctx.createPattern(grid, 'repeat') : null
      pattern?.setTransform(new DOMMatrix().scale((dark ? DARK_GRID_WIDTH : GRID_WIDTH) / grid!.naturalWidth))

      const draw = (p: number) => {
        // p runs from just before the first cell to just past the last, so the frontier enters and leaves whole.
        const front = -EDGE + p * (1 + 2 * EDGE)
        if (rbAt >= 0 && front >= rbAt) {
          rbAt = -1
          setBookmark('go')
        }
        for (let i = 0; i < order.length; i++) {
          const a = (order[i] - front) / EDGE
          data.data[i * 4 + 3] = a <= 0 ? 0 : a >= 1 ? 255 : a * 255
        }
        mctx.putImageData(data, 0, 0)
        ctx.globalCompositeOperation = 'copy'
        ctx.imageSmoothingEnabled = true
        ctx.drawImage(mask, 0, 0, cols * CELL, rows * CELL)
        ctx.globalCompositeOperation = 'source-in'
        ctx.fillStyle = dark ? '#1C1914' : '#fff'
        ctx.fillRect(0, 0, W, H)
        if (pattern) {
          ctx.globalCompositeOperation = 'source-atop'
          ctx.fillStyle = pattern
          ctx.fillRect(0, 0, W, H)
        }
      }

      draw(0)
      setHandoff(true)
      if (replay) {
        await canvas
          .animate([{ opacity: 0 }, { opacity: 1 }], { duration: COVER_MS, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' })
          .finished.catch(() => {})
        if (cancelled) return
      }
      // Only once the paper covers it, so the bookmark never blinks out in view.
      if (rbAt >= 0) setBookmark('wait')
      setHero('go')
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min((now - start) / DURATION, 1)
        draw(easeOut(t))
        if (t < 1) raf = requestAnimationFrame(tick)
        else {
          finished = true
          setHero()
          setOn(false)
        }
      }
      raf = requestAnimationFrame(tick)
    })()

    return () => {
      // Strict mode reruns effects at once in dev: let that rerun pick the fog back up, but a real
      // unmount (leaving home mid reveal) still counts as the first load having happened.
      if (!finished) {
        setBookmark()
        setHero()
        firstLoad = true
        queueMicrotask(() => (firstLoad = false))
      }
      cancelled = true
      cancelAnimationFrame(raf)
    }
    // `on` is only read for the first load; later runs are keyed on `replay` alone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replay])

  if (!on) return null
  return (
    <div aria-hidden className="home-fog">
      {/* In the server HTML, so the paper is there from the first paint; the canvas takes over once it has drawn. */}
      {!handoff && <div className="home-fog-paper grid-paper" />}
      <canvas ref={canvasRef} className="home-fog-canvas" />
    </div>
  )
}
