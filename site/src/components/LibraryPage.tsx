import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Cite from './Cite'
import KneeRules from './KneeRules'
import PowerProfile, { ProfileLegend } from './PowerProfile'
import SessionLog from './SessionLog'
import { chartWorkoutFor, cadenceLabelFor, durationMinFor } from './chart-data'
import { LIBRARY_WORKOUTS, SOURCES } from '../data'
import { torquePowerFor, torquePowerLabel } from '../utils/build-steps'
import { MAX_EFFORT_DRAWN, effortsLabel, formatDur, intervalRows, totalSec } from '../utils/session-shape'
import { newLogId, todayLocalIso } from '../utils/tracker'
import type { AppState, LogEntry, SourceCategory, Workout } from '../types'

interface Props {
  state: AppState
  setState: React.Dispatch<React.SetStateAction<AppState>>
  onExport: () => void
}

// Intensity groups as the research doc splits them (Torque Endurance and
// Threshold at or below threshold; TorqueMax, Rüegg and HIIT above it; SIT
// all-out sprints), in plain words. No coloured dot: it read as a key to the
// zone colours in the shapes (Tom, 2026-12-09).
const KIND: Record<Workout['kind'], string> = {
  moderate: 'medium',
  'above-threshold': 'hard',
  maximal: 'very hard',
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
export default function LibraryPage({ state, setState, onExport }: Props) {
  // Newest first; same-day entries in reverse click order.
  const newest = useMemo(
    () =>
      state.log
        .map((entry, idx) => ({ entry, idx }))
        .sort((a, b) => dayOf(b.entry.timestamp).localeCompare(dayOf(a.entry.timestamp)) || b.idx - a.idx)
        .map(({ entry }) => entry),
    [state.log],
  )
  const lastRidden = useMemo(() => {
    const m = new Map<string, string>()
    for (const e of newest) if (!m.has(e.workoutId)) m.set(e.workoutId, e.timestamp)
    return m
  }, [newest])

  function logRide(workoutId: string, isoDate: string) {
    const entry: LogEntry = {
      id: newLogId(),
      workoutId,
      timestamp: isoDate,
    }
    setState((prev) => ({ ...prev, log: [...prev.log, entry] }))
  }

  return (
    <>
      <h1 className="sr-only">Workout library and log</h1>

      <SessionLog entries={newest} setState={setState} onExport={onExport} />

      <p className="m-0 mb-4 text-sm text-neutral-800 max-w-4xl">
        <strong className="font-medium text-neutral-900">Free choice, no set order.</strong> New to torque work? Start with the plan. A hint (no source): mix medium
        sessions (Torque Endurance, Threshold) with harder ones (TorqueMax, Rüegg, HIIT, SIT). After the plan:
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
            <LibraryRow key={w.id} workout={w} lastRidden={lastRidden.get(w.id)} onLog={(date) => logRide(w.id, date)} />
          ))}
        </ul>
        <p className="m-0 px-4 pt-2 text-xs text-neutral-600 max-w-4xl">
          SIT sprints have no power target: you set the force. No source gives a lead-in to SIT; the study riders did it
          from day one, after years of training and three months of base work that included strength and jumping
          exercises.
          <Cite sourceKey="hebisz2024" />
        </p>
        <ProfileLegend className="px-4 py-2" />
      </section>
    </>
  )
}

function LibraryRow({ workout: w, lastRidden, onLog }: { workout: Workout; lastRidden?: string; onLog: (isoDate: string) => void }) {
  const chart = chartWorkoutFor(w)
  const rows = chart ? intervalRows(chart.blocks) : []
  const min = durationMinFor(w)
  // Sprints are drawn at MAX_EFFORT_DRAWN but have no %FTP target: "all out".
  const allOut = (torquePowerFor(w)?.power ?? 0) >= MAX_EFFORT_DRAWN
  const power = allOut ? 'all out' : torquePowerLabel(w)
  const hasMax = !allOut && rows.some((r) => r.max)
  const category = SOURCES[w.source]?.category
  // "50–60 rpm (sprint at free cadence)": seated applies to the low-cadence
  // blocks only, so the note goes after "seated", never before it.
  const [, rpm, cadenceNote] = cadenceLabelFor(w)?.match(/^(.*?)(?: \((.*)\))?$/) ?? []
  const seated = cadenceNote ? `seated; ${cadenceNote}` : 'seated'

  return (
    <li className="grid grid-cols-1 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_8rem_6rem_6rem_7rem_7rem] gap-x-3 gap-y-1.5 items-center px-4 py-3 border-b border-neutral-200">
      <div className="min-w-0">
        <h3 className="m-0 text-sm font-medium text-neutral-900">{w.name}</h3>
        <p className="m-0 text-xs text-neutral-600">{KIND[w.kind]}</p>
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
        <span className="text-rpm">
          {rpm}, {seated}
        </span>
        {min !== undefined && <span>{formatDur(min * 60)}</span>}
        {w.tss !== undefined && <span>TSS {w.tss}</span>}
      </p>
      <span className="hidden lg:block text-sm text-neutral-900">{effortsLabel(rows)}</span>
      <span className="hidden lg:block text-sm text-neutral-900">
        {power}
        {hasMax && <span className="block text-xs text-neutral-500">+ max sprints</span>}
      </span>
      <span className="hidden lg:block text-sm text-rpm">
        {rpm}
        <span className="block text-xs text-neutral-500">{seated}</span>
      </span>
      <span className="hidden lg:block text-sm text-neutral-900">
        {min !== undefined && formatDur(min * 60)}
        {w.tss !== undefined && <span className="block text-xs text-neutral-500">TSS {w.tss}</span>}
      </span>
      <div className="flex items-center gap-3 lg:flex-col lg:items-end lg:gap-1">
        <LogRide name={w.name} onLog={onLog} />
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

// "Log ride" opens a small box with the date (today unless changed) and a Log
// button: rides are often logged days later (Tom, 2026-12-09).
function LogRide({ name, onLog }: { name: string; onLog: (isoDate: string) => void }) {
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onPointer(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const today = todayLocalIso()

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setDate(today)
          setOpen((o) => !o)
        }}
        className="min-h-11 lg:min-h-8 px-3 rounded-sm bg-accent hover:bg-accent-hover text-white text-sm cursor-pointer whitespace-nowrap"
      >
        ✓ Log ride
      </button>
      {open && (
        <form
          aria-label={`Log ${name}`}
          onSubmit={(e) => {
            e.preventDefault()
            if (!date) return
            onLog(date)
            setOpen(false)
          }}
          className="absolute z-10 top-full mt-1 left-0 lg:left-auto lg:right-0 flex items-end gap-2 p-3 bg-white border border-neutral-300 rounded-sm shadow-md"
        >
          <label className="flex flex-col gap-1 text-xs text-neutral-600">
            Date ridden
            <input
              type="date"
              value={date}
              max={today}
              autoFocus
              onChange={(e) => setDate(e.target.value)}
              className="w-36 bg-white border border-neutral-300 rounded-sm px-1.5 py-1 text-sm text-neutral-900"
            />
          </label>
          <button
            type="submit"
            disabled={!date}
            className="min-h-11 lg:min-h-8 px-3 rounded-sm bg-accent enabled:hover:bg-accent-hover text-white text-sm cursor-pointer disabled:bg-neutral-400 disabled:cursor-not-allowed"
          >
            Log
          </button>
        </form>
      )}
    </div>
  )
}
