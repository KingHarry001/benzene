import { createContext, useContext, useEffect } from 'react'

export const DEFAULTS = {
  name: 'Benzene Tutorials', tagline: 'Where scholars are made.',
  colors: { primary: '#0b2b3a', accent: '#2ec4b6' }, logo: null, heroes: [], contact: {},
}
export const SiteCtx = createContext(DEFAULTS)

export async function loadSite() {
  try {
    const r = await fetch('/site.json')
    if (r.ok) return { ...DEFAULTS, ...(await r.json()) }
  } catch {}
  return DEFAULTS
}

const rgb = (h) => {
  h = h.replace('#', '')
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
const hex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)

// One primary + one accent colour from site.json drive the whole look
export function applyTheme(site) {
  try {
    const p = rgb(site.colors.primary), a = rgb(site.colors.accent)
    const W = [255, 255, 255], K = [0, 0, 0]
    const s = document.documentElement.style
    s.setProperty('--navy', hex(p)); s.setProperty('--ink', hex(mix(p, K, 0.1)))
    s.setProperty('--navy2', hex(mix(p, W, 0.1))); s.setProperty('--navy-rgb', p.map(Math.round).join(','))
    s.setProperty('--accent', hex(a)); s.setProperty('--accent-l', hex(mix(a, W, 0.3))); s.setProperty('--accent-d', hex(mix(a, K, 0.42)))
    const lum = (0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2]) / 255
    s.setProperty('--on-accent', lum > 0.5 ? '#1b1400' : '#ffffff')
    s.setProperty('--paper', hex(mix(p, W, 0.94)))
  } catch {}
}

// Every student has a real page with its own preview, so that is the link we share
export function shareUrl(e) {
  return `${window.location.origin}/e/${encodeURIComponent(e.id)}`
}

// Keeps the browser tab title in step with the page
export function useTitle(t) {
  const site = useContext(SiteCtx)
  useEffect(() => {
    document.title = t ? `${t} | ${site.name} Hall of Fame` : `${site.name} Hall of Fame & Book of Records`
  }, [t, site.name])
}
