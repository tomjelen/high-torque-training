import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Stat } from './NextSession'
import { cadenceRangeFor, durationMinFor } from './chart-data'
import { SOURCES } from '../data'
import { BUILD_STEPS } from '../utils/build-steps'
import { ADAPTATION_LENGTH, BUILD_LENGTH } from '../utils/build-plan'
import Cite from './Cite'

// Ride-time and cadence ranges of the plan, read from its sessions.
const minutes = BUILD_STEPS.map((s) => durationMinFor(s.workout) ?? 0)
const RIDE_TIME = `${Math.min(...minutes)}–${Math.max(...minutes)}`
const rpm = BUILD_STEPS.flatMap((s) => cadenceRangeFor(s.workout) ?? [])
const CADENCE = `${Math.min(...rpm)}–${Math.max(...rpm)}`

const link = 'text-accent hover:underline'

// What the plan is, why, and who it's for. In full on a first visit (before
// week 1 is done, or when opened again); afterwards one line that opens it.
export default function PlanIntro({ started }: { started: boolean }) {
  const [open, setOpen] = useState(false)

  const collapsed = started && !open
  // The full text stays in the HTML when collapsed (prerendered pages, agents).
  return (
    <>
      {collapsed && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border border-neutral-300 rounded-sm bg-neutral-50 px-4 py-2 mb-4 text-sm">
          <p className="m-0 text-neutral-700">
            An 8-week build, one seated high-torque session a week, with 4 weeks of adaptation first if you're new to
            torque work.
          </p>
          <span className="flex gap-4">
            <button type="button" onClick={() => setOpen(true)} className="min-h-11 sm:min-h-0 text-accent hover:underline cursor-pointer">
              What is this?
            </button>
            <Link to="/rationale" className={link}>
              Rationale
            </Link>
          </span>
        </div>
      )}
      <section aria-labelledby="intro-heading" hidden={collapsed} className="border border-neutral-300 rounded-sm mb-5 bg-white lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="px-4 py-4 lg:border-r border-neutral-300">
          <div className="flex items-start justify-between gap-4">
            <h1 id="intro-heading" className="m-0 text-xl sm:text-2xl font-normal text-neutral-900">
              A free high-torque plan for Zwift
            </h1>
            {started && (
              <button type="button" onClick={() => setOpen(false)} className="min-h-11 sm:min-h-0 text-sm text-accent hover:underline cursor-pointer flex-shrink-0">
                Hide
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-3 my-3">
            <Stat label="Build" value={String(BUILD_LENGTH - ADAPTATION_LENGTH)} unit="weeks" />
            <Stat label="Sessions" value="1" unit="a week" />
            <Stat label="Ride time" value={RIDE_TIME} unit="min" />
            <Stat label="Cadence" value={`${CADENCE} rpm`} rpm />
            <Stat label="Position" value="seated" />
          </div>

          <div className="flex flex-col gap-3 text-[15px] leading-relaxed text-neutral-800">
            <p className="m-0">
              <strong className="font-medium text-neutral-900">What it is.</strong> High-torque training is low cadence
              at meaningful power, seated: an 8-week build, one session a week, stepping up from 95% to ~120% FTP.
              If you're new to torque work, a 4-week adaptation comes first. All your other rides stay at normal
              cadence.
            </p>
            <p className="m-0">
              <strong className="font-medium text-neutral-900">Why it might work.</strong> In an 8-week study,
              <sup className="text-neutral-500">1</sup> cyclists who rode their sprint and high-intensity intervals at
              50–70 rpm improved absolute VO2max by <strong className="font-medium">+8.7%</strong>, VO2max per kg by{' '}
              <strong className="font-medium">+8.8%</strong> and max aerobic power by{' '}
              <strong className="font-medium">+8.1%</strong>, all significant. The same intervals at free cadence above
              80 rpm gave +4.6% absolute VO2max (significant), but the +3.7% per kg and +3.0% max aerobic power were not
              significant. These are the study's results, not this plan's: one small study of young women. I read it as evidence that hard low-cadence work can help; the plan is not a copy of it, and only build weeks 7–8 use its sessions.
            </p>
            <p className="m-0">
              <strong className="font-medium text-neutral-900">Why it starts gently.</strong> At the same power, each
              pedal stroke has to carry more force: 60 rpm is 1.5 times the force per stroke of 90 rpm. More force per
              stroke also means more load on the knee in each stroke,<sup className="text-neutral-500">2</sup> hence the four-week
              adaptation, at a controlled, below-threshold effort, before the harder build sessions. Already riding
              seated low-cadence intervals, with no knee trouble? You can start at the build: Options, in the plan
              below.
            </p>
          </div>

          <details className="mt-3 text-sm text-neutral-600 group">
            <summary className="inline-flex items-center min-h-11 sm:min-h-0 cursor-pointer list-none text-accent hover:underline select-none">
              Caveats and sourcing <span className="ml-1 inline-block group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <div className="mt-2 flex flex-col gap-3 pl-3 border-l-2 border-neutral-200">
              <p className="m-0">
                <sup className="mr-1">1</sup>
                Hebisz &amp; Hebisz (2024),{' '}
                <a href={SOURCES.hebisz2024.url} target="_blank" rel="noopener noreferrer" className={link}>
                  "Greater improvement in aerobic capacity after a polarized training program including cycling interval
                  training at low cadence (50–70 rpm) than freely chosen cadence (above 80 rpm),"
                </a>{' '}
                PLoS ONE (full text read). 24 well-trained female cyclists aged 17–20 finished, 12 per group. The
                often-quoted "+8.7% vs +4.6%" is absolute VO2max (litres per minute), not per kg. The difference between the groups was significant for max aerobic power and VO2max per kg, but not for absolute VO2max. The paper reports no monitoring of
                knee pain or injuries, and every hard session was at low cadence, which is not the same as adding one
                torque session a week. The other studies are thin and mixed; the rationale page goes through them.
              </p>
              <p className="m-0">
                <sup className="mr-1">2</sup>
                In 56 recreational cyclists riding at 60–100 rpm, crank torque best explained the knee load in each pedal
                stroke (Ebbecke 2026, full text). At second-threshold power, 90 rpm gave a 29% smaller kneecap
                compressive force than 70 rpm in 12 competitive cyclists (Bini &amp; Hume 2013, abstract only). Neither
                went below 60 rpm, and Ebbecke's highest torque was about 42 Nm (calculated); the harder build sessions reach about 48 Nm at 250 W FTP. Applying them there is an extrapolation (no source).
                The adaptation weeks combine three coaches' advice for riders new to torque work (Wakefield, Henderson,
                Schep); the combination, the four-week arrangement and letting riders already used to torque work skip it have no source.
              </p>
              <p className="m-0">
                Inspired by this{' '}
                <a href={SOURCES.roadman.url} target="_blank" rel="noopener noreferrer" className={link}>
                  Roadman Cycling Podcast episode
                </a>
                .{' '}
                <Link to="/rationale" className={link}>
                  The full rationale and sources →
                </Link>
              </p>
            </div>
          </details>
        </div>

        <dl className="m-0 px-4 py-3 text-sm grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 border-t lg:border-t-0 border-neutral-300">
          <Fact term="Who it's for">
            A cyclist doing ~10 hours/week of mixed Zwift and outdoor training: fit, consistent, used to structured
            intervals. Not a beginner, but not a full-time athlete either.
          </Fact>
          <Fact term="Not for">
            Riders with a history of overuse injuries, particularly knee pain
            <Cite sourceKey="evoq" />.
          </Fact>
          <Fact term="When">
            Coaches run this work in a stretch of weeks or with a seasonal emphasis (CTS: low-cadence work for a few weeks in the
            build; EVOQ: year-round, the bulk in base, 1–2 sessions a month in season). The build takes {BUILD_LENGTH - ADAPTATION_LENGTH} weeks, {BUILD_LENGTH} with the adaptation first, more if you repeat a week. A suggestion (no source): count back from when your season starts, or use the plan to get
            dialled in on high-torque work. After it, maintain (about one session a month) or keep going (1–2 a week).
          </Fact>
          <Fact term="Progress">
            No dates: progress is your place in the plan, so a skipped week doesn't put you behind.
          </Fact>
          <Fact term="Who's behind it">
            I'm Tom, a cyclist, not a coach. I want this grounded in studies and named coaches, not bro-science, so
            everything points to its source. Where none of them gives an answer, the page says "no source" and how I filled the gap.{' '}
            <Link to="/about" className={link}>
              About →
            </Link>
          </Fact>
        </dl>
      </section>
    </>
  )
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="py-2 text-neutral-500 border-b border-neutral-200">{term}</dt>
      <dd className="m-0 py-2 text-neutral-800 border-b border-neutral-200">{children}</dd>
    </>
  )
}
