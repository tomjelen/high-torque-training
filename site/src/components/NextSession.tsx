import { useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import Cite from './Cite'
import KneeRules from './KneeRules'
import PowerProfile, { ProfileLegend } from './PowerProfile'
import IntervalTable from './IntervalTable'
import { chartWorkoutFor, cadenceLabelFor, durationMinFor } from './chart-data'
import { phaseLength, phaseName, phaseWeek, stepTitle, type BuildStep } from '../utils/build-steps'
import { effortsLabel, formatDur, intervalRows } from '../utils/session-shape'
import type { BuildWeek } from '../types'

interface Props {
  step: BuildStep
  week: BuildWeek
  // The rest of the Done button's sentence, e.g. "ride it once more next week".
  nextLabel: string
  // Done leads to a new session (second ride of a session, or the end):
  // the three move-on checks apply. Otherwise only the knee check does.
  stepEnds: boolean
  onDone: () => void
  onBackOneWeek?: () => void
  // Prerendered, before the saved progress is in: keep the space and the
  // HTML, show nothing (it may be the wrong week).
  hidden?: boolean
}

export function Stat({ label, value, unit, rpm }: { label: string; value: string; unit?: string; rpm?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className={`text-xl sm:text-2xl leading-tight whitespace-nowrap ${rpm ? 'text-rpm' : 'text-neutral-900'}`}>
        {value}
        {unit && <span className="ml-1 text-xs text-neutral-500">{unit}</span>}
      </div>
    </div>
  )
}

// What the adaptation is for, and how it should feel (the calendar's "How it
// should feel": controlled, steady, below threshold; heavy legs are normal).
const ADAPTATION_TEASER =
  'Getting your legs and knees used to torque, below threshold. Steady and controlled; heavy legs are normal.'

// The next session: what it is, its shape, why it's shaped like that, the
// knee rules, and one Done button. Done asks the move-on checks in a dialog,
// which you may only be able to answer the day after; "Yes" moves on, "Not
// quite" (or not clicking) is the repeat. The plan writes nothing to the log.
export default function NextSession({ step, week, nextLabel, stepEnds, onDone, onBackOneWeek, hidden }: Props) {
  const workout = step.workout
  const chart = chartWorkoutFor(workout)
  const rows = chart ? intervalRows(chart.blocks) : []
  const durationMin = durationMinFor(workout)
  const ride = step.weeks.indexOf(week) + 1
  const dialogRef = useRef<HTMLDialogElement>(null)
  const doneRef = useRef<HTMLButtonElement>(null)
  const dialogHeadingId = useId()
  const adapt = week.phase === 'adaptation'

  return (
    <section id="next" aria-label="Next session" className={`${hidden ? 'invisible' : ''} scroll-mt-16 border border-neutral-300 rounded-sm mb-5 bg-white`}>
      <div
        className={`flex items-start justify-between gap-4 px-4 py-3 border-b border-neutral-300 ${
          adapt ? 'bg-adapt-soft' : 'bg-build-soft'
        }`}
      >
        <div className="min-w-0">
          <p className="m-0 text-xs text-neutral-600">Next session</p>
          <h2 className="m-0 text-xl sm:text-2xl font-normal text-neutral-900">
            {phaseName(week.phase)} · week {phaseWeek(week)} of {phaseLength(week.phase)}
          </h2>
          {adapt && <p className="m-0 mt-0.5 text-sm text-neutral-700">{ADAPTATION_TEASER}</p>}
          <p className="m-0 mt-1 text-base font-medium text-neutral-900">{stepTitle(step)}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="text-lg sm:text-xl text-neutral-900 whitespace-nowrap">
            Ride {ride} of {step.weeks.length}
          </div>
          <div className="text-xs text-neutral-600">on this session</div>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-x-8 gap-y-3 px-4 py-3 border-b border-neutral-200">
        <Stat label="Efforts" value={effortsLabel(rows)} />
        {step.torqueLabel && <Stat label="Power" value={step.torqueLabel} unit="FTP" />}
        {cadenceLabelFor(workout) && <Stat label="Cadence" value={cadenceLabelFor(workout)!} rpm />}
        {durationMin !== undefined && <Stat label="Ride time" value={formatDur(durationMin * 60)} />}
        {workout.tss !== undefined && <Stat label="TSS (est.)" value={String(workout.tss)} />}
        <Stat label="Position" value="seated" />
      </div>

      {chart && (
        <div className="px-3 sm:px-4 pt-3 pb-3 border-b border-neutral-200">
          <PowerProfile workout={{ ...chart, title: workout.name }} size="session" />
          <ProfileLegend className="mt-2 pl-9" />
        </div>
      )}

      {/* Before you ride: the knee rules, full width under the chart so the
          line reads without wrapping (Tom, 2026-12-13). */}
      <div className="px-4 py-2 border-b border-neutral-200">
        <KneeRules />
      </div>

      {/* Phones: Done first, the interval table after it. */}
      <div className="flex flex-col lg:grid lg:grid-cols-2">
        <div className="order-2 lg:order-none px-4 py-3 border-t border-neutral-200 lg:border-t-0 lg:border-r">
          <h3 className="m-0 mb-1 text-sm font-medium text-neutral-700">Intervals</h3>
          <IntervalTable rows={rows} cadenceLabel={cadenceLabelFor(workout)} />
          <p className="m-0 mt-2 text-xs text-neutral-500">
            Read from the workout file. Ride time is its total, rounded to 5 minutes.
          </p>
        </div>

        <div className="order-1 lg:order-none px-4 py-3 flex flex-col gap-3 text-sm">
          <div>
            <h3 className="m-0 mb-1 text-sm font-medium text-neutral-700">Why this shape</h3>
            <p className="m-0 text-neutral-800">{workout.sourceNote}</p>
            <p className="m-0 mt-1 text-xs text-neutral-600">
              Source:{' '}
              {workout.source === 'site' ? (
                'a combination of advice from three coaches (Wakefield, Henderson, Schep); the combination has no source'
              ) : (
                <>
                  {workout.people.join(', ')}
                  <Cite sourceKey={workout.source} />
                </>
              )}
              {' · '}
              <Link to="/rationale#build" className="text-accent hover:underline">
                Full reasoning →
              </Link>
            </p>
          </div>

          <p className="m-0 text-neutral-700">
            {stepEnds
              ? 'Rode it? Done asks three checks: knees, cadence, and how you feel the next day.'
              : 'Rode it? Done asks one check: your knees, during and after.'}{' '}
            <span className="text-neutral-500">You can click it the day after, once you know.</span>
          </p>

          {/* Done is the last thing in the card: the file and Done at the right
              end, the rarely needed "Back one week" at the left. */}
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            {onBackOneWeek && (
              <button
                type="button"
                onClick={onBackOneWeek}
                className="mr-auto min-h-11 sm:min-h-0 max-w-64 text-xs text-accent hover:underline cursor-pointer text-left"
              >
                ← Back one week <span className="text-neutral-500">(clicked by mistake, or you feel wrecked the day after)</span>
              </button>
            )}
            <span className="flex items-center gap-2">
              {/* Installing is a desktop job (site/CLAUDE.md): no file button on phones. */}
              <a
                href={`/workouts/${workout.file}`}
                download
                className="hidden md:inline-flex items-center min-h-9 px-3 rounded-sm border border-neutral-300 text-accent hover:bg-neutral-50 no-underline"
              >
                ⤓ .zwo
              </a>
              <button
                ref={doneRef}
                type="button"
                onClick={() => dialogRef.current?.showModal()}
                className="min-h-11 sm:min-h-9 px-4 rounded-sm bg-accent hover:bg-accent-hover text-white font-medium cursor-pointer"
              >
                Done ✓ <span className="font-normal">— {nextLabel}</span>
              </button>
            </span>
          </div>

          <dialog
            ref={dialogRef}
            aria-labelledby={dialogHeadingId}
            onClose={() => doneRef.current?.focus()}
            className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-sm border border-neutral-300 bg-white p-5 text-sm text-neutral-800 shadow-xl backdrop:bg-neutral-900/40"
          >
            <h3 id={dialogHeadingId} className="m-0 mb-3 text-base font-medium text-neutral-900">
              {stepEnds ? 'Before you move on — were all three fine?' : 'Were your knees fine, during and after?'}
            </h3>
            {stepEnds && (
              <ul className="m-0 mb-3 pl-5 space-y-1 list-disc">
                <li>Knees fine, during and after</li>
                <li>Cadence held</li>
                <li>Not wrecked the next day</li>
              </ul>
            )}
            <p className="m-0 mb-4 text-neutral-600">
              {stepEnds ? 'Any "no"' : 'Knee pain'} → ride the same session again next week instead. Knee pain that keeps
              coming back → stop torque work and see a professional.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => {
                  // Already closed: a second click of a double click.
                  if (!dialogRef.current?.open) return
                  dialogRef.current.close()
                  onDone()
                }}
                className="flex-1 min-h-11 sm:min-h-9 px-3 rounded-sm bg-accent hover:bg-accent-hover text-white font-medium cursor-pointer"
              >
                {stepEnds ? 'Yes, all fine — move on' : 'Yes, fine — mark it done'}
              </button>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="flex-1 min-h-11 sm:min-h-9 px-3 rounded-sm border border-neutral-300 text-neutral-800 hover:bg-neutral-50 cursor-pointer"
              >
                Not quite — ride it again next week
              </button>
            </div>
          </dialog>

        </div>
      </div>
    </section>
  )
}
