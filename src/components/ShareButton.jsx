import { useState } from 'react'
import { shareUrl } from '../lib/site.js'
import { scoreText } from '../lib/categories.js'

export default function ShareButton({ e, className = '' }) {
  const [note, setNote] = useState('')
  async function share(ev) {
    ev.stopPropagation()
    const title = e.name || e.school || 'Benzene Tutorials'
    const text = `${title}${e.score != null ? ` — ${scoreText(e)}` : ''} | Hall of Fame`
    const url = shareUrl(e)
    try {
      if (navigator.share) await navigator.share({ title, text, url })
      else { await navigator.clipboard.writeText(url); setNote('Link copied'); setTimeout(() => setNote(''), 1800) }
    } catch {}
  }
  return <button className={className} onClick={share}>{note || 'Share'}</button>
}
