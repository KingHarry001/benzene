// Reads photos/ + site.json, compresses everything, writes public/images/*, public/entries.json,
// public/site.json and one small share page per student (so WhatsApp shows a nice preview).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const SRC = 'photos', OUT = 'public'
const FULL_PX = 1600, THUMB_PX = 500, HERO_PX = 1800
const EXT = /\.(jpe?g|png|webp|avif|tiff?)$/i
const FIXED = { sat: 'sat', jupeb: 'jupeb', 'utme-300': 'utme', 'cgpa-5': 'cgpa', 'first-class': 'cgpa' }   // each folder holds one kind of score
const SCORE_CATS = ['sat', 'jupeb', 'utme-300', 'cgpa-5', 'first-class', 'awards']
const PHOTO_CATS = []

const clean = (s) => (s || '').replace(/_/g, ' ').trim()
const safe = (s) => s.replace(/[^A-Za-z0-9._-]+/g, '-')
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const list = (d) => (fs.existsSync(d) ? fs.readdirSync(d).sort() : [])
const walk = (d) => list(d).flatMap((f) => {
  const p = path.join(d, f)
  return fs.statSync(p).isDirectory() ? walk(p) : [p]
})
const mb = (n) => (n / 1048576).toFixed(1) + ' MB'

async function brandImages(logoFile, site) {
  const P = site.colors?.primary || '#0b2b3a', A = site.colors?.accent || '#2ec4b6'
  const clear = { r: 0, g: 0, b: 0, alpha: 0 }
  const mark = async (size) => logoFile
    ? sharp(logoFile, { density: 300 }).resize(size, size, { fit: 'contain', background: clear }).png().toBuffer()
    : sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${P}"/><text x="50%" y="68%" font-size="${size * 0.6}" font-family="Georgia,serif" text-anchor="middle" fill="${A}">${esc((site.name || 'B')[0])}</text></svg>`)).png().toBuffer()
  const put = async (name, size, bg) => {
    const base = sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    await base.composite([{ input: await mark(Math.round(size * 0.84)), gravity: 'center' }]).png().toFile(path.join(OUT, name))
  }
  await put('favicon-32.png', 32, clear)
  await put('apple-touch-icon.png', 180, { r: 255, g: 255, b: 255, alpha: 1 })
  await put('icon-192.png', 192, { r: 255, g: 255, b: 255, alpha: 1 })
  await put('icon-512.png', 512, { r: 255, g: 255, b: 255, alpha: 1 })
  // 1200x630 link-preview image
  const W = 1200, H = 630
  const x = 470
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${P}"/><rect y="${H - 14}" width="${W}" height="14" fill="${A}"/>
<text x="${x}" y="270" font-family="Georgia,serif" font-size="68" fill="#ffffff">${esc(site.name)}</text>
<text x="${x}" y="350" font-family="Georgia,serif" font-size="46" fill="${A}">Hall of Fame</text>
<text x="${x}" y="400" font-family="Georgia,serif" font-size="46" fill="${A}">&amp; Book of Records</text>
<text x="${x}" y="480" font-family="Arial,sans-serif" font-size="28" fill="#ffffff" fill-opacity="0.8">SAT, JUPEB, UTME and CGPA record holders</text></svg>`
  await sharp(Buffer.from(svg)).composite([
    { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><rect width="320" height="320" rx="24" fill="#ffffff"/></svg>`), left: 90, top: 155 },
    { input: await mark(280), left: 110, top: 175 },
  ]).png().toFile(path.join(OUT, 'og-default.png'))
  fs.writeFileSync(path.join(OUT, 'site.webmanifest'), JSON.stringify({
    name: `${site.name} Hall of Fame & Book of Records`, short_name: `${site.name} Hall of Fame`,
    start_url: '/', display: 'standalone', theme_color: P, background_color: '#ffffff',
    icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
  }))
}

export async function run() {
  const entries = [], warn = [], keep = new Set()
  let before = 0, after = 0

  async function convert(srcFile, rel, cropFaces) {
    const full = path.join(OUT, 'images/full', rel)
    const thumb = path.join(OUT, 'images/thumb', rel)
    keep.add(path.resolve(full)); keep.add(path.resolve(thumb))
    fs.mkdirSync(path.dirname(full), { recursive: true })
    fs.mkdirSync(path.dirname(thumb), { recursive: true })
    const st = fs.statSync(srcFile)
    before += st.size
    if (!fs.existsSync(full) || fs.statSync(full).mtimeMs < st.mtimeMs) {
      await sharp(srcFile).rotate().resize(FULL_PX, FULL_PX, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80, mozjpeg: true }).toFile(full)
    }
    if (!fs.existsSync(thumb) || fs.statSync(thumb).mtimeMs < st.mtimeMs) {
      const img = sharp(srcFile).rotate()
      // portraits: smart crop to 4:5 around the most prominent part of the photo (usually the face)
      if (cropFaces) img.resize(THUMB_PX, Math.round(THUMB_PX * 1.25), { fit: 'cover', position: sharp.strategy.attention })
      else img.resize(THUMB_PX, THUMB_PX, { fit: 'inside', withoutEnlargement: true })
      await img.jpeg({ quality: 75, mozjpeg: true }).toFile(thumb)
    }
    after += fs.statSync(full).size
    return { image_url: '/images/full/' + rel, thumb_url: '/images/thumb/' + rel }
  }

  async function handle(cat, file, scoreType) {
    const base = path.basename(file, path.extname(file))
    const parts = base.replace(/~\d+$/, '').split('__').map(clean)   // a trailing ~2, ~3 only tells apart photos that share a name
    const rel = safe(`${cat}/${scoreType && !FIXED[cat] ? scoreType + '-' : ''}${base}`) + '.jpg'
    const e = { id: rel.replace(/\.jpg$/, ''), category: cat, name: null, score: null, score_type: null, school: null, year: null, caption: null, story: null }
    const isScore = SCORE_CATS.includes(cat)
    if (cat === 'awards') {
      const [name, award, year, school] = parts            // Name__Award__year[__school]
      if (!name || !award) warn.push(`${file}: expected Name__Award__year (e.g. Ada_Obi__National_Business_Pitch_Winner__2026__UNILAG.jpg)`)
      e.name = name || null; e.caption = award || null; e.year = Number(year) || null; e.school = school || null
    } else if (isScore) {
      let [name, score, year, school] = parts            // Name__score__year[__school]
      let n = Number(String(score).replace(',', '.'))
      if (cat === 'first-class' && !(n > 0 && n <= 5)) { school = year; year = score; n = NaN }   // first class: Name__year[__school] (CGPA optional)
      const needScore = cat !== 'first-class'
      if (!name || (needScore && Number.isNaN(n))) warn.push(`${file}: expected ${needScore ? 'Name__score__year' : 'Name__year or Name__CGPA__year'} (e.g. ${needScore ? 'Ada_Obi__312__2024.jpg' : 'Ada_Obi__4.85__2024__UNILAG.jpg'})`)
      if (cat === 'cgpa-5' && n !== 5) warn.push(`${file}: the 100 Level 5.0 CGPA record expects a score of 5.0`)
      if (cat === 'jupeb' && n > 16) warn.push(`${file}: JUPEB points cannot be more than 16`)
      if (cat === 'sat' && (n > 1600 || n < 400)) warn.push(`${file}: SAT scores run from 400 to 1600`)
      e.name = name || null; e.score = Number.isNaN(n) ? null : n
      e.year = Number(year) || null; e.school = school || null; e.score_type = scoreType
    } else {
      const [school, year, caption] = parts                 // School__year[__caption]
      if (!school) warn.push(`${file}: expected School__year (e.g. UNILAG__2024.jpg)`)
      e.school = school || null; e.year = Number(year) || null; e.caption = caption || null
    }
    const txt = path.join(path.dirname(file), base + '.txt')  // optional story
    if (fs.existsSync(txt)) e.story = fs.readFileSync(txt, 'utf8').trim().slice(0, 700) || null
    Object.assign(e, await convert(file, rel, isScore))
    entries.push(e)
  }

  for (const cat of [...SCORE_CATS, ...PHOTO_CATS]) {
    const dir = path.join(SRC, cat)
    for (const f of list(dir)) if (EXT.test(f)) await handle(cat, path.join(dir, f), FIXED[cat])
  }

  // ---- highlights: photos/<category>/highlights/*.jpg (no names needed) ----
  const highlights = {}
  for (const cat of [...SCORE_CATS, ...PHOTO_CATS]) {
    const dir = path.join(SRC, cat, 'highlights')
    for (const f of list(dir)) {
      if (!EXT.test(f)) continue
      const base = path.basename(f, path.extname(f))
      const rel = safe(`${cat}/highlights/${base}`) + '.jpg'
      const caption = /^(h|highlight)[-_ ]?\d+$/i.test(base) ? null : clean(base.replace(/~\d+$/, ''))   // name a file to give it a caption
      const c = await convert(path.join(dir, f), rel, false)
      ;(highlights[cat] ||= []).push({ id: rel.replace(/\.jpg$/, ''), caption, ...c })
    }
  }

  // ---- site settings, logo, hero photos ----
  let site = { name: 'Benzene Tutorials', tagline: 'Where scholars are made.', siteUrl: '', colors: { primary: '#0b2b3a', accent: '#2ec4b6' } }
  try { if (fs.existsSync('site.json')) site = { ...site, ...JSON.parse(fs.readFileSync('site.json', 'utf8')) } }
  catch { warn.push('site.json: could not be read (check commas and quotes)') }

  fs.mkdirSync(OUT, { recursive: true })
  for (const f of list(OUT)) if (/^logo\./.test(f)) fs.rmSync(path.join(OUT, f))
  const logoSrc = list(SRC).find((f) => /^logo\.(png|jpe?g|svg|webp)$/i.test(f))
  let logoFile = logoSrc ? path.join(SRC, logoSrc) : null
  if (!logoFile && site.logoUrl) {
    // download the official logo once; keep a cached copy for offline builds
    fs.mkdirSync('.cache', { recursive: true })
    try {
      const r = await fetch(site.logoUrl)
      if (!r.ok) throw new Error('HTTP ' + r.status)
      const ext = (r.headers.get('content-type') || '').includes('svg') ? '.svg' : (r.headers.get('content-type') || '').includes('jpeg') ? '.jpg' : '.png'
      for (const f of list('.cache')) if (/^logo\./.test(f)) fs.rmSync(path.join('.cache', f))
      fs.writeFileSync(path.join('.cache', 'logo' + ext), Buffer.from(await r.arrayBuffer()))
    } catch (err) {
      warn.push(`Could not download the logo from ${site.logoUrl} (${err.message}). Using a saved copy if there is one. You can also put logo.png in photos/.`)
    }
    const cached = list('.cache').find((f) => /^logo\./.test(f))
    if (cached) logoFile = path.join('.cache', cached)
  }
  let logo = null
  if (logoFile) { logo = '/logo' + path.extname(logoFile).toLowerCase(); fs.copyFileSync(logoFile, path.join(OUT, logo.slice(1))) }
  try { await brandImages(logoFile, site) } catch (err) { warn.push('Could not make icons / share image: ' + err.message) }

  const heroes = []
  for (const f of list(path.join(SRC, 'hero'))) {
    if (!EXT.test(f)) continue
    const rel = 'hero/' + safe(path.basename(f, path.extname(f))) + '.jpg'
    const out = path.join(OUT, 'images', rel)
    keep.add(path.resolve(out))
    fs.mkdirSync(path.dirname(out), { recursive: true })
    const src = path.join(SRC, 'hero', f)
    if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(src).mtimeMs)
      await sharp(src).rotate().resize(HERO_PX, HERO_PX, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 72, mozjpeg: true }).toFile(out)
    heroes.push('/images/' + rel)
  }

  // ---- hosting helpers (Netlify + Cloudflare Pages) ----
  fs.rmSync(path.join(OUT, 's'), { recursive: true, force: true })
  fs.writeFileSync(path.join(OUT, '_redirects'), '/*  /index.html  200\n')
  fs.writeFileSync(path.join(OUT, '_headers'), '/images/*\n  Cache-Control: public, max-age=604800\n')

  // ---- remove outputs for photos that were deleted ----
  for (const f of walk(path.join(OUT, 'images'))) if (!keep.has(path.resolve(f))) fs.rmSync(f)

  fs.writeFileSync(path.join(OUT, 'entries.json'), JSON.stringify(entries))
  fs.writeFileSync(path.join(OUT, 'highlights.json'), JSON.stringify(highlights))
  fs.writeFileSync(path.join(OUT, 'site.json'), JSON.stringify({ ...site, logo, heroes }))

  console.log(`\n${entries.length} photos processed (+ ${Object.values(highlights).flat().length} highlights). ${mb(before)} → ${mb(after)} (full size).${heroes.length ? ` ${heroes.length} hero photo(s).` : ''}${logo ? ' Logo found.' : ''}`)
  if (!site.siteUrl) console.log('Tip: once you know your site address, put it in site.json as "siteUrl" and build again. Google and WhatsApp need it for sitemap, canonical links and previews.')
  if (warn.length) console.log('\nCheck these:\n - ' + warn.join('\n - '))
  return { count: entries.length, warn }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await run()
