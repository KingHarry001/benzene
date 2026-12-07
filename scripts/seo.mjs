// Runs after `vite build`. Writes a real HTML page for every route (with its own title, description,
// social preview, structured data and readable content) plus sitemap.xml and robots.txt.
import fs from 'node:fs'
import path from 'node:path'
import { CATEGORIES, typeLabel, scoreText } from '../src/lib/categories.js'

const DIST = 'dist'
const site = JSON.parse(fs.readFileSync('public/site.json', 'utf8'))
const entries = JSON.parse(fs.readFileSync('public/entries.json', 'utf8'))
const tpl = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
const base = String(site.siteUrl || '').replace(/\/$/, '')
const c = site.contact || {}
const indexEntries = site.indexEntryPages !== false
const abs = (p) => (base && p?.startsWith('/') ? base + p : p)
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`
const tel = (p) => (p ? '+234' + String(p).replace(/^0/, '').replace(/\s/g, '') : undefined)
const SHORT = {}
const NAME = site.name || 'Benzene Tutorials'
const HOF = `${NAME} Hall of Fame`
const DEFAULT_IMG = '/og-default.png'

const org = {
  '@context': 'https://schema.org', '@type': 'EducationalOrganization', description: 'Center for intensive and result-oriented coaching for JAMB UTME, JUPEB, SAT and study-abroad scholarships in Lagos.',
  name: NAME, alternateName: 'Benjamin-Benzene Enterprises', url: c.website || base || undefined,
  logo: site.logo ? abs(site.logo) : undefined, telephone: tel(c.phone), email: c.email,
  address: { '@type': 'PostalAddress', streetAddress: '15, 16, 25 Unilag Road, Abule Oja bus stop, Akoka', addressLocality: 'Yaba', addressRegion: 'Lagos', addressCountry: 'NG' },
  sameAs: [c.website, c.instagram, c.tiktok, c.twitter].filter(Boolean),
}
const crumbs = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })),
})

const link = (p, t) => `<a href="${esc(p)}">${esc(t)}</a>`
const navHtml = `<nav>${[['/', 'Home'], ...CATEGORIES.map((x) => [`/c/${x.slug}`, x.title]), ['/years', 'By year']].map(([p, t]) => link(p, t)).join(' ')}</nav>`
const entryLabel = (e) => (e.name ? `${e.name}${e.score != null ? ` – ${scoreText(e)}` : ''}` : `${e.school || ''} ${SHORT[e.category] || ''}`.trim())
const entryLi = (e) => `<li><a href="/e/${esc(e.id)}"><img src="${esc(e.thumb_url)}" alt="${esc(entryLabel(e))}" width="250" loading="lazy"> ${esc(entryLabel(e))}${e.year ? ` (${e.year})` : ''}${e.school && e.name ? `, ${esc(e.school)}` : ''}</a></li>`

const pages = []
const sortScore = (a, b) => (b.score ?? -1) - (a.score ?? -1)

// ---- home
pages.push({
  path: '/', type: 'website',
  title: `${NAME} Hall of Fame & Book of Records | SAT, JUPEB, UTME 300+ & First Class Scholars, Lagos`,
  desc: `${NAME}, Akoka, Yaba, Lagos: the Hall of Fame and Book of Records. The record holders: SAT record, JUPEB record (16 points), UTME 300+ scholars, 100 level 5.0 CGPA and 1st class scholars.`,
  ld: [org, { '@context': 'https://schema.org', '@type': 'WebSite', name: `${NAME} Hall of Fame & Book of Records`, url: base || undefined }],
  body: `<h1>${esc(site.tagline || HOF)}</h1><p>${esc(NAME)}, 15, 16, 25 Unilag Road, Abule Oja bus stop, Akoka, Yaba, Lagos. The Hall of Fame and Book of Records: SAT record, JUPEB record (16 points), UTME 300+ scholars, 100 level 5.0 CGPA and 1st class scholars.</p><ul>${CATEGORIES.map((x) => `<li>${link(`/c/${x.slug}`, x.title)}: ${esc(x.blurb)}</li>`).join('')}</ul>`,
})

// ---- categories
for (const cat of CATEGORIES) {
  const rows = entries.filter((e) => e.category === cat.slug)
  if (cat.kind === 'score') rows.sort(sortScore); else rows.sort((a, b) => (b.year || 0) - (a.year || 0))
  pages.push({
    path: `/c/${cat.slug}`, type: 'website',
    title: `${cat.title} | ${HOF}`,
    desc: `${cat.blurb} ${rows.length ? `${rows.length} ${rows.length === 1 ? 'entry' : 'entries'} recorded. ` : ''}${NAME}, Akoka, Yaba, Lagos.`,
    image: rows[0]?.image_url,
    ld: [crumbs([['Home', '/'], [cat.title, `/c/${cat.slug}`]]), {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: cat.title, description: cat.blurb, url: abs(`/c/${cat.slug}`),
      mainEntity: { '@type': 'ItemList', itemListElement: rows.slice(0, 20).map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/e/${e.id}`), name: entryLabel(e) })) },
    }],
    body: `<h1>${esc(cat.title)}</h1><p>${esc(cat.blurb)}</p><ul>${rows.map(entryLi).join('')}</ul>`,
  })
}

// ---- years
const years = [...new Set(entries.map((e) => e.year).filter(Boolean))].sort((a, b) => b - a)
pages.push({
  path: '/years', type: 'website', title: `Browse by Year | ${HOF}`,
  desc: `See the record holders of ${NAME} for each year.`,
  ld: [crumbs([['Home', '/'], ['By year', '/years']])],
  body: `<h1>Browse by year</h1><ul>${years.map((y) => `<li>${link(`/year/${y}`, `Class of ${y}`)}</li>`).join('')}</ul>`,
})
for (const y of years) {
  const rows = entries.filter((e) => e.year === y)
  const top = rows.filter((e) => e.score != null && e.score_type === 'utme').sort(sortScore)[0]
  pages.push({
    path: `/year/${y}`, type: 'website', title: `Class of ${y} | ${HOF}`,
    desc: `${NAME} in ${y}: ${top ? `highest JAMB score ${top.score}${top.name ? ` (${top.name})` : ''}, ` : ''}${rows.length} record holders.`,
    image: (top || rows[0])?.image_url,
    ld: [crumbs([['Home', '/'], ['By year', '/years'], [`Class of ${y}`, `/year/${y}`]])],
    body: `<h1>Class of ${y}</h1><ul>${rows.map(entryLi).join('')}</ul>`,
  })
}

// ---- one page per student / photo
for (const e of entries) {
  const cat = CATEGORIES.find((x) => x.slug === e.category)
  const label = entryLabel(e)
  const what = e.category === 'awards' ? `${e.name} won: ${e.caption}`
    : e.score != null
    ? (e.score_type === 'cgpa' ? `${e.name} achieved a CGPA of ${e.score}${e.category === 'cgpa-5' ? ' in 100 level' : ''}`
      : e.score_type === 'jupeb' ? `${e.name} scored ${e.score} points in JUPEB`
      : e.score_type === 'sat' ? `${e.name} scored ${e.score} in the SAT`
      : `${e.name} scored ${e.score} in ${typeLabel(e.score_type)}`)
    : `${e.name || e.school} is a ${cat.title}`
  pages.push({
    path: `/e/${e.id}`, type: 'article', image: e.image_url, noindex: !indexEntries,
    title: `${label}${e.year ? ` (${e.year})` : ''} | ${HOF}`,
    desc: `${what}${e.year ? ` in ${e.year}` : ''}${e.school && e.name ? ` (${e.school})` : ''}. ${NAME}, Akoka, Yaba, Lagos.${e.story ? ' ' + e.story.slice(0, 90) : ''}`,
    ld: [crumbs([['Home', '/'], [cat.title, `/c/${cat.slug}`], [label, `/e/${e.id}`]]), {
      '@context': 'https://schema.org', '@type': 'ImageObject', name: label, contentUrl: abs(e.image_url), thumbnailUrl: abs(e.thumb_url),
      caption: e.caption || what, description: e.story || undefined, creditText: NAME, copyrightHolder: { '@type': 'Organization', name: NAME },
    }],
    body: `<p>${link(`/c/${cat.slug}`, cat.title)}</p><h1>${esc(label)}</h1><p>${esc([e.school, e.year].filter(Boolean).join(' · '))}</p>${e.story ? `<blockquote>${esc(e.story)}</blockquote>` : ''}<img src="${esc(e.image_url)}" alt="${esc(label)}" width="800">`,
  })
}

// ---- write
const headFor = (p) => {
  const img = abs(p.image || DEFAULT_IMG)
  const url = abs(p.path)
  return `<!--seo--><title>${esc(p.title)}</title>
    <meta name="description" content="${esc(p.desc)}" />
    ${base ? `<link rel="canonical" href="${esc(url)}" />` : ''}
    <meta name="robots" content="${p.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large'}" />
    <meta property="og:site_name" content="${esc(HOF)}" /><meta property="og:locale" content="en_NG" />
    <meta property="og:type" content="${p.type}" /><meta property="og:title" content="${esc(p.title)}" />
    <meta property="og:description" content="${esc(p.desc)}" /><meta property="og:url" content="${esc(url)}" />
    <meta property="og:image" content="${esc(img)}" />
    <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="${esc(p.title)}" />
    <meta name="twitter:description" content="${esc(p.desc)}" /><meta name="twitter:image" content="${esc(img)}" />
    ${(p.ld || []).map(ld).join('\n    ')}<!--/seo-->`
}
for (const p of pages) {
  let html = tpl.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, headFor(p))
  html = html.replace('<div id="root"></div>', `<div id="root"><header>${esc(HOF)} ${navHtml}</header><main>${p.body}</main></div>`)
  const out = p.path === '/' ? path.join(DIST, 'index.html') : path.join(DIST, p.path.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, html)
}

// robots + sitemap
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n${base ? `\nSitemap: ${base}/sitemap.xml\n` : ''}`)
if (base) {
  const day = new Date().toISOString().slice(0, 10)
  const urls = pages.filter((p) => !p.noindex).map((p) => {
    const e = p.path.startsWith('/e/') ? entries.find((x) => `/e/${x.id}` === p.path) : null
    return `<url><loc>${esc(abs(p.path))}</loc><lastmod>${day}</lastmod>${e ? `<image:image><image:loc>${esc(abs(e.image_url))}</image:loc></image:image>` : ''}</url>`
  })
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`)
}
console.log(`SEO: wrote ${pages.length} pages${base ? ', sitemap.xml and robots.txt.' : ' and robots.txt. (No siteUrl in site.json yet, so no sitemap or canonical links. Add it and build again.)'}`)
