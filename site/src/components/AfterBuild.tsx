import { Link } from 'react-router-dom'
import Cite from './Cite'

// "After the build": the two ways to go on, the mixing hint, where the
// evidence ends, and the way on to the library. Wording follows the
// research doc's "After the build" and the calendar.
export default function AfterBuild() {
  return (
    <div id="after-build" className="scroll-mt-16 text-sm text-neutral-800">
      <h3 className="m-0 mb-2 text-base font-medium text-neutral-900">Now what? Choose one:</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <div className="border border-neutral-300 rounded-sm p-3">
          <p className="m-0 mb-1 font-medium text-neutral-900">Maintain: about one torque session a month</p>
          <p className="m-0 text-neutral-700">
            EVOQ gives 1–2 a month to maintain in season; using it after the build whatever the season, and picking one a month, has no source.
            <Cite sourceKey="evoq" />
          </p>
        </div>
        <div className="border border-neutral-300 rounded-sm p-3">
          <p className="m-0 mb-1 font-medium text-neutral-900">Keep going: 1–2 sessions a week, never on consecutive days</p>
          <p className="m-0 text-neutral-700">
            Combining these has no source: Jim Rutberg of the coaching company CTS says beginner and intermediate riders
            should separate these workouts "by at least a full day"; coach Neal Henderson does "about one of these sessions a week at most two"; the coaching
            company EVOQ says to start with one a week and work up to two in base season (1–2 a month in season).
            <Cite sourceKey="ctsRutberg" />
            <Cite sourceKey="henderson" />
            <Cite sourceKey="evoq" />
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="m-0">
          <strong className="font-medium text-neutral-900">Free choice from the library.</strong> No rotation, no "next
          session". A hint (no source): mix medium sessions (Torque Endurance, Threshold) with harder ones (TorqueMax,
          Rüegg, HIIT, SIT).
        </p>
        <p className="m-0">
          <strong className="font-medium text-neutral-900">Where the evidence ends.</strong> The research backs particular
          workouts, each tested inside its own multi-week program: Hebisz's HIIT and SIT, which the library uses, and
          de Pablos' near-maximal efforts, which it doesn't. No study tested this site's arrangement. After the build no source says what order to ride things in.
          Each workout keeps its own source label.
        </p>
      </div>
      <Link
        to="/library"
        className="inline-flex items-center mt-4 min-h-11 px-4 rounded-sm bg-accent hover:bg-accent-hover text-white text-base no-underline"
      >
        Go to the library →
      </Link>
    </div>
  )
}
