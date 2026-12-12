'use client'

// StepFrame's demo lifted off the page and grown to fill the window ("Grow", picked 2026-12-12).
// A native modal dialog gives the focus trap, Escape and focus return. It grows from the frame's own
// box (FLIP) and shrinks back into it; reduced motion only fades.
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'

const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)'

export default function StepGrow({ origin, label, onClose, children }: {
  origin: RefObject<HTMLDivElement | null>
  label: string
  onClose: () => void
  children: (stage: RefObject<HTMLDivElement | null>) => ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const scrim = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const closing = useRef(false)

  const frames = (): Keyframe[] => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return [{ opacity: 0 }, { opacity: 1 }]
    const from = origin.current!.getBoundingClientRect()
    const to = stage.current!.getBoundingClientRect()
    const dx = from.left + from.width / 2 - (to.left + to.width / 2)
    const dy = from.top + from.height / 2 - (to.top + to.height / 2)
    // The phone frame is narrower than its wrapper, so scale by height there.
    const scale = window.innerWidth < 768 ? from.height / to.height : from.width / to.width
    return [{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` }, { transform: 'none' }]
  }

  // Opens, locks the page and animates in one layout effect, so the first paint is the small box.
  // iOS Safari ignores overflow: hidden for touch scrolling, so the body is pinned at its scroll
  // offset instead (same as PhoneMenu's overlay).
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    const body = document.body
    const y = window.scrollY
    const prev = body.style.cssText
    body.style.cssText += `;position:fixed;top:${-y}px;left:0;right:0;overflow:hidden`
    stage.current?.animate(frames(), { duration: 320, easing: EASE })
    scrim.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' })
    return () => {
      body.style.cssText = prev
      window.scrollTo({ top: y, behavior: 'instant' })
      el.close()
    }
    // Once per opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = () => {
    if (closing.current) return
    closing.current = true
    const timing = { duration: 220, easing: EASE, fill: 'forwards' as const }
    scrim.current?.animate([{ opacity: 1 }, { opacity: 0 }], timing)
    stage.current?.animate(frames().reverse(), timing).finished.then(onClose)
  }

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className="sg-dialog"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      // A browser can force a dialog shut (a second Escape). The event arrives late, so ignore it if
      // the dialog is open again (React's development double run).
      onClose={() => {
        if (!dialog.current?.open) onClose()
      }}
    >
      <div ref={scrim} className="sg-scrim" onClick={close} />
      <button type="button" onClick={close} aria-label="Close" className="sg-close press-scale">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
          <path d="M4.75 4.75L19.25 19.25M19.25 4.75L4.75 19.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4">{children(stage)}</div>
    </dialog>
  )
}
