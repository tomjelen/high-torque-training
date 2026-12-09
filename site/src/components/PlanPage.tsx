import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import PlanIntro from './PlanIntro'
import InstallPanel from './InstallPanel'
import NextSession from './NextSession'
import PlanTable from './PlanTable'
import PlanDone from './PlanDone'
import UsageGuidelines from './UsageGuidelines'
import { shouldShowUpdateBadge } from './update-badge'
import { confettiBurst } from '../lib/confetti'
import { BUILD_STEPS, nextLabel, stepEndsAt, stepIndexForProgress } from '../utils/build-steps'
import { currentWeek, isBuildDone, moveOn, resetAdaptation, resetBuild, undoMoveOn } from '../utils/build-plan'
import type { AppState } from '../types'

interface Props {
  state: AppState
  setState: React.Dispatch<React.SetStateAction<AppState>>
  // The saved state is in (see App). Before that: intro and install closed,
  // the next session hidden but in the HTML, so nothing vanishes on load.
  loaded: boolean
}

// Bring an element to the top of the view after the next paint (it may only
// exist once the new progress has rendered).
function scrollToId(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

// The plan page: what the plan is (in full on a first visit), getting the
// files into Zwift, the next session, the 12 weeks at a glance, the rules.
// Progress is one running count of weeks moved on from (0–12).
export default function PlanPage({ state, setState, loaded }: Props) {
  const progress = state.buildProgress
  const week = currentWeek(progress)
  const stepIndex = stepIndexForProgress(progress)
  const step = stepIndex === null ? null : BUILD_STEPS[stepIndex]
  const done = isBuildDone(progress)
  const fresh = loaded && progress === 0 && state.workoutsDownloadedDate === null
  const updated = shouldShowUpdateBadge(state.workoutsDownloadedDate, __ZWO_WORKOUTS_LAST_UPDATED__)

  // Arriving at "/#next" (the header's status link): scroll once the saved
  // progress is in, since the page above the card changes with it.
  // The key changes on every click, also when the hash is already #next.
  const { hash, key } = useLocation()
  useEffect(() => {
    if (loaded && hash === '#next') scrollToId('next')
  }, [loaded, hash, key])

  // After Done (or undo), show the session you're now on, or the finish.
  const moved = useRef(false)
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    scrollToId(done ? 'plan-done' : 'next')
  }, [progress, done])

  function setProgress(next: (p: number) => number) {
    moved.current = true
    setState((s) => ({ ...s, buildProgress: next(s.buildProgress) }))
  }

  function onDone() {
    // Finishing week 12: confetti (Tom's request).
    if (isBuildDone(moveOn(progress))) confettiBurst()
    setProgress(moveOn)
  }

  function onDownload() {
    setState((s) => ({ ...s, workoutsDownloadedDate: __ZWO_WORKOUTS_LAST_UPDATED__ }))
  }

  const install = (mode: 'full' | 'compact') => (
    <InstallPanel mode={mode} updated={updated} downloaded={state.workoutsDownloadedDate !== null} onDownload={onDownload} />
  )

  return (
    <>
      <PlanIntro started={!loaded || progress > 0} />

      {/* A first visit on a computer: the install steps, open. Phones and
          everyone after that: one row (at the top when the files changed). */}
      {fresh && <div className="hidden md:block">{install('full')}</div>}
      {updated && install('compact')}

      {done ? (
        <PlanDone onBackOneWeek={() => setProgress(undoMoveOn)} />
      ) : (
        week &&
        step && (
          <NextSession
            hidden={!loaded}
            key={progress}
            step={step}
            week={week}
            nextLabel={nextLabel(progress)}
            stepEnds={stepEndsAt(progress)}
            onDone={onDone}
            onBackOneWeek={progress > 0 ? () => setProgress(undoMoveOn) : undefined}
          />
        )
      )}

      <PlanTable progress={progress} onRestart={(p) => setProgress(p === 'adaptation' ? resetAdaptation : resetBuild)} />

      <UsageGuidelines />

      {!updated && <div className={fresh ? 'md:hidden' : ''}>{install('compact')}</div>}
    </>
  )
}
