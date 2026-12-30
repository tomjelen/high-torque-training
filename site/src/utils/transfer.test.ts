import { describe, expect, test } from 'vitest'
import { DEFAULT_STATE } from '../storage'
import type { AppState, LogEntry } from '../types'
import { applyImport, decodeTransfer, encodeTransfer, isTransferHash, omitsRides, planImport, type Transfer } from './transfer'

const state = (over: Partial<AppState> = {}): AppState => ({ ...DEFAULT_STATE, ...over })

let n = 0
const ride = (workoutId: string, timestamp: string): LogEntry => ({ id: `r${n++}`, workoutId, timestamp })

// n rides of one workout, one a day, oldest first, ending 2026-12-28.
const days = (count: number, workoutId = 'te-3x8'): LogEntry[] =>
  Array.from({ length: count }, (_, i) =>
    ride(workoutId, new Date(Date.UTC(2026, 11, 28 - (count - 1 - i))).toISOString().slice(0, 10)),
  )

const link = (over: Partial<Transfer> = {}): Transfer => ({
  buildProgress: 0,
  skippedAdaptation: false,
  rides: [],
  unknownRides: 0,
  ...over,
})

function decoded(hash: string): Transfer {
  const t = decodeTransfer(hash)
  if (!t) throw new Error(`unreadable: ${hash}`)
  return t
}

describe('encodeTransfer', () => {
  test('exact format', () => {
    const s = state({
      buildProgress: 6,
      skippedAdaptation: true,
      log: [ride('te-3x8', '2026-12-23'), ride('torquemax', '2026-12-28T12:00:00.000Z')],
    })
    expect(encodeTransfer(s)).toBe('#import=v1&p=6&s=1&log=torquemax~g27.te-3x8~g22&end=1')
  })

  test('leaves out what is not set', () => {
    expect(encodeTransfer(state())).toBe('#import=v1&p=0&end=1')
  })

  test('never carries the download date', () => {
    expect(encodeTransfer(state({ buildProgress: 6, workoutsDownloadedDate: '2026-01-01' }))).toBe('#import=v1&p=6&end=1')
  })

  test('keeps the 40 newest of 41, whatever the log order', () => {
    const [oldest, ...rest] = days(41)
    const s = state({ log: [...rest.slice(20), oldest, ...rest.slice(0, 20)] })
    const dates = decoded(encodeTransfer(s)).rides.map((r) => r.date)
    expect(dates).toHaveLength(40)
    expect(dates[0]).toBe('2026-12-28')
    expect(dates).not.toContain(oldest.timestamp)
    expect(omitsRides(s)).toBe(true)
    expect(omitsRides(state({ log: rest }))).toBe(false)
  })

  test('40 of the longest ids stay under 750 characters', () => {
    const s = state({ buildProgress: 12, skippedAdaptation: true, log: days(40, 'threshold-5x5') })
    expect(encodeTransfer(s).length).toBeLessThan(750)
  })

  test('rides of retired workouts stay behind and take no place among the 40', () => {
    const s = state({ log: [...days(40), ride('t1-entry', '2026-12-29')] })
    expect(encodeTransfer(s)).not.toContain('t1-entry')
    expect(decoded(encodeTransfer(s)).rides).toHaveLength(40)
    expect(omitsRides(s)).toBe(false)
  })

  test.each(['', '0202-12-28', '9999-12-28'])('an entry dated "%s" is left out instead of breaking the link', (date) => {
    const s = state({ log: [ride('te-3x8', date), ride('te-3x8', '2026-12-28')] })
    expect(encodeTransfer(s)).toBe('#import=v1&p=0&log=te-3x8~g27&end=1')
  })
})

describe('decodeTransfer', () => {
  test('round trip', () => {
    const s = state({ buildProgress: 6, skippedAdaptation: true, log: [ride('te-3x8', '2026-12-23'), ride('torquemax', '2026-12-28')] })
    expect(decodeTransfer(encodeTransfer(s))).toEqual({
      buildProgress: 6,
      skippedAdaptation: true,
      rides: [
        { workoutId: 'torquemax', date: '2026-12-28' },
        { workoutId: 'te-3x8', date: '2026-12-23' },
      ],
      unknownRides: 0,
    })
  })

  test.each([
    '#import=v2&p=6&end=1',
    '#import=v1&p=13&end=1',
    '#import=v1&p=x&end=1',
    '#import=v1&end=1',
    '#import=v1&p=6&log=te-3x8~g2', // cut short: no end marker
    '#import=v1&p=6&log=te-3x8&end=1',
    '#import=v1&p=6&log=te-3x8~!!&end=1',
    '#import=v1&p=6%&end=1', // damaged percent-encoding
  ])('broken: %s', (hash) => expect(decodeTransfer(hash)).toBeNull())

  test.each([
    '#import=v1&p=6&log=te-3x8%7Eg27&end=1',
    '#import=v1%26p=6%26log=te-3x8~g27%26end=1',
    '#import%3Dv1%26p%3D6%26log%3Dte-3x8%7Eg27%26end%3D1',
  ])('percent-encoded link still works: %s', (hash) => {
    expect(isTransferHash(hash)).toBe(true)
    expect(decodeTransfer(hash)).toEqual(link({ buildProgress: 6, rides: [{ workoutId: 'te-3x8', date: '2026-12-28' }] }))
  })

  test('unknown workout ids are dropped and counted', () => {
    const t = decoded('#import=v1&p=6&log=nope~g27.te-3x8~g27&end=1')
    expect(t.rides).toEqual([{ workoutId: 'te-3x8', date: '2026-12-28' }])
    expect(t.unknownRides).toBe(1)
  })

  test('skipped flag is ignored below week 4', () => {
    expect(decoded('#import=v1&p=2&s=1&end=1').skippedAdaptation).toBe(false)
    expect(decoded('#import=v1&p=4&s=1&end=1').skippedAdaptation).toBe(true)
  })
})

test('isTransferHash leaves the page anchors alone', () => {
  expect(isTransferHash('')).toBe(false)
  expect(isTransferHash('#next')).toBe(false)
  expect(isTransferHash('#100%')).toBe(false)
  expect(isTransferHash('#import=')).toBe(true)
})

describe('import', () => {
  test('furthest wins: ahead', () => {
    const here = state({ buildProgress: 4 })
    const t = link({ buildProgress: 6, skippedAdaptation: true })
    expect(planImport(here, t).progress).toEqual({ from: 4, to: 6 })
    expect(applyImport(here, t, true)).toMatchObject({ buildProgress: 6, skippedAdaptation: true })
  })

  test('ahead: the flag follows the link, also when it is off there', () => {
    const here = state({ buildProgress: 4, skippedAdaptation: true })
    expect(applyImport(here, link({ buildProgress: 6 }), true).skippedAdaptation).toBe(false)
  })

  test.each([6, 3])('level or behind changes nothing (link at %s)', (buildProgress) => {
    const here = state({ buildProgress: 6, skippedAdaptation: true })
    const t = link({ buildProgress })
    expect(planImport(here, t).progress).toBeNull()
    expect(applyImport(here, t, true)).toEqual(here)
  })

  test('plan declined', () => {
    const here = state({ buildProgress: 4 })
    const t = link({ buildProgress: 6, skippedAdaptation: true, rides: [{ workoutId: 'te-3x8', date: '2026-12-28' }] })
    const after = applyImport(here, t, false)
    expect(after).toMatchObject({ buildProgress: 4, skippedAdaptation: false })
    expect(after.log).toHaveLength(1)
  })

  test('same workout and date is the same ride', () => {
    const here = state({ log: [ride('te-3x8', '2026-12-28T12:00:00.000Z')] })
    expect(planImport(here, link({ rides: [{ workoutId: 'te-3x8', date: '2026-12-28' }] })).rides).toEqual([])
    // Another workout that day, or another day, is another ride.
    const others = [
      { workoutId: 'torquemax', date: '2026-12-28' },
      { workoutId: 'te-3x8', date: '2026-12-27' },
    ]
    expect(planImport(here, link({ rides: others })).rides).toEqual(others)
  })

  test('same ride twice in one link is added once', () => {
    const r = { workoutId: 'te-3x8', date: '2026-12-28' }
    expect(planImport(state(), link({ rides: [r, { ...r }] })).rides).toEqual([r])
  })

  test('import keeps existing entries and gives new ones unique ids', () => {
    const old = { ...ride('te-3x8', '2026-12-01'), notes: 'windy' }
    const t = link({ rides: [{ workoutId: 'torquemax', date: '2026-12-28' }, { workoutId: 'te-3x8', date: '2026-12-23' }] })
    const { log } = applyImport(state({ log: [old] }), t, true)
    expect(log[0]).toEqual(old)
    expect(log).toHaveLength(3)
    expect(new Set(log.map((e) => e.id)).size).toBe(3)
  })

  test('two rides on one day keep their order on the other device', () => {
    const from = state({ log: [ride('te-3x8', '2026-12-28'), ride('torquemax', '2026-12-28')] })
    const hash = encodeTransfer(from)
    expect(encodeTransfer(applyImport(state(), decoded(hash), true))).toBe(hash)
  })

  test('importing twice changes nothing the second time', () => {
    const t = link({ buildProgress: 6, rides: [{ workoutId: 'te-3x8', date: '2026-12-28' }] })
    const once = applyImport(state({ buildProgress: 2 }), t, true)
    expect(applyImport(once, t, true)).toEqual(once)
  })

  test('workoutsDownloadedDate survives an import', () => {
    const here = state({ workoutsDownloadedDate: '2026-01-01' })
    expect(applyImport(here, link({ buildProgress: 6 }), true).workoutsDownloadedDate).toBe('2026-01-01')
  })
})
