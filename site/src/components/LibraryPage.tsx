import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import Cite from './Cite'
import KneeRules from './KneeRules'
import PowerProfile, { ProfileLegend } from './PowerProfile'
import SessionLog from './SessionLog'
import PrivacyPopover from './PrivacyPopover'
import { Stat } from './NextSession'
import { chartWorkoutFor, cadenceLabelFor, durationMinFor } from './chart-data'
import { LIBRARY_WORKOUTS, SOURCES, workoutById } from '../data'
import { torquePowerFor, torquePowerLabel } from '../utils/build-steps'
import { MAX_EFFORT_DRAWN, effortsLabel, formatDur, intervalRows, totalSec } from '../utils/session-shape'
import { calcGap, todayLocalIso } from '../utils/tracker'
import type { AppState, LogEntry, SourceCategory, Workout } from '../types'

interface Props {
  state: AppState
  setState: React.Dispatch<React.SetStateAction<AppState>>
}

// Intensity groups as the research doc splits them: Torque Endurance and
// Threshold at or below threshold; TorqueMax, Rüegg, HIIT and SIT above it.
const KIND: Record<Workout['kind'], { label: string; dot: string }> = {
  moderate: { label: 'at or below threshold', dot: 'bg-[#F4C430]' },
  'above-threshold': { label: 'above threshold', dot: 'bg-[#E68A2E]' },
  maximal: { label: 'above threshold (maximal sprints)', dot: 'bg-[#DC2626]' },
}

// Plain words for the source's trust category; the categories themselves
// are explained on the rationale page.
const CATEGORY: Record<SourceCategory, string> = {
  research: 'peer-reviewed study',
  'pro-team': 'pro team / elite coach',
  'coaching-business': 'coaching company',
  media: 'media',
}

const SCALE_SEC = Math.max(...LIBRARY_WORKOUTS.map((w) => totalSec(chartWorkoutFor(w)?.blocks ?? [])))

const dayOf = (ts: string) => ts.slice(0, 10)
function shortDate(iso: string): string {
  const [y, m, d] = dayOf(iso).split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

// The library and the log: free choice after the plan, and a record of what
// you rode and when. The plan's Done never writes here.
export default function LibraryPage({ state, setState }: Props) {
  const today = todayLocalIso()

  // Newest first; same-day entries in reverse click order.
  const newest = useMemo(
    () =>
      state.log
        .map((entry, idx) => ({ entry, idx }))
        .sort((a, b) => dayOf(b.entry.timestamp).localeCompare(dayOf(a.entry.timestamp)) || b.idx - a.idx)
        .map(({ entry }) => entry),
    [state.log],
  )
  const last = newest[0]
  const daysSince = last ? calcGap(last.timestamp, null, today) : null
  const twoToday = newest.filter((e) => dayOf(e.timestamp) === today).length > 1
  const lastRidden = useMemo(() => {
    const m = new Map<string, string>()
    for (const e of newest) if (!m.has(e.workoutId)) m.set(e.workoutId, e.timestamp)
    return m
  }, [newest])

  function rodeToday(workoutId: string) {
    const entry: LogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      workoutId,
      timestamp: todayLocalIso(),
    }
    setState((prev) => ({ ...prev, log: [...prev.log, entry] }))
  }

  return (
    <>
      <h1 className="sr-only">Workout library and log</h1>

      <section aria-label="Last session" className="border border-neutral-300 rounded-sm mb-4 bg-white">
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 px-4 py-3">
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <Stat
              label="Last session"
              value={daysSince === null ? '—' : daysSince === 0 ? 'today' : `${daysSince} ${daysSince === 1 ? 'day' : 'days'} ago`}
            />
            <Stat label="Workout" value={last ? (workoutById(last.workoutId)?.name ?? last.workoutId) : '—'} />
            <Stat label="Logged" value={String(state.log.length)} />
          </div>
          <div className="flex items-center gap-2 text-xs text-neutral-600">
            Saved in this browser only.
            <PrivacyPopover />
          </div>
        </div>
        {/* Before the next ride: yesterday's session, or two on one day. Not
            after every log (a warning on every click becomes wallpaper). */}
        {(daysSince === 1 || twoToday) && (
          <p className="m-0 px-4 py-2 border-t border-amber-300 bg-amber-50 text-sm text-amber-900">
            <span aria-hidden="true">▲ </span>
            {twoToday ? 'Two sessions logged today.' : 'Your last session was yesterday.'} Leave at least a full day
            between high-torque sessions.
            <Cite sourceKey="ctsRutberg" />
          </p>
        )}
      </section>

      <p className="m-0 mb-4 text-sm text-neutral-800 max-w-4xl">
        <strong className="font-medium text-neutral-900">Free choice, no set order.</strong> A hint of mine: mix moderate
        sessions (Torque Endurance, Threshold) with above-threshold ones (TorqueMax, Rüegg, HIIT, SIT). After the plan:
        about one a month to maintain, or 1–2 a week to keep going, never on consecutive days.{' '}
        <Link to="/rationale#after" className="text-accent hover:underline">
          Why →
        </Link>
      </p>
      <div className="mb-4 max-w-4xl">
        <KneeRules />
      </div>

      <section aria-labelledby="library-heading" className="border border-neutral-300 rounded-sm mb-5 bg-white">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-2.5 bg-neutral-100 border-b border-neutral-300">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 id="library-heading" className="m-0 text-base font-medium text-neutral-900">
              Library
            </h2>
            <span className="text-xs text-neutral-600">
              {LIBRARY_WORKOUTS.length} workouts · shapes on one time scale · the two adaptation sessions are in the plan
            </span>
          </div>
        </div>
        <div className="hidden lg:grid grid-cols-[minmax(0,15rem)_minmax(0,1fr)_8rem_6rem_6rem_7rem_7rem] gap-x-3 px-4 py-1.5 text-xs text-neutral-500 border-b border-neutral-300">
          <span>Workout</span>
          <span>Shape</span>
          <span>Efforts</span>
          <span>Power</span>
          <span>Cadence</span>
          <span>Time · TSS</span>
          <span />
        </div>
        <ul className="m-0 p-0 list-none">
          {LIBRARY_WORKOUTS.map((w) => (
            <LibraryRow key={w.id} workout={w} lastRidden={lastRidden.get(w.id)} onRode={() => rodeToday(w.id)} />
          ))}
        </ul>
        <ProfileLegend className="px-4 py-2" />
      </section>

      <SessionLog entries={newest} setState={setState} />
    </>
  )
}

function LibraryRow({ workout: w, lastRidden, onRode }: { workout: Workout; lastRidden?: string; onRode: () => void }) {
  const chart = chartWorkoutFor(w)
  const rows = chart ? intervalRows(chart.blocks) : []
  const min = durationMinFor(w)
  // Sprints are drawn at MAX_EFFORT_DRAWN but have no %FTP target: "all out".
  const allOut = (torquePowerFor(w)?.power ?? 0) >= MAX_EFFORT_DRAWN
  const power = allOut ? 'all out' : torquePowerLabel(w)
  const hasMax = !allOut && rows.some((r) => r.max)
  const category = SOURCES[w.source]?.category

  return (
    <li className="grid grid-cols-1 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_8rem_6rem_6rem_7rem_7rem] gap-x-3 gap-y-1.5 items-center px-4 py-3 border-b border-neutral-200">
      <div className="min-w-0">
        <h3 className="m-0 text-sm font-medium text-neutral-900">{w.name}</h3>
        <p className="m-0 text-xs text-neutral-600">
          <span className={`inline-block w-2 h-2 rounded-full mr-1 ${KIND[w.kind].dot}`} aria-hidden="true" />
          {KIND[w.kind].label}
        </p>
        <p className="m-0 mt-0.5 text-xs text-neutral-600">
          {w.people.join(', ')}
          <Cite sourceKey={w.source} />
          {category && <span> · {CATEGORY[category]}</span>}
        </p>
        {w.sourceNote && <p className="m-0 mt-0.5 text-xs text-neutral-500">{w.sourceNote}</p>}
      </div>
      <div className="min-w-0">{chart && <PowerProfile workout={{ ...chart, title: w.name }} scaleSec={SCALE_SEC} />}</div>
      {/* Phones and tablets: the numbers on one line. */}
      <p className="lg:hidden m-0 flex flex-wrap gap-x-3 text-xs text-neutral-700">
        <span>{effortsLabel(rows)}</span>
        <span>
          {power}
          {!allOut && ' FTP'}
          {hasMax && ' + max sprints'}
        </span>
        <span className="text-rpm">{cadenceLabelFor(w)}, seated</span>
        {min !== undefined && <span>{formatDur(min * 60)}</span>}
        {w.tss !== undefined && <span>TSS {w.tss}</span>}
      </p>
      <span className="hidden lg:block text-sm text-neutral-900">{effortsLabel(rows)}</span>
      <span className="hidden lg:block text-sm text-neutral-900">
        {power}
        {hasMax && <span className="block text-xs text-neutral-500">+ max sprints</span>}
      </span>
      <span className="hidden lg:block text-sm text-rpm">
        {cadenceLabelFor(w)?.replace(/ \(.*\)$/, '')}
        <span className="block text-xs text-neutral-500">seated</span>
      </span>
      <span className="hidden lg:block text-sm text-neutral-900">
        {min !== undefined && formatDur(min * 60)}
        {w.tss !== undefined && <span className="block text-xs text-neutral-500">TSS {w.tss}</span>}
      </span>
      <div className="flex items-center gap-3 lg:flex-col lg:items-end lg:gap-1">
        <button
          type="button"
          onClick={onRode}
          className="min-h-11 lg:min-h-8 px-3 rounded-sm bg-accent hover:bg-accent-hover text-white text-sm cursor-pointer whitespace-nowrap"
        >
          ✓ Rode it today
        </button>
        <span className="text-xs text-neutral-500 whitespace-nowrap">
          {lastRidden ? `last: ${shortDate(lastRidden)}` : 'not ridden yet'}
        </span>
        <a href={`/workouts/${w.file}`} download className="hidden md:inline text-xs text-accent hover:underline no-underline" title="Download .zwo">
          ⤓ .zwo
        </a>
      </div>
    </li>
  )
}
