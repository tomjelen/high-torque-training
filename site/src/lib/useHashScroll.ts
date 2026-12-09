import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// In-app links to an anchor ("/#next", "/rationale#move-on"): the router
// doesn't scroll to it. Wait until the saved state is in (the plan page's
// layout depends on it), then one frame, then scroll. The location key
// changes on every click, so clicking the same link again scrolls again.
export default function useHashScroll(ready: boolean) {
  const { hash, key } = useLocation()
  useEffect(() => {
    if (!ready || !hash) return
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [ready, hash, key])
}
