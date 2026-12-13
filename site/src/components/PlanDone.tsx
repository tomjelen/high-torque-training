import AfterBuild from './AfterBuild'
import { BUILD_WEEKS, workoutById } from '../data'
import { durationMinFor } from './chart-data'

// The weeks ridden, each once, rounded (so repeated weeks don't need a
// footnote): ride time to the hour, estimated TSS to the hundred. Without
// the adaptation when the rider started at the build.
function totals(weeks: typeof BUILD_WEEKS) {
  const workouts = weeks.map((w) => workoutById(w.workoutIds[0])!)
  const min = workouts.reduce((s, w) => s + (durationMinFor(w) ?? 0), 0)
  const tss = workouts.reduce((s, w) => s + (w.tss ?? 0), 0)
  return { weeks: weeks.length, hours: Math.round(min / 60), tss: Math.round(tss / 100) * 100 }
}
const FULL = totals(BUILD_WEEKS)
const BUILD_ONLY = totals(BUILD_WEEKS.filter((w) => w.phase === 'build'))

// The end of the build: a real moment, then "now what?". No knee line here:
// rides after the plan start from the library, which shows it (Tom, 2026-12-09).
export default function PlanDone({ skippedAdaptation, onBackOneWeek }: { skippedAdaptation: boolean; onBackOneWeek: () => void }) {
  const t = skippedAdaptation ? BUILD_ONLY : FULL
  return (
    <section id="plan-done" aria-labelledby="plan-done-heading" className="scroll-mt-16 border border-green-700/40 rounded-sm mb-5 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-4 px-4 py-3 bg-green-50 border-b border-green-700/30">
        <div>
          <p className="m-0 text-xs text-green-800">{skippedAdaptation ? 'Build ridden' : 'Adaptation and build ridden'}</p>
          <h2 id="plan-done-heading" className="m-0 text-xl sm:text-2xl font-normal text-neutral-900">
            Plan done ✓
          </h2>
        </div>
        <p className="m-0 text-sm text-neutral-700 text-right">
          {t.weeks} weeks · ~{t.hours} hours of riding · TSS ~{t.tss}
        </p>
      </div>
      <div className="px-4 py-4">
        <AfterBuild />
        <button
          type="button"
          onClick={onBackOneWeek}
          className="block mt-4 min-h-11 sm:min-h-0 text-xs text-accent hover:underline cursor-pointer"
        >
          ← Back one week <span className="text-neutral-500">(clicked by mistake)</span>
        </button>
      </div>
    </section>
  )
}
