import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// "On this page" menu. Inside <div className="after-hero"> it is a sticky sidebar on wide screens and a sticky chip bar on phones.
// item: { id, label, always?, ensure? }. `always` keeps an item listed before its section exists (a page that is not loaded yet);
// `ensure` is awaited on click to bring that section into the page first. `footer` is shown at the bottom of the sidebar.
export default function SectionNav({ items, footer }) {
  const [live, setLive] = useState([])
  const [active, setActive] = useState('')
  const nav = useRef(null)
  const key = items.map((i) => i.id).join()

  useLayoutEffect(() => {
    let found = [], raf = 0
    const el = (i) => document.getElementById(i.id)
    const spy = () => {
      raf = 0
      const here = found.filter((i) => el(i))
      if (!here.length) return
      const line = window.innerHeight * 0.3
      let cur = ''
      for (const i of here) if (el(i).getBoundingClientRect().top <= line) cur = i.id
      if (!cur && el(here[0]).getBoundingClientRect().top < window.innerHeight) cur = here[0].id
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = here[here.length - 1].id
      setActive(cur)
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(spy) }
    // sections such as Highlights appear once their data arrives, so rescan whenever the page changes
    const scan = () => {
      found = items.filter((i) => i.always || el(i))
      setLive((prev) => (prev.length === found.length && prev.every((p, n) => p.id === found[n].id) ? prev : found))
      queue()
    }
    scan()
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(scan) })
    mo.observe(document.body, { childList: true, subtree: true })
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => { mo.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue) }
  }, [key])

  // keep the current entry in view inside the chip bar / a long sidebar
  useEffect(() => {
    const n = nav.current, a = n?.querySelector('a.on')
    if (!n || !a) return
    if (n.scrollWidth > n.clientWidth) n.scrollTo({ left: a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' })
    else if (n.scrollHeight > n.clientHeight) n.scrollTo({ top: a.offsetTop - (n.clientHeight - a.offsetHeight) / 2, behavior: 'smooth' })
  }, [active])

  if (live.length < 2) return null
  const smooth = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')
  const jump = async (i) => {
    setActive(i.id)
    let t = document.getElementById(i.id)
    const cur = items.find((x) => x.id === i.id)
    if (!t && cur?.ensure) {
      await cur.ensure()
      for (let n = 0; n < 60 && !t; n++) { await new Promise(requestAnimationFrame); t = document.getElementById(i.id) }
    }
    t?.scrollIntoView({ behavior: smooth(), block: 'start' })
  }
  const idx = Math.max(0, live.findIndex((i) => i.id === active))
  return (
    <nav ref={nav} className={`secnav ${live.length > 7 ? 'dense' : ''}`} aria-label="On this page">
      <p className="sn-h">On this page</p>
      <div className="sn-list" style={{ '--n': live.length, '--a': idx }}>
        {live.map((i) => (
          <a key={i.id} href={`#${i.id}`} className={active === i.id ? 'on' : ''} aria-current={active === i.id ? 'location' : undefined}
            onClick={(e) => { e.preventDefault(); jump(i) }}>
            <i /><span>{i.label}</span>
          </a>
        ))}
      </div>
      <div className="sn-foot">
        {footer}
        <button type="button" className="sn-top" onClick={() => window.scrollTo({ top: 0, behavior: smooth() })}>↑ Back to top</button>
      </div>
    </nav>
  )
}
