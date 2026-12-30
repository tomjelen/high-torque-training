import { useEffect, useRef } from 'react'
import PlanIntro from './PlanIntro'
import InstallPanel from './InstallPanel'
import NextSession from './NextSession'
import PlanTable, { type PlanOption } from './PlanTable'
import PlanDone from './PlanDone'
import UsageGuidelines from './UsageGuidelines'
import { shouldShowUpdateBadge } from './update-badge'
import { confettiBurst } from '../lib/confetti'
import { BUILD_STEPS, nextLabel, stepEndsAt, stepIndexForProgress } from '../utils/build-steps'
import { ADAPTATION_LENGTH, currentWeek, isBuildDone, moveOn, resetAdaptation, resetBuild, skipAdaptation, undoMoveOn } from '../utils/build-plan'
import type { AppState } from '../types'

interface Props {
  state: AppState
  setState: React.Dispatch<React.SetStateAction<AppState>>
  // The saved state is in (see useSavedState). Before that: intro and install closed,
  // the next session hidden but in the HTML, so nothing vanishes on load.
  loaded: boolean
  onExport: () => void
}

// What each Options item does to the saved state. Starting at the build
// marks the adaptation skipped; restarting the adaptation clears that.
const PLAN_OPTION: Record<PlanOption, (s: AppState) => Partial<AppState>> = {
  skipAdaptation: (s) => ({ buildProgress: skipAdaptation(s.buildProgress), skippedAdaptation: true }),
  restartAdaptation: () => ({ buildProgress: resetAdaptation(), skippedAdaptation: false }),
  restartBuild: (s) => ({ buildProgress: resetBuild(s.buildProgress) }),
}

// Bring an element to the top of the view after the next paint (it may only
// exist once the new progress has rendered).
function scrollToId(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

// The plan page: what the plan is (in full on a first visit), getting the
// files into Zwift, the next session, the 12 weeks at a glance, the rules.
// Progress is one running count of weeks moved on from (0–12).
export default function PlanPage({ state, setState, loaded, onExport }: Props) {
  const progress = state.buildProgress
  const week = currentWeek(progress)
  const stepIndex = stepIndexForProgress(progress)
  const step = stepIndex === null ? null : BUILD_STEPS[stepIndex]
  const done = isBuildDone(progress)
  const fresh = loaded && progress === 0 && state.workoutsDownloadedDate === null
  const updated = shouldShowUpdateBadge(state.workoutsDownloadedDate, __ZWO_WORKOUTS_LAST_UPDATED__)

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

  function onOption(option: PlanOption) {
    moved.current = true
    setState((s) => ({ ...s, ...PLAN_OPTION[option](s) }))
  }

  // Build week 1 after "Start at the build": the week before was skipped, not
  // ridden, so there is nothing to step back to (Options can restart it).
  const skipped = state.skippedAdaptation
  const canGoBack = progress > 0 && !(skipped && progress === ADAPTATION_LENGTH)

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
        <PlanDone skippedAdaptation={skipped} onBackOneWeek={() => setProgress(undoMoveOn)} />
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
            onBackOneWeek={canGoBack ? () => setProgress(undoMoveOn) : undefined}
          />
        )
      )}

      <PlanTable progress={progress} skippedAdaptation={skipped} onOption={onOption} onExport={onExport} />

      <UsageGuidelines />

      {!updated && <div className={fresh ? 'md:hidden' : ''}>{install('compact')}</div>}
    </>
  )
}
