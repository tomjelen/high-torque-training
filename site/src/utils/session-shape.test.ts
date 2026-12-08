import { describe, it, expect, beforeAll } from 'vitest'
import { getChartBlocksMap, MAX_EFFORT_POWER } from '../../scripts/compute-chart-blocks.mjs'
import { MAX_EFFORT_DRAWN, formatClock, formatDur, intervalRows } from './session-shape'
import type { ChartBlock } from '../components/chart-model'

describe('session-shape', () => {
  let map: Record<string, { blocks: ChartBlock[] }>
  beforeAll(async () => {
    map = await getChartBlocksMap()
  })

  it('MAX_EFFORT_DRAWN matches the parser', () => {
    expect(MAX_EFFORT_DRAWN).toBe(MAX_EFFORT_POWER)
  })

  it('formats durations and clock times', () => {
    expect(formatDur(240)).toBe('4m')
    expect(formatDur(150)).toBe('2m30s')
    expect(formatDur(3900)).toBe('1h05m')
    expect(formatDur(30)).toBe('30s')
    expect(formatClock(900)).toBe('0:15')
    expect(formatClock(3900)).toBe('1:05')
  })

  it('Threshold 5×5: warm-up, 5 seated efforts, 4 recoveries, cool-down', () => {
    const rows = intervalRows(map['High Torque - Library/Threshold_5x5_95pct.zwo'].blocks)
    expect(rows.map((r) => [r.kind, r.count, r.dur, r.cadence])).toEqual([
      ['warm-up', 1, 900, false],
      ['effort', 5, 300, true],
      ['recovery', 4, 150, false],
      ['cool-down', 1, 600, false],
    ])
  })

  it('Rüegg: the sprints are their own max-effort row without a cadence', () => {
    const rows = intervalRows(map['High Torque - Library/Ruegg_VO2max_Sprint.zwo'].blocks)
    const sprint = rows.find((r) => r.max)
    expect(sprint).toMatchObject({ kind: 'effort', count: 3, dur: 60, cadence: false })
  })
})
