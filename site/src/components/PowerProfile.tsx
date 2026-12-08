// PowerProfile: one workout as a power-over-time picture, with the
// low-cadence (high-torque) parts marked by the amber hatched strip under
// them. It replaces WorkoutChart and keeps every requirement in
// documentation/workout-chart.md: proportional time, zone colours (Zwift's),
// neutral ramps, a gap between blocks, one mark per set (cadenceRegions), no
// mark where nothing is prescribed, an accessible label, pure SSR render.
//
// Two sizes:
//   row     — a fixed-height strip for tables (plan weeks, library). With
//             `scaleSec`, the width is the session's share of that length,
//             so every row in a table is drawn on one time scale.
//   session — the big chart of the next session: %FTP and time axes, a pale
//             band behind each low-cadence effort, and a label per effort.
//
// The bars are an SVG stretched to the box (preserveAspectRatio="none");
// everything with text or a pattern is HTML laid over it in percentages, so
// text stays readable and the hatch keeps its angle at any width.
import { ZONE_FILL, RAMP_FILL, POWER_SCALE_TOP, HATCH_STYLE, type ChartWorkout } from './chart-model'
import { cadenceRegions } from './chart-clustering'
import { formatClock, formatDur, pct, totalSec } from '../utils/session-shape'

const BAND_FILL = '#f6ece0' // behind a low-cadence effort, session size only

interface Props {
  workout: ChartWorkout
  size?: 'row' | 'session'
  // Draw on a shared time scale this long (seconds); default: the session's own.
  scaleSec?: number
  className?: string
}

function ariaLabel(workout: ChartWorkout): string {
  // Absence of a cadence prescription carries no claim: never say "free".
  return workout.cadenceLabel
    ? `${workout.title}: power over time; the low-cadence parts (${workout.cadenceLabel}, seated) are marked`
    : `${workout.title}: power over time`
}

export default function PowerProfile({ workout, size = 'row', scaleSec, className = '' }: Props) {
  const blocks = workout.blocks
  const total = totalSec(blocks)
  const widthPct = (total / (scaleSec ?? total)) * 100
  const session = size === 'session'
  const top = POWER_SCALE_TOP
  const gap = total * (session ? 0.0025 : 0.004)
  const regions = cadenceRegions(blocks)
  const xPct = (sec: number) => `${(sec / total) * 100}%`

  const starts: number[] = []
  blocks.reduce((t, b) => (starts.push(t), t + b.dur), 0)
  const efforts = blocks
    .map((b, i) => ({ b, start: starts[i] }))
    .filter(({ b }) => b.cadence)

  const bars = (
    <svg
      viewBox={`0 0 ${total} ${top}`}
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full overflow-visible"
      aria-hidden="true"
    >
      {session &&
        efforts.map(({ b, start }, i) => {
          const p = b.kind === 'block' ? b.power : Math.max(b.fromPower, b.toPower)
          return <rect key={`band-${i}`} x={start} y={0} width={b.dur} height={top - Math.min(p, top)} fill={BAND_FILL} />
        })}
      {blocks.map((b, i) => {
        const x = starts[i]
        const last = i === blocks.length - 1
        const w = !last && b.dur > gap * 3 ? b.dur - gap : b.dur
        if (b.kind === 'ramp') {
          const y1 = top - Math.min(b.fromPower, top)
          const y2 = top - Math.min(b.toPower, top)
          return <path key={i} d={`M ${x} ${top} L ${x} ${y1} L ${x + w} ${y2} L ${x + w} ${top} Z`} fill={RAMP_FILL} opacity={session ? 0.55 : 0.5} />
        }
        const h = Math.min(b.power, top)
        return <rect key={i} x={x} y={top - h} width={w} height={h} fill={ZONE_FILL[b.zone]} />
      })}
      <line
        x1={0}
        x2={total}
        y1={top - 1}
        y2={top - 1}
        stroke="var(--color-text-secondary)"
        strokeWidth={1}
        strokeDasharray="3 3"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )

  const hatch = (
    <div className={`relative ${session ? 'h-2 mt-0.5' : 'h-1.5 mt-px'}`}>
      {regions.map((r, i) => (
        <div key={i} className="absolute inset-y-0" style={{ ...HATCH_STYLE, left: xPct(r.start), width: xPct(r.dur) }} />
      ))}
    </div>
  )

  if (!session) {
    return (
      <div role="img" aria-label={ariaLabel(workout)} className={className} style={{ width: `${widthPct}%` }}>
        <div className="relative h-9">{bars}</div>
        {hatch}
      </div>
    )
  }

  // Session size: labels above, axes around.
  const ticks: number[] = []
  for (let t = 0; t <= total; t += 600) ticks.push(t)
  const label = workout.cadenceLabel

  return (
    <div role="img" aria-label={ariaLabel(workout)} className={`pl-9 pr-1 ${className}`}>
      {/* One label per low-cadence effort: duration, %FTP, cadence. Wide
          enough efforts get all three; narrow ones (and every one on phones)
          get their number. */}
      <div className="relative h-12 mb-1" aria-hidden="true">
        {efforts.map(({ b, start }, i) => {
          const p = b.kind === 'block' ? b.power : Math.max(b.fromPower, b.toPower)
          const wide = b.dur / total >= 0.055
          return (
            <div
              key={i}
              className="absolute bottom-0 -translate-x-1/2 text-center leading-tight"
              style={{ left: xPct(start + b.dur / 2) }}
            >
              {wide && (
                <div className="hidden md:block rounded-sm border border-neutral-300 bg-white px-1.5 py-0.5 text-[11px] whitespace-nowrap">
                  <div className="text-neutral-900">{formatDur(b.dur)}</div>
                  <div className="text-neutral-700">{pct(p)}</div>
                  {label && <div className="text-rpm">{label}</div>}
                </div>
              )}
              <div className={`${wide ? 'md:hidden' : ''} text-[11px] text-neutral-600`}>{i + 1}</div>
            </div>
          )
        })}
      </div>
      <div className="relative h-40 md:h-52">
        {bars}
        <span className="absolute -left-9 w-8 text-right text-[11px] text-neutral-500 -translate-y-1/2" style={{ top: `${((top - 1) / top) * 100}%` }}>
          100%
        </span>
        <span className="absolute -left-9 w-8 text-right text-[11px] text-neutral-500 -translate-y-1/2" style={{ top: `${((top - 0.5) / top) * 100}%` }}>
          50%
        </span>
        <span className="absolute right-0 text-[11px] text-neutral-500 -translate-y-full" style={{ top: `${((top - 1) / top) * 100}%` }}>
          FTP
        </span>
      </div>
      {hatch}
      <div className="relative h-5 mt-1" aria-hidden="true">
        {ticks.map((t) => (
          <span
            key={t}
            className={`absolute text-[11px] text-neutral-500 ${t === 0 ? '' : t >= total - 60 ? '-translate-x-full' : '-translate-x-1/2'} ${
              (t / 600) % 2 === 1 ? 'hidden sm:inline' : ''
            }`}
            style={{ left: xPct(t) }}
          >
            {formatClock(t)}
          </span>
        ))}
      </div>
    </div>
  )
}

// The key for the charts, one line.
export function ProfileLegend({ className = '' }: { className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-4 gap-y-1 m-0 text-xs text-neutral-600 ${className}`}>
      <span className="flex items-center gap-1.5">
        <span className="inline-block w-4 h-2" style={HATCH_STYLE} />
        low-cadence part, seated
      </span>
      <span className="flex items-center gap-1.5">
        <span className="inline-block w-4 border-t border-dashed border-neutral-600" />
        FTP (100%)
      </span>
      <span className="flex items-center gap-1.5">
        <span className="inline-block w-3 h-2.5 rounded-[1px]" style={{ background: RAMP_FILL, opacity: 0.55 }} />
        warm-up / cool-down
      </span>
      <span className="text-neutral-500">colours: Zwift's power zones</span>
    </p>
  )
}
