// highlights.json is written at build time from photos/<category>/highlights/
let cache
async function load() {
  if (!cache) {
    try { const r = await fetch('/highlights.json'); cache = r.ok ? await r.json() : {} } catch { cache = {} }
  }
  return cache
}
export async function fetchHighlights(slug) {
  const c = await load()
  return Array.isArray(c[slug]) ? c[slug] : []
}
export async function fetchAllHighlights() {   // every highlight, each tagged with its category
  const c = await load()
  return Object.entries(c).flatMap(([cat, list]) => (Array.isArray(list) ? list.map((h) => ({ ...h, cat })) : []))
}
