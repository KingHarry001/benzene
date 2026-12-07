import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { CATEGORIES, getCategory } from '../lib/categories.js'
import { compress, uploadToCloudinary, thumb } from '../lib/images.js'

const kb = (n) => (n / 1024 < 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`)

function Login() {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState('')
  async function go(e) {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
    if (error) setErr(error.message)
  }
  return (
    <form className="pad narrow" onSubmit={go}>
      <h1 className="page-h">Admin sign in</h1>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} required />
      {err && <p className="err">{err}</p>}
      <button className="btn">Sign in</button>
    </form>
  )
}

function Uploader() {
  const [cat, setCat] = useState(CATEGORIES[0].slug)
  const c = getCategory(cat)
  const [school, setSchool] = useState('')
  const [year, setYear] = useState(new Date().getFullYear())
  const [items, setItems] = useState([])
  const [busy, setBusy] = useState(false)
  const input = useRef()

  const effType = c.fixedType

  function pick(files) {
    const list = [...files].filter((f) => f.type.startsWith('image/')).map((f) => ({
      id: crypto.randomUUID(), file: f, name: '', score: '', caption: '', status: 'ready', before: f.size,
    }))
    setItems((x) => [...x, ...list])
  }
  const patch = (id, p) => setItems((x) => x.map((i) => (i.id === id ? { ...i, ...p } : i)))

  async function processOne(it) {
    try {
      patch(it.id, { status: 'compressing' })
      const small = await compress(it.file)
      patch(it.id, { status: 'uploading', after: small.size })
      const { url, publicId } = await uploadToCloudinary(small, `benzene/${cat}`)
      const { error } = await supabase.from('entries').insert({
        category: cat,
        name: it.name || null,
        score: it.score === '' ? null : Number(it.score),
        score_type: c.kind === 'score' ? effType : null,
        school: school || null,
        year: year ? Number(year) : null,
        caption: it.caption || null,
        image_url: url,
        public_id: publicId,
      })
      if (error) throw error
      patch(it.id, { status: 'done' })
    } catch (e) {
      patch(it.id, { status: 'error', error: e.message })
    }
  }

  async function run() {
    setBusy(true)
    const queue = items.filter((i) => i.status === 'ready' || i.status === 'error')
    // 3 at a time
    const workers = Array.from({ length: 3 }, async () => {
      while (queue.length) await processOne(queue.shift())
    })
    await Promise.all(workers)
    setBusy(false)
  }

  const done = items.filter((i) => i.status === 'done').length
  const saved = items.reduce((s, i) => s + (i.status === 'done' ? i.before - i.after : 0), 0)

  return (
    <section>
      <h2 className="sec-h">Upload images</h2>
      <div className="form-row">
        <label>Category
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            {CATEGORIES.map((x) => <option key={x.slug} value={x.slug}>{x.title}</option>)}
          </select>
        </label>
        <label>{c.kind === 'score' ? 'School / university (optional)' : 'School / university'}
          <input value={school} onChange={(e) => setSchool(e.target.value)} placeholder="e.g. University of Lagos" />
        </label>
        <label>Year<input type="number" value={year} onChange={(e) => setYear(e.target.value)} /></label>
      </div>

      <div
        className="drop"
        onClick={() => input.current.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files) }}
      >
        Drop images here or click to choose. You can add many at once.
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => pick(e.target.files)} />
      </div>

      {items.length > 0 && (
        <>
          <div className="queue">
            {items.map((i) => (
              <div key={i.id} className={`q ${i.status}`}>
                <img src={URL.createObjectURL(i.file)} alt="" />
                <div className="q-f">
                  {c.kind === 'score' && (
                    <>
                      <input placeholder="Student name" value={i.name} onChange={(e) => patch(i.id, { name: e.target.value })} />
                      <input placeholder={effType === 'cgpa' ? 'CGPA e.g. 4.92' : 'Score'} value={i.score} onChange={(e) => patch(i.id, { score: e.target.value })} />
                    </>
                  )}
                  <input placeholder="Caption (optional)" value={i.caption} onChange={(e) => patch(i.id, { caption: e.target.value })} />
                  <small>
                    {kb(i.before)}{i.after ? ` → ${kb(i.after)}` : ''} · {i.status}{i.error ? `: ${i.error}` : ''}
                  </small>
                </div>
                {i.status === 'ready' && <button className="link" onClick={() => setItems((x) => x.filter((y) => y.id !== i.id))}>Remove</button>}
              </div>
            ))}
          </div>
          <div className="actions">
            <button className="btn" disabled={busy} onClick={run}>{busy ? 'Uploading…' : `Compress and upload ${items.filter((i) => i.status !== 'done').length} images`}</button>
            <span>{done}/{items.length} done{saved > 0 ? ` · saved ${kb(saved)}` : ''}</span>
            {done > 0 && !busy && <button className="link" onClick={() => setItems((x) => x.filter((i) => i.status !== 'done'))}>Clear finished</button>}
          </div>
        </>
      )}
    </section>
  )
}

function Manage() {
  const [cat, setCat] = useState(CATEGORIES[0].slug)
  const [rows, setRows] = useState([])
  const load = async () => {
    const { data } = await supabase.from('entries').select('*').eq('category', cat).order('created_at', { ascending: false }).limit(200)
    setRows(data || [])
  }
  useEffect(() => { load() }, [cat])
  async function del(id) {
    if (!confirm('Delete this entry?')) return
    await supabase.from('entries').delete().eq('id', id)
    load()
  }
  async function edit(r) {
    const name = prompt('Name', r.name || ''); if (name === null) return
    const score = prompt('Score', r.score ?? ''); if (score === null) return
    await supabase.from('entries').update({ name: name || null, score: score === '' ? null : Number(score) }).eq('id', r.id)
    load()
  }
  return (
    <section>
      <h2 className="sec-h">Manage entries</h2>
      <select value={cat} onChange={(e) => setCat(e.target.value)}>
        {CATEGORIES.map((x) => <option key={x.slug} value={x.slug}>{x.title}</option>)}
      </select>
      <div className="manage">
        {rows.map((r) => (
          <div key={r.id} className="m">
            <img src={thumb(r.image_url, 120)} alt="" />
            <span>{r.name || r.school || '—'} {r.score != null && `(${r.score})`} {r.year}</span>
            <button className="link" onClick={() => edit(r)}>Edit</button>
            <button className="link danger" onClick={() => del(r.id)}>Delete</button>
          </div>
        ))}
      </div>
    </section>
  )
}

function AdminInner() {
  const [session, setSession] = useState(undefined)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  if (session === undefined) return <p className="pad">Loading…</p>
  if (!session) return <Login />
  return (
    <div className="pad">
      <div className="admin-top">
        <h1 className="page-h">Admin</h1>
        <button className="link" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div>
      <Uploader />
      <Manage />
    </div>
  )
}

export default function Admin() {
  if (!supabase) {
    return (
      <div className="pad narrow">
        <h1 className="page-h">No admin yet</h1>
        <p className="lede">The site is running in static mode. Add images to the <code>photos</code> folder and run <code>npm run build</code>. See the README.</p>
      </div>
    )
  }
  return <AdminInner />
}
