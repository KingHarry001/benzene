import { useEffect, useState } from 'react'
import '../matric.css'

// UNILAG matriculation: 14 Dec 2026, midnight Lagos time (UTC+1), so every visitor counts down to the same moment.
// To reuse for another date, change TARGET and LABEL.
const TARGET = new Date('2026-12-14T00:00:00+01:00').getTime()
const LABEL = 'UNILAG Matriculation'
const DAY = 864e5
const pad = (n) => String(n).padStart(2, '0')
const dateText = new Date(TARGET).toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' })

// variant "hero": big tiles for the home hero.  variant "bar": slim strip across the top of the other pages.
// Counts down, says "today" on the day itself, and disappears afterwards.
export default function Matric({ variant = 'bar' }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const left = TARGET - now
  if (left <= -DAY) return null
  const today = left <= 0
  const t = [['days', Math.floor(left / DAY)], ['hrs', Math.floor((left % DAY) / 36e5)], ['min', Math.floor((left % 36e5) / 6e4)], ['sec', Math.floor((left % 6e4) / 1e3)]]
  const label = today ? `${LABEL} is today` : `${LABEL} in ${t[0][1]} days, ${t[1][1]} hours`

  if (variant === 'hero') {
    return (
      <div className="mhero" role="timer" aria-label={label}>
        <p className="mh-k"><i className="mh-dot" aria-hidden="true" />{today ? `${LABEL} is today 🎓` : `${LABEL} · ${dateText}`}</p>
        {today
          ? <p className="mh-today">Congratulations to every new student. Welcome to the next chapter!</p>
          : <div className="mh-clock" aria-hidden="true">
              {t.map(([l, v]) => <div className="mh-t" key={l}><b key={v}>{pad(v)}</b><small>{l}</small></div>)}
            </div>}
      </div>
    )
  }
  return (
    <div className="mbar" role="timer" aria-label={label}>
      <span aria-hidden="true">🎓</span>
      <span className="mb-t"><span className="mb-long">{LABEL}</span><span className="mb-short">Matric</span> · {today ? 'today!' : '14 Dec'}</span>
      {!today && <span className="mb-clock" aria-hidden="true">{t.map(([l, v]) => <span key={l}><b>{pad(v)}</b><small>{l[0]}</small></span>)}</span>}
    </div>
  )
}
