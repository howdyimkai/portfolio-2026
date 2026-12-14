'use client'

// A product flow you step through by tapping (the Cal quiz hero, reused for chapter 5's result to
// hub). Screens are images with hotspots over their buttons: a browser frame with desktop captures
// from md up, a phone frame with mobile captures under md, sharing one step so a resize keeps it.
// Nothing autoplays. "See it full size" grows the same demo, on the same step, to fill the window
// (StepGrow; decision record: design-intent/quiz-view-exploration/NOTES.md). Plan and measurements: Claude-Workspace .../2026-10-PortfolioSprint/case-studies/cal/HERO-PLAN.md
// and case-studies/cal/build/hero-build/HERO-MEASUREMENTS.md (measured off the Paper artboards, 2026-10-22).
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import BrowserFrame from './BrowserFrame'
import StepGrow from './StepGrow'
import type { Box, Flow, ScreenSet } from './types'
import './step-frame.css'

const place = ([left, top, width, height]: Box): CSSProperties => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
})

export default function StepFrame({ flow }: { flow: Flow }) {
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [grown, setGrown] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  // Where focus was when a step changed: the grown view or the frame on the page.
  const refocus = useRef<Element | null>(null)
  const last = flow.mobile.screens.length - 1

  const go = (i: number) => {
    // The tapped button goes inert with its screen, so focus follows to the next screen.
    const active = document.activeElement
    refocus.current = root.current?.contains(active) ? (active!.closest('dialog') ?? root.current) : null
    setStep(i)
    setPicked(null)
  }

  useEffect(() => {
    const scope = refocus.current
    if (!scope) return
    refocus.current = null
    // Both frames are in the DOM; only one is displayed (offsetParent is null under display: none).
    const screen = [...scope.querySelectorAll<HTMLElement>(`[data-step="${step}"]`)].find((el) => el.offsetParent)
    const next = screen?.querySelector('button') ?? scope.querySelector<HTMLElement>('[data-start-over]')
    next?.focus({ preventScroll: true })
  }, [step])

  const screens = (set: ScreenSet, large = false) => (
    <Screens set={set} step={step} picked={picked} large={large} onNext={() => go(Math.min(step + 1, last))} onPick={setPicked} />
  )
  const announce = (
    <p className="sr-only" aria-live="polite">
      Step {step + 1} of {last + 1}: {flow.mobile.screens[step].name}
    </p>
  )
  const startOver = (
    <button type="button" data-start-over onClick={() => go(0)} className="sf-link press-scale">
      Start over
    </button>
  )

  return (
    <div ref={root} className="cs-panel rounded-[14px] bg-tag px-5 pb-5 pt-6 md:px-10 md:pb-7 md:pt-10">
      <div ref={frame}>
        <BrowserFrame className="hidden md:block">{screens(flow.desktop)}</BrowserFrame>
        <div className="mx-auto max-w-[320px] rounded-[44px] bg-[#211e1a] p-2 shadow-[0_8px_24px_rgba(58,50,38,0.18)] md:hidden">
          <div className="overflow-hidden rounded-[36px]">{screens(flow.mobile)}</div>
        </div>
      </div>

      {announce}
      <div className="mt-4 flex min-h-6 flex-wrap items-center justify-between gap-x-4 gap-y-3 font-body text-[14px] leading-[1.5] md:mt-5">
        {step < last && <span className="text-ink-body">{flow.note ?? (step === 0 ? 'Tap to try it' : '')}</span>}
        {step === last && <span className="text-ink-primary">{startOver}</span>}
        {flow.expand && (
          <button type="button" aria-haspopup="dialog" onClick={() => setGrown(true)} className="cs-cta ml-auto">
            {flow.expand}
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="cs-cta-arrow">
              <path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" />
            </svg>
          </button>
        )}
      </div>

      {grown && (
        <StepGrow origin={frame} label="The quiz demo, full size" onClose={() => setGrown(false)}>
          {(stage) => (
            <>
              <div ref={stage} className="pointer-events-auto">
                <BrowserFrame className="sg-desktop hidden md:block">{screens(flow.desktop, true)}</BrowserFrame>
                <div className="rounded-[44px] bg-[#211e1a] p-2 md:hidden">
                  <div className="sg-mobile overflow-hidden rounded-[36px]">{screens(flow.mobile, true)}</div>
                </div>
              </div>
              {announce}
              <div className="pointer-events-auto min-h-6 px-4 text-center font-body text-[14px] leading-[1.5] text-[#f4f0e6]">
                {step < last ? flow.note : startOver}
              </div>
            </>
          )}
        </StepGrow>
      )}
    </div>
  )
}

// Every screen is stacked in one box so a step is a cross-fade with no layout shift, and the whole
// set is fetched up front (the frame for the other breakpoint is display: none, and its lazy images
// never load). Inactive screens are inert, so their hotspots can't be tabbed to. `large` is the grown
// view: the sharper capture, over the small one (already loaded) so it never opens blank.
function Screens({ set, step, picked, large, onNext, onPick }: {
  set: ScreenSet
  step: number
  picked: number | null
  large: boolean
  onNext: () => void
  onPick: (i: number) => void
}) {
  const vars = {
    aspectRatio: `${set.width} / ${set.height}`,
    '--sf-w': set.width,
    '--sf-radius': set.select?.radius ?? 0,
    '--sf-radio-right': set.select?.radio.right ?? 0,
    '--sf-radio-size': set.select?.radio.size ?? 0,
  } as CSSProperties
  return (
    <div className="sf-screens relative" style={vars}>
      {set.screens.map((s, i) => (
        <div key={i} data-step={i} data-active={i === step} inert={i !== step} className="sf-screen absolute inset-0">
          <img
            src={(large && s.large) || s.src}
            alt={s.alt}
            loading={large ? 'eager' : 'lazy'}
            draggable={false}
            className="absolute inset-0 block h-full w-full"
            style={large && s.large ? { backgroundImage: `url(${s.src})`, backgroundSize: '100% 100%' } : undefined}
          />
          {s.float && (
            <img src={(large && s.float.large) || s.float.src} alt="" loading={large ? 'eager' : 'lazy'} draggable={false} className="sf-float absolute" style={place(s.float.box)} />
          )}
          {s.targets?.map((t, j) => (
            <button
              key={j}
              type="button"
              aria-label={t.label}
              aria-pressed={t.does === 'select' ? picked === j : undefined}
              data-does={t.does}
              className="sf-hot absolute"
              style={place(t.box)}
              onClick={() => (t.does === 'next' ? onNext() : onPick(j))}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
