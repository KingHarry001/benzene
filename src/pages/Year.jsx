import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchEntries, fetchYears } from '../lib/data.js'
import { CATEGORIES } from '../lib/categories.js'
import EntryCard from '../components/EntryCard.jsx'
import Loader from '../components/Loader.jsx'
import Lightbox from '../components/Lightbox.jsx'
import { useTitle } from '../lib/site.js'

const SECTIONS = CATEGORIES.map((c) => ({ key: c.slug, title: c.title, category: c.slug, kind: c.kind, type: c.fixedType }))

export default function Year() {
  const { year } = useParams()
  const [secs, setSecs] = useState(null)
  const [years, setYears] = useState([])
  const [open, setOpen] = useState(null)
  useTitle(`Class of ${year}`)

  useEffect(() => {
    setSecs(null)
    Promise.all(SECTIONS.map(async (s) => ({
      ...s, items: await fetchEntries({ category: s.category, kind: s.kind, year, type: s.type, limit: 12 }),
    }))).then((r) => setSecs(r.filter((s) => s.items.length)))
    fetchYears().then((y) => setYears(y.map((v) => v.year)))
  }, [year])

  const flat = (secs || []).flatMap((s) => s.items)
  const idx = years.indexOf(Number(year))
  const newer = idx > 0 ? years[idx - 1] : null
  const older = idx >= 0 && idx < years.length - 1 ? years[idx + 1] : null
  let offset = 0

  return (
    <div className="pad">
      <div className="yrnav">
        {older ? <Link to={`/year/${older}`}>‹ {older}</Link> : <span />}
        <Link to="/years">All years</Link>
        {newer ? <Link to={`/year/${newer}`}>{newer} ›</Link> : <span />}
      </div>
      <h1 className="page-h">Class of {year}</h1>
      <p className="lede">Everything recorded for {year}, in one place.</p>
      {!secs && <Loader />}
      {secs && secs.length === 0 && <p className="empty">Nothing recorded for {year} yet.</p>}
      {(secs || []).map((s) => {
        const start = offset; offset += s.items.length
        const isScore = s.kind === 'score'
        return (
          <section key={s.key} className="ysec">
            <div className="ysec-h">
              <h2>{s.title}</h2>
              <Link to={`/c/${s.category}?year=${year}`}>See all</Link>
            </div>
            <div className={isScore ? 'grid cards' : 'grid photos'}>
              {s.items.map((e, i) => <EntryCard key={e.id} e={e} isScore={isScore} onClick={() => setOpen(start + i)} />)}
            </div>
          </section>
        )
      })}
      {open != null && <Lightbox items={flat} index={open} onClose={() => setOpen(null)} onNav={(d) => setOpen((i) => (i + d + flat.length) % flat.length)} />}
    </div>
  )
}
