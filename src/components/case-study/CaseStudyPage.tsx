'use client'

// The one case study template (sprint plan, 2026-10-20): header, hero, a stat strip of three,
// then chapters with a chapter bar on the left. Everything is driven by a CaseStudy in src/content/.
// Backdrop and chapter bar: design-intent/case-study-exploration/NOTES.md (2026-10-20).
import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import BrowserFrame from './BrowserFrame'
import CalKit, { CAL, CAL_ASPECT } from './CalKit'
import { CUSTOM_VISUALS } from './brand-system'
import ChapterSheet from './ChapterSheet'
import Inline from './Inline'
import Loop from './Loop'
import QuoteDoc from './QuoteDoc'
import StepFrame from './StepFrame'
import Strip from './Strip'
import Toggle from './Toggle'
import { smartQuotes } from './smartQuotes'
import type { Block, CaseStudy, Visual } from './types'
import './case-study.css'

const num = (i: number) => String(i + 1).padStart(2, '0')

// Reading text caps at ~62 characters a line (mono reads dense past that); visuals, the stat strip
// and charts use the full column. Body text is fluid, 16px on phones to 18px on large screens
// (.cs-body), and the ch cap grows with it, so a line stays ~62 characters at every size.
const PROSE = 'max-w-[62ch]'
const BODY = 'cs-body font-body text-ink-body [text-wrap:pretty]'

export default function CaseStudyPage({ study }: { study: CaseStudy }) {
  const s = useMemo(() => smartQuotes(study), [study])
  const active = useActiveChapter(s.chapters.map((c) => c.id))
  // Chapter numbers skip unnumbered chapters, so a TL;DR can sit ahead of chapter 01.
  let n = 0
  const labels = s.chapters.map((c) => (c.unnumbered ? '' : num(n++)))

  return (
    <article className="mx-auto max-w-[1280px] px-4 pb-32 pt-12 md:px-10 md:pt-24">
      <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-20">
        {/* Chapter bar: desktop only, chalked on the birch frame from /about and sticky beside the
            whole page. The ways out head the list in words (no X chip: an X reads as closing a
            dialog, 2026-10-28 review). */}
        <nav aria-label="Chapters" className="relative z-10 hidden lg:block">
          <div className="cs-frame sticky top-10">
            <ol className="cs-chalk">
              <li>
                <Link href="/" className="cs-chalk-back">Back to Home</Link>
              </li>
              <li>
                <Link href="/works" className="cs-chalk-back">Back to More Work</Link>
              </li>
              <li className="cs-chalk-rule" aria-hidden="true" />
              {s.chapters.map((c, i) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} aria-current={c.id === active ? 'location' : undefined}>
                    {/* An unnumbered chapter (the TL;DR) counts as 00 on the bar, but stays unnumbered on the page. */}
                    <span className="tabular-nums">{labels[i] || '00'}</span>
                    <span>{c.title}</span>
                  </a>
                </li>
              ))}
              <li className="cs-chalk-rule" aria-hidden="true" />
              <li>
                <a href="#">
                  <span className="invisible tabular-nums" aria-hidden="true">00</span>
                  <span>Back to Top</span>
                </a>
              </li>
            </ol>
          </div>
        </nav>

        {/* Everything sits above the backdrop, which fades the grid paper out under the column. */}
        <div className="relative max-w-[880px] [&>*:not(.cs-backdrop)]:relative">
          <div className="cs-backdrop" aria-hidden="true" />
          <header>
            {s.coldOpen && (
              <p className={`mb-12 ${PROSE} font-body text-[18px] leading-[1.7] text-ink-muted [text-wrap:pretty]`}>
                {s.coldOpen.text}
              </p>
            )}
            {s.eyebrow && <p className="mb-3 font-body text-[16px] text-ink-faint">{s.eyebrow}</p>}
            <h1 className="font-display text-[44px] font-semibold leading-[1.02] tracking-[-0.015em] md:text-[68px]">{s.title}</h1>
            <p className="mt-5 max-w-[640px] font-display text-[20px] leading-[1.35] text-ink-body [text-wrap:balance] md:text-[26px]">{s.hook}</p>
            <dl className="mt-12 grid grid-cols-1 gap-x-10 gap-y-5 border-t border-hairline pt-6 font-body text-[18px] leading-[1.6] sm:grid-cols-2">
              {s.meta.map((m) => (
                <div key={m.label}>
                  <dt className="mb-1 text-[16px] text-ink-faint">{m.label}</dt>
                  <dd className="text-ink-primary [text-wrap:pretty]">{m.value}</dd>
                </div>
              ))}
            </dl>
          </header>

          {/* cs-hero: a hero's tag panel (cs-panel) takes the works cards' blue paint (case-study.css). */}
          <div className="cs-hero mt-16">
            <VisualBlock v={s.hero} eager />
          </div>

          <StatStrip stats={s.stats} link={s.statsLink} />
          {s.quote &&
            (s.quote.doc ? (
              // The doc leads, then the quote under it.
              <div className="mt-12 flex flex-col gap-6">
                <QuoteDoc item={s.quote.doc} />
                <BlockView b={{ kind: 'quote', text: s.quote.text, cite: s.quote.cite }} />
              </div>
            ) : (
              <div className="mt-12">
                <BlockView b={{ kind: 'quote', ...s.quote }} />
              </div>
            ))}

          {s.chapters.map((c, i) => (
            <section key={c.id} id={c.id} className={`${i === 0 ? 'mt-14' : 'mt-[77px]'} scroll-mt-[72px] md:mt-[104px] md:scroll-mt-12`}>
              {/* Phones: the first chapter sits 56px under the stats or quote, not the 77px between chapters (2026-11-16). */}
              {/* Chapter number as a quiet label above, so the title alone carries the weight. With a
                  hook, the label takes the short title ("02 THE PROBLEM") and the hook is the h2. */}
              {labels[i] && (
                <p className={`mb-2 font-body text-[16px] tabular-nums text-ink-faint ${c.hook ? 'uppercase' : ''}`}>
                  {c.hook ? `${labels[i]} ${c.title}` : labels[i]}
                </p>
              )}
              {/* Hooks run long enough to wrap on phones; balance keeps a word from hanging alone. */}
              <h2 className={`font-display text-[28px] font-medium leading-[1.15] tracking-[-0.01em] md:text-[36px] ${c.hook ? '[text-wrap:balance]' : ''}`}>{c.hook ?? c.title}</h2>
              <div className="mt-7 flex flex-col gap-7">
                {c.blocks.map((b, j) => (
                  <BlockView key={j} b={b} />
                ))}
              </div>
            </section>
          ))}

          {/* Below lg there's no chapter frame: the chapters ride a chalk chip, and the ways back
              also sit at the end of the read. */}
          <nav aria-label="More work" className="mt-[77px] flex justify-center gap-2 border-t border-hairline pt-6 lg:hidden">
            <Link
              href="/"
              className="press-scale inline-flex min-h-11 items-center px-3 font-body text-[14px] text-ink-primary underline decoration-hairline underline-offset-4"
            >
              Back to Home
            </Link>
            <Link
              href="/works"
              className="press-scale inline-flex min-h-11 items-center px-3 font-body text-[14px] text-ink-primary underline decoration-hairline underline-offset-4"
            >
              Back to More Work
            </Link>
          </nav>
        </div>
      </div>
      <ChapterSheet chapters={s.chapters} labels={labels} active={active} />
    </article>
  )
}

function StatStrip({ stats, link }: { stats: CaseStudy['stats']; link?: CaseStudy['statsLink'] }) {
  const notes = stats.filter((st) => st.note)
  // One star for the first note, two for the second, so each number points at its own line.
  const mark = (st: CaseStudy['stats'][number]) => '*'.repeat(notes.indexOf(st) + 1)
  return (
    <div className="mt-10 sm:mt-14">
      {/* Equal thirds with each stat centered (Kai, 2026-11-01: left aligned read lopsided), unless
          a value runs long ("80% → 31%" filled its third and touched the divider): that column takes
          a bigger share so it keeps its padding. Under 640px the thirds were too narrow (ApolloEd's
          "13 → 6" broke in two, a label ran 8 lines), so phones get one row per stat instead (2026-11-15),
          the number over its label (2026-11-16: side by side left a wide gap after short values like "5"). A short value never breaks; tablets take a 40px number
          before the 52px one on desktop. */}
      <dl
        className="grid border-y border-hairline sm:[grid-template-columns:var(--stat-cols)]"
        style={{ '--stat-cols': stats.map((st) => (st.value.length > 7 ? '1.5fr' : '1fr')).join(' ') } as CSSProperties}
      >
        {stats.map((st, i) => (
          <div
            key={st.label}
            className={`min-w-0 py-5 sm:px-2 sm:py-6 sm:text-center md:px-5 md:py-8 lg:px-8 ${i > 0 ? 'border-t border-hairline sm:border-l sm:border-t-0' : ''}`}
          >
            <dt className="sr-only">{st.label}</dt>
            <dd className="flex flex-col gap-1.5 sm:block">
              <span
                className={`block font-display text-[30px] font-semibold leading-[1.05] tracking-[-0.01em] text-ink-primary sm:text-[32px] sm:leading-none md:text-[40px] lg:text-[52px] ${st.value.length <= 12 ? 'whitespace-nowrap' : ''}`}
              >
                {st.value}
                {st.note && <span className="ml-1 align-top font-body text-[18px] font-normal text-ink-faint">{mark(st)}</span>}
              </span>
              <span className="block font-body text-[18px] leading-[1.5] text-ink-body [text-wrap:pretty] sm:mx-auto sm:mt-3 sm:max-w-[26ch] sm:[text-wrap:balance]">{st.label}</span>
            </dd>
          </div>
        ))}
      </dl>
      {notes.map((st) => (
        <p key={st.label} className={`mt-4 ${PROSE} font-body text-[16px] leading-[1.6] text-ink-faint [text-wrap:pretty]`}>
          {mark(st)} {st.note}
        </p>
      ))}
      {link && (
        <p className="mt-4 font-body text-[18px] leading-[1.5]">
          <VisualLink link={link} />
        </p>
      )}
    </div>
  )
}

function BlockView({ b }: { b: Block }) {
  switch (b.kind) {
    case 'p':
      return (
        <p className={`${PROSE} ${BODY}`}>
          {b.lead && <span className="font-semibold text-ink-primary">{b.lead} </span>}
          <Inline text={b.text} />
        </p>
      )
    case 'code':
      return (
        <pre
          tabIndex={0}
          aria-label={b.lang ? `${b.lang} excerpt` : 'Code excerpt'}
          className="max-w-[62ch] overflow-x-auto rounded-[12px] border border-hairline bg-tag/55 p-4 font-mono text-[14px] leading-[1.6] text-ink-primary"
        >
          <code>{b.text}</code>
        </pre>
      )
    case 'owned':
      return (
        <ol className={`${PROSE} cs-body flex flex-col gap-4 font-body text-ink-body`}>
          {b.items.map((item, i) => (
            <li key={i} className="flex gap-4">
              <span className="tabular-nums text-ink-faint">{num(i)}</span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      )
    case 'scene':
      return (
        <div className={PROSE}>
          <h3 className="font-body! text-[14px] font-normal text-ink-primary">{b.slug}</h3>
          <p className={`mt-2 ${BODY}`}>
            <Inline text={b.text} />
          </p>
        </div>
      )
    case 'photoQuote':
      // The quote's bar and type, without quote marks: these are Kai's own closing lines. The lines
      // lead and the photo follows, both as wide as the device strip above it
      // (600px, left aligned).
      return (
        <div className="mt-2 flex flex-col gap-8 md:gap-10">
          <div className="max-w-[600px]">
            {/* The same uppercase label the device and browser rows use ("SHIPPED, IN TALLO"). */}
            {b.label && <p className="mb-2.5 font-body text-[16px] font-semibold uppercase tracking-[0.08em] text-ink-primary">{b.label}</p>}
            <blockquote className="border-l-2 border-ink-primary pl-6 font-display text-[20px] leading-[1.4] text-ink-primary [text-wrap:pretty] md:text-[22px]">
              {b.text}
            </blockquote>
          </div>
          <Print v={b.visual} />
        </div>
      )
    case 'quote':
      return (
        <figure className={`my-3 ${PROSE} border-l-2 border-ink-primary pl-6`}>
          <blockquote className="font-display text-[20px] leading-[1.4] text-ink-primary [text-wrap:pretty] md:text-[22px]">
            “{b.text}”
          </blockquote>
          {b.cite && (
            <figcaption className="mt-2 font-body text-[16px] text-ink-faint">
              <Inline text={b.cite} />
            </figcaption>
          )}
        </figure>
      )
    case 'callout':
      return (
        <p className="my-2 border-y border-hairline py-7 font-display text-[23px] leading-[1.3] tracking-[-0.005em] text-ink-primary [text-wrap:balance] md:py-8 md:text-[30px]">
          {b.label && <span className="mb-2 block font-body text-[16px] text-ink-faint">{b.label}</span>}
          {b.text}
        </p>
      )
    case 'rules':
      if (b.items.some((r) => r.pose))
        return (
          <ul className="flex flex-col gap-3">
            {b.items.map((r, i) => (
              <li key={i} className="grid grid-cols-1 gap-3 rounded-[14px] bg-tag/55 p-4 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-center sm:gap-7 sm:p-5">
                {/* On phones the pose sits above the rule, so the text keeps the card's full width. */}
                {r.pose ? <img loading="lazy" src={r.pose.src} alt={r.pose.alt} draggable={false} className={`${CAL} ml-0 sm:mx-auto`} style={{ aspectRatio: CAL_ASPECT }} /> : <span />}
                <p className={`${PROSE} cs-body font-body text-ink-body [text-wrap:pretty]`}>
                  <span className="block font-semibold text-ink-primary">{r.title}</span>
                  <span className="mt-1 block">{r.text}</span>
                </p>
              </li>
            ))}
          </ul>
        )
      return (
        <ul className={`${PROSE} cs-body flex flex-col gap-5 font-body text-ink-body [text-wrap:pretty]`}>
          {b.items.map((r, i) => (
            <li key={i} className="border-l border-hairline pl-5">
              <span className="block font-semibold text-ink-primary">{r.title}</span>
              <span className="mt-1 block">{r.text}</span>
            </li>
          ))}
        </ul>
      )
    case 'cards':
      return (
        <ul className="mt-2 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {b.items.map((item, i) => (
            <li key={i} className="flex flex-col gap-4">
              <VisualBlock v={{ aspect: '1 / 1', ...item.visual }} />
              <p className="font-body text-[14px] leading-[1.5] text-ink-primary [text-wrap:pretty]">{item.text}</p>
            </li>
          ))}
        </ul>
      )
    case 'quotes':
      return (
        <ul className={`my-2 ${PROSE} flex flex-col gap-7 border-l-2 border-ink-primary pl-6`}>
          {b.items.map((q, i) => (
            <li key={i}>
              <figure>
                <blockquote className="font-display text-[19px] leading-[1.4] text-ink-primary [text-wrap:pretty] md:text-[20px]">“{q.text}”</blockquote>
                {q.cite && <figcaption className="mt-2 font-body text-[16px] leading-[1.5] text-ink-faint">{q.cite}</figcaption>}
              </figure>
            </li>
          ))}
        </ul>
      )
    case 'link':
      return (
        <p className="font-body text-[14px] leading-[1.5]">
          <VisualLink link={b} />
        </p>
      )
    case 'funnel':
      return <Funnel steps={b.steps} caption={b.caption} />
    case 'kit':
      return <CalKit kit={b.kit} />
    case 'visual':
      return <div className="mt-2">{b.visual.print ? <Print v={b.visual} /> : <VisualBlock v={b.visual} />}</div>
  }
}

// `eager`: the hero's own image loads right away; every other case study image is lazy (perf pass, 2026-11-16).
function VisualBlock({ v, eager = false }: { v: Visual; eager?: boolean }) {
  return (
    <figure>
      {v.custom && CUSTOM_VISUALS[v.custom] ? (
        (() => {
          const Custom = CUSTOM_VISUALS[v.custom!]
          return <Custom visual={v} />
        })()
      ) : v.flow ? (
        <StepFrame flow={v.flow} />
      ) : v.pair ? (
        <Pair items={v.pair} />
      ) : v.browsers ? (
        <Browsers items={v.browsers} aspect={v.aspect ?? '16 / 9'} cols={v.cols ?? [1, 2]} />
      ) : v.strip ? (
        <Strip items={v.strip} aspect={v.aspect ?? '1 / 1'} cols={v.cols ?? [v.strip.length, v.strip.length]} look={v.frame === 'screen' || v.frame === 'device' ? v.frame : 'art'} />
      ) : v.compare ? (
        <Toggle views={v.compare} aspect={v.aspect ?? '16 / 10'} framed={v.frame === 'browser'} />
      ) : v.video && v.still ? (
        // On the same tag panel as the Cal quiz hero, link row inside it (Kai, 2026-10-31). Browsers
        // decode video color a shade apart, so a flat background never quite matches the panel: the
        // mask cuts the loop to its device instead.
        <div className="cs-panel rounded-[14px] bg-tag px-5 pb-5 pt-6 md:px-10 md:pb-7 md:pt-10">
          <div
            className={v.video.mask ? 'cs-loop-mask' : undefined}
            style={{ aspectRatio: v.aspect ?? '16 / 10', ...(v.video.mask ? ({ '--mask': `url(${v.video.mask})` } as CSSProperties) : {}) }}
          >
            <Loop webm={v.video.webm} mp4={v.video.mp4} still={v.still} alt={v.alt ?? ''} />
          </div>
          {v.link && (
            <div className="mt-4 flex justify-end md:mt-5">
              <VisualLink link={v.link} cta />
            </div>
          )}
        </div>
      ) : v.src && v.mobile ? (
        // A phone version under 640px, at its own shape (see MobileImage in types.ts).
        <div
          className={`aspect-[var(--a-m)] overflow-hidden rounded-[14px] border border-hairline bg-white sm:aspect-[var(--a)] ${v.mobile.device ? 'max-sm:max-w-[300px] max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent' : ''}`}
          style={{ '--a': v.aspect ?? '16 / 10', '--a-m': `${v.mobile.width} / ${v.mobile.height}` } as CSSProperties}
        >
          <picture>
            <source media="(max-width: 639px)" srcSet={v.mobile.src} />
            {v.still && <source media="(prefers-reduced-motion: reduce)" srcSet={v.still} />}
            <img loading={eager ? 'eager' : 'lazy'} src={v.src} alt={v.alt ?? ''} draggable={false} className="block h-full w-full object-cover" />
          </picture>
        </div>
      ) : v.src ? (
        <div className="overflow-hidden rounded-[14px] border border-hairline bg-white" style={{ aspectRatio: v.aspect ?? '16 / 10' }}>
          {/* A plain <picture>, not next/image: the optimizer would flatten animated WebPs. */}
          <picture>
            {v.still && <source media="(prefers-reduced-motion: reduce)" srcSet={v.still} />}
            <img loading={eager ? 'eager' : 'lazy'} src={v.src} alt={v.alt ?? ''} draggable={false} className="block h-full w-full object-cover" />
          </picture>
        </div>
      ) : (
        <Placeholder v={v} />
      )}
      {v.link && !v.video && (
        <div className="mt-4 font-body text-[14px] leading-[1.5] md:mt-5">
          <VisualLink link={v.link} />
        </div>
      )}
      {v.caption && <figcaption className="mt-4 font-body text-[14px] leading-[1.6] text-ink-faint"><Inline text={v.caption} /></figcaption>}
    </figure>
  )
}

// The same link as a flow's "Take the real quiz".
// `cta`: the dark pill button under a hero (case-study.css), not an inline text link.
export function VisualLink({ link, cta }: { link: NonNullable<Visual['link']>; cta?: boolean }) {
  return (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={cta ? 'cs-cta' : 'sf-link press-scale text-ink-primary'}>
      {/* A text link keeps its arrow with the last word, so it never wraps alone on a phone. */}
      {link.label}
      {cta ? ' ' : '\u00A0'}
      <span aria-hidden="true" className={cta ? 'cs-cta-arrow' : undefined}>{'\u2197\uFE0E'}</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

// Pieces side by side at one height from sm up (each column's share is its image's aspect ratio),
// stacked on phones with a device kept to phone width.
function Pair({ items }: { items: NonNullable<Visual['pair']> }) {
  const cols = items.map((it) => `${it.width / it.height}fr`).join(' ')
  // Items with a phone version swap it in under 1024px, and the columns follow its shape there.
  const mobile = items.some((it) => it.mobile)
  const mobileCols = items.map((it) => `${(it.mobile?.width ?? it.width) / (it.mobile?.height ?? it.height)}fr`).join(' ')
  return (
    <ul
      className={`grid gap-x-5 gap-y-8 ${mobile ? 'sm:[grid-template-columns:var(--pair-cols-m)] lg:[grid-template-columns:var(--pair-cols)]' : 'sm:[grid-template-columns:var(--pair-cols)]'}`}
      style={{ '--pair-cols': cols, '--pair-cols-m': mobileCols } as CSSProperties}
    >
      {items.map((it) => (
        <li key={it.src} className="min-w-0">
          <p className="mb-2.5 font-body text-[14px] font-semibold uppercase tracking-[0.08em] text-ink-primary">{it.label}</p>
          {it.mobile ? (
            <picture>
              <source media="(max-width: 1023px)" srcSet={it.mobile.src} />
              <img
                src={it.src}
                alt={it.alt}
                draggable={false}
                loading="lazy"
                className={`block aspect-[var(--a-m)] w-full lg:aspect-[var(--a)] ${it.look === 'card' ? 'lg:rounded-[12px] lg:border lg:border-hairline' : ''} ${
                  it.mobile.device ? 'max-sm:max-w-[300px]' : it.look === 'card' ? 'rounded-[12px] border border-hairline' : ''
                }`}
                style={{ '--a': `${it.width} / ${it.height}`, '--a-m': `${it.mobile.width} / ${it.mobile.height}` } as CSSProperties}
              />
            </picture>
          ) : (
            <img
              src={it.src}
              alt={it.alt}
              draggable={false}
              loading="lazy"
              className={`block w-full ${it.look === 'card' ? 'rounded-[12px] border border-hairline' : 'max-w-[260px] sm:max-w-none'}`}
              style={{ aspectRatio: `${it.width} / ${it.height}` }}
            />
          )}
          {it.credit && <p className="mt-2.5 font-body text-[14px] leading-[1.5] text-ink-faint [text-wrap:pretty]">{it.credit}</p>}
        </li>
      ))}
    </ul>
  )
}

// The closing photo as a taped print, like the photos on /about (Kai, 2026-10-24): aged paper, a
// strip of washi tape, a slight tilt that straightens and lifts on hover. Caption under the print.
function Print({ v }: { v: Visual }) {
  return (
    <figure className="max-w-[600px]" style={v.printWidth ? { maxWidth: v.printWidth } : undefined}>
      {/* The wrap's 3cqw headroom for the tape is measured off the page column, not the print, so a
          narrow print gets it as a % of its own width (padding % reads the figure's width). */}
      <div className="cs-print-wrap" style={v.printWidth ? { paddingTop: '3%' } : undefined}>
        <div className="cs-print">
          <img loading="lazy" src={v.src} alt={v.alt ?? ''} draggable={false} style={{ aspectRatio: v.aspect }} />
          <span className="cs-tape" aria-hidden="true" />
        </div>
      </div>
      {v.caption && <figcaption className="mt-5 font-body text-[14px] leading-[1.6] text-ink-faint">{v.caption}</figcaption>}
    </figure>
  )
}

// Captures in browser frames, a label over each and a caption under, in a grid.
function Browsers({ items, aspect, cols }: { items: NonNullable<Visual['browsers']>; aspect: string; cols: [number, number] }) {
  return (
    <ol className="cs-tiles grid items-start gap-x-5 gap-y-9 md:gap-y-10" style={{ '--cols': cols[0], '--cols-md': cols[1] } as CSSProperties}>
      {items.map((it) => (
        <li key={it.src}>
          <p className="mb-2.5 font-body text-[14px] font-semibold uppercase tracking-[0.08em] text-ink-primary">{it.label}</p>
          <BrowserFrame>
            <img src={it.src} alt={it.alt} draggable={false} loading="lazy" className="block w-full" style={{ aspectRatio: aspect }} />
          </BrowserFrame>
          <p className="mt-3 font-body text-[14px] leading-[1.55] text-ink-body [text-wrap:pretty]">{it.caption}</p>
          {it.note && <p className="mt-1.5 font-body text-[14px] leading-[1.5] text-ink-faint [text-wrap:pretty]">{it.note}</p>}
          {it.link && (
            <a href={it.link.href} target="_blank" rel="noopener noreferrer" className="sf-link press-scale mt-2 inline-block font-body text-[14px] text-ink-primary">
              {it.link.label} <span aria-hidden="true">{'\u2197\uFE0E'}</span>
              {/* Every capture's link reads the same, so a screen reader's link list says which one. */}
              <span className="sr-only">: {it.label}</span>
            </a>
          )}
        </li>
      ))}
    </ol>
  )
}

// A visual that isn't made yet, shaped roughly like the planned one. data-placeholder carries the
// label, so every slot left on a page can be found with [data-placeholder].
function Placeholder({ v }: { v: Visual }) {
  const slot = 'cs-placeholder flex items-center justify-center rounded-[14px] border border-dashed border-chip-line p-4 text-center font-body text-[14px] leading-[1.6] text-ink-muted'
  if (!v.tiles) {
    return (
      <div data-placeholder={v.label} className={`${slot} relative overflow-hidden ${v.frame === 'browser' ? 'pt-12' : ''}`} style={{ aspectRatio: v.aspect ?? '16 / 10' }}>
        {v.frame === 'browser' && (
          <span className="absolute inset-x-0 top-0 flex h-8 items-center gap-1.5 border-b border-dashed border-chip-line bg-surface/70 px-3" aria-hidden="true">
            {[0, 1, 2].map((d) => (
              <span key={d} className="size-2 rounded-full bg-chip-line" />
            ))}
          </span>
        )}
        <span className="max-w-[420px]">visual: {v.label}</span>
      </div>
    )
  }
  const [base, md] = v.cols ?? [v.tiles.length, v.tiles.length]
  return (
    <div data-placeholder={v.label}>
      <p className="mb-3 font-body text-[14px] leading-[1.6] text-ink-muted">visual: {v.label}</p>
      <div className="cs-tiles grid items-start gap-3 md:gap-4" style={{ '--cols': base, '--cols-md': md } as CSSProperties}>
        {v.tiles.map((t, i) => (
          <div key={i} className={slot} style={{ aspectRatio: t.aspect }}>
            {t.label && <span>{t.label}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}

// Each step's bar is its share of the first step, with the count and the share labeled on every
// row (four values, so labels replace a hover layer). One series, so no legend.
function Funnel({ steps, caption }: { steps: { label: string; share: number; value?: string }[]; caption?: string }) {
  return (
    <figure className="mt-2">
      <ol className="flex flex-col gap-6">
        {steps.map((st) => (
          <li key={st.label}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-body text-[14px] leading-[1.5] text-ink-body">{st.label}</span>
              <span className="font-display text-[20px] font-semibold leading-none tabular-nums text-ink-primary md:text-[24px]">
                {st.value ?? `${st.share}%`}
              </span>
            </div>
            {/* The track is the whole 100%, so each bar reads as a share of everyone who started. */}
            <div className="mt-2.5 h-3 rounded-full bg-tag" aria-hidden="true">
              <div className="h-full rounded-full bg-ink-primary" style={{ width: `${st.share}%` }} />
            </div>
          </li>
        ))}
      </ol>
      {caption && <figcaption className="mt-5 font-body text-[14px] leading-[1.6] text-ink-faint">{caption}</figcaption>}
    </figure>
  )
}

// The chapter whose top has most recently crossed a line 30% down the viewport.
function useActiveChapter(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    const onScroll = () => {
      const line = window.innerHeight * 0.3
      let current = ids[0]
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [ids.join()]) // eslint-disable-line react-hooks/exhaustive-deps
  return active
}
