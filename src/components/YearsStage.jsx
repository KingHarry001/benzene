import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchYears, fetchEntries } from '../lib/data.js'
import { CATEGORIES } from '../lib/categories.js'
import { thumbOf } from '../lib/images.js'
import Loader from './Loader.jsx'
import '../years.css'

// a handful of faces from that year, best scores first, shown as a fanned stack on the card
async function facesOf(year) {
  const lists = await Promise.all(CATEGORIES.map((c) => fetchEntries({ category: c.slug, kind: c.kind, year, limit: 2 })))
  return lists.flat().slice(0, 4)
}

// the big "Class of" year panels: used on the Browse-by-year page and on the home page
export default function YearsStage({ as: Tag = 'h2', title, lede, hideEmpty = false }) {
  const [ys, setYs] = useState(null)
  const rail = useRef(null)
  useEffect(() => {
    (async () => {
      const list = await fetchYears()
      setYs(await Promise.all(list.map(async (y) => ({ ...y, faces: await facesOf(y.year) }))))
    })()
  }, [])
  const nudge = (d) => rail.current?.scrollBy({ left: d * Math.min(window.innerWidth * 0.7, 640), behavior: 'smooth' })
  if (hideEmpty && ys && !ys.length) return null
  return (
    <>
      <div className="pad yrhead">
        <div>
          <Tag className="page-h">{title}</Tag>
          {lede && <p className="lede">{lede}</p>}
        </div>
        {ys && ys.length > 1 && (
          <div className="ypager" aria-hidden="true">
            <button onClick={() => nudge(-1)} tabIndex={-1} aria-label="Previous year">←</button>
            <button onClick={() => nudge(1)} tabIndex={-1} aria-label="Next year">→</button>
          </div>
        )}
      </div>
      {!ys && <Loader />}
      {ys && ys.length === 0 && <p className="empty pad">No years yet. Add the year to your file names.</p>}
      <div className="yrstage" ref={rail}>
        {(ys || []).map((y, i) => (
          <Link key={y.year} to={`/year/${y.year}`} className="ycard" style={{ '--i': i }}>
            <span className="ytag">Class of</span>
            <span className="ynum">{y.year}</span>
            <span className="ycount"><b>{y.count}</b> record {y.count === 1 ? 'holder' : 'holders'}</span>
            <span className="yfaces" aria-hidden="true">
              {y.faces.map((e, k) => <img key={e.id} src={thumbOf(e, 420)} alt="" loading="lazy" style={{ '--k': k }} />)}
            </span>
            <span className="ygo">Open {y.year} <i>→</i></span>
          </Link>
        ))}
        <span className="yend" aria-hidden="true" />
      </div>
    </>
  )
}
