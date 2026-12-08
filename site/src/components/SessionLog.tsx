import { useMemo } from 'react'
import { workoutById } from '../data'
import { calcGap, formatGapTitle, isTooClose, todayLocalIso } from '../utils/tracker'
import TrackerStrip, { type DayKind } from './TrackerStrip'
import TrackerLog, { type AnnotatedEntry } from './TrackerLog'
import type { AppState, LogEntry } from '../types'

interface Props {
  // Newest first.
  entries: LogEntry[]
  setState: React.Dispatch<React.SetStateAction<AppState>>
}

// Unknown ids (retired ids still in an old browser's localStorage) fall back
// to the raw id so old log entries still render. They still count as rides.
function workoutName(workoutId: string): string {
  return workoutById(workoutId)?.name ?? workoutId
}

const dayOf = (timestamp: string) => timestamp.slice(0, 10)

function formatDateLabel(isoTimestamp: string): string {
  const [y, m, d] = dayOf(isoTimestamp).split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

// The log of library sessions: the last 30 days and the entries, which can
// be re-dated or deleted. Library rows add entries; the plan never does.
export default function SessionLog({ entries: sortedLog, setState }: Props) {
  const todayIso = todayLocalIso()

  function onDeleteEntry(id: string) {
    setState((prev) => ({ ...prev, log: prev.log.filter((e) => e.id !== id) }))
  }

  function onSetEntryDate(id: string, isoDate: string) {
    setState((prev) => ({
      ...prev,
      log: prev.log.map((e) => (e.id === id ? { ...e, timestamp: isoDate } : e)),
    }))
  }

  // One colour for a session day; the warning colour when the day holds two
  // sessions or sits next to another session day (not on consecutive days).
  const dayMap = useMemo(() => {
    const days = [...new Set(sortedLog.map((e) => dayOf(e.timestamp)))]
    const map = new Map<string, DayKind>()
    for (const day of days) {
      const count = sortedLog.filter((e) => dayOf(e.timestamp) === day).length
      map.set(day, count > 1 ? 'too-close' : 'session')
    }
    for (let i = 1; i < days.length; i++) {
      if (isTooClose(calcGap(days[i], days[i - 1], todayIso))) {
        map.set(days[i], 'too-close')
        map.set(days[i - 1], 'too-close')
      }
    }
    return map
  }, [sortedLog, todayIso])

  const annotated = useMemo((): AnnotatedEntry[] => {
    return sortedLog.map((entry, i) => {
      const nextEntry = i === 0 ? null : sortedLog[i - 1]
      const gap = calcGap(entry.timestamp, nextEntry?.timestamp ?? null, todayIso)
      // The warning sits on the newer session of a too-close pair: that is the
      // one that came too soon. Its gap is measured back to the previous session.
      const olderEntry = sortedLog[i + 1]
      const gapToOlder = olderEntry ? calcGap(olderEntry.timestamp, entry.timestamp, todayIso) : null
      const tooClose = gapToOlder !== null && isTooClose(gapToOlder)
      return {
        id: entry.id,
        name: workoutName(entry.workoutId),
        tooClose,
        warning: tooClose ? formatGapTitle(gapToOlder, false) : null,
        dateLabel: formatDateLabel(entry.timestamp),
        isoDate: dayOf(entry.timestamp),
        gap,
        isFirst: i === 0,
      }
    })
  }, [sortedLog, todayIso])

  return (
    <section id="log" aria-labelledby="log-heading" className="scroll-mt-16 border border-neutral-300 rounded-sm mb-5 bg-white">
      <div className="flex flex-wrap items-baseline gap-x-3 px-4 py-2.5 bg-neutral-100 border-b border-neutral-300">
        <h2 id="log-heading" className="m-0 text-base font-medium text-neutral-900">
          Log
        </h2>
        <span className="text-xs text-neutral-600">library sessions · tap a date to change it</span>
      </div>
      <div className="px-4 py-3 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-x-8">
        <TrackerStrip dayMap={dayMap} />
        <TrackerLog entries={annotated} onDeleteEntry={onDeleteEntry} onSetEntryDate={onSetEntryDate} />
      </div>
    </section>
  )
}
