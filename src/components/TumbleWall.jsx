import { useEffect, useRef, useState } from 'react'
import { fetchEntries } from '../lib/data.js'
import { thumbOf } from '../lib/images.js'
import Lightbox from './Lightbox.jsx'

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

// Scholar faces drop into a heap when the section scrolls into view (tiny circle physics, no library)
export default function TumbleWall({ total }) {
  const box = useRef(null)
  const els = useRef([])
  const pool = useRef([])
  const openRef = useRef(null)
  const [faces, setFaces] = useState([])
  const [open, setOpen] = useState(null)
  openRef.current = open
  const small = () => window.innerWidth < 700
  const pick = () => shuffle(pool.current).slice(0, small() ? 34 : 40).map((e) => ({ e, r: (small() ? 22 : 27) + Math.random() * (small() ? 14 : 20) }))

  useEffect(() => {
    (async () => {
      const lists = await Promise.all(['jupeb', 'cgpa-5', 'utme-300', 'sat', 'first-class'].map((c) => fetchEntries({ category: c, kind: 'score', limit: 60 })))
      pool.current = lists.flat().filter((e) => e.image_url)
      setFaces(pick())
    })()
  }, [])

  useEffect(() => {
    const el = box.current
    if (!faces.length || !el) return
    let W = 0, H = 0, B = [], rt
    const init = () => {   // measured when the heap starts, so it always fits the box as it is now
      W = el.clientWidth; H = el.clientHeight
      B = faces.map((f, i) => ({ r: f.r, x: f.r + Math.random() * (W - 2 * f.r), y: -f.r - i * (W < 700 ? 26 : 34), vx: 0, vy: 0 }))
    }
    // window resized, devtools opened, phone rotated: drop a fresh heap that fits the new width
    const ro = new ResizeObserver(() => { if (W && Math.abs(el.clientWidth - W) > 4) { clearTimeout(rt); rt = setTimeout(() => setFaces(pick()), 250) } })
    ro.observe(el)
    const step = () => {
      let moving = 0
      for (let s = 0; s < 3; s++) {
        for (const b of B) {
          b.vy += 0.35; b.x += b.vx; b.y += b.vy; b.vx *= 0.995
          if (b.x < b.r) { b.x = b.r; b.vx *= -0.3 }
          if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -0.3 }
          if (b.y > H - b.r) { b.y = H - b.r; b.vy *= -0.25; b.vx *= 0.9 }
        }
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
          const a = B[i], c = B[j], dx = c.x - a.x, dy = c.y - a.y, min = a.r + c.r, d2 = dx * dx + dy * dy
          if (d2 < min * min && d2 > 1e-4) {
            const d = Math.sqrt(d2), o = (min - d) / 2, nx = dx / d, ny = dy / d
            a.x -= nx * o; a.y -= ny * o; c.x += nx * o; c.y += ny * o
            const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny
            if (rv < 0) { const k = -rv * 0.3; a.vx -= k * nx; a.vy -= k * ny; c.vx += k * nx; c.vy += k * ny }
          }
        }
      }
      B.forEach((b, i) => {
        if (Math.abs(b.vx) + Math.abs(b.vy) > 0.2 && b.y > -b.r) moving++
        const n = els.current[i]; if (n) n.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px)`
      })
      return moving
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { init(); for (let i = 0; i < 500; i++) step(); return () => { ro.disconnect(); clearTimeout(rt) } }
    let raf, timer, calm = 0, frames = 0
    // after the heap settles, wait, fade it out and drop a fresh set of scholars
    const rotate = () => {
      if (openRef.current != null) { timer = setTimeout(rotate, 3000); return }
      el.classList.add('tw-out')
      timer = setTimeout(() => { setFaces(pick()); el.classList.remove('tw-out') }, 600)
    }
    const loop = () => {
      calm = step() === 0 ? calm + 1 : 0
      if (calm < 25 && ++frames < 900) raf = requestAnimationFrame(loop); else timer = setTimeout(rotate, 8000)
    }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); init(); raf = requestAnimationFrame(loop) } }, { threshold: 0.3 })
    io.observe(el)
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); clearTimeout(timer); clearTimeout(rt) }
  }, [faces])

  return (
    <section id="scholars" data-sec className="tw">
      <div className="tw-head">
        <p className="ck">The scholars</p>
        <h2>{total > 0 ? `${total}+ names. One heap of excellence.` : 'One heap of excellence.'}</h2>
        <p>Every circle is a Benzene record holder. Tap a face to meet them.</p>
      </div>
      <div className="tw-box" ref={box}>
        {faces.map(({ e, r }, i) => (
          <button type="button" key={e.id} className="tw-c" title={e.name || ''} aria-label={e.name || 'Scholar'} onClick={() => setOpen(i)}
            ref={(n) => { els.current[i] = n }} style={{ width: r * 2, height: r * 2, transform: 'translate(0,-300px)' }}>
            <img src={thumbOf(e, 160)} alt="" loading="lazy" draggable="false" />
          </button>
        ))}
      </div>
      {open != null && faces[open] && (
        <Lightbox items={faces.map((f) => f.e)} index={open} onClose={() => setOpen(null)} onNav={(d) => setOpen((i) => (i + d + faces.length) % faces.length)} />
      )}
    </section>
  )
}
