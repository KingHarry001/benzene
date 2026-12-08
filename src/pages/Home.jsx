import { Link, useNavigate } from 'react-router-dom'
import { useContext, useEffect, useMemo, useState } from 'react'
import { fetchEntries, fetchCounts } from '../lib/data.js'
import { SiteCtx, useTitle } from '../lib/site.js'
import { CATEGORIES } from '../lib/categories.js'
import { RECORDS } from '../lib/records.js'
import EntryCard from '../components/EntryCard.jsx'
import TumbleWall from '../components/TumbleWall.jsx'
import HeroDrift from '../components/HeroDrift.jsx'
import YearsStage from '../components/YearsStage.jsx'
import Matric from '../components/Matric.jsx'
import SectionNav from '../components/SectionNav.jsx'
import { fetchAllHighlights } from '../lib/highlights.js'
import '../sections.css'

// the number on each record-board row: best score on record, or the record's own mark until entries exist
function statOf(c, rows, counts) {
  if (c.slug === 'cgpa-5') return '5.0'
  if (c.optionalScore) return counts[c.slug] > 0 ? String(counts[c.slug]) : RECORDS.find((r) => r.slug === c.slug).stat
  const top = rows?.[0]
  return top?.score != null ? String(top.score) : RECORDS.find((r) => r.slug === c.slug).stat
}

export default function Home() {
  const [rows, setRows] = useState({})
  const [counts, setCounts] = useState({})
  const [ready, setReady] = useState(false)
  const [hls, setHls] = useState([])
  const [hlAll, setHlAll] = useState([])
  useEffect(() => { fetchAllHighlights().then((a) => { setHlAll(a); setHls([...a].sort(() => Math.random() - 0.5).slice(0, 14)) }) }, [])
  const site = useContext(SiteCtx)
  const go = useNavigate()
  useTitle()
  const hero = useMemo(() => (site.heroes?.length ? site.heroes[Math.floor(Math.random() * site.heroes.length)] : null), [site.heroes])
  useEffect(() => {
    (async () => {
      const out = {}
      await Promise.all(CATEGORIES.map(async (c) => { out[c.slug] = await fetchEntries({ category: c.slug, kind: c.kind, limit: 8 }) }))
      setRows(out); setCounts(await fetchCounts()); setReady(true)
    })()
  }, [])
  return (
    <>
      <section id="top" data-sec className={`hero home ${hero ? 'has-img' : ''}`} style={hero ? { backgroundImage: `linear-gradient(rgba(var(--navy-rgb),.8),rgba(var(--navy-rgb),.94)),url(${hero})` } : undefined}>
        <HeroDrift />
        <div className="hero-in center">
          <p className="hero-sub">Book of Records</p>
          <h1>{site.tagline}</h1>
          <p className="hero-p">Six records. Every name on them was coached at {site.name}, Akoka, Yaba.</p>
          <div className="hero-act">
            {site.contact?.enrol && <a className="btn cta" href={site.contact.enrol} target="_blank" rel="noopener">Join {site.name}</a>}
            <Link className="btn ghost-w" to="/years">Browse by year</Link>
          </div>
          <Matric variant="hero" />
        </div>
      </section>

      <section id="records" data-sec className="pad recs">
        <div className="ysec-h"><h2>The records</h2></div>
        <ol className="rgrid">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link to={`/c/${c.slug}`} className="rtile">
                <b className="rstat">{statOf(c, rows[c.slug], counts)}</b>
                <i className="rgo" aria-hidden="true">→</i>
                <span className="rname">{c.title}<small>{c.unit}</small></span>
                <em>{counts[c.slug] > 0 ? `${counts[c.slug]} on record` : 'Open'}</em>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <div className="after-hero">
        <SectionNav items={[...CATEGORIES.map((c) => ({ id: `rec-${c.slug}`, label: c.nav })), { id: 'highlights', label: 'Highlights' }]}
          footer={site.contact?.enrol && <a className="sn-cta" href={site.contact.enrol} target="_blank" rel="noopener">Join {site.name}</a>} />
        <div className="after-main">
      <div className="pad shelves">
        {CATEGORIES.map((c) => (
          <section key={c.slug} id={`rec-${c.slug}`} data-sec className="shelf">
            <div className="ysec-h"><h2>{c.title}</h2><Link to={`/c/${c.slug}`}>See all</Link></div>
            {ready && !(rows[c.slug] || []).length && hlAll.some((h) => h.cat === c.slug) && <p className="shelf-note">Names are being added. Highlights for now.</p>}
            <div className="rail">
              {(rows[c.slug] || []).map((e, i) => (
                <EntryCard key={e.id} e={e} isScore rank={c.optionalScore || c.fixedScore ? 0 : i + 1} record={i === 0 && !c.optionalScore && !c.fixedScore} onClick={() => go(`/e/${encodeURIComponent(e.id)}`)} />
              ))}
              {ready && !(rows[c.slug] || []).length && hlAll.some((h) => h.cat === c.slug) && (
                <>
                  {hlAll.filter((h) => h.cat === c.slug).slice(0, 10).map((h) => <Link key={h.id} className="hl-chip" to={`/c/${c.slug}`}><img src={h.thumb_url} alt="" loading="lazy" /></Link>)}
                  <Link className="hl-more" to={`/c/${c.slug}`}>All highlights →</Link>
                </>
              )}
              {ready && !(rows[c.slug] || []).length && !hlAll.some((h) => h.cat === c.slug) && (
                <div className="rail-empty">
                  <strong>This record is waiting for its first name.</strong>
                  <span>{c.blurb}</span>
                  {site.contact?.enrol && <a href={site.contact.enrol} target="_blank" rel="noopener">Start your record at {site.name}</a>}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>

      {hls.length > 0 && (
        <section id="highlights" data-sec className="pad hl-home">
          <div className="ysec-h"><h2>Highlights</h2></div>
          <div className="rail">
            {hls.map((h) => <Link key={h.id} to={`/c/${h.cat}`}><img src={h.thumb_url} alt="" loading="lazy" /></Link>)}
          </div>
        </section>
      )}

        </div>
      </div>

      <section id="years" className="yrpage yr-home">
        <YearsStage as="h2" title="Browse by year" lede="Every class of record holders, year by year." hideEmpty />
      </section>
      <TumbleWall total={Object.values(counts).reduce((a, b) => a + b, 0)} />
    </>
  )
}
