import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchEntry } from '../lib/data.js'
import { getCategory, typeLabel } from '../lib/categories.js'
import { full } from '../lib/images.js'
import Loader from '../components/Loader.jsx'
import ShareButton from '../components/ShareButton.jsx'
import { useTitle } from '../lib/site.js'
import '../polish.css'

export default function Entry() {
  const { id } = useParams()
  const [e, setE] = useState(undefined)
  useTitle(e ? (e.name || e.school) : undefined)
  useEffect(() => { setE(undefined); fetchEntry(id).then(setE) }, [id])
  if (e === undefined) return <div className="pad"><Loader /></div>
  if (!e) return <div className="pad"><p>We couldn't find that entry.</p><Link to="/" className="back">Back to home</Link></div>
  const cat = getCategory(e.category)
  return (
    <div className="pad">
      <Link to={`/c/${e.category}`} className="back">‹ {cat?.title}</Link>
      <div className="entry">
        <figure className="eframe">
          <img src={full(e.image_url)} alt={e.name || e.school || ''} />
          {e.score != null && <span className="ebadge"><b>{e.score}</b><small>{typeLabel(e.score_type)}</small></span>}
        </figure>
        <div className="entry-info">
          <p className="ck">{cat?.title}</p>
          <h1 className="page-h">{e.name || e.school}</h1>
          <p className="lede">{[e.name && e.school ? e.school : null, e.year].filter(Boolean).join(' · ')}</p>
          {e.caption && <p>{e.caption}</p>}
          {e.story && <blockquote>{e.story}</blockquote>}
          <div className="entry-act">
            <ShareButton e={e} className="btn solid" />
            {e.year && <Link to={`/year/${e.year}`} className="btn ghost">Everything from {e.year}</Link>}
          </div>
        </div>
      </div>
    </div>
  )
}
