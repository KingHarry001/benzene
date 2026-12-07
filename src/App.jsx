import { useEffect, useState } from 'react'
import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Category from './pages/Category.jsx'
import Admin from './pages/Admin.jsx'
import { RECORDS } from './lib/records.js'
import Entry from './pages/Entry.jsx'
import Years from './pages/Years.jsx'
import Year from './pages/Year.jsx'
import { supabase } from './lib/supabase.js'
import { fetchCounts } from './lib/data.js'
import { hideSplash } from './lib/splash.js'
import { SiteCtx, DEFAULTS, loadSite, applyTheme } from './lib/site.js'
import harrison from './assets/harrison.jpg'
import './menu.css'

// moving band of the five records, shown under the header on the home page
function RecordsRibbon() {
  const items = [...RECORDS, ...RECORDS]
  return (
    <div className="ribbon" role="navigation" aria-label="Benzene records">
      <div className="ribbon-track">
        {items.map((r, i) => {
          const dup = i >= RECORDS.length
          return (
            <Link key={i} to={`/c/${r.slug}`} className="ribbon-i" tabIndex={dup ? -1 : undefined} aria-hidden={dup || undefined}>
              <b>{r.stat}</b><span>{r.title}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export default function App() {
  const [open, setOpen] = useState(false)
  const [site, setSite] = useState(DEFAULTS)
  // the splash lifts once the site settings and the entries list are in, so the home page appears already filled
  useEffect(() => {
    Promise.allSettled([loadSite().then((s) => { setSite(s); applyTheme(s) }), fetchCounts()]).then(hideSplash)
  }, [])
  const loc = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [loc.pathname])
  useEffect(() => {   // mobile menu: lock the page behind it, Esc or a wider screen closes it
    if (!open) return
    const k = (e) => { if (e.key === 'Escape') setOpen(false) }
    const r = () => { if (window.innerWidth > 1000) setOpen(false) }
    window.addEventListener('keydown', k); window.addEventListener('resize', r)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('resize', r); document.body.style.overflow = '' }
  }, [open])
  return (
    <SiteCtx.Provider value={site}>
      <header className="bar">
        <Link to="/" className="brand" aria-label={`${site.name} Hall of Fame`}>
          {site.logo ? <img src={site.logo} alt="" className="logo" /> : <b className="brand-name">{site.name}</b>}
          <span className="brand-tag">Hall of Fame</span>
        </Link>
        <button className="burger" aria-expanded={open} aria-controls="mobile-menu" aria-label="Menu" onClick={() => setOpen(!open)}>
          <i /><i /><i />
        </button>
        <nav id="main-nav" aria-label="Main">
          {RECORDS.map((r) => (
            <NavLink key={r.slug} to={`/c/${r.slug}`}>{r.nav}</NavLink>
          ))}
          <NavLink to="/years">By year</NavLink>
          {site.contact?.enrol && <a className="nav-cta" href={site.contact.enrol} target="_blank" rel="noopener">Enrol now</a>}
        </nav>
      </header>
      <div id="mobile-menu" className={`mmenu ${open ? 'open' : ''}`}>
        <nav className="mm-panel" aria-label="Main">
          <p className="mm-k">Book of Records</p>
          <ul className="mm-list">
            {RECORDS.map((r, i) => (
              <li key={r.slug} style={{ '--i': i }}>
                <NavLink to={`/c/${r.slug}`}><b>{r.stat}</b><span>{r.title}<small>{r.unit}</small></span><i aria-hidden="true">→</i></NavLink>
              </li>
            ))}
          </ul>
          <div className="mm-foot" style={{ '--i': RECORDS.length }}>
            <NavLink className="mm-year" to="/years">Browse by year <i aria-hidden="true">→</i></NavLink>
            {site.contact?.enrol && <a className="mm-cta" href={site.contact.enrol} target="_blank" rel="noopener">Enrol now</a>}
          </div>
        </nav>
      </div>
      <main key={loc.pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/c/:slug" element={<Category />} />
          <Route path="/years" element={<Years />} />
          <Route path="/year/:year" element={<Year />} />
          <Route path="/e/:id" element={<Entry />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
      <footer className="foot">
        <div>
          <strong>{site.name}</strong>
          {site.slogan && <span>{site.slogan}</span>}
          {site.contact?.address && <span>{site.contact.address}</span>}
          <span>
            {site.contact?.phone && <a href={`tel:+234${site.contact.phone.replace(/^0/, '')}`}>{site.contact.phone}</a>}
            {site.contact?.email && <> · <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></>}
          </span>
        </div>
        <div className="foot-records">
          {RECORDS.map((r) => <Link key={r.slug} to={`/c/${r.slug}`}>{r.title}</Link>)}
        </div>
        <div className="foot-links">
          {site.contact?.website && <a href={site.contact.website} target="_blank" rel="noopener">Main website</a>}
          {site.contact?.enrol && <a href={site.contact.enrol} target="_blank" rel="noopener">Enrol</a>}
          {site.contact?.whatsapp && <a href={site.contact.whatsapp} target="_blank" rel="noopener">WhatsApp</a>}
          {site.contact?.instagram && <a href={site.contact.instagram} target="_blank" rel="noopener">Instagram</a>}
          {site.contact?.tiktok && <a href={site.contact.tiktok} target="_blank" rel="noopener">TikTok</a>}
          {site.contact?.twitter && <a href={site.contact.twitter} target="_blank" rel="noopener">X (Twitter)</a>}
          {supabase && <Link to="/admin">Admin</Link>}
        </div>
        <a className="foot-dev" href="https://www.harrisonking.com.ng" target="_blank" rel="noopener">
          <img src={harrison} alt="" width="44" height="44" />
          <span>Developed by <b>Harrison King</b></span>
        </a>
      </footer>
    </SiteCtx.Provider>
  )
}
