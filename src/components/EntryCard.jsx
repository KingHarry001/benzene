import Pic from './Pic.jsx'
import { thumbOf } from '../lib/images.js'
import { typeLabel } from '../lib/categories.js'

export default function EntryCard({ e, isScore, rank = 0, record = false, onClick }) {
  return (
    <button className={`card ${isScore ? 'plq' : ''}`} onClick={onClick}>
      <div className="ph">
        <Pic src={thumbOf(e, isScore ? 420 : 640)} alt={e.name || e.school || ''} />
        {rank > 0 && <span className={`rank r${rank <= 3 ? rank : 0}`}>{rank}</span>}
        {record && <span className="rec">Record</span>}
      </div>
      <div className="meta">
        {e.category === 'awards' ? (
          <>
            <span className="score sm">{e.caption}</span>
            <strong>{e.name}</strong>
            <span>{[e.school, e.year].filter(Boolean).join(' · ')}</span>
          </>
        ) : isScore ? (
          <>
            <span className="score">{e.score != null ? e.score : e.category === 'first-class' ? '1st Class' : ''}{e.score != null && <small>{typeLabel(e.score_type)}</small>}</span>
            <strong>{e.name}</strong>
            <span>{[e.school, e.year].filter(Boolean).join(' · ')}</span>
          </>
        ) : (
          <>
            <strong>{e.school}</strong>
            {e.caption && <span>{e.caption}</span>}
          </>
        )}
      </div>
    </button>
  )
}
