// Motion layer: scroll-reveals with stagger, count-up numbers, header shrink + scroll progress bar,
// and the cursor spotlight on home tiles. It works from the outside (it tags elements by selector),
// so pages need no changes. Everything waits for the loader to lift (see startMotion in splash.js),
// and is skipped completely for visitors who prefer reduced motion.

const REVEAL = '.card:not(.sk), .tile, .yrcard, .yrchips a, .ysec-h, .page-h, .lede, .yr, .filters, .tabs, .intro > *, .sec-h, .entry > *, .back, .empty, .yrnav, .foot > div'
const COUNT = '.plaque-n, .big, .score'

let go = false, io, ioCount
let pending = [], pendingCount = []

// Called when the splash lifts (or straight away when there is none)
export function startMotion() {
  if (go) return
  go = true
  document.documentElement.classList.add('motion-go')
  pending.forEach((el) => io?.observe(el)); pending = []
  pendingCount.forEach((el) => ioCount?.observe(el)); pendingCount = []
}

function countUp(el) {
  const { n, v, d, raw } = el._cu
  const t0 = performance.now(), dur = 1100
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3)
    n.nodeValue = k < 1 ? (v * e).toFixed(d) : raw
    if (k < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

export function initMotion() {
  const root = document.documentElement
  setTimeout(startMotion, 10000)                                   // safety net: never leave things hidden
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { startMotion(); return }
  root.classList.add('rv-on')

  io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((e, i) => {
        e.target.style.setProperty('--rvd', Math.min(i, 8) * 70 + 'ms')   // stagger within a batch
        e.target.setAttribute('data-in', '')
        io.unobserve(e.target)
      })
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' })

  ioCount = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { ioCount.unobserve(e.target); countUp(e.target) }
  }), { threshold: 0.4 })

  const prep = (el) => {
    const n = el.firstChild
    if (!n || n.nodeType !== 3) return
    const raw = n.nodeValue.trim(), v = parseFloat(raw)
    if (!Number.isFinite(v)) return
    el._cu = { n, v, raw, d: (raw.split('.')[1] || '').length }
    n.nodeValue = (0).toFixed(el._cu.d)
  }
  const scan = (host) => {
    host.querySelectorAll(REVEAL).forEach((el) => {
      if (el.hasAttribute('data-rv')) return
      el.setAttribute('data-rv', '')
      go ? io.observe(el) : pending.push(el)
    })
    host.querySelectorAll(COUNT).forEach((el) => {
      if ('_cu' in el || el._seen) return
      el._seen = true; prep(el)
      if (!el._cu) return
      go ? ioCount.observe(el) : pendingCount.push(el)
    })
  }
  const host = document.getElementById('root')
  // a MutationObserver runs before the browser paints, so tagged elements never flash
  new MutationObserver(() => scan(host)).observe(host, { childList: true, subtree: true })
  scan(host)

  // header shrink + scroll progress bar
  const bar = document.createElement('div')
  bar.id = 'progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar)
  let tick = false, scrolled = false
  const onScroll = () => {
    if (tick) return
    tick = true
    requestAnimationFrame(() => {
      tick = false
      const y = window.scrollY
      if (!scrolled && y > 24) scrolled = true
      else if (scrolled && y < 8) scrolled = false
      root.classList.toggle('scrolled', scrolled)
      const h = root.scrollHeight - innerHeight
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`
    })
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll()

  // cursor spotlight on the home tiles (mouse only)
  if (matchMedia('(hover:hover)').matches) {
    document.addEventListener('pointermove', (e) => {
      const t = e.target.closest?.('.tile')
      if (!t) return
      const r = t.getBoundingClientRect()
      t.style.setProperty('--mx', e.clientX - r.left + 'px'); t.style.setProperty('--my', e.clientY - r.top + 'px')
    }, { passive: true })
  }
}
