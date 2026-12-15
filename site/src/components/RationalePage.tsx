import { Link } from 'react-router-dom'
import { RATIONALE_SECTIONS, SOURCES } from '../data'
import Cite from './Cite'
import SourcesList from './SourcesList'

// The page body mirrors research/high-torque-training-research.md section by
// section. That document is the source of truth: change it first, then this.
// Reading layout: a numbered contents list beside a narrow text column on
// wide screens (sticky), above it on phones.
export default function RationalePage({ lastReviewed }: { lastReviewed: string }) {
  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,46rem)] lg:gap-10 lg:justify-center">
      <nav aria-label="Contents" className="mb-6 lg:mb-0">
        <div className="lg:sticky lg:top-16 border border-neutral-300 rounded-sm bg-neutral-50 text-sm max-h-[calc(100vh-5rem)] overflow-y-auto">
          <p className="m-0 px-3 py-2 text-xs text-neutral-500 border-b border-neutral-300">Contents</p>
          <ol className="m-0 p-0 list-none py-1">
            {RATIONALE_SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex gap-2 px-3 py-1 text-neutral-800 hover:bg-neutral-100 hover:text-accent no-underline">
                  <span className="w-5 flex-shrink-0 text-right text-neutral-500">{i + 1}</span>
                  <span>{s.heading}</span>
                </a>
              </li>
            ))}
            <li>
              <a href="#sources-list" className="flex gap-2 px-3 py-1 text-neutral-800 hover:bg-neutral-100 hover:text-accent no-underline">
                <span className="w-5 flex-shrink-0" />
                <span>Sources</span>
              </a>
            </li>
          </ol>
        </div>
      </nav>

      <article className="min-w-0">
        <header className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-normal text-neutral-900 m-0 mb-1">The Science and Rationale</h1>
          <p className="text-neutral-600 m-0">
            An 8-week torque build, with a 4-week adaptation first if you're new to it, then your choice. Why the
            workouts are built the way they are, where each number comes from, and how solid the evidence is.
          </p>
          <dl className="flex flex-wrap gap-x-8 gap-y-2 mt-3 mb-0 pb-4 border-b-2 border-neutral-800 text-sm">
            <div>
              <dt className="text-xs text-neutral-500">Last reviewed</dt>
              <dd className="m-0 text-neutral-900">{lastReviewed}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Sections</dt>
              <dd className="m-0 text-neutral-900">{RATIONALE_SECTIONS.length}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Sources</dt>
              <dd className="m-0 text-neutral-900">{Object.keys(SOURCES).length}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Author</dt>
              <dd className="m-0">
                <Link to="/about" className="text-accent hover:underline">
                  Tom Jelen
                </Link>
              </dd>
            </div>
          </dl>
        </header>

        <div className="rationale-content">
          {RATIONALE_SECTIONS.map((s, i) => (
            <details key={s.id} id={s.id} open className="scroll-mt-16 border-b border-neutral-200 mb-1">
              <summary className="group/sec py-3 cursor-pointer list-none select-none">
                <h2 className="text-xl font-normal text-neutral-900 m-0 inline group-hover/sec:text-accent">
                  <span className="text-neutral-400 mr-2">{i + 1}</span>
                  {s.heading}
                </h2>
              </summary>
              <div className="pb-4">{renderBody(s.id)}</div>
            </details>
          ))}
        </div>

        <SourcesList />
      </article>
    </div>
  )
}

function renderBody(id: string) {
  switch (id) {
    case 'who':
      return (
        <>
          <p>
            A cyclist doing ~10 hours/week of mixed Zwift and outdoor training: fit, consistent, used to structured
            intervals. Not a beginner, but not a full-time athlete either.
          </p>
          <p>
            This page explains the reasoning and evidence behind the training, including where the evidence is thin, and where each number comes from. The
            workout library says <strong>what</strong> to ride. The program is an 8-week build, one torque session a
            week: four seated sessions, two weeks each, stepping up from 95% to ~120% FTP at 50–70 rpm. If you are
            new to torque work, ride the 4-week adaptation at 80% FTP first. After that you choose: maintain, keep
            going, or stop for a while.
          </p>
        </>
      )

    case 'sources':
      return (
        <>
          <p>Every source except Zwift's support pages (cited only for how the app works; product documentation) carries one of four trust categories:</p>
          <div className="table-scroll" role="region" aria-label="How to read the sources" tabIndex={0}>
          <table>
            <thead>
              <tr><th>Category</th><th>What it means</th><th>Sources here</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Research</strong></td>
                <td>Peer-reviewed studies, plus one conference abstract, marked as such. Where only the abstract was read, I say "abstract only" and claim nothing beyond it.</td>
                <td>Hebisz 2024, de Pablos 2026, Nimmerichter 2012, Kristoffersen 2014, Paton 2009, Barranco-Gil 2024, Hansen &amp; Rønnestad 2017, Ahlquist 1992, Bini &amp; Hume 2013, Johnston 2017, Ebbecke 2026, Pallarés 2025, Barranco-Gil 2025, de Pablos 2025 (conference abstract), de Pablos 2026 review</td>
              </tr>
              <tr>
                <td><strong>Elite / pro-team coach</strong></td>
                <td>Coaches who work with elite and WorldTour riders.</td>
                <td>Peter Schep (EF Pro Cycling), John Wakefield (Red Bull – BORA – hansgrohe), Neal Henderson</td>
              </tr>
              <tr>
                <td><strong>Coaching business</strong></td>
                <td>Established coaching companies that publish their methods.</td>
                <td>EVOQ.BIKE (Landry Bobo, Brendan Housler), CTS (Jim Rutberg, Adam Pulford)</td>
              </tr>
              <tr>
                <td><strong>Media relay</strong></td>
                <td>
                  Outlets that report on other people's work. I follow them to their own sources and never use them
                  as the basis for a number. A podcast where the coach speaks (Fast Talk with Henderson, That
                  Triathlon Show with Wakefield, the EVOQ podcast) counts as that coach's source, not as media relay.
                </td>
                <td>Roadman Cycling Podcast, Knowledge is Watt</td>
              </tr>
            </tbody>
          </table>
          </div>
          <p>
            Where no study or coach gives an answer, the text says <strong>no source</strong> and how the gap was
            filled, usually with a sensible value inside what the sources do give. Numbers worked out from other numbers
            are marked <strong>calculated</strong>, and values worked out from a paper's data{' '}
            <strong>estimated</strong>. I'm a cyclist, not a coach (see <Link to="/about">About</Link>).
          </p>
        </>
      )

    case 'core':
      return (
        <>
          <p>
            Most cyclists pedal at 80–100 rpm (no source). Dropping to 50–70 rpm at the same power means each pedal stroke has to
            carry more force. That is what "high torque" means. Torque in newton-metres (Nm) is power × 60 ÷ (2π ×
            cadence): 300 W at 60 rpm is about 48 Nm. At the same power, 60 rpm is 1.5 times the force per stroke of 90 rpm. The formula is standard physics, also written out by John Wakefield.
            <Cite sourceKey="wakefieldS2S" />
          </p>
          <p>
            Torque figures on this page assume a 250 W FTP and the middle of the cadence range. They are averages over
            a pedal revolution at the target power; within each stroke the force peaks well above them.
          </p>
          <p>
            <strong>Fibre recruitment (indirect evidence).</strong> In eight men riding 30 min at ~85% of aerobic
            capacity, fast-twitch (type II) fibres lost more glycogen at 50 rpm than at 100 rpm (abstract only). That
            suggests lower cadence at the same effort uses more fast-twitch fibres. It is indirect evidence from one
            small study.<Cite sourceKey="ahlquist1992" />
          </p>
          <p>
            <strong>How much force, really?</strong> In 11 cyclists measured from the first ventilatory threshold (VT1, steady endurance riding) up to maximal aerobic
            power, at free, 40, 60 and 80 rpm and in all-out resisted sprints, the force per pedal stroke rose with
            intensity and with lower cadence, but stayed below 54% of the rider's maximum "for all conditions, even
            during the so-called 'torque training'" (abstract only).<Cite sourceKey="barrancoGil2024" /> Torque
            intervals put more force on each stroke than normal riding, but they are endurance work, not strength
            training (see "Torque intervals and the gym" below).
          </p>
        </>
      )

    case 'evidence':
      return (
        <>
          <p>The honest summary of the studies below:</p>
          <ul>
            <li>
              <strong>High intensity at low cadence</strong> has one small positive trial against free cadence (Hebisz 2024), and an older, smaller trial of low-cadence sprints mixed with jumps points the same way (Paton 2009, abstract only; compared with 110–120 rpm, not free cadence).
            </li>
            <li>
              <strong>Near-maximal force efforts</strong> have two positive trials from one research group: Barranco-Gil and Pallarés 2025 (two papers on one trial) for strength and sprint power, against a control group of lifters who had stopped lifting, and de Pablos 2026 (HIGH-Load) for sprint power and thigh-muscle size. In de Pablos 2026 the difference between the high- and low-load groups was not statistically significant. No library workout
              uses this format.
            </li>
            <li>
              <strong>Moderate, threshold-level torque sessions</strong> have thin and mixed evidence: a small,
              tentative positive result (Nimmerichter 2012), a null result at 40 rpm and an intensity its authors call zone 2 (Kristoffersen 2014), de Pablos'
              low-load group (5 × 4 min at about 80–85% FTP, estimated, and 50 rpm), which showed no significant change within the
              group but did beat the control group on one measure, and the same protocol in an earlier trial by that
              group, which changed nothing (de Pablos 2025, conference abstract).
            </li>
            <li>
              Hebisz and de Pablos each tested their own multi-week arrangement.{' '}
              <strong>No study has tested this site's arrangement</strong> (the order of the build, the two weeks per
              session, what to do after the build).
            </li>
          </ul>
          <p>
            The moderate sessions in the plan (adaptation, Torque Endurance, Threshold) are{' '}
            <strong>coaching practice</strong>: preparation and muscular endurance. The tested session closest to the adaptation sessions, de Pablos' low-load intervals, did not improve anything within the group in either trial; the closest to Threshold, Nimmerichter's, was a small, tentative positive. The study
            with the clearest result
            is about the above-threshold sessions.
          </p>
          <p>
            A 2017 systematic review of seven studies found "no strong evidence for a benefit of training at low
            cadences", and tentatively recommended including low-cadence bouts "at moderate to maximal intensity"
            (abstract only). It searched up to April 2016, so it predates Hebisz 2024 and de Pablos 2026.
            <Cite sourceKey="hansen2017" />
          </p>

          <h4>Hebisz &amp; Hebisz 2024: the key study</h4>
          <p>
            <strong>What they did.</strong> 26 well-trained female cyclists aged 17–20 (two excluded due to infections, 12 per group) followed the same 8-week polarised program, built from a 4-day cycle repeated back to back: sprint
            intervals (SIT), high-intensity intervals (HIIT), a long easy ride, an active-rest day. One group rode the
            SIT and HIIT at low cadence, the other at free cadence above 80 rpm. Full text read.
            <Cite sourceKey="hebisz2024" />
          </p>
          <p>
            <strong>Who the riders were.</strong> Before day one they had at least 3 years of training, trained at
            least 10 hours a week, raced at least 15 times a year, and had done 3 months of base training that
            included core work, running with jumping exercises and lower-limb strength training. So "no lead-in" was
            true of the low cadence, not of their preparation.
          </p>
          <p>
            <strong>Where they rode.</strong> Outdoors; the SIT and HIIT efforts uphill on 6–9% grades.
          </p>
          <p>
            <strong>Safety valve.</strong> If a rider's morning heart-rate variability (HRV, a readiness measure) was
            low, that day's HIIT was ridden for the same time at the power of the first ventilatory threshold (VT1,
            roughly the top of easy riding) instead. In the recovery cycles the main set was cut by 50%. This is the
            study's own "tired → turn it down".
          </p>
          <p><strong>What they found:</strong></p>
          <div className="table-scroll" role="region" aria-label="What they found" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>Group</th>
                <th>Absolute VO2max change (L/min)</th>
                <th>VO2max per kg change (ml/kg/min)</th>
                <th>Max aerobic power (Pmax) change</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Low cadence (50–70 rpm)</td>
                <td><strong>+8.7%</strong> (3.09 → 3.36, significant, p &lt; 0.001)</td>
                <td><strong>+8.8%</strong> (54.5 → 59.3, significant, p &lt; 0.001)</td>
                <td><strong>+8.1%</strong> (268.8 → 290.7 W, significant, p = 0.001)</td>
              </tr>
              <tr>
                <td>Free cadence (&gt;80 rpm)</td>
                <td>+4.6% (3.02 → 3.16, significant, p = 0.032)</td>
                <td>+3.7% (54.4 → 56.4, <strong>not</strong> significant, p = 0.108)</td>
                <td>+3.0% (259.8 → 267.5 W, <strong>not</strong> significant, p = 0.423)</td>
              </tr>
            </tbody>
          </table>
          </div>
          <p>
            Values from Hebisz &amp; Hebisz (2024), Table 2. The often-quoted "+8.7% vs +4.6%" is absolute VO2max
            (litres of oxygen per minute), not VO2max per kg of body weight.
          </p>
          <p>
            The difference between the groups was significant for Pmax (η² = 0.18, p = 0.03), VO2max per kg (η² =
            0.23, p = 0.02) and maximal ventilation (VEmax; η² = 0.17, p = 0.04), but not for absolute VO2max; η² of
            0.14 or more is usually called a large effect. In the free-cadence group only
            absolute VO2max (litres per minute) rose significantly. Gross efficiency did not change in either group.
            VT2 (the second ventilatory threshold, roughly FTP) was only tested within each group: it rose 17.5% in
            the low-cadence group (197.7 → 232.3 W, p = 0.001) and 3.7% in the free-cadence group (195.7 → 203.0 W,
            not significant, p = 0.132). VT1 rose 21.8% in the low-cadence group (p = 0.002) and 7.9% in the
            free-cadence group (not significant), but the paper reports no significant difference between the groups
            for VT1.
          </p>
          <p>
            <strong>Limits.</strong> One small study of young women. The paper reports no monitoring of knee pain or
            injuries. And every hard session was at low cadence for 8 weeks, which is not the same as adding one
            torque session a week to normal training.
          </p>

          <p><strong>The study protocol:</strong></p>
          <div className="table-scroll" role="region" aria-label="The study protocol" tabIndex={0}>
          <table>
            <thead>
              <tr><th>Day</th><th>Session</th><th>Weeks 1–4</th><th>Weeks 5–8</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>SIT</td>
                <td>
                  8 × 30 s maximal at <strong>50–60 rpm</strong> (2 sets of 4), 90 s active rest "similar to the power
                  at VT1", 25 min between sets "also at low intensity". ~80 min including warm-up.
                </td>
                <td>12 × 30 s (3 sets of 4), same rests. ~110 min.</td>
              </tr>
              <tr>
                <td>2</td>
                <td>HIIT</td>
                <td>
                  4 × 4 min at 90–100% of Pmax at <strong>60–70 rpm</strong>, 8 min active rest "at an intensity
                  similar to the power achieved at VT1". ~85 min including warm-up.
                </td>
                <td>6 × 4 min, same intensity and cadence. ~110 min.</td>
              </tr>
              <tr><td>3</td><td>Long easy ride</td><td>~150 min at about VT1 power</td><td>~180 min</td></tr>
              <tr><td>4</td><td>Active rest</td><td>~60 min at 20% less power than VT1</td><td>~80 min</td></tr>
            </tbody>
          </table>
          </div>
          <p>
            SIT is at <strong>50–60 rpm</strong>, HIIT at <strong>60–70 rpm</strong>. They are not interchangeable.
            The paper gives no reason for the 25-minute break between SIT sets.
          </p>

          <p><strong>Translating the study's intensity to %FTP (estimated).</strong></p>
          <p>
            The study gives HIIT as 90–100% of Pmax, where Pmax came from a test with 3-minute steps rising by 40 W
            (which gives a lower "max" than a 1-minute ramp test; no source). It gives no FTP. From the study's own baseline
            values (Table 2: low-cadence group Pmax 268.8 W, VT2 197.7 W, VT1 129.0 W; free-cadence group 259.8,
            195.7, 128.4 W), 90–100% of Pmax is 1.19–1.36 × VT2. Taking FTP ≈ VT2 (the second ventilatory threshold,
            close to FTP), that is <strong>~120–136% FTP</strong>, using the riders' starting fitness. The low-cadence
            group's VT2 rose more than its Pmax (+17.5% vs +8.1%), so with the end-of-study values the same prescription
            is ~113–132% FTP (calculated from Table 2; the paper doesn't say whether targets were updated during the
            study). The HIIT files use ~120%: the low end against the riders' starting fitness, mid-range against their
            end-of-study fitness. FTP is usually at or a little below VT2 (no source); if so, ~120% FTP is a little
            easier than the study's intensity.{' '}
            <strong>It is estimated, and the most uncertain number in the library.</strong>
          </p>
          <p>
            The same arithmetic puts "similar to VT1" at about 65% FTP (VT1/VT2 = 0.65), so the in-session recoveries
            in HIIT and SIT are ~65% FTP (estimated). The study's separate active-rest days were lower, at about 52% FTP by
            the same arithmetic.
          </p>

          <h4>de Pablos 2026: torque sessions added to normal training</h4>
          <p>
            46 well-trained men, 10 weeks (abstract only). A control group (n = 15) kept their usual training. Two
            groups <strong>added</strong> two torque sessions a week to it: the closest match to adding torque work to your own training, though with two sessions a week, not one.
            <Cite sourceKey="dePablos2026" />
          </p>
          <ul>
            <li>
              <strong>HIGH-Load</strong> (n = 16): all-out pedalling against 70% of maximum dynamic force (the most
              force a rider can put into a stroke). Improved within the group (Wingate sprint peak and mean power,
              maximal aerobic power, ventilatory thresholds, thigh-muscle size) and beat control on Wingate power and
              thigh-muscle size.
            </li>
            <li>
              <strong>LOW-Load</strong> (n = 15): 4-minute intervals against 35% of maximum dynamic force. No
              significant change within the group, but <strong>beat control on Wingate mean power</strong> (p =
              0.008).
            </li>
            <li>
              <strong>HIGH vs LOW: not significantly different.</strong> The authors say HIGH-Load's advantage "should
              be confirmed in larger studies".
            </li>
          </ul>
          <p>
            <strong>The protocols</strong> come from the same authors' 2026 review (full text):
            <Cite sourceKey="dePablos2026Review" />
          </p>
          <ul>
              <li>
                <strong>LOW-Load:</strong> 5 × 4 min at 70% of maximal aerobic power at 50 rpm. That is roughly 80–85%
                FTP (estimated: in the group's 2025 conference-abstract trial, de Pablos 2025 below, 70% of maximal aerobic power was 79–86% of the respiratory
                compensation point, which is about VT2, taken here as FTP). It is close to the adaptation weeks 3–4
                session (4 × 4 min at 80% FTP, 50–60 rpm). The review calls low-load torque work "representative of
                traditional torque practices", with "limited or inconsistent effects".
              </li>
              <li>
                <strong>HIGH-Load:</strong> 5 sets of 7 all-out pedal strokes on a 6% slope, in a gear heavy enough for
                70% of maximum force (40–50 rpm). In the Barranco-Gil/Pallarés 2025 trial the same format was ridden seated from a standstill.<Cite sourceKey="pallares2025" /> No library workout uses it, so de Pablos is not evidence
                for the SIT sessions.
              </li>
          </ul>
          <p>
            <strong>An earlier trial by the same group</strong> (conference abstract, read in full): 27 well-trained
            men, 10 weeks, 9 per group. The torque group did the same 5 × 4 min at 70% of maximal aerobic power and 50
            rpm (2 min rest), twice a week: no significant change in any measure. A squat group (5 × 7 at 70% of the
            one-rep maximum) improved maximal aerobic power by 5% and both ventilatory thresholds by 4%. It is not
            known whether its riders overlap with the 2026 trial.<Cite sourceKey="dePablos2025" />
          </p>

          <h4>Nimmerichter 2012: a close cousin of Threshold 5×5</h4>
          <p>
            18 male cyclists, 4 weeks, twice a week (abstract only): six 5-minute bouts at the power of the
            respiratory compensation point (roughly threshold), one group uphill at 60 rpm, one on the flat at 100
            rpm, plus a control group. Lab tests showed "no significant group effects". In 20-minute uphill and flat time trials the 60-rpm group gained 4.4% uphill and 1.5% on the flat; the 100-rpm group −1.3% uphill and +2.6% on the
            flat; control +4.0% uphill and −3.5% on the flat. Only the 60-rpm group improved on both, but control
            gained almost as much uphill, and on the flat the 100-rpm group gained more. Cadence and terrain changed
            together (60 rpm uphill, 100 rpm on the flat), so the study can't separate the two. The authors say the
            higher forces "are potentially beneficial". In short: <strong>a small trial with a tentative positive
            result.</strong>
            <Cite sourceKey="nimmerichter2012" />
          </p>

          <h4>Kristoffersen 2014: a null result at 40 rpm</h4>
          <p>
            22 well-trained veteran cyclists (mean age ~47), 12 weeks (full text read). The low-cadence group added 5 ×
            6 min at 40 rpm at 73–82% of max heart rate twice a week: no significant effect on any measure. The comparison group added 90 min a week at free cadence and the same intensity, and improved within its own group (VO2max, lactate-threshold power, 30-min power); the only significant difference between the groups the paper reports is in the change in freely chosen cadence. 40 rpm is below this site's 50-rpm floor, intensity was set by heart rate at what the authors call zone 2 (they put Nimmerichter's sessions higher, at 85–90% of max heart rate), no group trained without adding anything, and the comparison group was prescribed more time at the target heart rate (90 min a week against 60 min of 40-rpm
            intervals), so it is not a clean "moderate intensity doesn't work" result.
            <Cite sourceKey="kristoffersen2014" />
          </p>

          <h4>Paton 2009: low-cadence sprints, an older and smaller trial</h4>
          <p>
            18 road cyclists, 4 weeks (abstract only). Both groups replaced part of their usual training with eight 30-minute sessions: sets of explosive single-leg jumps alternating with sets of high-intensity sprints on an ergometer, at 60–70 rpm or at 110–120 rpm. The low-cadence group improved more than the high-cadence group: by 2.5% in 60-second mean power, 3.6% in peak power in an incremental test and 7.0% in power at 4 mM lactate. Only the last is clear of zero within the study's 90% confidence limits (±4.8%, ±3.7% and ±5.9%). The authors conclude that low cadence is &quot;probably more effective&quot;. The comparison was 110–120 rpm, not free cadence; jumps were part of every session; and the sessions replaced training rather than adding to it. No library workout includes the jumps; the nearest is the SIT session (Hebisz; 30-second sprints at 50–60 rpm, a little lower than Paton's 60–70). In short: <strong>a small trial pointing the same way as Hebisz, with wide margins.</strong>
            <Cite sourceKey="paton2009" />
          </p>
        </>
      )

    case 'floor':
      return (
        <>
          <ul>
            <li>
              <strong>EVOQ (Landry Bobo, written):</strong>{' '}
              <em>"If you go below tempo into zone 2, you probably won't be producing enough torque to make a
              meaningful difference."</em>
              <Cite sourceKey="evoq" />
            </li>
            <li>
              <strong>CTS (Adam Pulford, video):</strong> low cadence at lower power "doesn't make you stronger"; "in my opinion, you should go harder than zone two in order to see benefit here."<Cite sourceKey="ctsPulford" />
            </li>
            <li>
              <strong>CTS (Jim Rutberg, written):</strong> tempo or sweet-spot power, 76–85% or 88–94% of threshold,
              at about 50–55 rpm.<Cite sourceKey="ctsRutberg" />
            </li>
            <li>
              <strong>Henderson:</strong> riders just starting do tempo at 75–85% of threshold.
              <Cite sourceKey="henderson" />
            </li>
          </ul>
          <p>
            So every session in the plan is at 80% FTP or above. Why not start with Zone 2 low-cadence riding? EVOQ
            and CTS both say to go harder than zone 2. No trial has tested where the floor lies.
          </p>
          <p>
            Wakefield, the source for adaptation weeks 1–2, puts his efforts "below thresholds", at "upper zone 2 into middle zone 3" on his own zone model (on air; the episode page says "below threshold" and puts four-minute efforts in upper zone 2). Zone boundaries differ between models, so "zone 2" is not one number.
            The plan's 80% FTP sits inside Henderson's and Schep's ranges; no source picks the exact point.
            <Cite sourceKey="wakefieldTts465" />
          </p>
        </>
      )

    case 'gym':
      return (
        <>
          <p>
            Torque intervals are not strength training. Even in "torque training", pedal force stays below about 54%
            of the rider's maximum (abstract only, n = 11).<Cite sourceKey="barrancoGil2024" /> Twelve weeks of 40-rpm intervals did not change leg strength (only 7 of the low-cadence riders were tested) (full text),<Cite sourceKey="kristoffersen2014" /> and a 2026
            review by the Barranco-Gil 2024 research group concludes that "traditional low-load torque approaches do not provide
            sufficient mechanical overload for strength development" (full text).<Cite sourceKey="dePablos2026Review" />{' '}
            Henderson describes long big-gear efforts as "truly a muscular endurance type of thing".
            <Cite sourceKey="henderson" />
          </p>
          <p>
            The exception is near-maximal efforts. In one trial, 5 sets of 7 all-out seated pedal strokes in a heavy gear (43 rpm in the paper's example), twice a week for 10 weeks, matched full squats at the same relative load for strength, Wingate sprint power and thigh-muscle size, measured against a control group of experienced lifters who had stopped their gym work and lost strength; the on-bike group's thigh-muscle gain was a non-significant trend within the group (Barranco-Gil 2025, abstract only; Pallarés 2025, full text; two papers from
            the same trial).<Cite sourceKey="barrancoGil2025" />
            <Cite sourceKey="pallares2025" /> No library workout is like that.
          </p>
          <p>The coaches pair torque work with lifting, in different ways:</p>
          <ul>
            <li>
              <strong>EVOQ (written):</strong> the bulk of torque work in base season "when you are also lifting in
              the gym". EVOQ suggests lifting in the morning and doing torque intervals later the same day, and calls the reasoning behind it "totally theoretical".<Cite sourceKey="evoq" />
            </li>
            <li>
              <strong>CTS (Pulford, video):</strong> heavy lifting is the focus in base; low-cadence torque intervals start in the build to "transfer" that strength to the bike, and from the first peak into the race season he keeps strength work in the gym at a lower load. Unlike EVOQ, he starts the on-bike low-cadence intervals in the build, not in base.
              <Cite sourceKey="ctsPulford" />
            </li>
            <li>
              <strong>EF (written):</strong> Noemi Rüegg does gym work (squats, box jumps) in winter and torque work on
              the bike in season.<Cite sourceKey="ef" />
            </li>
            <li>
              <strong>Henderson:</strong> "a firm believer in an appropriate strength and
              conditioning program"; "if you haven't done the gym work, well, this might be too much for you".
              <Cite sourceKey="henderson" />
            </li>
          </ul>
          <p>This site doesn't cover gym training and has no gym programme.</p>
        </>
      )

    case 'knee':
      return (
        <>
          <p>This is the main practical concern.</p>
          <ul>
            <li>
              <strong>What the research shows.</strong>
              <ul>
                <li>
                  At second-threshold power, 90 rpm gave a 29% smaller kneecap (patellofemoral) compressive force than 70
                  rpm in 12 competitive cyclists, and at 90 rpm maximal power gave 18% more kneecap force than threshold power. The main knee-joint (tibiofemoral) forces were "not largely affected" (abstract only).<Cite sourceKey="bini2013" />
                </li>
                <li>
                  In 56 recreational cyclists (19 with knee osteoarthritis), riding seated at 60, 80 and 100 rpm, crank
                  torque best explained the knee load in each pedal stroke. Over an hour the load was not higher at low
                  cadence: more force per stroke and fewer strokes cancelled out. In the riders with osteoarthritis, one
                  of the knee loads rose more with torque (full text).<Cite sourceKey="ebbecke2026" />
                </li>
                <li>Neither study went below 60 rpm. Ebbecke's highest torque was about 41.5 Nm (261 W at 60 rpm, calculated); at 250 W FTP the build's threshold and above-threshold sessions reach about 41–48 Nm (calculated), more for a stronger rider. Applying the studies to 50–55 rpm and to those torques is an extrapolation (no source). The library's SIT sprints are all-out at 50–60 rpm, so their torque is higher still (no source); no study measured knee load there.</li>
                <li>
                  A 2017 systematic review of 14 small studies of low to moderate quality found that cadence, power and
                  bike set-up change the forces around the knee, but so few studies included riders with knee pain that it could not link any of them to injury (full text).<Cite sourceKey="johnston2017" />
                </li>
                <li>
                  In one 10-week trial of near-maximal seated efforts (7 all-out strokes from a standstill, in a heavy gear),
                  no injuries were recorded in well-trained men who were experienced lifters (full text).<Cite sourceKey="pallares2025" /> No library
                  workout uses that format, and riders with knee history weren't studied.
                </li>
              </ul>
            </li>
            <li>
              <strong>Who should avoid it.</strong> EVOQ: riders with a history of overuse injuries, particularly knee
              pain, should avoid low-cadence training (written).<Cite sourceKey="evoq" /> EVOQ doesn't name conditions; patellar tendinopathy and patellofemoral pain are knee overuse injuries, so they likely count (no source; check with a professional).
            </li>
            <li>
              <strong>Henderson:</strong> "And if it hurts, stop doing it." Riders with limitations who can't do gym work go to a higher cadence ("70 rpm rather than the 50") and stay seated (less joint compression); without the gym work, "this might be too much for you".<Cite sourceKey="henderson" />
            </li>
          </ul>

          <h4>Knee rules</h4>
          <ol>
            <li>
              <strong>All low-cadence intervals are seated.</strong> Henderson keeps most big-gear efforts seated, mainly to recruit the glutes, and says joint compression is "a little bit less" seated. Making it a rule for every interval has no source; for big-gear sprints Henderson says standing is "clearly good", so seated SIT sprints are this site's rule.
            </li>
            <li>
              <strong>Warm up first.</strong> Every workout starts with 15–20 minutes at normal cadence. The coaches' sessions warm up for 30 minutes (Wakefield's article, EF's Rüegg session); the files shorten it for Zwift (the shorter warm-up has no source).
            </li>
            <li>
              <strong>If your knees ache, stop the low-cadence work for today</strong> and ride easy at normal cadence: end the workout, or switch ERG off from the action bar. Don't push through (the site's reading of Henderson's "if it hurts, stop doing it").
            </li>
            <li>
              <strong>Knee pain after a session → ride the same session again next week</strong> instead of moving on (see the move-on rule). If it keeps coming back, stop torque work (the site's reading of Henderson's "if it hurts, stop doing it") and see a professional.
            </li>
            <li>
              <strong>Not below 50 rpm.</strong> Making 50 rpm a floor has no source. It is the bottom of most coaches' ranges (Henderson, EVOQ and EF 50–60 rpm; Hebisz SIT 50–60 rpm). Wakefield goes as low as 40 rpm, but only for well-trained athletes who have done it before, and Henderson mentions "40 or 50 rpm" for a stronger rider without limitations. He suggests riders with limitations, who can't do gym work, go nearer 70 rpm.
            </li>
            <li>
              <strong>Not on consecutive days.</strong> Making it a rule for everyone has no source. CTS (Rutberg): beginner and intermediate riders "should separate MT [MuscleTension] workouts by at least a full day"; experienced or advanced riders "can often" do them on back-to-back days. Henderson has never asked anyone to do two days in a row. See "After the build".
            </li>
          </ol>
        </>
      )

    case 'build':
      return (
        <>
          <p>
            <strong>One torque session a week.</strong> All other rides at normal cadence. Each session is ridden twice
            (two weeks), then you move on if the move-on rule says yes. Progress counts sessions done, not calendar
            weeks. <strong>The arrangement (an 8-week build, a 4-week adaptation before it for riders new to torque work, each session ridden for two weeks, one session a week) has no source.</strong> Week numbers restart at 1 in each plan. The order
            comes from the coaches (see "Why this order").
          </p>
          <div className="table-scroll" role="region" aria-label="The plan: adaptation and build" tabIndex={0}>
          <table>
            <thead>
              <tr><th>Weeks</th><th>Session</th><th>Source</th><th>How solid</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>Adaptation 1–2</td>
                <td>4 × 4 min @ 80% FTP (inside the coaches' 80–85%), 60–65 rpm, 4 min easy spin</td>
                <td>Wakefield (cadence, 4 × 4, rest = rep: recovery as long as the interval); 80% sits inside Henderson's 75–85% and Schep's 80–85%; no source picks the point</td>
                <td>Composite; the combination has no source.</td>
              </tr>
              <tr>
                <td>Adaptation 3–4</td>
                <td>4 × 4 min @ 80% FTP (inside the coaches' 80–85%), 50–60 rpm, 4 min easy spin</td>
                <td>Henderson (cadence, 75–85%); Schep (80–85%; his "15 minutes" read as total work, no reps given); Wakefield (4 × 4, rest = rep); 80% sits inside both ranges, no source picks the point</td>
                <td>
                  Composite; the combination has no source. 16 min of work is a little under Henderson's "20 or so".
                </td>
              </tr>
              <tr>
                <td>Build 1–2</td>
                <td>Torque Endurance 3 × 8 min @ 95% FTP, 60–70 rpm, 8 min easy spin</td>
                <td>EVOQ / Housler (scaled: 3 reps instead of 4); rest = rep has no source for this session; Wakefield and CTS (Rutberg) use it</td>
                <td>Housler written. Scaling and recovery: no source.</td>
              </tr>
              <tr>
                <td>Build 3–4</td>
                <td>Threshold 5 × 5 min @ 95% FTP, 50–60 rpm, 2:30 easy spin</td>
                <td>Henderson (5 × 5 @ 95%, 50–60 rpm); 2:30 calculated from Henderson's half-time rule (recover for half the interval time)</td>
                <td>Calculated from his half-time rule (his 5 × 5 passage gives no recovery).</td>
              </tr>
              <tr>
                <td>Build 5–6</td>
                <td>TorqueMax 6 × 2.5 min @ 110% FTP, 50–60 rpm, 4 min easy spin</td>
                <td>EVOQ (Bobo): 2–3 min at 105–110%, 50–60 rpm, start with 6 reps</td>
                <td>Written. 2.5 min and 110% sit inside the range, and no source picks the point; the 4-min recovery has no source.</td>
              </tr>
              <tr>
                <td>Build 7–8</td>
                <td>HIIT 4 × 4 min @ ~120% FTP, 60–70 rpm, 8 min at ~65%</td>
                <td>Hebisz 2024 (4 × 4, 60–70 rpm, 8-min active rest at ~VT1)</td>
                <td>Research. ~120% and ~65% are estimated from the paper.</td>
              </tr>
            </tbody>
          </table>
          </div>
          <p>
            <strong>Recovery power.</strong> In adaptation, Torque Endurance, Threshold, TorqueMax and Rüegg, the recoveries are easy spin at 50% FTP. No source gives an easy-recovery %FTP for these sessions (EF says only "easy pace"). HIIT and
            SIT recoveries follow the study (~65% FTP, estimated from "similar to VT1").
          </p>

          <h4>Adaptation (4 weeks)</h4>
          <p>
            <strong>Goal:</strong> get the knees and legs used to low-cadence force at a controlled,
            below-threshold effort before the build sessions.
          </p>
          <p>
            <strong>Who rides it (no source).</strong> Riders new to torque work. The coaches' entry sessions are for them:
            Wakefield's advice for "someone new to this kind of work" (episode page), Henderson's efforts for riders just starting, Schep's "Begin
            with". If you already ride seated low-cadence intervals and your knees are fine with them, you can start at
            the build. No source says who can skip an entry phase.
          </p>
          <ul>
            <li>
              <strong>Weeks 1–2</strong> rest on John Wakefield (That Triathlon Show #465; the quotes are from the episode page): riders new to torque work start "at 60–65 rpm", do "four repetitions of four minutes" the first time, take
              "equal rest", and stay "below threshold".<Cite sourceKey="wakefieldTts465" /> Wakefield gives no %FTP. 80% sits inside Henderson's 75–85% and Schep's 80–85%; no source picks the point. Peter Schep's written entry session ("Begin with
              strength training sessions at 60 rpms at 80 to 85% of your FTP for 15 minutes") is almost the same
              session: the strongest single anchor for weeks 1–2.<Cite sourceKey="ef" />
            </li>
            <li>
              <strong>Weeks 3–4</strong> lower the cadence to 50–60 rpm, Henderson's cadence for riders just starting
              (tempo efforts of 3–5 min at 75–85% of threshold, 3–4 min recovery, about 20 min of work).
              <Cite sourceKey="henderson" />
            </li>
            <li>
              <strong>Wakefield's written version differs.</strong> His Science to Sport article (2026) has a 3-week
              Phase 1 at 55–60 rpm, 5 × 4 min or 3 × 10 min, 8 min rest, RPE 7/10, ~90 min with a 30-min warm-up and
              cool-down, on a 6%+ climb. My weeks 1–2 follow his podcast, not the article.
              <Cite sourceKey="wakefieldS2S" />
            </li>
            <li>
              <strong>A similar shape elsewhere (media relay).</strong> The Roadman Cycling Podcast (host Anthony Walsh) describes a similar first four weeks: 65 rpm with three 4-minute efforts and 4-minute recoveries in weeks 1–2, then 55–60 rpm, four efforts and about 7/10 in weeks 3–4, twice a week (the adaptation has four efforts in weeks 1–2 and is ridden once a week). The podcast credits its two interval formats (4-minute and 10-minute efforts) to Wakefield's episode; it doesn't credit the week-by-week progression to him. I don't use it as a source: each number above traces to the coaches named.
              <Cite sourceKey="roadman" />
            </li>
            <li>
              <strong>How it should feel:</strong> controlled, steady, below your threshold. Heavy legs are normal.
              Wakefield rates his written session 7/10, so it isn't meant to feel easy (read from his 7/10; he doesn't say it in these words).
            </li>
            <li>
              Torque in the hardest intervals: 30.6 Nm in weeks 1–2 (80% at 62.5 rpm), 34.7 Nm in weeks 3–4 (80% at 55 rpm; 40.6 Nm at
              85% and 50 rpm). Calculated at 250 W FTP.
            </li>
          </ul>

          <h4>Build (8 weeks)</h4>
          <ul>
            <li>
              <strong>Build weeks 1–2, Torque Endurance 3 × 8.</strong> Brendan Housler (EVOQ, written): "Start off with 4 x
              8m @ 95% at 60-70rpm. Eventually move to 50-60rpm, and extend out to 3 x 15m. Aim for 90-105% FTP, but the goal is to really focus on cadence."
              <Cite sourceKey="housler" /> I start with one rep fewer (scaled: 3 reps instead of 4), same intensity.
              Why: 4 × 8 would double the time under load in one step (16 → 32 min) while power rises from 80% to 95%. 3 × 8 = 24 min of work, between CTS's ~20 min (beginner) and ~30 min (intermediate) time at intensity (CTS's dose is for 76–94% of threshold; applying it at 95% is a small extrapolation), and CTS says to progress "by adding intervals" (Rutberg, written).
              <Cite sourceKey="ctsRutberg" /> Wakefield does his ten-minute intervals as three or five reps (on air: "I either do three or five by tens"; the episode page: "between three and five"), so three reps is inside his range. Torque stays about the same as adaptation week 4 (~35 Nm at 95% and 65 rpm), but
              time under load rises from 16 to 24 min and power from 80% to 95%. So these two weeks are harder than adaptation weeks 3–4, not "the same force, longer". The name "Torque Endurance" is the one used on the EVOQ podcast; Bobo claims only "TorqueMax".<Cite sourceKey="evoqPodcast" />
            </li>
            <li>
              <strong>Build weeks 3–4, Threshold 5 × 5.</strong> Henderson: "move into threshold, say
              five by five minutes at say 95% of FTP at that same 50 to 60 rpm". That passage gives no recovery. In
              another passage he gives threshold efforts of 3–6 min at 50–60 rpm "with typically about half time
              recovery". Half of 5 min is 2:30 (calculated from his half-time rule).
              <Cite sourceKey="henderson" /> EVOQ's written progression for its 5 × 5 staple ("increase power up to
              threshold") also supports 95%.<Cite sourceKey="evoq" /> Torque ~41 Nm.
            </li>
            <li>
              <strong>Build weeks 5–6, TorqueMax.</strong> EVOQ (Bobo, written): "around 2-3 minutes at 105-110% of FTP and
              around 50-60 rpm", "starting with six repetitions and working up to eight". EVOQ warns: "There is an
              increased risk of injury with these intervals", so do the lower-intensity torque intervals first.
              TorqueMax is EVOQ's extension of the Hebisz study to a new format; <strong>no study has tested
              it.</strong> "TorqueMax" is EVOQ's term ("we have dubbed"). The workout: 6 × 2.5 min at 110% (the top of EVOQ's range) and 55 rpm (inside it; no source picks the point), 4 min recovery (no source). Torque ~48 Nm.<Cite sourceKey="evoq" />
            </li>
            <li>
              <strong>Build weeks 7–8, HIIT 4 × 4.</strong> The Hebisz HIIT session at its weeks 1–4 volume: 4 × 4 min at
              60–70 rpm, 8 min active rest. At ~120% FTP (estimated, see above) it is much harder on the lungs.
              Torque depends on cadence: ~41–48 Nm at 70–60 rpm (~44 Nm at 65 rpm). Ridden indoors at a %FTP
              target, not outdoors uphill as in the study.<Cite sourceKey="hebisz2024" />
            </li>
          </ul>

          <h4>Why this order</h4>
          <ul>
            <li>
              <strong>Peter Schep (EF, written):</strong> start at 60 rpm and 80–85% FTP; "If those go well, move on to
              threshold sessions and then go above threshold". The clearest written support for moderate → threshold →
              above threshold.<Cite sourceKey="ef" />
            </li>
            <li>
              <strong>EVOQ (Bobo, written):</strong> do the lower-intensity torque intervals before TorqueMax.
              <Cite sourceKey="evoq" /> <strong>EVOQ podcast:</strong> if you're new, start with torque
              endurance, then add TorqueMax a little at a time.<Cite sourceKey="evoqPodcast" />
            </li>
            <li>
              <strong>Housler (written):</strong> the Torque Endurance ladder starts at 4 × 8.
              <Cite sourceKey="housler" />
            </li>
            <li>
              <strong>Henderson:</strong> tempo → threshold → <strong>short efforts at VO2max power</strong>. In his ~6-week progression he puts short seated and standing big-gear starts{' '}
              <strong>first</strong>, so he is not a source for "maximal efforts last".<Cite sourceKey="henderson" />
            </li>
            <li>
              <strong>CTS (Pulford, video):</strong> low-cadence zone 3–4 work first, then high-force
              zone 5–6 work later in the build.<Cite sourceKey="ctsPulford" />
            </li>
            <li>
              <strong>Hebisz 2024:</strong> 4 HIIT reps before 6; 8 sprints before 12.<Cite sourceKey="hebisz2024" />
            </li>
          </ul>
          <p>The two-weeks-per-session arrangement and the week counts have no source. The nearest sources: CTS's "two to three-week block" (Rutberg), Pulford's "at least a two-week block", and Wakefield's 3-week Phase 1.</p>
          <p>
            <strong>How the load steps up</strong> (calculated, 250 W FTP): torque in each session's hardest intervals goes 30.6 → 34.7
            → 34.9 → 41.2 → 47.7 → 44.1 Nm (+13%, 0%, +18%, +16%, −8%). A rough load number (no source): torque per stroke × minutes at that torque. It goes ≈ 490 → 555 → 840 → 1,030 → 715 → 705. Build weeks 1–2 are the biggest jump, which is why Torque Endurance is
            scaled to 3 reps there.
          </p>

          <h4 id="move-on" className="scroll-mt-16">The move-on rule (no source)</h4>
          <p>After the second ride of a session, move on to the next session only if all three are true:</p>
          <ol>
            <li>Your knees were fine, during and after.</li>
            <li>You held the cadence.</li>
            <li>You weren't wrecked the next day.</li>
          </ol>
          <p>
            Any "no" → ride the same session again next week. No source gives the rule. The nearest sources are Peter Schep's "If those go well, move on" (EF, written),<Cite sourceKey="ef" /> the Roadman Cycling Podcast's "push down towards that 50 rpm if your joints feel good" (media relay; host
            Anthony Walsh)<Cite sourceKey="roadman" /> and Henderson's "if it hurts, stop doing
            it".<Cite sourceKey="henderson" />
          </p>

          <h4>After a break</h4>
          <p>
            After illness or travel, the adaptation weeks 3–4 session is a good one to come back with. This is a suggestion (no source), not a rule. After a long break, restart the adaptation or the build, as you see fit.
          </p>
        </>
      )

    case 'after':
      return (
        <>
          <p>After the build you choose:</p>
          <ul>
            <li>
              <strong>Maintain:</strong> about one torque session a month. EVOQ (written) gives "1-2x per month
              depending on your training schedule is sufficient" during the race season; I use it as the maintenance option (no source).<Cite sourceKey="evoq" />
            </li>
            <li>
              <strong>Keep going:</strong> 1–2 sessions a week, <strong>never on consecutive days</strong> (no source; combining these). CTS (Jim Rutberg, written): beginner and intermediate riders "should separate MT [MuscleTension] workouts by at least a full day"; "Experienced and/or advanced riders can often do MuscleTension
              intervals on back-to-back days".<Cite sourceKey="ctsRutberg" /> Henderson:
              "Generally I do about one of these sessions a week at most two", because it is "a bit more stressful
              from a muscular skeletal standpoint"; he has never asked anyone to do two days in a row, though he adds
              "maybe it could work".<Cite sourceKey="henderson" /> EVOQ (written): in base season, start with one day a week and work up to two (in season it gives 1–2 a month).<Cite sourceKey="evoq" />
            </li>
          </ul>
          <p>
            <strong>Free choice from the library.</strong> After the build there is no rotation and no "next session".
            Pick from the ten library workouts (Torque Endurance (TE) 3×8, TE 4×8, TE 3×15, Threshold 5×5, TorqueMax, Rüegg, HIIT 4×4,
            HIIT 6×4, SIT 2 sets, SIT 3 sets). A few plain hints (no source): mix moderate sessions (Torque Endurance,
            Threshold) with above-threshold ones (TorqueMax, Rüegg, HIIT, SIT); the smaller and bigger variants are
            useful when you swap one session of another training plan for one of these at a similar load.
          </p>
          <p>
            <strong>Where the evidence ends.</strong> The research backs particular workouts, each tested inside its own
            multi-week program: Hebisz's HIIT and SIT, which the library uses, and de Pablos' near-maximal efforts,
            which it doesn't. No study tested this site's
            arrangement. The build order comes from the coaches; the week counts have no source; after the build no source
            says what order to ride things in. Each workout keeps its own source label.
          </p>
          <p>
            <strong>Fitting it into ~10 hours/week (no source).</strong> de Pablos 2026's riders added two sessions to their usual training. At ~10 hours/week, swapping a torque session for one of your existing interval sessions is
            usually easier than adding one on top. Keep the long endurance ride and all other rides at normal cadence.
            All targets are %FTP, so they scale when your FTP changes.
          </p>

          <h4>The sessions after the build</h4>
          <ul>
            <li>
              <strong>TE 4×8</strong> at 95%, 60–70 rpm, 8 min easy spin: Housler's unscaled start (EVOQ, written).
              <Cite sourceKey="housler" />
            </li>
            <li>
              <strong>TE 3×15</strong> at 90%, 50–60 rpm (the workout uses 55 rpm), 15 min easy spin: Housler's later step
              ("Eventually move to 50-60rpm, and extend out to 3 x 15m"), at the floor of his 90–105% range (no source picks the point). 45 min of work is above CTS's ~40 min for advanced riders, and its 15-min reps are longer than CTS's stated 5–10 min, though CTS's own examples include 2 × 15.<Cite sourceKey="housler" /><Cite sourceKey="ctsRutberg" />
            </li>
            <li>
              <strong>Rüegg VO2max + sprint:</strong> Noemi Rüegg's session, published by EF: 3 × 5 min at 50–60 rpm
              at "VO2 max pace" (EF: 106–120% FTP), 10 min easy between, with an optional 1-min max effort in a lighter
              gear at the end of each effort. The workout: 110% at 55 rpm (inside EF's ranges; no source picks the point), 3 efforts (EF's text says 3–5), 50% FTP for EF's "easy pace" recoveries (no source), shorter warm-up and cool-down than EF's 30 min each (scaled for Zwift).<Cite sourceKey="ef" />
            </li>
            <li>
              <strong>HIIT 6×4:</strong> the Hebisz weeks 5–8 volume, same intensity and recoveries as HIIT 4×4.
              <Cite sourceKey="hebisz2024" />
            </li>
            <li>
              <strong>SIT 2 sets / 3 sets:</strong> the Hebisz SIT session at its weeks 1–4 (8 sprints) and weeks 5–8
              (12 sprints) volumes, 50–60 rpm. The sprints have no power target (ERG switches off for them); you set the force. 90 s at ~65% between sprints; the 25-min break between sets is also at ~65% (no source: the paper says only "also at low intensity" and gives no reason for the length). No lead-in session exists in any
              source; the study riders did it from day one, after the preparation described above. The Rüegg sprint is
              in a light gear at free cadence, so it is not a lead-in to SIT.<Cite sourceKey="hebisz2024" />
            </li>
          </ul>

          <h4>Seasons</h4>
          <p>The coach sources run torque work for a few weeks at a time or with a seasonal emphasis:</p>
          <ul>
            <li>
              <strong>CTS (Pulford, video):</strong> "Everything has a season including torque
              training": heavy lifting in base, low-cadence zone 3–4 work for a few weeks in the build, then, "if you or your coach have determined that you need more high force work", at least two weeks of zone 5–6 low-cadence work. He counts "trying to do torque work all year round" among the mistakes he sees; EVOQ (below) keeps 1–2 sessions a month in season, and the "Maintain" option after the build follows EVOQ.<Cite sourceKey="ctsPulford" />
            </li>
            <li>
              <strong>CTS (Rutberg, written):</strong> "a two to three-week block" of these intervals.
              <Cite sourceKey="ctsRutberg" />
            </li>
            <li>
              <strong>Wakefield (written):</strong> a 3-week Phase 1.<Cite sourceKey="wakefieldS2S" /> On the podcast he still prescribes some low-cadence work for his pros into the spring classics.<Cite sourceKey="wakefieldTts465" />
            </li>
            <li>
              <strong>EVOQ (written):</strong> year-round, with the bulk in base and 1–2 sessions a month in season.
              <Cite sourceKey="evoq" />
            </li>
          </ul>
          <p>
            Taking a break from torque work, and coming back later, fits these sources (no source says so directly). This site
            doesn't say when your season starts. The plan and the tracker work the same whenever you begin.
          </p>
        </>
      )

    case 'zwift':
      return (
        <>
          <p>
            <strong>The %FTP numbers are the sources' own.</strong> They are already prescribed at low cadence, so I
            don't lower them further. (On the EVOQ podcast one of the coaches, probably Bobo, says low-cadence threshold is
            "most likely going to be lower" than at normal cadence; I take the source numbers, already set for low cadence, to allow for that; no source.)
            <Cite sourceKey="evoqPodcast" /> HIIT at ~120% is the exception: it is estimated, so it is the most uncertain.
          </p>
          <p>
            <strong>Tired? Turn it down.</strong> With ERG on, Zwift lets you change the workout intensity (a
            percentage, 100% by default, that you adjust up or down during the ride) by ±25%, so 75–125% of the file's targets, from the Companion app or in game (Zwift
            support, "Workout Mode for Cycling"). The Hebisz study did the same thing in its own way: on a low HRV
            morning, that day's HIIT was ridden at VT1 power.
          </p>
          <p>
            <strong>ERG at low cadence has a trap.</strong> In ERG the trainer raises the resistance when your cadence
            drops, to hold the target power (Zwift support, "ERG Mode in Workouts"). At low cadence that can spiral:
            cadence sags → resistance climbs → cadence sags more → you stall. Keep the pedals turning steadily through the interval. Zwift doesn't end the interval when you stall, but restarting a heavy gear at low cadence is hard,
            so in practice a stall tends to cost you the rest of that interval (no source). Riders used to hard Zwift
            workouts know this; newcomers should expect it.
          </p>
          <p>
            <strong>If you can't hold the power at the cadence (no source; from my own riding).</strong> Lower the
            workout intensity a few percent rather than grinding. If you have already stalled, switch ERG
            off from the action bar, spin up to a cadence you can hold, then switch ERG back on or raise the intensity
            again. Zwift gives no procedure for this; it is built on Zwift's own controls. The adaptation weeks
            (at 80%) are the low-stakes place to learn it.
          </p>
          <p>
            <strong>Riding without ERG is a fine alternative.</strong> CTS (Rutberg, written) prefers "level" or "resistance" mode to ERG for these intervals, so you learn to hold the target power and cadence yourself, and says ERG can help beginners focus on cadence.
            <Cite sourceKey="ctsRutberg" /> On the EVOQ podcast the advice is to ride by effort or
            a torque number: "ignore the watts a little bit and just make it hard".<Cite sourceKey="evoqPodcast" />
          </p>
        </>
      )

    case 'people':
      return (
        <>
          <p>
            The sessions on this site come from these people; the arrangement and the combining of advice in the adaptation sessions have no source, and I made the Zwift files. Roles are as their own
            pages or the cited source state them.
          </p>
          <h4>Research</h4>
          <ul>
            <li>
              <strong>R. Hebisz and P. Hebisz</strong>: authors of the 2024 PLoS ONE study behind the HIIT and SIT
              sessions.<Cite sourceKey="hebisz2024" />
            </li>
          </ul>
          <h4>Elite / pro-team</h4>
          <ul>
            <li>
              <strong>Peter Schep</strong>: EF Pro Cycling Head of Performance (as of EF's article). The progression
              advice (start at 60 rpm and 80–85% FTP, then threshold, then above threshold) is his.
              <Cite sourceKey="ef" />
            </li>
            <li>
              <strong>Noemi Rüegg</strong>: EF Education-Cannondale rider, a Swiss sprinter (a rider, not a coach).
              The 3 × 5 min VO2max torque session is hers; the 106–120% FTP range and the sprint variation are EF's
              article text.<Cite sourceKey="ef" />
            </li>
            <li>
              <strong>John Wakefield</strong>: Science to Sport coach and co-founder; Director of Coaching, Sports
              Science and Technical Development at Red Bull – BORA – hansgrohe; previously 4 years at UAE Team
              Emirates (his own author bio).<Cite sourceKey="wakefieldS2S" /> Source for the adaptation weeks 1–2
              cadence, the 4 × 4 and rest = rep.<Cite sourceKey="wakefieldTts465" />
            </li>
            <li>
              <strong>Neal Henderson</strong>: head of sports science at Wahoo at the time of Fast Talk episode 125
              (August 2020); coaches elite and WorldTour athletes (host intro). Source for the adaptation weeks 3–4 cadence and intensity, Threshold 5×5 and the half-time rule.<Cite sourceKey="henderson" />
            </li>
          </ul>
          <h4>Coaching business</h4>
          <ul>
            <li>
              <strong>Landry Bobo</strong> (EVOQ.BIKE): EVOQ senior leader and coach; races in the elite categories;
              Master's degree in Exercise Science from Appalachian State University. Author of EVOQ's low-cadence blog,
              the source for TorqueMax (EVOQ's term) and the intensity floor.<Cite sourceKey="evoq" />
            </li>
            <li>
              <strong>Brendan Housler</strong> (EVOQ.BIKE): EVOQ president, coach and owner; 13× P/1 State Champion;
              4 Master's National Championships; has coached over 250 cyclists one-to-one. Source for Torque
              Endurance.<Cite sourceKey="housler" />
            </li>
            <li>
              <strong>Jim Rutberg</strong> (CTS): CTS Pro Endurance Coach "with over two decades of experience", co-author of <em>The Time-Crunched
              Cyclist</em>; wrote the CTS MuscleTension article (rest = rep, time-at-intensity dose, separating
              sessions by a full day for beginner and intermediate riders, resistance mode vs ERG).<Cite sourceKey="ctsRutberg" />
            </li>
            <li>
              <strong>Adam Pulford</strong> (CTS): the CTS video on torque training: the intensity
              floor, lifting in base, and the seasonal arrangement.<Cite sourceKey="ctsPulford" />
            </li>
          </ul>
          <h4>Media</h4>
          <ul>
            <li>
              <strong>Roadman Cycling Podcast</strong>: the episode that got this site started, and the nearest source
              for the move-on rule. Its first four weeks resemble the adaptation, but it is not a source for any
              number.<Cite sourceKey="roadman" />
            </li>
          </ul>
        </>
      )

    case 'confidence':
      return (
        <>
          <div className="table-scroll" role="region" aria-label="How solid each claim is" tabIndex={0}>
          <table>
            <thead>
              <tr><th>Claim</th><th>Confidence</th></tr>
            </thead>
            <tbody>
              {CONFIDENCE_ROWS.map(([claim, confidence]) => (
                <tr key={claim}>
                  <td>{claim}</td>
                  <td>{confidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </>
      )

    default:
      return null
  }
}

// Verbatim from the research doc's confidence table.
const CONFIDENCE_ROWS: [string, string][] = [
  [
    'Low cadence beat free cadence for VO2max per kg and Pmax in HIIT and SIT (Hebisz 2024)',
    'Low-medium: one small study of 24 young women; intervals ridden outdoors uphill; every hard session at low cadence; no other trial of this format',
  ],
  [
    'The best evidence is for hard efforts at low cadence (high power or near-maximal force)',
    'Low-medium: Hebisz 2024 for high power (one study; Paton 2009, abstract only, against 110–120 rpm, points the same way); de Pablos 2026 HIGH-Load and Barranco-Gil/Pallarés 2025 for near-maximal force (one research group; HIGH vs LOW not significant; the Pallarés control group were lifters who had stopped lifting)',
  ],
  [
    'Moderate, threshold-level torque sessions help',
    'Low: thin and mixed (Nimmerichter 2012 small positive; Kristoffersen 2014 null at 40 rpm and zone 2; de Pablos 2026 LOW-Load no significant within-group change but beat control on Wingate mean power; de Pablos 2025 null, conference abstract)',
  ],
  [
    'Adding torque sessions to normal training helps',
    'Low-medium for near-maximal efforts (de Pablos 2026 HIGH-Load, abstract only; Barranco-Gil/Pallarés 2025); Low for moderate torque intervals (de Pablos 2026 LOW-Load beat control on one measure; de Pablos 2025 null). All these trials used 2 sessions a week, not 1. In de Pablos 2025 and Pallarés 2025 total cycling hours were matched to the control group, and the Pallarés control group were lifters who had stopped lifting',
  ],
  [
    'Zone 2 low-cadence work is too easy to count',
    'Low-medium: EVOQ (written, "probably"), CTS (Pulford, video, "in my opinion"); no trial compares zone 2 with harder low-cadence work (the Kristoffersen 2014 null, at what its authors call zone 2, is confounded by 40 rpm and by the comparison group being prescribed more time at the target heart rate). Wakefield (on air) puts his efforts at "upper zone 2 into middle zone 3" on his own zones',
  ],
  [
    'Torque intervals are not strength training',
    'Medium: Barranco-Gil 2024 (pedal force, abstract only, n = 11), Kristoffersen 2014 (no strength change) and the de Pablos 2026 review agree; near-maximal on-bike efforts are the exception (Barranco-Gil/Pallarés 2025)',
  ],
  [
    'Knee load per pedal stroke rises with torque, so at low cadence',
    "Medium: Bini & Hume 2013 (kneecap force, 70 vs 90 rpm, abstract only) and Ebbecke 2026 (60–100 rpm, full text); below 60 rpm (and above Ebbecke's ~42 Nm) is an extrapolation (no source); load per hour did not rise at low cadence; a 2017 review could not link cadence to knee injury, as too few studies included riders with knee pain (Johnston 2017); Hebisz 2024 did not monitor injuries",
  ],
  [
    'Seated only',
    'Low-medium: Henderson (podcast) keeps most big-gear efforts seated, mainly for the glutes; joint compression is "a little bit less" seated; making it a rule for every interval has no source',
  ],
  [
    'The 4-week adaptation is enough',
    'Low: no source; an arrangement of coach sessions (Wakefield, Henderson, Schep)',
  ],
  [
    'Riders used to torque work can start at the build',
    "Low: no source (the coaches' entry sessions are for riders new to torque work; none says who can skip one)",
  ],
  [
    'The build order (moderate → threshold → above threshold)',
    'Medium: Schep and EVOQ (written), Henderson for tempo before threshold (podcast), CTS/Pulford (video)',
  ],
  [
    'Two weeks per workout, and the move-on rule',
    'Low: no source',
  ],
  [
    'HIIT at ~120% FTP',
    "Low: estimated from the paper's Table 2 (FTP ≈ VT2 assumed); the low end of the range with the riders' starting values, mid-range with their end-of-study values",
  ],
  [
    '1–2 sessions a week, not on consecutive days',
    'Medium for 1–2 a week: CTS (Pulford, video, "for a few weeks"), EVOQ (written, base season), Henderson (podcast); no trial. Never on consecutive days for every rider has no source (CTS says it for beginner and intermediate riders)',
  ],
  [
    'About one session a month is enough to maintain',
    'Low-medium: EVOQ (written, about the race season); no trial',
  ],
  [
    'What to ride after the build',
    'None: no source says what to ride',
  ],
  [
    'Applies to recreational riders (~10 h/week)',
    'Unknown: Hebisz studied young competitive women; de Pablos, Barranco-Gil/Pallarés, Nimmerichter and Kristoffersen trained men. The de Pablos 2026 review: "generalizability to other populations (e.g., recreational, female or master cyclists) remains unknown"',
  ],
]
