'use client'

import ShelfNav from '@/components/shelf/ShelfNav'
import SandGarden from '@/components/SandGarden'
import WorksPill from '@/components/WorksPill'
import HomeFog from '@/components/HomeFog'
import './sandbox-home.css'

// Homepage: sand is the page, and the shelf and tools float on top of it.
export default function SandboxHome() {
  return (
    // White grid paper behind the sand (Kai, 2026-10-16): the beige sand's brushed edge
    // reads against it. Viewport-fixed grid, same as the one printed over the sand.
    <div className="bleed-shelf grid-paper relative h-full overflow-hidden bg-white">
      <SandGarden layout="bleed" />
      {/* Wordmark and broom inked dark like the hero title: black at 85% over the sand
          (Kai, 2026-10-13), so the sand's warmth shows through. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 max-md:hidden [&_.shelf-broom]:pointer-events-auto [&_.shelf-sound]:pointer-events-auto [&_.shelf-theme]:pointer-events-auto [&_.shelf-wordmark]:pointer-events-auto [&_.shelf-wordmark]:opacity-[0.85] [&_.shelf-broom]:text-(--nav-chip-ink)! [&_.shelf-sound]:text-(--nav-chip-ink)! [&_.shelf-theme]:text-(--nav-chip-ink)! [&_.shelf-wordmark_img]:[filter:var(--nav-art-filter)]!">
        <ShelfNav activeHref="/" />
      </div>
      <WorksPill />
      <HomeFog />
    </div>
  )
}
