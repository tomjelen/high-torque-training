import { Fragment, useEffect, useRef, useState } from 'react'
import PowerProfile, { ProfileLegend } from './PowerProfile'
import { chartWorkoutFor, cadenceLabelFor, durationMinFor } from './chart-data'
import { BUILD_WEEKS } from '../data'
import { BUILD_STEPS, STEPS_BY_PHASE, phaseLength, phaseName, phaseStart, phaseWeek, stepTitle, weekStatus } from '../utils/build-steps'
import { ADAPTATION_LENGTH } from '../utils/build-plan'
import { effortsLabel, formatDur, intervalRows, totalSec } from '../utils/session-shape'
import type { BuildWeek } from '../types'

const stepOf = (week: BuildWeek) => BUILD_STEPS.find((s) => s.weeks.includes(week))!

// All twelve shapes on one time scale: the longest session sets it.
const SCALE_SEC = Math.max(...BUILD_STEPS.map((s) => totalSec(chartWorkoutFor(s.workout)?.blocks ?? [])))
const MAX_TSS = Math.max(...BUILD_STEPS.map((s) => s.workout.tss ?? 0))

// "95% → 110% → ~120%": the power steps of a part of the plan, from the files.
function powerSteps(phase: BuildWeek['phase']): string {
  const labels = STEPS_BY_PHASE[phase].map((s) => s.torqueLabel).filter(Boolean)
  return [...new Set(labels)].join(' → ')
}

const PHASE_NOTE: Record<BuildWeek['phase'], string> = {
  adaptation: `controlled, below threshold, at ${powerSteps('adaptation')} FTP, before the harder build sessions`,
  build: `power rises ${powerSteps('build')} FTP`,
}

const sessionOf = (week: BuildWeek) => {
  const w = stepOf(week).workout
  const chart = chartWorkoutFor(w)
  return { power: stepOf(week).torqueLabel, efforts: effortsLabel(chart ? intervalRows(chart.blocks) : []), cadence: cadenceLabelFor(w) ?? '' }
}
const lowestRpm = (cadence: string) => Math.min(...(cadence.match(/\d+/g) ?? []).map(Number))

// Where a week rides the same session as the week before at a lower cadence
// (adaptation weeks 2 → 3), the rows look identical: say so between them.
function cadenceDrop(week: BuildWeek): { from: string; to: string } | null {
  const prev = BUILD_WEEKS.find((w) => w.week === week.week - 1 && w.phase === week.phase)
  if (!prev || stepOf(prev) === stepOf(week)) return null
  const a = sessionOf(prev)
  const b = sessionOf(week)
  if (a.power !== b.power || a.efforts !== b.efforts || !(lowestRpm(b.cadence) < lowestRpm(a.cadence))) return null
  return { from: a.cadence.replace(/ rpm$/, ''), to: b.cadence }
}

interface Props {
  progress: number
  onRestart: (which: 'adaptation' | 'build') => void
}

// The plan at a glance: a training-load strip, then one row per week, each
// with its session's shape on the shared scale, so the plan visibly gets
// harder from top to bottom.
export default function PlanTable({ progress, onRestart }: Props) {
  return (
    <section aria-labelledby="plan-heading" className="border border-neutral-300 rounded-sm mb-5 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 bg-neutral-100 border-b border-neutral-300">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 id="plan-heading" className="m-0 text-base font-medium text-neutral-900">
            The 12-week plan
          </h2>
          <span className="text-xs text-neutral-600">two weeks on each session · one session a week · shapes on one time scale</span>
        </div>
        <PlanOptions progress={progress} onRestart={onRestart} />
      </div>

      <LoadStrip progress={progress} />

      <div className="hidden md:grid grid-cols-[5.5rem_minmax(0,1fr)_7rem_5rem_7rem_6rem] gap-x-3 px-4 py-1.5 text-xs text-neutral-500 border-y border-neutral-300">
        <span>Week</span>
        <span>Session: power over time</span>
        <span>Efforts</span>
        <span>Power</span>
        <span>Cadence</span>
        <span>Status</span>
      </div>

      {(['adaptation', 'build'] as const).map((phase) => (
        <div key={phase}>
          <p
            className={`m-0 px-4 py-1.5 text-xs border-b border-neutral-300 ${
              phase === 'adaptation' ? 'bg-adapt-soft text-adapt' : 'bg-build-soft text-build'
            }`}
          >
            <strong className="font-medium">{phaseName(phase)}</strong> · {phaseLength(phase)} weeks · {PHASE_NOTE[phase]}
          </p>
          <ol className="m-0 p-0 list-none">
            {BUILD_WEEKS.filter((w) => w.phase === phase).map((week) => {
              const drop = cadenceDrop(week)
              return (
                <Fragment key={week.week}>
                  {drop && (
                    // A note, not a week: kept out of the list's item count.
                    <li role="presentation" className="px-4 py-1 text-xs text-neutral-600 bg-neutral-50 border-b border-neutral-200">
                      <span aria-hidden="true">↓ </span>Same session, lower cadence:{' '}
                      <span className="text-rpm">{drop.to}</span> (was {drop.from})
                    </li>
                  )}
                  <WeekRow week={week} progress={progress} />
                </Fragment>
              )
            })}
          </ol>
        </div>
      ))}
      <ProfileLegend className="px-4 py-2" />
    </section>
  )
}

function WeekRow({ week, progress }: { week: BuildWeek; progress: number }) {
  const step = stepOf(week)
  const w = step.workout
  const chart = chartWorkoutFor(w)
  const status = weekStatus(week, progress)
  const min = durationMinFor(w)
  const rows = chart ? intervalRows(chart.blocks) : []
  const next = status === 'current'

  return (
    <li
      aria-current={next ? 'step' : undefined}
      className={`grid grid-cols-[3rem_minmax(0,1fr)] md:grid-cols-[5.5rem_minmax(0,1fr)_7rem_5rem_7rem_6rem] gap-x-3 items-center px-4 py-2 border-b border-neutral-200 ${
        next ? 'bg-accent-soft shadow-[inset_3px_0_0_var(--color-accent)]' : ''
      }`}
    >
      <div className="self-start md:self-center">
        <div className="text-xs text-neutral-500">{week.phase === 'adaptation' ? 'Adapt.' : 'Build'}</div>
        <div className="text-xl leading-none text-neutral-900">{phaseWeek(week)}</div>
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-2 text-xs mb-1">
          {min !== undefined && <span className="font-medium text-neutral-900">{formatDur(min * 60)}</span>}
          {w.tss !== undefined && <span className="text-neutral-600">TSS {w.tss}</span>}
          <span className="text-neutral-600 truncate">{stepTitle(step)}</span>
        </div>
        {chart && <PowerProfile workout={{ ...chart, title: w.name }} scaleSec={SCALE_SEC} />}
        {/* Phones: the numbers on one line under the shape. */}
        <div className="md:hidden flex flex-wrap gap-x-3 mt-1 text-xs text-neutral-700">
          <span>{effortsLabel(rows)}</span>
          <span>{step.torqueLabel} FTP</span>
          <span className="text-rpm">{cadenceLabelFor(w)}, seated</span>
          <StatusText status={status} />
        </div>
      </div>
      <div className="hidden md:block text-sm text-neutral-900">{effortsLabel(rows)}</div>
      <div className="hidden md:block text-sm text-neutral-900">
        {step.torqueLabel} <span className="text-xs text-neutral-500">FTP</span>
      </div>
      <div className="hidden md:block text-sm text-rpm">
        {cadenceLabelFor(w)} <span className="block text-xs text-neutral-500">seated</span>
      </div>
      <div className="hidden md:block text-sm">
        <StatusText status={status} />
      </div>
    </li>
  )
}

function StatusText({ status }: { status: ReturnType<typeof weekStatus> }) {
  if (status === 'done') return <span className="text-green-700">✓ done</span>
  if (status === 'current')
    return (
      <a href="#next" className="font-medium text-accent hover:underline">
        next ↑
      </a>
    )
  return <span className="text-neutral-500">upcoming</span>
}

// Estimated TSS per week, with the two parts of the plan under it and the
// weeks done filled in.
function LoadStrip({ progress }: { progress: number }) {
  return (
    <div className="px-4 pt-3 pb-3" aria-hidden="true">
      <div className="text-xs text-neutral-500 mb-1">TSS (est.) per week</div>
      <div className="grid grid-cols-12 gap-0.5 items-end h-12">
        {BUILD_WEEKS.map((week) => {
          const tss = stepOf(week).workout.tss ?? 0
          const status = weekStatus(week, progress)
          const adapt = week.phase === 'adaptation'
          const fill =
            status === 'done' ? (adapt ? 'bg-adapt' : 'bg-build') : adapt ? 'bg-adapt/25' : 'bg-build/25'
          return (
            <div key={week.week} className="flex flex-col justify-end h-full">
              <div
                className={`${fill} ${status === 'current' ? 'outline-2 outline-accent outline-offset-1' : ''}`}
                style={{ height: `${(tss / MAX_TSS) * 100}%` }}
              />
            </div>
          )
        })}
      </div>
      <div className="grid grid-cols-12 gap-0.5 mt-1">
        {BUILD_WEEKS.map((week) => (
          <span key={week.week} className={`text-[10px] text-center ${weekStatus(week, progress) === 'current' ? 'text-accent font-medium' : 'text-neutral-500'}`}>
            {phaseWeek(week)}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-12 gap-0.5 mt-1 text-[11px] text-white">
        <span className="bg-adapt px-2 py-0.5 truncate" style={{ gridColumn: `span ${ADAPTATION_LENGTH}` }}>
          Adaptation <span className="opacity-80">{phaseLength('adaptation')} weeks</span>
        </span>
        <span className="bg-build px-2 py-0.5 truncate" style={{ gridColumn: `span ${12 - ADAPTATION_LENGTH}` }}>
          Build <span className="opacity-80">{phaseLength('build')} weeks</span>
        </span>
      </div>
    </div>
  )
}

const RESTART_LABEL = { adaptation: 'Restart adaptation', build: 'Restart build' } as const

// Restarting is rare: a small menu, with a confirm step.
function PlanOptions({ progress, onRestart }: Props) {
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState<'adaptation' | 'build' | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    function close(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  useEffect(() => {
    if (!open) setConfirm(null)
  }, [open])

  // Restart only means something once that part has started.
  const options = (['adaptation', 'build'] as const).filter((p) => progress > phaseStart(p))
  if (options.length === 0) return null

  return (
    <div ref={ref} className="relative" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="min-h-11 sm:min-h-0 text-sm text-accent hover:underline cursor-pointer"
      >
        Options ▾
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-10 w-64 rounded-sm border border-neutral-300 bg-white shadow-lg p-2 text-sm">
          {confirm ? (
            <div className="p-1">
              <p className="m-0 mb-2 text-neutral-800">
                {RESTART_LABEL[confirm]}? Your progress goes back to {phaseName(confirm).toLowerCase()} week 1.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onRestart(confirm)
                    setOpen(false)
                  }}
                  className="min-h-11 sm:min-h-8 px-3 rounded-sm bg-accent hover:bg-accent-hover text-white cursor-pointer"
                >
                  Yes, restart
                </button>
                <button
                  type="button"
                  onClick={() => setConfirm(null)}
                  className="min-h-11 sm:min-h-8 px-3 rounded-sm border border-neutral-300 hover:bg-neutral-50 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              {options.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setConfirm(p)}
                  className="block w-full text-left min-h-11 sm:min-h-0 px-2 py-1.5 rounded-sm hover:bg-neutral-100 cursor-pointer"
                >
                  {RESTART_LABEL[p]}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
