import { useState } from 'react'
// Image that fades in once loaded (the grey placeholder shimmers until then)
export default function Pic({ src, alt = '', ...rest }) {
  const [ok, setOk] = useState(false)
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={ok ? 'ok' : ''} onLoad={() => setOk(true)} {...rest} />
}
