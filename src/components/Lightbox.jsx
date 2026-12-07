import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import ShareButton from './ShareButton.jsx'
import { full } from '../lib/images.js'
import { scoreText } from '../lib/categories.js'

export default function Lightbox({ items, index, onClose, onNav }) {
  const e = items[index]
  const start = useRef(null)

  useEffect(() => {
    const k = (ev) => {
      if (ev.key === 'Escape') onClose()
      if (ev.key === 'ArrowRight') onNav(1)
      if (ev.key === 'ArrowLeft') onNav(-1)
    }
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [index])

  // preload neighbours so flicking through feels instant
  useEffect(() => {
    ;[1, -1].forEach((d) => {
      const n = items[(index + d + items.length) % items.length]
      if (n) new Image().src = full(n.image_url)
    })
  }, [index])

  if (!e) return null
  const title = e.name || e.school || 'Benzene Tutorials'

  return (
    <div
      className="lb" role="dialog" aria-modal="true" aria-label={title}
      onClick={onClose}
      onTouchStart={(ev) => { start.current = ev.touches[0].clientX }}
      onTouchEnd={(ev) => {
        if (start.current == null) return
        const dx = ev.changedTouches[0].clientX - start.current
        start.current = null
        if (Math.abs(dx) > 60) onNav(dx < 0 ? 1 : -1)
      }}
    >
      <button className="lb-x" onClick={onClose} aria-label="Close">✕</button>
      <button className="lb-n prev" onClick={(ev) => { ev.stopPropagation(); onNav(-1) }} aria-label="Previous">‹</button>
      <figure onClick={(ev) => ev.stopPropagation()}>
        <img key={e.id} src={full(e.image_url)} alt={title} />
        <figcaption>
          <strong>{title}</strong>
          <span>
            {scoreText(e)}
            {e.name && e.school ? ` · ${e.school}` : ''}
            {e.year ? ` · ${e.year}` : ''}
          </span>
          {e.caption && <em>{e.caption}</em>}
          {e.story && <p className="lb-story">{e.story}</p>}
          <div className="lb-act">
            <ShareButton e={e} />
            <Link to={`/e/${encodeURIComponent(e.id)}`} className="lb-pg">Open page</Link>
            <small>{index + 1} / {items.length}</small>
          </div>
        </figcaption>
      </figure>
      <button className="lb-n next" onClick={(ev) => { ev.stopPropagation(); onNav(1) }} aria-label="Next">›</button>
    </div>
  )
}
