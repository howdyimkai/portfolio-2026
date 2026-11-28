// A tile that opens a live prototype in a new tab: "Paint" from /proto/play-links (decision record
// design-intent/play-exploration/NOTES.md). The /works blue paints in behind the piece.
import CoverPaint from '@/components/works/CoverPaint'
import type { Item } from './items'
import Piece from './Piece'

export default function LinkTile({ item, link, eager }: { item: Item; link: NonNullable<Item['link']>; eager: boolean }) {
  const piece = <Piece name={item.name} piece={item.piece} eager={eager} />
  return (
    <figure className="pl-item">
      <a className="pl-link" href={link.href} target="_blank" rel="noopener noreferrer">
        <span className={`pl-tile pl-m-${item.id}`} style={{ backgroundColor: item.surface }}>
          <CoverPaint />
          {link.frame === 'phone' ? (
            <span className="pl-phone">
              <span className="pl-phone-screen">
                <span className="pl-status" aria-hidden>
                  <span>9:41</span>
                  <span className="pl-island" />
                  <span className="pl-battery" />
                </span>
                {piece}
              </span>
            </span>
          ) : (
            <span className="pl-framed">{piece}</span>
          )}
        </span>
        <span className="pl-cap">
          <span className="pl-cap-row">
            <span className="pl-name">
              {item.name}
              <span className="pl-arrow" aria-hidden>
                {' \u2197\uFE0E'}
              </span>
            </span>
            <span className="pl-meta">
              {item.type} · {item.year}
            </span>
          </span>
          {item.line && <span className="pl-line">{item.line}</span>}
        </span>
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </figure>
  )
}
