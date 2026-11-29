'use client'

// One high level case study card: the cover (only the product, in its window) sitting on Kai's
// chalkboard, which carries the name, my part in it, the hook and the story. Chalkboard from
// /proto/project-card; the larger cover, two up, and the painted hover from /proto/works-deck
// (2026-11-09, design-intent/works-layout-exploration/NOTES.md).
import { useLayoutEffect, useRef, type CSSProperties, type PointerEvent } from 'react'
import Link from 'next/link'
import Loop from '@/components/case-study/Loop'
import HoverTeaser from '@/components/case-study/HoverTeaser'
import CoverPaint from './CoverPaint'
import './project-card.css'

export type Project = {
  name: string
  hook: string
  // Words in the hook a yellow highlighter sweeps across when the card is hovered or focused. Must
  // appear in the hook exactly.
  mark?: string
  story: string
  role: string
  year?: string
  // Animated cover plus its first frame for reduced motion. No cover → a quiet empty window,
  // labeled "coming soon" only when there's no case study to link to either.
  // `float` is a layer that bobs over the cover, placed by [left, top, width, height] in % of it.
  // `device: 'browser'` puts a full desktop screen in the case study's three dot window, in a wider
  // window than the portrait covers get.
  cover?: {
    anim: string
    still: string
    alt: string
    float?: { src: string; box: [number, number, number, number] }
    // A second character standing on the ledge in front of the window's right side. Featured card
    // only, from 768px; its placement assumes the art's 400×392 canvas.
    guest?: string
    device?: 'browser'
    // A muted loop in place of the animated image (`still` is its poster and the reduced motion
    // frame). The mask cuts it to its own device, so it takes no browser window of its own.
    // `hover` makes it a teaser instead: it plays only while the card is hovered or focused.
    // `screen` is the share of the image's width that is screen (a laptop's bezel and base take the
    // rest), so every card's product shows at the same width (project-card.css, --wk-screen).
    video?: { webm: string; mp4: string; mask: string; aspect: string; hover?: boolean; screen?: number }
    // A muted loop that plays only while the card is hovered or focused, over `still`, in the
    // browser window like any cover. Reduced motion and touch keep the still.
    teaser?: { webm: string; mp4: string }
  }
  // No href → the card is a "coming soon" placeholder and isn't a link.
  href?: string
  cta?: string
  // Two columns wide from 768px (the whole row until 1024).
  featured?: boolean
}

export default function ProjectCard({ project: p }: { project: Project }) {
  const windowRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLAnchorElement & HTMLElement>(null)
  // Cards in view at load play their entrance from CSS. Cards below the fold are held (data-wait)
  // until they're about to scroll in, then released to play it. Never held under reduced motion.
  useLayoutEffect(() => {
    const el = cardRef.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    el.setAttribute('data-wait', '')
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.removeAttribute('data-wait')
        io.disconnect()
      },
      { rootMargin: '0px 0px 15% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  // The window tilts toward the cursor: --tx/--ty run -1..1 across the card, and the CSS turns
  // them into a rotation. Mouse only, and not under reduced motion.
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const el = windowRef.current
    if (!el || !p.cover || e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    el.style.setProperty('--tx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3))
    el.style.setProperty('--ty', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3))
  }
  const settle = () => {
    windowRef.current?.style.setProperty('--tx', '0')
    windowRef.current?.style.setProperty('--ty', '0')
  }

  const body = (
    <>
      <div onPointerMove={tilt} onPointerLeave={settle} className="wk-cover">
        {p.cover && <CoverPaint />}
        {/* The window plus two of the garden's blossoms perched on opposite corners. A plain
            <picture>, not next/image: the optimizer would flatten the animation. */}
        <div
          ref={windowRef}
          className={`wk-window ${p.cover?.device === 'browser' ? 'wk-window-wide' : ''}`}
          style={p.cover?.video?.screen ? ({ '--screen': p.cover.video.screen } as CSSProperties) : undefined}
        >
          {p.cover ? (
            <>
              <div className={`wk-gif ${p.cover.device && !p.cover.video ? `wk-${p.cover.device}` : ''}`}>
                {p.cover.device === 'browser' && !p.cover.video && (
                  <div className="wk-browser-bar" aria-hidden="true">
                    {[0, 1, 2].map((d) => (
                      <span key={d} />
                    ))}
                  </div>
                )}
                <div className="relative">
                  {p.cover.video ? (
                    <div
                      className="wk-loop-mask"
                      style={{ aspectRatio: p.cover.video.aspect, '--mask': `url(${p.cover.video.mask})` } as CSSProperties}
                    >
                      {p.cover.video.hover ? (
                        <HoverTeaser webm={p.cover.video.webm} mp4={p.cover.video.mp4} still={p.cover.still} alt={p.cover.alt} />
                      ) : (
                        <Loop webm={p.cover.video.webm} mp4={p.cover.video.mp4} still={p.cover.still} alt={p.cover.alt} />
                      )}
                    </div>
                  ) : p.cover.teaser ? (
                    <HoverTeaser webm={p.cover.teaser.webm} mp4={p.cover.teaser.mp4} still={p.cover.still} alt={p.cover.alt} className="wk-screen" />
                  ) : (
                    <picture>
                      <source media="(prefers-reduced-motion: reduce)" srcSet={p.cover.still} />
                      <img src={p.cover.anim} alt={p.cover.alt} draggable={false} className="wk-screen block w-full" />
                    </picture>
                  )}
                  {p.cover.float && (
                    <img
                      src={p.cover.float.src}
                      alt=""
                      draggable={false}
                      className="wk-float absolute"
                      style={{
                        left: `${p.cover.float.box[0]}%`,
                        top: `${p.cover.float.box[1]}%`,
                        width: `${p.cover.float.box[2]}%`,
                        height: `${p.cover.float.box[3]}%`,
                      }}
                    />
                  )}
                </div>
              </div>
              <img src="/garden/tool-blossom.webp" alt="" draggable={false} className="wk-blossom wk-blossom-a" />
              <img src="/garden/tool-blossom.webp" alt="" draggable={false} className="wk-blossom wk-blossom-b" />
            </>
          ) : (
            <div className="wk-window-empty flex items-center justify-center font-mono text-[12px] text-ink-faint">{!p.href && 'coming soon'}</div>
          )}
        </div>
        {p.cover?.guest && <img src={p.cover.guest} alt="" loading="lazy" draggable={false} className="wk-guest" />}
      </div>

      {/* The hook leads and the one action sits under it. The story stays in the data but isn't shown: nobody read it on the board. */}
      <div className="wk-board wk-chalkboard">
        {/* What it is, then my part in it. Each half stays whole; when both don't fit on a phone,
            the role and year drop to their own line. */}
        <div className="wk-chalk-ink flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 font-mono text-[13px]">
          <span className="whitespace-nowrap">{p.name}</span>
          <span className="whitespace-nowrap opacity-60">{[p.role, p.year].filter(Boolean).join(' · ')}</span>
        </div>
        <h2 className="wk-hook wk-chalk-ink font-display font-medium [text-wrap:pretty]">
          {p.mark && p.hook.includes(p.mark) ? (
            <>
              {p.hook.slice(0, p.hook.indexOf(p.mark))}
              <span className="wk-mark">{p.mark}</span>
              {p.hook.slice(p.hook.indexOf(p.mark) + p.mark.length)}
            </>
          ) : (
            p.hook
          )}
        </h2>
        {p.href && (
          <span className="wk-chalk-ink mt-auto flex items-center gap-2 self-start pt-4 font-mono text-[13px]">
            <span className="wk-link">{p.cta ?? 'read the story'}</span>
            <svg className="wk-arrow" width="16" height="10" viewBox="0 0 22 14" fill="none" aria-hidden="true">
              <path d="M1 7h18M14 2l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        )}
      </div>
    </>
  )

  // Link, not <a>, so opening a case study is a client navigation and gets the page fade.
  const className = p.featured ? 'wk-card wk-featured' : 'wk-card'

  return p.href ? (
    <Link
      ref={cardRef}
      href={p.href}
      data-teaser-host
      className={`${className} group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-primary`}
      aria-label={`${p.name} case study`}
    >
      {body}
    </Link>
  ) : (
    <article ref={cardRef} className={className} aria-label={`${p.name}, case study coming soon`}>
      {body}
    </article>
  )
}
