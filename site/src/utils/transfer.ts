import { workoutById } from '../data'
import { ADAPTATION_LENGTH, BUILD_LENGTH } from './build-plan'
import { newLogId } from './tracker'
import type { AppState, LogEntry } from '../types'

// Import/export between devices: the progress travels in the page address,
//   #import=v1&p=<weeks done>&s=1&log=<workout id>~<day>.<...>&end=1
// `s` is the "started at the build" flag, <day> counts days since 1970-01-01
// in base 36, and `end` shows the link wasn't cut short on the way.
const VERSION = 'v1'

// The newest rides only: a QR code with 40 still scans easily, and the older
// ones matter less (Tom, 2026-12-30).
export const MAX_RIDES = 40

export interface Ride {
  workoutId: string
  // YYYY-MM-DD
  date: string
}

export interface Transfer {
  buildProgress: number
  skippedAdaptation: boolean
  rides: Ride[]
  // Rides whose workout this site doesn't have.
  unknownRides: number
}

export interface ImportPlan {
  // null: this device is level or ahead.
  progress: { from: number; to: number } | null
  // Rides this device doesn't have yet, newest first.
  rides: Ride[]
  unknownRides: number
}

const DAY_MS = 24 * 60 * 60 * 1000
const RIDE = /^([a-z0-9-]+)~([0-9a-z]{1,4})$/

const encodeRide = (r: Ride) => `${r.workoutId}~${(Date.parse(r.date) / DAY_MS).toString(36)}`
const fromDay = (day: string) => new Date(parseInt(day, 36) * DAY_MS).toISOString().slice(0, 10)

// The same ride: same workout, same date. Log ids are random per device.
const rideKey = (r: Ride) => `${r.workoutId}~${r.date}`
const rideOf = (e: LogEntry): Ride => ({ workoutId: e.workoutId, date: e.timestamp.slice(0, 10) })

// Newest first, same-day rides in reverse log order (as the log shows them).
// Rides no device could import stay behind: a retired workout, or a date the
// link can't hold (a mistyped year), which would break the whole link.
function ridesNewestFirst(log: LogEntry[]): Ride[] {
  return log
    .map(rideOf)
    .filter((r) => workoutById(r.workoutId) && RIDE.test(encodeRide(r)))
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date))
}

// Some mail and chat apps percent-encode a link on the way.
function plain(hash: string): string {
  try {
    return decodeURIComponent(hash)
  } catch {
    return hash
  }
}

export function isTransferHash(hash: string): boolean {
  return plain(hash).startsWith('#import=')
}

export function omitsRides(state: AppState): boolean {
  return ridesNewestFirst(state.log).length > MAX_RIDES
}

export function encodeTransfer(state: AppState): string {
  const rides = ridesNewestFirst(state.log).slice(0, MAX_RIDES)
  return [
    `#import=${VERSION}`,
    `p=${state.buildProgress}`,
    state.skippedAdaptation && 's=1',
    rides.length > 0 && `log=${rides.map(encodeRide).join('.')}`,
    'end=1',
  ]
    .filter(Boolean)
    .join('&')
}

// null: not a complete, valid link.
export function decodeTransfer(hash: string): Transfer | null {
  const params = new URLSearchParams(plain(hash).slice(1))
  if (params.get('import') !== VERSION || params.get('end') !== '1') return null

  const p = params.get('p') ?? ''
  if (!/^\d+$/.test(p) || Number(p) > BUILD_LENGTH) return null
  const buildProgress = Number(p)

  const all: Ride[] = []
  for (const part of params.get('log')?.split('.') ?? []) {
    const m = RIDE.exec(part)
    if (!m) return null
    all.push({ workoutId: m[1], date: fromDay(m[2]) })
  }
  const rides = all.filter((r) => workoutById(r.workoutId))

  return {
    buildProgress,
    // Same rule as loadState: the flag means nothing before the build.
    skippedAdaptation: params.get('s') === '1' && buildProgress >= ADAPTATION_LENGTH,
    rides,
    unknownRides: all.length - rides.length,
  }
}

// What an import would change here: the furthest plan position wins, and the
// log keeps both sets of rides.
export function planImport(state: AppState, t: Transfer): ImportPlan {
  const seen = new Set(state.log.map((e) => rideKey(rideOf(e))))
  const rides = t.rides.filter((r) => {
    if (seen.has(rideKey(r))) return false
    seen.add(rideKey(r))
    return true
  })
  return {
    progress: t.buildProgress > state.buildProgress ? { from: state.buildProgress, to: t.buildProgress } : null,
    rides: rides.sort((a, b) => b.date.localeCompare(a.date)),
    unknownRides: t.unknownRides,
  }
}

export function applyImport(state: AppState, t: Transfer, includePlan: boolean): AppState {
  const { progress, rides } = planImport(state, t)
  const plan = progress && includePlan ? { buildProgress: progress.to, skippedAdaptation: t.skippedAdaptation } : {}
  // Oldest first, as if they had been logged here in that order.
  const added = [...rides].reverse().map((r) => ({ id: newLogId(), workoutId: r.workoutId, timestamp: r.date }))
  return { ...state, ...plan, log: [...state.log, ...added] }
}
