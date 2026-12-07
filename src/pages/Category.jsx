import { Fragment, useContext, useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { fetchEntries, fetchFacets, fetchCounts } from '../lib/data.js'
import { fetchHighlights } from '../lib/highlights.js'
import { getCategory } from '../lib/categories.js'
import Lightbox from '../components/Lightbox.jsx'
import EntryCard from '../components/EntryCard.jsx'
import Highlights from '../components/Highlights.jsx'
import SectionNav from '../components/SectionNav.jsx'
import '../polish.css'
import { SiteCtx, useTitle } from '../lib/site.js'

const PAGE = 60
const CHUNK = 30   // the sidebar jumps through the list 30 holders at a time

export default function CategoryPage() {
  const { slug } = useParams()
  const [sp] = useSearchParams()
  const y = sp.get('year') || ''
  return <Category key={slug + y} slug={slug} initialYear={y} />   // remount per category so filters reset
}

function Category({ slug, initialYear }) {
  const cat = getCategory(slug)
  useTitle(cat?.title)
  const [rows, setRows] = useState([])
  const [more, setMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [year, setYear] = useState(initialYear)
  const [school, setSchool] = useState('')
  const type = cat?.fixedType || ''
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const [facets, setFacets] = useState({ years: [], schools: [] })
  const [total, setTotal] = useState(null)
  const [hlCount, setHlCount] = useState(0)
  const req = useRef(0)
  const site = useContext(SiteCtx)
  const loadRef = useRef(null)
  const rowsLen = useRef(0)
  rowsLen.current = rows.length

  useEffect(() => { fetchFacets(slug).then(setFacets); fetchCounts().then((c) => setTotal(c[slug] || 0)); fetchHighlights(slug).then((h) => setHlCount(h.length)) }, [slug])

  async function load(from, limit = PAGE) {
    const id = ++req.current
    setLoading(true)
    const data = await fetchEntries({ category: slug, kind: cat.kind, year, school, type, q, from, limit })
    if (id !== req.current) return          // a newer request replaced this one
    setRows((r) => (from === 0 ? data : [...r, ...data]))
    setMore(data.length === limit)
    setLoading(false)
  }
  loadRef.current = load
  useEffect(() => {
    const t = setTimeout(() => load(0), q ? 250 : 0)
    return () => clearTimeout(t)
  }, [year, school, q])

  if (!cat) return <p className="pad">Category not found.</p>
  const isScore = cat.kind === 'score'
  const nav = (d) => setOpen((i) => (i + d + rows.length) % rows.length)
  const rankOf = (r) => rows.findIndex((x) => x.score === r.score) + 1   // ties share a rank
  const showRank = isScore && !q && !cat.optionalScore && !cat.fixedScore

  // sidebar sections: score lists are cut into runs of 30 (loaded on demand), photo lists by year, then Highlights
  const count = !q && !year && !school && total != null ? total : rows.length
  // no entries at all (only highlights): drop the filters + empty message so the highlights sit right under the header
  const hlOnly = rows.length === 0 && !q && !year && !school && total === 0 && hlCount > 0
  const secItems = hlOnly ? [] : isScore
    ? Array.from({ length: Math.ceil(count / CHUNK) }, (_, k) => ({
        id: `b${k + 1}`, label: `${k * CHUNK + 1} – ${Math.min((k + 1) * CHUNK, count)}`, always: true,
        ensure: async () => { const need = (k + 1) * CHUNK, have = rowsLen.current; if (have < need) await loadRef.current(have, need - have) },
      }))
    : [...new Set(rows.map((r) => r.year || 'u'))].map((y) => ({ id: `y${y}`, label: y === 'u' ? 'Undated' : String(y) }))
  secItems.push({ id: 'highlights', label: 'Highlights' })

  return (
    <div className="cat-page">
      <header id="holders" data-sec className="chead">
        <div>
          <p className="ck">Book of Records</p>
          <h1 className="page-h">{cat.title}</h1>
          <p className="lede">{cat.blurb}</p>
        </div>
        {total > 0 && <div className="cstat"><b>{total}</b><span>{cat.unit && cat.optionalScore ? cat.unit : total === 1 ? 'scholar on record' : 'scholars on record'}</span></div>}
      </header>

      <div className="after-hero">
        <SectionNav items={secItems} footer={site.contact?.enrol && <a className="sn-cta" href={site.contact.enrol} target="_blank" rel="noopener">Join {site.name}</a>} />
        <div className="after-main pad">
      {!hlOnly && <div className="zone">

      <div className="filters">
        {isScore && <input type="search" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />}
        <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Year">
          <option value="">All years</option>
          {facets.years.map((y) => <option key={y}>{y}</option>)}
        </select>
        {facets.schools.length > 0 && (
          <select value={school} onChange={(e) => setSchool(e.target.value)} aria-label="School">
            <option value="">All schools</option>
            {facets.schools.map((s) => <option key={s}>{s}</option>)}
          </select>
        )}
      </div>

      {loading && rows.length === 0 && (
        <div className={isScore ? 'grid cards' : 'grid photos'}>
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="card sk" />)}
        </div>
      )}
      {!loading && rows.length === 0 && <p className="empty">Names will appear here soon. See the highlights below.</p>}

      <div className={isScore ? 'grid cards' : 'grid photos'}>
        {rows.map((e, i) => {
          const r = showRank ? rankOf(e) : 0
          return (
            <Fragment key={e.id}>
              {isScore && i % CHUNK === 0 && <h3 id={`b${i / CHUNK + 1}`} data-sec className="bucket">{i + 1} – {Math.min(i + CHUNK, count)}</h3>}
              {!isScore && e.year !== rows[i - 1]?.year && <h2 className="yr" id={`y${e.year || 'u'}`} data-sec>{e.year || 'Undated'}</h2>}
              <EntryCard e={e} isScore={isScore} rank={r} record={r === 1 && !year && !school} onClick={() => setOpen(i)} />
            </Fragment>
          )
        })}
      </div>

      {more && <button className="btn" disabled={loading} onClick={() => load(rows.length)}>{loading ? 'Loading…' : 'Show more'}</button>}
      {open != null && <Lightbox items={rows} index={open} onClose={() => setOpen(null)} onNav={nav} />}
      </div>}
      <Highlights slug={slug} title={cat.title} />
        </div>
      </div>
    </div>
  )
}
