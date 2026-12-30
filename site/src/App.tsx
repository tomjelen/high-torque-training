import { useEffect, useState, type ReactNode } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import PlanPage from './components/PlanPage'
import LibraryPage from './components/LibraryPage'
import RationalePage from './components/RationalePage'
import AboutPage from './components/AboutPage'
import Header, { type PlanStatus } from './components/Header'
import Footer from './components/Footer'
import ExportDialog from './components/ExportDialog'
import ImportDialog from './components/ImportDialog'
import useSavedState from './lib/useSavedState'
import useGoatCounterPageviews from './lib/useGoatCounterPageviews'
import useHashScroll from './lib/useHashScroll'
import { currentWeek } from './utils/build-plan'
import { weekLabel } from './utils/build-steps'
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

function PageShell({
  title,
  lastUpdated,
  lastUpdatedTooltip,
  children,
}: {
  title: string
  lastUpdated: string
  lastUpdatedTooltip: string
  children: ReactNode
}) {
  useEffect(() => { document.title = title }, [title])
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
  onExport,
}: {
  state: AppState
  setState: SetState
  loaded: boolean
  onExport: () => void
}) {
  return (
    <PageShell
      title={HOME_TITLE}
      lastUpdated={HOME_LAST_UPDATED}
      lastUpdatedTooltip="Date of the most recent change to the workout library."
    >
      <PlanPage state={state} setState={setState} loaded={loaded} onExport={onExport} />
    </PageShell>
  )
}

function LibraryRoute({ state, setState, onExport }: { state: AppState; setState: SetState; onExport: () => void }) {
  return (
    <PageShell
      title={LIBRARY_TITLE}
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
  return week ? { next: weekLabel(week) } : { done: true }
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
  const { state, setState, loaded } = useSavedState()
  useGoatCounterPageviews()
  useHashScroll(loaded)

  // Import/export: the progress travels in the address (utils/transfer.ts).
  // `made` is the link this page just made, which tells it apart from one that
  // was opened here. It lasts as long as that link is the address.
  const location = useLocation()
  const navigate = useNavigate()
  const [made, setMade] = useState<string | null>(null)
  useEffect(() => {
    setMade((m) => (m === location.hash ? m : null))
  }, [location.hash])

  function setHash(hash: string) {
    navigate({ pathname: location.pathname, search: location.search, hash }, { replace: true, preventScrollReset: true })
  }

  function onExport() {
    const hash = encodeTransfer(state)
    setMade(hash)
    setHash(hash)
  }

  const clearHash = () => setHash('')

  return (
    <div className="min-h-screen bg-white text-neutral-800">
      <Header status={loaded ? planStatus(state.buildProgress) : null} />
      <Routes>
        <Route path="/" element={<HomePage state={state} setState={setState} loaded={loaded} onExport={onExport} />} />
        <Route path="/library" element={<LibraryRoute state={state} setState={setState} onExport={onExport} />} />
        <Route path="/rationale" element={<RationaleRoute />} />
        <Route path="/about" element={<AboutRoute />} />
      </Routes>
      {loaded &&
        isTransferHash(location.hash) &&
        (made === location.hash ? (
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
