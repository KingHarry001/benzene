import { useEffect, useState } from 'react'
import { fetchAllHighlights } from '../lib/highlights.js'

// a slow 3D drift of highlight photos behind the hero (CSS only, so it stays light on phones)
export default function HeroDrift() {
  const [imgs, setImgs] = useState([])
  useEffect(() => {
    fetchAllHighlights().then((a) => setImgs([...a].sort(() => Math.random() - 0.5).slice(0, 26)))
  }, [])
  if (!imgs.length) return null
  return (
    <div className="drift" aria-hidden="true">
      {imgs.map((h, i) => (
        <img key={h.id} src={h.thumb_url} alt="" decoding="async"
          style={{ '--x': `${(i * 53) % 86 + 2}%`, '--y': `${(i * 29) % 70 + 6}%`, '--d': `${-i * 1.2}s` }} />
      ))}
    </div>
  )
}
