// Fades out the full-screen splash that index.html shows on the first visit of a session.
// It stays long enough for the ring to draw and flip once, and never longer than the data needs.
import { startMotion } from './motion.js'

const MIN_MS = 2300
export function hideSplash() {
  const el = document.getElementById('splash')
  if (!el) { startMotion(); return }
  if (el.dataset.leaving) return
  // returning visitor: nothing is on screen, so don't make the page wait
  if (document.documentElement.classList.contains('no-splash')) { el.remove(); startMotion(); return }
  el.dataset.leaving = '1'
  const fontsReady = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1500))])
  fontsReady.then(() => setTimeout(() => {
    el.classList.add('hide')
    startMotion()                       // page animations begin as the splash fades
    try { sessionStorage.setItem('bt-splash', '1') } catch {}
    setTimeout(() => el.remove(), 900)
  }, Math.max(0, MIN_MS - performance.now())))
}
