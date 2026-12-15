import { Link } from 'react-router-dom'

// The knee protection rules: the research doc's "Knee rules", in its order.
// Shown inside this week's card, above the Done button, as one calm
// amber line naming the before-ride rules; it opens to the full list and its
// sources. The after-ride rule (knee pain → repeat) is asked in the Done
// dialog every week. The list is in the DOM even when closed (a <details>),
// so the prerendered page and agents still read it.
export default function KneeRules() {
  return (
    <details className="group/knee border border-amber-300 bg-amber-50 rounded-sm text-neutral-800 text-sm">
      <summary className="flex items-start justify-between gap-3 px-3 py-2 cursor-pointer list-none select-none hover:bg-amber-100/60">
        <span>
          <span aria-hidden="true" className="text-amber-600">▲ </span>
          <strong className="text-neutral-900">Every session:</strong> seated · warm up first · stop if your knees
          ache · not below 50 rpm · not on consecutive days
        </span>
        <span className="flex-shrink-0 text-xs text-accent whitespace-nowrap">
          Knee safety <span className="inline-block group-open/knee:rotate-180 transition-transform">▾</span>
        </span>
      </summary>
      <div className="px-3 pb-3 pt-1 border-t border-amber-200">
        <ol className="mt-2 mb-0 pl-5 space-y-1 list-decimal">
          <li>
            <strong className="text-neutral-900">All low-cadence intervals are seated.</strong> Coach Neal Henderson keeps most big-gear efforts seated, mainly to work the glutes; joint compression is also a little lower.
          </li>
          <li>
            <strong className="text-neutral-900">Warm up first.</strong> Every workout starts with 15–20 minutes at normal cadence.
          </li>
          <li>
            <strong className="text-neutral-900">If your knees ache, stop the low-cadence work for today.</strong> Ride easy at normal cadence (end the workout, or switch ERG off from the action bar); don't push through.
          </li>
          <li>
            <strong className="text-neutral-900">Knee pain after a session → ride the same session again next week</strong> instead of moving on. If it keeps coming back, stop torque work and see a professional.
          </li>
          <li>
            <strong className="text-neutral-900">Not below 50 rpm.</strong> That is the bottom of most coaches' ranges.
          </li>
          <li>
            <strong className="text-neutral-900">Not on consecutive days.</strong> Leave at least a full day between high-torque sessions.
          </li>
        </ol>
        <p className="mt-2 mb-0 text-xs text-neutral-600">
          Where these come from: coach Neal Henderson keeps most big-gear efforts seated and says "if it hurts, stop doing it" (stopping for the day is the site's reading of it); not on consecutive days follows the coaching company CTS's advice for beginner and intermediate
          riders. Making these rules for every interval and every rider, repeating the week after knee pain, the 50 rpm floor and the shorter warm-up
          (the coaches' sessions use 30 minutes) have no source. Sources and reasons on the{' '}
          <Link to="/rationale#knee" className="text-accent hover:underline">rationale page</Link>.
        </p>
        <p className="mt-2 mb-0 text-xs text-neutral-600">
          Not for riders with a history of overuse injuries, particularly knee pain (coaching company EVOQ.BIKE). Knees struggling with it? Coach Neal Henderson pairs big-gear work with gym strength work ("if you haven't done the gym work, well, this might be too much for you"), and for riders with limitations who can't do gym work he goes nearer 70 rpm.
        </p>
      </div>
    </details>
  )
}
