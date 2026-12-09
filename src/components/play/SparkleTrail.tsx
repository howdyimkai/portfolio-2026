// Ported from Little Feltlings (playground repo, felt-pet-ornament/components/sparkle-trail.tsx), 2026-12-09.
// /play only: it flags <html> with .play-sparkle (the glitter cursor in play.css) while mounted.
'use client'

import { useEffect, useRef, useState } from "react"

/** Gold and a pale cream-pink, after Kai's reference. */
const COLORS = ["#FFC83D", "#FFE3D2"] as const
/** Stars per pixel of pointer travel: one every 12px, so a slow drift leaves a few and a fast sweep leaves a line. */
const SPACING = 12
const MAX_STARS = 70
const SPRITE = 64
const RADIUS = SPRITE / 2

type Star = { x: number; y: number; vx: number; vy: number; born: number; life: number; size: number; spin: number; sprite: number }

/** A four-point star with its glow, drawn once per color and stamped for every particle. */
function makeSprite(color: string): HTMLCanvasElement {
  const c = document.createElement("canvas")
  c.width = c.height = SPRITE
  const ctx = c.getContext("2d")!
  const outer = 15.5
  const inner = 4.2
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (Math.PI / 4) * i - Math.PI / 2
    ctx[i === 0 ? "moveTo" : "lineTo"](RADIUS + Math.cos(a) * r, RADIUS + Math.sin(a) * r)
  }
  ctx.closePath()
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 12
  // Twice, so the glow is strong enough to read on the green mat.
  ctx.fill()
  ctx.fill()
  return c
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)

/**
 * A trail of glowing stars that follows a mouse. Desktop only: it never mounts for touch, a narrow window or
 * reduced motion, and it stops drawing the moment the last star fades, so an idle page costs nothing.
 */
export function SparkleTrail() {
  const [on, setOn] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)

  // Fine pointer + hover + desktop width, and the person has not asked for less motion.
  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)")
    const calm = matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setOn(fine.matches && !calm.matches)
    update()
    fine.addEventListener("change", update)
    calm.addEventListener("change", update)
    return () => {
      fine.removeEventListener("change", update)
      calm.removeEventListener("change", update)
    }
  }, [])

  useEffect(() => {
    if (!on) return
    document.documentElement.classList.add('play-sparkle')
    return () => document.documentElement.classList.remove('play-sparkle')
  }, [on])

  useEffect(() => {
    const el = canvas.current
    if (!on || !el) return
    const ctx = el.getContext("2d")!
    const sprites = COLORS.map(makeSprite)
    const stars: Star[] = []
    let raf = 0
    let last: { x: number; y: number } | null = null
    let carry = 0

    const fit = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      el.width = Math.round(innerWidth * dpr)
      el.height = Math.round(innerHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    fit()

    const frame = (now: number) => {
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i]
        const t = (now - s.born) / s.life
        if (t >= 1) {
          stars.splice(i, 1)
          continue
        }
        const dt = 1 / 60
        s.x += s.vx * dt
        s.y += s.vy * dt
        // Pops in quickly, then shrinks away slowly: the entrance is fast, the exit is soft.
        const pop = t < 0.15 ? 1 - Math.pow(1 - t / 0.15, 3) : 1 - (t - 0.15) / 0.85
        const scale = (s.size / SPRITE) * (0.25 + 0.75 * pop)
        ctx.globalAlpha = Math.min(1, pop * 1.4) * (1 - t * 0.35)
        ctx.save()
        ctx.translate(s.x, s.y)
        ctx.rotate(s.spin * t)
        ctx.scale(scale, scale)
        ctx.drawImage(sprites[s.sprite], -RADIUS, -RADIUS)
        ctx.restore()
      }
      ctx.globalAlpha = 1
      raf = stars.length ? requestAnimationFrame(frame) : 0
      if (!stars.length) ctx.clearRect(0, 0, innerWidth, innerHeight)
    }

    const spawn = (x: number, y: number, now: number) => {
      if (stars.length >= MAX_STARS) stars.shift()
      stars.push({
        x: x + rand(-5, 5),
        y: y + rand(-5, 5),
        vx: rand(-14, 14),
        vy: rand(4, 26),
        born: now,
        life: rand(700, 1000),
        size: rand(16, 32),
        spin: rand(-0.9, 0.9),
        sprite: Math.random() < 0.55 ? 0 : 1,
      })
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const now = performance.now()
      if (last) {
        const dx = e.clientX - last.x
        const dy = e.clientY - last.y
        const dist = Math.hypot(dx, dy)
        // Walk along the segment, so a fast sweep still leaves an even trail instead of gaps.
        let d = SPACING - carry
        let n = 0
        while (d <= dist && n < 6) {
          spawn(last.x + (dx * d) / dist, last.y + (dy * d) / dist, now)
          d += SPACING
          n++
        }
        carry = dist - (d - SPACING)
        if (carry > SPACING) carry = 0
      }
      last = { x: e.clientX, y: e.clientY }
      if (!raf && stars.length) raf = requestAnimationFrame(frame)
    }
    const onLeave = () => {
      last = null
      carry = 0
    }

    addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("pointerleave", onLeave)
    addEventListener("resize", fit)
    return () => {
      removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerleave", onLeave)
      removeEventListener("resize", fit)
      cancelAnimationFrame(raf)
    }
  }, [on])

  if (!on) return null
  return <canvas ref={canvas} aria-hidden="true" className="pl-sparkle-trail" />
}
