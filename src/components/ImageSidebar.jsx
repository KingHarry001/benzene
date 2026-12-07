import { useEffect, useRef, useState } from 'react'
import { full } from '../lib/images.js'
import '../highlights.css'

// sticky photo strip that sits beside the page content, right after the hero (wide screens only; hidden by CSS on phones)
export default function ImageSidebar({ items, label = 'Highlights' }) {
  const [open, setOpen] = useState(null)
  const touch = useRef(null)
  const go = (d) => setOpen((i) => (i + d + items.length) % items.length)
  useEffect(() => {
    if (open == null) return
    const k = (e) => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [open, items.length])
  if (!items.length) return null
  const cur = open != null ? items[open] : null
  return (
    <>
      <aside className="imgside" aria-label={label}>
        {items.map((h, i) => (
          <button key={h.id} type="button" onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1}`}>
            <img src={h.thumb_url} alt={h.caption || ''} loading="lazy" decoding="async" />
          </button>
        ))}
      </aside>
      {cur && (
        <div className="hl-lb" role="dialog" aria-modal="true" onClick={() => setOpen(null)}
          onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
          onTouchEnd={(e) => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1) }}>
          <button className="hl-x" onClick={() => setOpen(null)} aria-label="Close">✕</button>
          <button className="hl-a prev" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Previous">‹</button>
          <figure onClick={(e) => e.stopPropagation()}>
            <img key={cur.id} src={full(cur.image_url)} alt={cur.caption || ''} />
            <figcaption>{cur.caption ? `${cur.caption} · ` : ''}{open + 1} / {items.length}</figcaption>
          </figure>
          <button className="hl-a next" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Next">›</button>
        </div>
      )}
    </>
  )
}
