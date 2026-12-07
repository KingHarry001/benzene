// The benzene-ring loader, small version, for pages that are waiting on data.
// (The full-screen splash lives in index.html so it shows before any JavaScript runs.)
export default function Loader({ label = 'Loading' }) {
  return (
    <div className="bz-load" role="status" aria-live="polite">
      <svg className="bz-ring dark" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <path className="bz-hex" pathLength="1" d="M60 16 L98.11 38 L98.11 82 L60 104 L21.89 82 L21.89 38 Z"/>
      <g className="bz-bonds a"><path pathLength="1" style={{ '--k': 0 }} d="M62.48 26.67 L87.63 41.19"/><path pathLength="1" style={{ '--k': 1 }} d="M87.63 78.81 L62.48 93.33"/><path pathLength="1" style={{ '--k': 2 }} d="M29.89 74.52 L29.89 45.48"/></g>
      <g className="bz-bonds b"><path pathLength="1" style={{ '--k': 0 }} d="M90.11 45.48 L90.11 74.52"/><path pathLength="1" style={{ '--k': 1 }} d="M57.52 93.33 L32.37 78.81"/><path pathLength="1" style={{ '--k': 2 }} d="M32.37 41.19 L57.52 26.67"/></g>
      <g><circle className="bz-atom" style={{ '--i': 0 }} cx="60" cy="16" r="3"/><circle className="bz-atom" style={{ '--i': 1 }} cx="98.11" cy="38" r="3"/><circle className="bz-atom" style={{ '--i': 2 }} cx="98.11" cy="82" r="3"/><circle className="bz-atom" style={{ '--i': 3 }} cx="60" cy="104" r="3"/><circle className="bz-atom" style={{ '--i': 4 }} cx="21.89" cy="82" r="3"/><circle className="bz-atom" style={{ '--i': 5 }} cx="21.89" cy="38" r="3"/></g>
      <circle className="bz-spark" cx="0" cy="0" r="2.4"/>
    </svg>
      <p>{label}…</p>
    </div>
  )
}
