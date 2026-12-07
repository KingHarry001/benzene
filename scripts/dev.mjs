// `npm run dev`: process photos, start the site, and re-process whenever photos/ or site.json change.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { run } from './prepare-images.mjs'

const sig = () => {
  const out = []
  const walk = (d) => { for (const f of fs.existsSync(d) ? fs.readdirSync(d) : []) {
    const p = path.join(d, f), s = fs.statSync(p)
    s.isDirectory() ? walk(p) : out.push(p + s.size + s.mtimeMs)
  } }
  walk('photos'); if (fs.existsSync('site.json')) out.push(String(fs.statSync('site.json').mtimeMs))
  return out.join('|')
}

await run()
spawn('npx', ['vite', '--open'], { stdio: 'inherit', shell: true })
let last = sig(), busy = false
setInterval(async () => {
  if (busy) return
  const now = sig()
  if (now === last) return
  busy = true; last = now
  console.log('\nChange detected, updating…')
  try { await run(); console.log('Done. Refresh the browser tab to see it.') } catch (e) { console.error(e.message) }
  busy = false
}, 2000)
