// Numbers about a session's shape, read from its parsed .zwo blocks (the same
// blocks the chart draws), so the interval table and the chart can't disagree
// with the files. The cadence *label* ("50–60 rpm") still comes from data.ts:
// the .zwo only carries a point value (documentation/workout-chart.md).
import type { ChartBlock } from '../components/chart-model'

// Sprints (FreeRide/MaxEffort) are drawn at this power; they have no target.
// Same value as MAX_EFFORT_POWER in scripts/compute-chart-blocks.mjs (kept
// equal by session-shape.test.ts; that module reads files, so it can't be
// imported into the browser bundle).
export const MAX_EFFORT_DRAWN = 1.45

export function totalSec(blocks: ChartBlock[]): number {
  return blocks.reduce((s, b) => s + b.dur, 0)
}

// "4m", "2m30s", "1h05m", "30s".
export function formatDur(sec: number): string {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = Math.round(sec % 60)
  if (h > 0) return `${h}h${String(m).padStart(2, '0')}m`
  if (m > 0) return s > 0 ? `${m}m${String(s).padStart(2, '0')}s` : `${m}m`
  return `${s}s`
}

// "0:15", "1:05" (h:mm), for start times and the chart's time axis.
export function formatClock(sec: number): string {
  const totalMin = Math.round(sec / 60)
  return `${Math.floor(totalMin / 60)}:${String(totalMin % 60).padStart(2, '0')}`
}

export function pct(power: number): string {
  return `${Math.round(power * 100)}%`
}

export interface IntervalRow {
  kind: 'warm-up' | 'cool-down' | 'effort' | 'recovery'
  // How many times this exact block occurs (effort rows: the reps).
  count: number
  // Start of its first occurrence, in seconds.
  start: number
  dur: number
  // Steady blocks: one power. Ramps: from → to.
  power?: number
  from?: number
  to?: number
  // A cadence is prescribed (the low-cadence part).
  cadence: boolean
  max: boolean
}

// Below Zwift's tempo zone (<76% FTP) a steady block is a recovery.
const RECOVERY_BELOW = 0.76

// The session as a short table: warm-up, each distinct steady block once
// (with how often it occurs, in order of first appearance), cool-down.
export function intervalRows(blocks: ChartBlock[]): IntervalRow[] {
  const rows: IntervalRow[] = []
  const byKey = new Map<string, IntervalRow>()
  let t = 0
  blocks.forEach((b, i) => {
    if (b.kind === 'ramp') {
      rows.push({
        kind: i === 0 ? 'warm-up' : 'cool-down',
        count: 1,
        start: t,
        dur: b.dur,
        from: b.fromPower,
        to: b.toPower,
        cadence: !!b.cadence,
        max: false,
      })
    } else {
      const key = `${b.dur}|${b.power}|${b.cadence ? 1 : 0}`
      const seen = byKey.get(key)
      if (seen) seen.count++
      else {
        const row: IntervalRow = {
          kind: !b.cadence && b.power < RECOVERY_BELOW ? 'recovery' : 'effort',
          count: 1,
          start: t,
          dur: b.dur,
          power: b.power,
          cadence: !!b.cadence,
          max: b.power >= MAX_EFFORT_DRAWN,
        }
        byKey.set(key, row)
        rows.push(row)
      }
    }
    t += b.dur
  })
  return rows
}

// The low-cadence efforts as "5 × 5 min" ("6 × 2.5 min"), read from the file.
export function effortsLabel(rows: IntervalRow[]): string {
  const min = (sec: number) => `${Math.round((sec / 60) * 10) / 10} min`
  return rows
    .filter((r) => r.cadence && r.kind === 'effort')
    .map((r) => `${r.count} × ${r.dur < 60 ? `${r.dur} s` : min(r.dur)}`)
    .join(' + ')
}
