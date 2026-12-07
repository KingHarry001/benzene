// The five record categories of the Hall of Fame: the single source for the menu, home tiles,
// category pages, year pages, admin and the SEO build.
//   slug       folder name inside photos/ and the `category` value in the database
//   fixedType  the kind of score the folder holds
//   unit       short label under the record number
export const CATEGORIES = [
  { slug: 'sat', title: 'SAT Record', nav: 'SAT Record', kind: 'score', fixedType: 'sat', unit: 'Highest SAT score',
    blurb: 'Our highest SAT scores, ranked, from scholars heading to universities abroad.' },
  { slug: 'jupeb', title: 'JUPEB Record (16 Points)', nav: 'JUPEB 16 pts', kind: 'score', fixedType: 'jupeb', fixedScore: true, unit: 'JUPEB points',
    blurb: 'The perfect 16 points: scholars who took JUPEB’s top grade straight into 200 level.' },
  { slug: 'utme-300', title: 'UTME Records (300+ Scholar)', nav: 'UTME 300+', kind: 'score', fixedType: 'utme', unit: 'Highest UTME score',
    blurb: 'Every Benzene student who crossed 300 in JAMB UTME.' },
  { slug: 'cgpa-5', title: '100 Level 5.0 CGPA', nav: '100L 5.0 CGPA', kind: 'score', fixedType: 'cgpa', fixedScore: true, unit: 'CGPA in 100 level',
    blurb: 'Scholars who finished their first year at university with a perfect 5.0 CGPA.' },
  { slug: 'first-class', title: '1st Class Scholar', nav: '1st Class', kind: 'score', fixedType: 'cgpa', optionalScore: true, unit: 'First-class scholars',
    blurb: 'Benzene scholars who graduated with a first-class degree.' },
  { slug: 'awards', title: 'Students Entrepreneurship & Social Award Winnings', nav: 'Awards', kind: 'score', isAward: true, optionalScore: true, fixedScore: true, unit: 'Award winners',
    blurb: 'Benzene students who turned excellence into enterprise and service: business pitches, social awards and more.' },
]
export const SCORE_TYPES = [
  { value: 'sat', label: 'SAT' },
  { value: 'utme', label: 'JAMB UTME' },
  { value: 'jupeb', label: 'JUPEB points' },
  { value: 'cgpa', label: 'CGPA' },
]
export const getCategory = (slug) => CATEGORIES.find((c) => c.slug === slug)
export const typeLabel = (v) => SCORE_TYPES.find((t) => t.value === v)?.label ?? ''
// "SAT 1520", "JAMB UTME 335", "16 JUPEB points", "CGPA 5.0"
export const scoreText = (e) =>
  e.category === 'awards' ? (e.caption || '') : e.score == null ? '' : e.score_type === 'jupeb' ? `${e.score} ${typeLabel(e.score_type)}` : `${typeLabel(e.score_type)} ${e.score}`.trim()
