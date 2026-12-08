import { HATCH_STYLE } from './chart-model'
import { formatClock, formatDur, pct, type IntervalRow } from '../utils/session-shape'

const NAME: Record<IntervalRow['kind'], string> = {
  'warm-up': 'Warm-up',
  'cool-down': 'Cool-down',
  effort: 'Effort',
  recovery: 'Easy spin',
}

// A session as rows: warm-up, each distinct block once with its count, cool-down.
export default function IntervalTable({ rows, cadenceLabel }: { rows: IntervalRow[]; cadenceLabel?: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[13px] sm:text-sm border-collapse">
        <thead>
          <tr className="text-left text-xs text-neutral-500 border-b border-neutral-300">
            <th className="font-normal py-1.5 pr-3">Part</th>
            <th className="hidden sm:table-cell font-normal py-1.5 pr-3 text-right">Start</th>
            <th className="font-normal py-1.5 pr-3 text-right">Time</th>
            <th className="font-normal py-1.5 pr-3 text-right">Power</th>
            <th className="font-normal py-1.5">Cadence</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={`border-b border-neutral-200 ${r.cadence ? 'bg-amber-50/70' : ''}`}>
              <td className="py-1.5 pr-2 sm:pr-3">
                {r.count > 1 && <span className="text-neutral-600">{r.count}× </span>}
                {r.cadence && <span className="inline-block w-2.5 h-2.5 mr-1.5 align-middle" style={HATCH_STYLE} aria-hidden="true" />}
                <span className={r.kind === 'recovery' ? 'text-neutral-600' : 'text-neutral-900'}>
                  {/* Under 60% FTP: easy spin, as the calendar calls it; the ~65%
                      between HIIT and SIT efforts: recovery. */}
                  {r.kind === 'recovery' && r.power! >= 0.6 ? 'Recovery' : NAME[r.kind]}
                  {r.cadence && ', seated'}
                  {r.max && ', max effort'}
                </span>
              </td>
              <td className="hidden sm:table-cell py-1.5 pr-3 text-right text-neutral-500">{formatClock(r.start)}</td>
              <td className="py-1.5 pr-3 text-right">{formatDur(r.dur)}</td>
              <td className="py-1.5 pr-3 text-right whitespace-nowrap">
                {r.max ? 'all out' : r.power !== undefined ? pct(r.power) : `${pct(r.from!)} → ${pct(r.to!)}`}
              </td>
              <td className={`py-1.5 whitespace-nowrap ${r.cadence ? 'text-rpm' : 'text-neutral-500'}`}>
                {r.cadence ? cadenceLabel : r.kind === 'warm-up' ? 'normal' : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
