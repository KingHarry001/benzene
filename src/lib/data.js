import { supabase } from './supabase.js'

let cache
async function staticAll() {
  if (!cache) {
    try {
      const r = await fetch('/entries.json')
      cache = r.ok ? await r.json() : []
    } catch { cache = [] }
  }
  return cache
}

// photos named Jupeb_Scholar_N: the batch whose names aren't known yet. They lead the JUPEB record, named holders follow.
export const isUnnamed = (e) => /^jupeb scholars? \d+$/i.test((e?.name || '').trim())
const unnamedFirst = (a, b) => isUnnamed(b) - isUnnamed(a)
const byScore = (a, b) => (b.score ?? -1) - (a.score ?? -1)
const byYear = (a, b) => (b.year ?? 0) - (a.year ?? 0)

export async function fetchEntries({ category, kind, year, school, type, q, from = 0, limit = 60 }) {
  if (!supabase) {
    let rows = (await staticAll()).filter((e) => e.category === category)
    if (year) rows = rows.filter((e) => String(e.year) === String(year))
    if (school) rows = rows.filter((e) => e.school === school)
    if (type) rows = rows.filter((e) => e.score_type === type)
    if (q) rows = rows.filter((e) => (e.name || '').toLowerCase().includes(q.toLowerCase()))
    rows = [...rows].sort(kind === 'score' ? byScore : byYear)
    if (category === 'jupeb') rows = rows.sort((a, b) => unnamedFirst(a, b) || ((parseInt((a.name || '').replace(/\D+/g, '')) || 0) - (parseInt((b.name || '').replace(/\D+/g, '')) || 0)) * (isUnnamed(a) && isUnnamed(b) ? 1 : 0))
    return rows.slice(from, from + limit)
  }
  let query = supabase.from('entries').select('*').eq('category', category)
  if (year) query = query.eq('year', year)
  if (school) query = query.eq('school', school)
  if (type) query = query.eq('score_type', type)
  if (q) query = query.ilike('name', `%${q}%`)
  query = kind === 'score'
    ? query.order('score', { ascending: false, nullsFirst: false })
    : query.order('year', { ascending: false }).order('created_at', { ascending: false })
  const { data } = await query.range(from, from + limit - 1)
  return data || []
}

export async function fetchFacets(category) {
  let data
  if (!supabase) data = (await staticAll()).filter((e) => e.category === category)
  else data = (await supabase.from('entries').select('year,school').eq('category', category)).data || []
  return {
    years: [...new Set(data.map((d) => d.year).filter(Boolean))].sort((a, b) => b - a),
    schools: [...new Set(data.map((d) => d.school).filter(Boolean))].sort(),
  }
}

export async function fetchTopUtme() {
  const rows = await fetchEntries({ category: 'utme-300', kind: 'score', limit: 1 })
  return rows[0]
}

export async function fetchCounts() {
  const rows = !supabase
    ? await staticAll()
    : (await supabase.from('entries').select('category').limit(5000)).data || []
  const c = {}
  rows.forEach((r) => { c[r.category] = (c[r.category] || 0) + 1 })
  return c
}

export async function fetchEntry(id) {
  if (!supabase) return (await staticAll()).find((e) => e.id === id) || null
  const { data } = await supabase.from('entries').select('*').eq('id', id).maybeSingle()
  return data
}

export async function fetchYears() {
  const rows = !supabase
    ? await staticAll()
    : (await supabase.from('entries').select('year').limit(5000)).data || []
  const c = {}
  rows.forEach((r) => { if (r.year) c[r.year] = (c[r.year] || 0) + 1 })
  return Object.entries(c).map(([year, count]) => ({ year: Number(year), count })).sort((a, b) => b.year - a.year)
}
