import { useEffect, useRef, useState } from 'react'
import { fetchHighlights } from '../lib/highlights.js'
import { full } from '../lib/images.js'
import '../highlights.css'

export default function Highlights({ slug, title }) {
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(null)
  const touch = useRef(null)
  useEffect(() => { fetchHighlights(slug).then(setItems) }, [slug])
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
    <section id="highlights" data-sec className="hl" aria-label="Highlights">
      <div className="ysec-h"><h2>Highlights</h2><span className="hl-n">{items.length} {items.length === 1 ? 'moment' : 'moments'}</span></div>
      <div className="hl-grid">
        {items.map((h, i) => (
          <button key={h.id} className="hl-i" onClick={() => setOpen(i)} aria-label={`Open highlight ${i + 1}`}>
            <img src={h.thumb_url} alt={h.caption || `${title} highlight ${i + 1}`} loading="lazy" />
            {h.caption && <span>{h.caption}</span>}
          </button>
        ))}
      </div>
      {cur && (
        <div className="hl-lb" role="dialog" aria-modal="true" onClick={() => setOpen(null)}
          onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
          onTouchEnd={(e) => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1) }}>
          <button className="hl-x" onClick={() => setOpen(null)} aria-label="Close">✕</button>
          <button className="hl-a prev" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Previous">‹</button>
          <figure onClick={(e) => e.stopPropagation()}>
            <img key={cur.id} src={full(cur.image_url)} alt={cur.caption || title} />
            <figcaption>{cur.caption ? `${cur.caption} · ` : ''}{open + 1} / {items.length}</figcaption>
          </figure>
          <button className="hl-a next" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Next">›</button>
        </div>
      )}
    </section>
  )
}
