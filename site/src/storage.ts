import { ADAPTATION_LENGTH, BUILD_LENGTH } from './utils/build-plan'
import type { AppState } from './types'

const KEY = 'ht-state'

export const DEFAULT_STATE: AppState = {
  buildProgress: 0,
  skippedAdaptation: false,
  log: [],
  workoutsDownloadedDate: null,
}

// Initial state for SSR and the client's first hydrate render. The layout
// effect in useSavedState swaps in the saved state before the first paint, so a
// returning rider never sees the first-visit page flash past. Nothing on the
// page is a saved open/closed panel any more: what shows follows from the
// progress and the download date. See documentation/prerendering.md.
export const PRERENDER_STATE: AppState = DEFAULT_STATE

function validProgress(v: unknown): number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= BUILD_LENGTH ? v : 0
}

// Old saved state (other fields, retired ids, the old `panels` flags) simply
// loads: unknown fields are ignored, missing ones get defaults. No migration.
export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<AppState> | null
    const buildProgress = validProgress(parsed?.buildProgress)
    return {
      buildProgress,
      skippedAdaptation: parsed?.skippedAdaptation === true && buildProgress >= ADAPTATION_LENGTH,
      log: Array.isArray(parsed?.log) ? parsed.log : [],
      workoutsDownloadedDate: typeof parsed?.workoutsDownloadedDate === 'string' ? parsed.workoutsDownloadedDate : null,
    }
  } catch {
    return DEFAULT_STATE
  }
}

// Calls back when the saved state may have changed behind this page's back:
// another tab saved it, or the browser brought this page back from memory
// (Back/Forward). Without this, an old tab's next click would write its old
// progress over an import done in a new one.
export function onSavedElsewhere(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => e.key === KEY && callback()
  const onPageShow = (e: PageTransitionEvent) => e.persisted && callback()
  window.addEventListener('storage', onStorage)
  window.addEventListener('pageshow', onPageShow)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('pageshow', onPageShow)
  }
}

export function saveState(state: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // ignore quota / privacy-mode errors
  }
}
