import AfterBuild from './AfterBuild'
import KneeRules from './KneeRules'
import { BUILD_WEEKS, workoutById } from '../data'
import { durationMinFor } from './chart-data'
import { formatDur } from '../utils/session-shape'

// The 12 weeks as ridden once each: total ride time and estimated TSS.
const WORKOUTS = BUILD_WEEKS.map((w) => workoutById(w.workoutIds[0])!)
const TOTAL_MIN = WORKOUTS.reduce((s, w) => s + (durationMinFor(w) ?? 0), 0)
const TOTAL_TSS = WORKOUTS.reduce((s, w) => s + (w.tss ?? 0), 0)

// The end of the build: a real moment, then "now what?".
export default function PlanDone({ onBackOneWeek }: { onBackOneWeek: () => void }) {
  return (
    <section id="plan-done" aria-labelledby="plan-done-heading" className="scroll-mt-16 border border-green-700/40 rounded-sm mb-5 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-4 px-4 py-3 bg-green-50 border-b border-green-700/30">
        <div>
          <p className="m-0 text-xs text-green-800">Adaptation and build ridden</p>
          <h2 id="plan-done-heading" className="m-0 text-xl sm:text-2xl font-normal text-neutral-900">
            Plan done ✓
          </h2>
        </div>
        <p className="m-0 text-sm text-neutral-700 text-right">
          12 weeks · {formatDur(TOTAL_MIN * 60)} of riding · TSS {TOTAL_TSS} (est.)
          <span className="block text-xs text-neutral-500">if each week was ridden once</span>
        </p>
      </div>
      <div className="px-4 py-4">
        <AfterBuild />
        <div className="mt-3">
          <KneeRules />
        </div>
        <button
          type="button"
          onClick={onBackOneWeek}
          className="mt-4 min-h-11 sm:min-h-0 text-xs text-accent hover:underline cursor-pointer"
        >
          ← Back one week <span className="text-neutral-500">(clicked by mistake)</span>
        </button>
      </div>
    </section>
  )
}
