'use client'

// What the shelf's broom says, both in the one spot right of its chip (Kai, 2026-12-13):
// Kai's handwritten "let's tidy up this nav" while it's hovered, and once the shelf is swept,
// Kai's handwritten "remove friction" principle on a paper slip. Styles: shelf-nav.css, Broom notes.
// Place it straight after the broom button, since hover and focus are matched as siblings.
import { useEffect, useState } from 'react'
import Image from 'next/image'

const SHOW_AFTER_MS = 900 // once the text row has landed
const HOLD_MS = 4200

export default function BroomNotes({ tidy }: { tidy: boolean }) {
  // `run` counts showings: it remounts the video so it writes on again, and stays mounted
  // through the fade out so the slip never empties while it's still visible.
  const [{ run, reduce }, setRun] = useState({ run: 0, reduce: false })
  const [on, setOn] = useState(false)

  useEffect(() => {
    if (!tidy) return
    const show = window.setTimeout(() => {
      setRun((r) => ({ run: r.run + 1, reduce: matchMedia('(prefers-reduced-motion: reduce)').matches }))
      setOn(true)
    }, SHOW_AFTER_MS)
    const hide = window.setTimeout(() => setOn(false), SHOW_AFTER_MS + HOLD_MS)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
      setOn(false)
    }
  }, [tidy])

  return (
    <>
      {/* Decorative for screen readers: the button's own name already says "Tidy up navigation".
          The arrow is Kai's stroke mirrored to point at the broom. */}
      <Image src="/nav/shelf/tidy-note.webp" alt="" width={576} height={175} className="shelf-note garden-ink" draggable={false} unoptimized />
      <span className="shelf-slip theme-light" data-on={on ? '' : undefined} role="status">
        {on && <span className="sr-only">the best designs remove friction rather than add</span>}
        {run > 0 &&
          (reduce ? (
            <Image key={run} src="/principles/removefriction.webp" alt="" width={1440} height={540} draggable={false} unoptimized />
          ) : (
            <video key={run} src="/principles/removefriction.mp4" autoPlay muted playsInline aria-hidden />
          ))}
      </span>
    </>
  )
}
