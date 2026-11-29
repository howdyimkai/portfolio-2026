'use client'

import { useLayoutEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Footer from '@/components/Footer'
import ShelfNav from '@/components/shelf/ShelfNav'
import PhoneMenu from '@/components/shelf/PhoneMenu'
import { playPageEnter } from '@/components/pageEnter'
import ResumeBookmark from '@/components/resume/ResumeBookmark'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isHome = pathname === '/'

  // Page changes fade the new page in (playPageEnter) while the shelf, phone bar and bookmark stay
  // put. Not on the first page, since what's there when the site opens just sits there. WAAPI rather
  // than a keyed remount, which left the old page mounted under the new one.
  const firstPath = useRef(pathname)
  useLayoutEffect(() => {
    if (pathname === firstPath.current) return
    firstPath.current = ''
    playPageEnter()
  }, [pathname])

  // /pieces/* show one part of the site on its own, so no site chrome around it.
  if (pathname.startsWith('/pieces/')) return <main data-page-enter="">{children}</main>

  // The case study password page sits alone on white grid paper (the parked password gate, src/lib/unlock-gate.ts, sends people here).
  if (pathname === '/unlock') return <main data-page-enter="" className="grid-sheet">{children}</main>

  if (isHome) {
    return (
      // The sandbox fills the screen and brings its own floating shelf nav (SandboxHome). The résumé
      // bookmark hangs beside the shelf on every shelf page (2026-10-27). Phones get the paper bar and
      // hamburger the other pages use instead of the shelf, which was too crowded there (Kai, 2026-11-01).
      <>
        <PhoneMenu />
        <main data-page-enter="" className="h-[100dvh] overflow-hidden">{children}</main>
        <ResumeBookmark />
      </>
    )
  }

  // /works, its case studies, /about and /play share the homepage's shelf nav, on white grid paper
  // (Kai, 2026-10-16; /about joined 2026-10-18, /play 2026-11-02). The wordmark and broom are inked like the homepage's:
  // black at 85%. On phones the shelf gives way to a paper bar whose hamburger opens it as one
  // column (PhoneMenu, 2026-10-23). Any other path is a 404, which gets the same chrome (2026-11-02).
  return (
    <div className="grid-sheet flex min-h-screen flex-col">
      <PhoneMenu />
      <div className="max-md:hidden [&_.shelf-wordmark]:opacity-[0.85] [&_.shelf-broom]:text-(--nav-chip-ink)! [&_.shelf-sound]:text-(--nav-chip-ink)! [&_.shelf-theme]:text-(--nav-chip-ink)! [&_.shelf-wordmark_img]:[filter:var(--nav-art-filter)]!">
        <ShelfNav />
      </div>
      {/* overflow-x: clip, not hidden, so the case study chapter bar and /about's bio stay sticky.
          It only cuts what reaches past the window: the case study backdrop did by 16px at 1024,
          where the column sits off center (2026-11-15). */}
      <main data-page-enter="" className="flex-grow overflow-x-clip max-md:pt-14">{children}</main>
      <Footer />
      <ResumeBookmark />
    </div>
  )
}
