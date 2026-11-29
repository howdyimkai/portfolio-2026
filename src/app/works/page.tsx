import ProjectCard, { type Project } from '@/components/works/ProjectCard'

// The Cal Quiz leads as the featured card, two columns wide, with Design Garden beside it and Tallo
// Brand System, Tallo Video System and ApolloEd in a row of three below (Kai, 2026-11-28). The Cal
// Quiz card links to the Cal case study.
const PROJECTS: Project[] = [
  {
    name: "Tallo's Cal Quiz",
    hook: 'A career quiz teens actually want to finish, with a mascot to guide them.',
    mark: 'actually want',
    story: 'I created Cal, a compass mascot, and a three minute story quiz that gets teenagers started on career discovery. I built it with our community, tested it, and product adopted it into the core experience.',
    role: 'brand and product',
    year: '2026',
    // The Cal hero's desktop Welcome in the hero's browser window (Kai, 2026-10-24, matching the case
    // study hero): the 1600 wide plate, since the featured screen is wider than the others (a still,
    // so it serves as both frames), with the hero's own Cal layer bobbing on top. Box is the hero's
    // Cal box grown 20% from the feet, as the tablet cover did, so Cal stands off the screen (Kai,
    // 2026-10-22). The guest is the quiz's artist persona (the Creator), standing on the ledge.
    cover: {
      anim: '/works/tallo-cover-plate.webp',
      still: '/works/tallo-cover-plate.webp',
      // Copies of the case study's art beside the other covers: under /works/cal/ the password gate
      // caught them, so logged-out visitors got no Cal.
      float: { src: '/works/tallo-cover-cal.webp', box: [40.24, 17.58, 21.98, 40.39] },
      guest: '/works/tallo-cover-artist.webp',
      device: 'browser',
      alt: 'Cal\'s Career Quiz welcome screen on desktop: Cal the compass waving in front of a mountain trail, above a Begin Expedition button',
    },
    href: '/works/cal',
    cta: 'meet cal',
    featured: true,
  },
  {
    name: 'Design Garden',
    hook: 'Helping designers ship the project they keep putting off, with a partner and a deadline.',
    mark: 'ship the project',
    story: 'A four week sprint platform I built and run. Designers pair up, check in weekly, and end on showcase night with real progress on their next move.',
    role: 'founder',
    year: '2026',
    // The case study hero's landing page loop in its MacBook (Kai, 2026-11-01), in the wide window
    // with no browser chrome of its own; the mask cuts the loop to the laptop. The landing still is
    // its poster and the reduced motion frame. These files are outside the password gate.
    cover: {
      anim: '/works/design-garden/hero/landing-still.webp',
      still: '/works/design-garden/hero/landing-still.webp',
      device: 'browser',
      video: {
        webm: '/works/design-garden/hero/landing-loop.webm',
        mp4: '/works/design-garden/hero/landing-loop.mp4',
        mask: '/works/design-garden/hero/landing-mask.webp',
        aspect: '1408 / 816',
        // The screen runs x 168 to 1240 of the 1408 wide still.
        screen: 0.76,
      },
      alt: 'Design Garden\'s landing page on a laptop: "Dig into your craft. Ship your best work, together." with crew avatars in cowboy hats floating over fall leaves',
    },
    href: '/works/design-garden',
    cta: 'see how it grew',
  },
  {
    name: 'Tallo Brand System',
    hook: 'Brand guidelines our AI tools read before they write.',
    mark: 'read before they write',
    story: 'I rebuilt Tallo\'s brand as data, gave each role its own AI context, and built a linter and an eval to check the drafts. Invented stats in testing went from 31% to zero.',
    role: 'brand systems',
    year: '2026',
    // The case study's setup walkthrough on its role step (Kai, 2026-10-24: the role you pick is the
    // system's point), captured from the live card (883px wide, role step) at 3x without its border and saved 1200 wide, in
    // the browser window like the Tallo card.
    cover: {
      anim: '/works/brand-system-cover-setup.webp',
      still: '/works/brand-system-cover-setup.webp',
      device: 'browser',
      alt: 'The brand system setup asking "What do you do?" with eight roles to pick from, from social media to executive',
    },
    href: '/works/brand-system',
    cta: 'see the system',
  },
  {
    name: 'Tallo Video System',
    hook: 'Short videos about big career decisions, and the system that kept them coming.',
    mark: 'big career decisions',
    story: 'I turned hours of live sessions into a series of under three minute episodes, then wrote the guidelines our team and interns made every video from. Twelve episodes so far.',
    role: 'video and motion',
    year: '2026',
    // The reel teaser at 2.25s, where three episode cards fan out under "Real decisions" (Kai,
    // 2026-11-16: the episodes connect better than one episode's thumbnail), in the wide window like
    // the other 16:9 covers. The teaser plays over it on hover.
    cover: {
      anim: '/works/visual-media/cover-reel-fan.webp',
      still: '/works/visual-media/cover-reel-fan.webp',
      device: 'browser',
      teaser: { webm: '/works/visual-media/reel-teaser.webm', mp4: '/works/visual-media/reel-teaser.mp4' },
      alt: 'White type on blue reading "Real decisions," with three Real Careers, Real Journeys episode cards fanned out beneath it, the front one a full stack software developer.',
    },
    href: '/works/visual-media',
    cta: 'watch the reel',
  },
  {
    name: 'ApolloEd',
    hook: 'Letting school leaders try the dashboard before anyone signs for the data.',
    mark: 'before anyone signs',
    story: 'In 2023 I led a team of four designers, me included, on an onboarding redesign that took signup from 13 screens to 6 in testing. In 2026 I rebuilt the idea on my own as a working prototype.',
    role: 'product design',
    year: '2023 · 2026',
    // The case study hero's laptop lid (loop, still and corner mask), like Design Garden's laptop,
    // but it plays only on hover like the Video System teaser. The still is the hero still at 1200.
    cover: {
      anim: '/works/apolloed/cover.webp',
      still: '/works/apolloed/cover.webp',
      device: 'browser',
      video: {
        webm: '/works/apolloed/hero-loop.webm',
        mp4: '/works/apolloed/hero-loop.mp4',
        mask: '/works/apolloed/hero-mask.webp',
        aspect: '1490 / 956',
        hover: true,
        // The screen runs x 24 to 1464 of the 1490 wide lid.
        screen: 0.97,
      },
      alt: 'A school dashboard built from three traits, with every chart tagged as generated sample data.',
    },
    href: '/works/apolloed',
    cta: 'take the test drive',
  },
]

// White grid paper, the same shelf nav as the homepage, and the cards in a bento (2026-11-28,
// design-intent/works-layout-exploration/NOTES.md).
export default function WorksPage() {
  return (
    // Each card carries its own bottom margin (project-card.css), so the grid has no row gap and
    // the bottom padding is that much shorter.
    <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-10 md:px-10 md:pb-20 md:pt-6">
      <h1 className="sr-only">Selected works</h1>
      {/* The wrapper is what the grid's column width is measured from (--wk-col, project-card.css). */}
      <div className="wk-measure">
        <div className="wk-grid grid grid-cols-1 md:grid-cols-2 md:gap-x-8">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.name} project={p} />
          ))}
        </div>
      </div>
    </div>
  )
}
