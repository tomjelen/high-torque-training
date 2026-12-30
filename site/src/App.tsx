import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import PlanPage from './components/PlanPage'
import LibraryPage from './components/LibraryPage'
import RationalePage from './components/RationalePage'
import AboutPage from './components/AboutPage'
import Header, { type PlanStatus } from './components/Header'
import Footer from './components/Footer'
import ExportDialog from './components/ExportDialog'
import ImportDialog from './components/ImportDialog'
import { loadState, onSavedElsewhere, saveState, PRERENDER_STATE } from './storage'
import useIsomorphicLayoutEffect from './lib/useIsomorphicLayoutEffect'
import useGoatCounterPageviews from './lib/useGoatCounterPageviews'
import useHashScroll from './lib/useHashScroll'
import { currentWeek } from './utils/build-plan'
import { phaseName, phaseWeek } from './utils/build-steps'
import { applyImport, encodeTransfer, isTransferHash, omitsRides } from './utils/transfer'
import type { AppState } from './types'

export const HOME_LAST_UPDATED = '2026-12-15'
export const RATIONALE_LAST_UPDATED = '2026-12-15'
export const ABOUT_LAST_UPDATED = '2026-11-05'
export const ZWO_WORKOUTS_LAST_UPDATED = __ZWO_WORKOUTS_LAST_UPDATED__

export const HOME_TITLE = 'High Torque Training — Free Training Plan for Zwift'
export const RATIONALE_TITLE = 'High Torque Training — The Science and Rationale'
export const ABOUT_TITLE = 'High Torque Training — About Tom Jelen'
export const LIBRARY_TITLE = 'High Torque Training — Workout Library and Log'

// While the address holds an export: easy to find among another device's tabs
// and in the bookmarks. The month is a word, since 11-12 reads two ways.
function exportTitleAt(now: Date): string {
  const date = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return `High Torque Training — Export — ${date}, ${time}`
}

function PageShell({
  title,
  exportTitle,
  lastUpdated,
  lastUpdatedTooltip,
  children,
}: {
  title: string
  // Replaces the title while the address holds an export.
  exportTitle?: string
  lastUpdated: string
  lastUpdatedTooltip: string
  children: ReactNode
}) {
  // After the address has changed, both ways: browsers file the title under
  // the address they are on, and the page's own should keep its own title.
  useEffect(() => { document.title = exportTitle ?? title }, [exportTitle, title])
  return (
    <main className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-4">
      {children}
      <Footer lastUpdated={lastUpdated} lastUpdatedTooltip={lastUpdatedTooltip} />
    </main>
  )
}

type SetState = React.Dispatch<React.SetStateAction<AppState>>

function HomePage({
  state,
  setState,
  loaded,
  exportTitle,
  onExport,
}: {
  state: AppState
  setState: SetState
  loaded: boolean
  exportTitle?: string
  onExport: () => void
}) {
  return (
    <PageShell
      title={HOME_TITLE}
      exportTitle={exportTitle}
      lastUpdated={HOME_LAST_UPDATED}
      lastUpdatedTooltip="Date of the most recent change to the workout library."
    >
      <PlanPage state={state} setState={setState} loaded={loaded} onExport={onExport} />
    </PageShell>
  )
}

function LibraryRoute({
  state,
  setState,
  exportTitle,
  onExport,
}: {
  state: AppState
  setState: SetState
  exportTitle?: string
  onExport: () => void
}) {
  return (
    <PageShell
      title={LIBRARY_TITLE}
      exportTitle={exportTitle}
      lastUpdated={HOME_LAST_UPDATED}
      lastUpdatedTooltip="Date of the most recent change to the workout library."
    >
      <LibraryPage state={state} setState={setState} onExport={onExport} />
    </PageShell>
  )
}

// For the header: the next week ("Build week 3"), or done. Nothing before
// the first ride, when it means nothing yet.
function planStatus(progress: number): PlanStatus | null {
  if (progress === 0) return null
  const week = currentWeek(progress)
  return week ? { next: `${phaseName(week.phase)} week ${phaseWeek(week)}` } : { done: true }
}

function RationaleRoute() {
  return (
    <PageShell
      title={RATIONALE_TITLE}
      lastUpdated={RATIONALE_LAST_UPDATED}
      lastUpdatedTooltip="Date of the most recent substantive update to the research and rationale. Small wording fixes don't change this date."
    >
      <RationalePage lastReviewed={RATIONALE_LAST_UPDATED} />
    </PageShell>
  )
}

function AboutRoute() {
  return (
    <PageShell
      title={ABOUT_TITLE}
      lastUpdated={ABOUT_LAST_UPDATED}
      lastUpdatedTooltip="Date of the most recent update to this page."
    >
      <AboutPage />
    </PageShell>
  )
}

function App() {
  const [state, setState] = useState<AppState>(PRERENDER_STATE)
  // False in the prerendered HTML and the first hydrate render; true once the
  // saved state is in (before the first client paint). Parts that depend on
  // progress render closed or hidden until then, so a returning rider never
  // sees the first-visit page flash past (documentation/prerendering.md).
  const [loaded, setLoaded] = useState(false)
  useGoatCounterPageviews()
  useHashScroll(loaded)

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

  // Import/export: the progress travels in the address (utils/transfer.ts).
  // `made` is the link this page just made, which tells it apart from one that
  // was opened here. It lasts as long as that link is the address.
  const location = useLocation()
  const navigate = useNavigate()
  const [made, setMade] = useState<{ hash: string; title: string } | null>(null)
  useEffect(() => {
    setMade((m) => (m?.hash === location.hash ? m : null))
  }, [location.hash])

  const exporting = made !== null && made.hash === location.hash
  const exportTitle = exporting ? made.title : undefined

  function setHash(hash: string) {
    navigate({ pathname: location.pathname, search: location.search, hash }, { replace: true, preventScrollReset: true })
  }

  function onExport() {
    const hash = encodeTransfer(state)
    setMade({ hash, title: exportTitleAt(new Date()) })
    setHash(hash)
  }

  const clearHash = () => setHash('')

  return (
    <div className="min-h-screen bg-white text-neutral-800">
      <Header status={loaded ? planStatus(state.buildProgress) : null} />
      <Routes>
        <Route path="/" element={<HomePage state={state} setState={setState} loaded={loaded} exportTitle={exportTitle} onExport={onExport} />} />
        <Route path="/library" element={<LibraryRoute state={state} setState={setState} exportTitle={exportTitle} onExport={onExport} />} />
        <Route path="/rationale" element={<RationaleRoute />} />
        <Route path="/about" element={<AboutRoute />} />
      </Routes>
      {loaded &&
        isTransferHash(location.hash) &&
        (exporting ? (
          <ExportDialog url={window.location.href} someOmitted={omitsRides(state)} onDone={clearHash} />
        ) : (
          <ImportDialog
            key={location.hash}
            hash={location.hash}
            state={state}
            onImport={(transfer, includePlan) => setState((s) => applyImport(s, transfer, includePlan))}
            onDismiss={clearHash}
          />
        ))}
    </div>
  )
}

export default App
