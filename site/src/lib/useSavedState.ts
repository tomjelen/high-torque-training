import { useEffect, useRef, useState } from 'react'
import { loadState, onSavedElsewhere, saveState, PRERENDER_STATE } from '../storage'
import useIsomorphicLayoutEffect from './useIsomorphicLayoutEffect'
import type { AppState } from '../types'

// The rider's progress and log: loaded from this browser, saved on every
// change, and kept up with the site's other tabs.
export default function useSavedState() {
  const [state, setState] = useState<AppState>(PRERENDER_STATE)
  // False in the prerendered HTML and the first hydrate render; true once the
  // saved state is in (before the first client paint). Parts that depend on
  // progress render closed or hidden until then, so a returning rider never
  // sees the first-visit page flash past (documentation/prerendering.md).
  const [loaded, setLoaded] = useState(false)

  // The state as last read from storage. It is never written back: another tab
  // may have saved something newer in the meantime.
  const read = useRef<AppState>(PRERENDER_STATE)
  function load() {
    read.current = loadState()
    setState(read.current)
  }

  useIsomorphicLayoutEffect(() => {
    load()
    setLoaded(true)
  }, [])

  useEffect(() => {
    // Skip the save during the brief window between mount and the layout
    // effect's setState — without this guard, PRERENDER_STATE would
    // momentarily overwrite the user's persisted state in localStorage.
    if (state === PRERENDER_STATE || state === read.current) return
    saveState(state)
  }, [state])

  useEffect(() => onSavedElsewhere(load), [])

  return { state, setState, loaded }
}
