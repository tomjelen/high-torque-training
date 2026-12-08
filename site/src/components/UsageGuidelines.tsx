import Cite from './Cite'

export default function UsageGuidelines() {
  // The build's rules in full, with their sources. Wording follows the
  // research doc ("The move-on rule") and the calendar ("Moving on"). The
  // 12-week order is shown by the progression chart, "After the build" lives
  // in AfterBuildCard, and the every-session rules in the knee rules line (KneeRules).
  return (
    <details className="border border-neutral-300 rounded-sm bg-white mb-5 group/rules">
      <summary className="flex items-center justify-between gap-4 px-4 py-2.5 bg-neutral-100 cursor-pointer list-none select-none hover:bg-neutral-200/60 text-sm">
        <span className="text-neutral-600">
          <strong className="text-base font-medium text-neutral-900">Rules for the plan</strong>
          {' '}
          <span className="text-xs text-neutral-600">moving on, breaks, fitting it into ~10 hours a week</span>
        </span>
        <span className="text-accent text-xs flex-shrink-0 group-open/rules:rotate-180 transition-transform inline-block">▾</span>
      </summary>

      <div className="px-4 pb-4 pt-3 border-t border-neutral-300 text-sm text-neutral-800 flex flex-col gap-5 md:grid md:grid-cols-3 md:gap-6">
        <div>
          <h4 className="text-sm font-medium text-neutral-900 mb-2 mt-0">Moving on (my rule)</h4>
          <p className="m-0 mb-2">After the second ride of each session, move on to the next session only if:</p>
          <ul className="m-0 pl-5 space-y-1 list-disc">
            <li>your knees were fine, during and after;</li>
            <li>you held the cadence;</li>
            <li>you weren't wrecked the next day.</li>
          </ul>
          <p className="m-0 mt-2">
            <strong className="font-medium text-neutral-900">Any "no" → repeat last week's session.</strong> Knee pain → repeat last
            week's session instead of moving on; if it keeps coming back, stop torque work and see a professional.
            No source gives a move-on test; the nearest are the Roadman Cycling Podcast's "if your joints feel
            good" and coach Neal Henderson's "if it hurts, stop doing it".
            <Cite sourceKey="roadman" /><Cite sourceKey="henderson" />
          </p>
        </div>

        <div>
          <h4 className="text-sm font-medium text-neutral-900 mb-2 mt-0">Breaks and restarting</h4>
          <ul className="m-0 pl-5 space-y-1 list-disc">
            <li>
              After a break (illness, travel), the adaptation weeks 3–4 session is a good one to come back with. A suggestion of
              mine, not a rule.
            </li>
            <li>
              After a long break, restart the adaptation or the build, as you see fit: the plan's{' '}
              <strong className="font-medium text-neutral-900">Options</strong> menu has both.
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-medium text-neutral-900 mb-2 mt-0">Fitting it into ~10 hours/week (my suggestions)</h4>
          <ul className="m-0 pl-5 space-y-1 list-disc">
            <li>
              Swapping a torque session for one of your existing interval sessions is usually easier than adding one
              on top.
            </li>
            <li>Keep the long endurance ride and all other rides at normal cadence.</li>
            <li>All targets are %FTP, so they scale when your FTP changes.</li>
          </ul>
        </div>

      </div>
    </details>
  )
}
