import type { BuildWeek, RationaleSection, Source, Workout } from './types'

const TSS = __ZWO_WORKOUTS_TSS__

// Follows the H2 sections of research/high-torque-training-research.md, in
// order. "Who this comes from" condenses the doc's "Source prescription
// reference" (bios from evidence-file P-rows only).
export const RATIONALE_SECTIONS: RationaleSection[] = [
  { id: 'who', heading: 'Who this is for' },
  { id: 'sources', heading: 'How to read the sources' },
  { id: 'core', heading: 'The core idea' },
  { id: 'evidence', heading: 'The evidence: thin and mixed' },
  { id: 'floor', heading: 'Intensity floor: coaches say go above zone 2' },
  { id: 'gym', heading: 'Torque intervals and the gym' },
  { id: 'knee', heading: 'Knee safety' },
  { id: 'build', heading: 'The plan: adaptation and build' },
  { id: 'after', heading: 'After the build' },
  { id: 'zwift', heading: 'Riding it in Zwift: ERG and adapting to the day' },
  { id: 'people', heading: 'Who this comes from' },
  { id: 'confidence', heading: 'How solid each claim is' },
]


// Order and wording follow the research doc's "Sources" list. Categories are
// the doc's four trust categories (evidence file P15). Zwift's support pages
// are product documentation outside those categories, so they are cited
// inline as text, not here.
export const SOURCES: Record<string, Source> = {
  hebisz2024: {
    key: 'hebisz2024',
    category: 'research',
    shortName: 'Hebisz 2024',
    fullCitation:
      'Hebisz R, Hebisz P (2024). Greater improvement in aerobic capacity after a polarized training program including cycling interval training at low cadence (50–70 rpm) than freely chosen cadence (above 80 rpm). PLoS ONE 19(11):e0311833. (full text)',
    url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0311833',
  },
  dePablos2026: {
    key: 'dePablos2026',
    category: 'research',
    shortName: 'de Pablos 2026',
    fullCitation:
      'de Pablos R, Valenzuela PL, Martínez-Cava A, Alejo LB, Revuelta C, Sánchez-Redondo IR, Barranco-Gil D, Pallarés JG (2026). The Role of Pedaling Intensity During Torque Training in Cyclists: A Three-Arm Randomized Controlled Trial. Scand J Med Sci Sports 36(5):e70294. PubMed 42076918. (abstract only)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/42076918/',
  },
  nimmerichter2012: {
    key: 'nimmerichter2012',
    category: 'research',
    shortName: 'Nimmerichter 2012',
    fullCitation:
      'Nimmerichter A, Eston R, Bachl N, Williams C (2012). Effects of low and high cadence interval training on power output in flat and uphill cycling time-trials. Eur J Appl Physiol 112(1):69–78. PubMed 21479957. (abstract only)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/21479957/',
  },
  kristoffersen2014: {
    key: 'kristoffersen2014',
    category: 'research',
    shortName: 'Kristoffersen 2014',
    fullCitation:
      'Kristoffersen M, Gundersen H, Leirdal S, Iversen VV (2014). Low cadence interval training at moderate intensity does not improve cycling performance in highly trained veteran cyclists. Front Physiol 5:34. (full text)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3907705/',
  },
  paton2009: {
    key: 'paton2009',
    category: 'research',
    shortName: 'Paton 2009',
    fullCitation:
      'Paton CD, Hopkins WG, Cook C (2009). Effects of low- vs. high-cadence interval training on cycling performance. J Strength Cond Res 23(6):1758–1763. PubMed 19675486. (abstract only)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/19675486/',
  },
  barrancoGil2024: {
    key: 'barrancoGil2024',
    category: 'research',
    shortName: 'Barranco-Gil 2024',
    fullCitation:
      'Barranco-Gil D, Hernández-Belmonte A, Iriberri J, Martínez-Cava A, Buendía-Romero Á, Alejo LB, Rodríguez-Rielves V, Sánchez-Redondo IR, de Pablos R, Lucia A, Valenzuela PL, Pallarés JG (2024). Relative pedaling forces are low during cycling. J Sci Med Sport 27(9):660–663. PubMed 38839539. (abstract only)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/38839539/',
  },
  hansen2017: {
    key: 'hansen2017',
    category: 'research',
    shortName: 'Hansen & Rønnestad 2017',
    fullCitation:
      'Hansen EA, Rønnestad BR (2017). Effects of Cycling Training at Imposed Low Cadences: A Systematic Review. Int J Sports Physiol Perform 12(9):1127–1136. PubMed 28095074. (abstract only)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28095074/',
  },
  ahlquist1992: {
    key: 'ahlquist1992',
    category: 'research',
    shortName: 'Ahlquist 1992',
    fullCitation:
      'Ahlquist LE, Bassett DR Jr, Sufit R, Nagle FJ, Thomas DP (1992). The effect of pedaling frequency on glycogen depletion rates in type I and type II quadriceps muscle fibers during submaximal cycling exercise. Eur J Appl Physiol Occup Physiol 65(4):360–364. doi:10.1007/BF00868141. (abstract only)',
  },
  bini2013: {
    key: 'bini2013',
    category: 'research',
    shortName: 'Bini & Hume 2013',
    fullCitation:
      'Bini RR, Hume PA (2013). Effects of workload and pedalling cadence on knee forces in competitive cyclists. Sports Biomech 12(2):93–107. PubMed 23898683. (abstract only)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/23898683/',
  },
  johnston2017: {
    key: 'johnston2017',
    category: 'research',
    shortName: 'Johnston 2017',
    fullCitation:
      'Johnston TE, Baskins TA, Koppel RV, Oliver SA, Stieber DJ, Hoglund LT (2017). The influence of extrinsic factors on knee biomechanics during cycling: a systematic review of the literature. Int J Sports Phys Ther 12(7):1023–1033. (full text)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5717478/',
  },
  ebbecke2026: {
    key: 'ebbecke2026',
    category: 'research',
    shortName: 'Ebbecke 2026',
    fullCitation:
      'Ebbecke J, Hansen L, Viellehner J, Edwards WB, Naeckel N, Potthast W (2026). Instantaneous and Cumulative Knee Joint Loading in Cycling With and Without Medial Knee Osteoarthritis. Scand J Med Sci Sports 36(3):e70259. PubMed 41837585. (full text)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12990709/',
  },
  pallares2025: {
    key: 'pallares2025',
    category: 'research',
    shortName: 'Pallarés 2025',
    fullCitation:
      'Pallarés JG, Barranco-Gil D, Rodríguez-Rielves V, de Pablos R, Buendía-Romero Á, Martínez-Cava A, Franco-López F, Sánchez-Redondo IR, Iriberri J, Revuelta C, Lillo-Bevia JR, Valenzuela PL, Lucia A, Hernández-Belmonte A, Alejo LB (2025). Cyclists do not need to incorporate off-bike resistance training to increase strength, muscle-tendon structure, and pedaling performance: Exploring a high-intensity on-bike method. Biol Sport 42(3):185–195. (full text, relevant sections)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12244400/',
  },
  dePablos2026Review: {
    key: 'dePablos2026Review',
    category: 'research',
    shortName: 'de Pablos 2026 (review)',
    fullCitation:
      'de Pablos R, Sánchez-Redondo IR, Alejo LB, Pallarés JG, Barranco-Gil D, Valenzuela PL (2026). Resistance Training for Cyclists: Scientific Evidence and Practical Recommendations. Scand J Med Sci Sports 36(10):e70377. PubMed 42828469. (full text, torque training section and Table 2)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13633594/',
  },
  dePablos2025: {
    key: 'dePablos2025',
    category: 'research',
    shortName: 'de Pablos 2025 (conference abstract)',
    fullCitation:
      'de Pablos R, Pallarés JG, Alejo LB, Martínez-Cava A, Valenzuela PL, Sánchez-Redondo IR, Revuelta C, Lucía A, Barranco-Gil D (2025). Traditional Resistance Training versus Torque Training: A Randomized Controlled Trial. J Sci Cycling 14(2), article 7 (Science and Cycling conference, Lille 2025). (conference abstract, read in full)',
    url: 'https://www.jsc-journal.com/index.php/JSC/article/download/1017/859/5648',
  },
  barrancoGil2025: {
    key: 'barrancoGil2025',
    category: 'research',
    shortName: 'Barranco-Gil 2025',
    fullCitation:
      'Barranco-Gil D, Hernández-Belmonte A, Rodríguez-Rielves V, Iriberri J, Martínez-Cava A, Buendía-Romero Á, Alejo LB, Franco-López F, Sánchez-Redondo IR, de Pablos R, Lucia A, Valenzuela PL, Pallarés JG (2025). Off- and On-Bike Resistance Training in Cyclists: A Randomized Controlled Trial. Med Sci Sports Exerc 57(2):296–304. PubMed 39231694. (abstract only)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/39231694/',
  },
  ef: {
    key: 'ef',
    category: 'pro-team',
    shortName: 'EF Pro Cycling',
    fullCitation:
      "EF Pro Cycling, Pro Workouts: Torque Efforts with Noemi Rueegg, 22 Feb 2024 (Noemi Rüegg's session; progression advice from Peter Schep, EF Pro Cycling Head of Performance).",
    url: 'https://www.efprocycling.com/tips-recipes/noemi-rueegg-torque-workouts/',
  },
  wakefieldTts465: {
    key: 'wakefieldTts465',
    category: 'pro-team',
    shortName: 'Wakefield (TTS #465)',
    fullCitation: 'John Wakefield, That Triathlon Show #465 (podcast).',
    url: 'https://scientifictriathlon.com/tts465/',
  },
  wakefieldS2S: {
    key: 'wakefieldS2S',
    category: 'pro-team',
    shortName: 'Wakefield (Science to Sport)',
    fullCitation: 'John Wakefield, Science to Sport, The Best Interval Training Sessions for Cyclists – How, When & Why To Do Them, 6 Feb 2026 (updated 18 Feb 2026).',
  },
  henderson: {
    key: 'henderson',
    category: 'pro-team',
    shortName: 'Henderson',
    fullCitation:
      'Neal Henderson on Fast Talk, episode 125 (20 Aug 2020), Put It in the Big Gear: We Explore Low-Cadence, High-Torque Training.',
    url: 'https://www.fasttalklabs.com/fast-talk/neal-henderson-put-it-in-the-big-gear-we-explore-low-cadence-high-torque-training/',
  },
  evoq: {
    key: 'evoq',
    category: 'coaching-business',
    shortName: 'EVOQ.BIKE',
    fullCitation: 'EVOQ.BIKE (Landry Bobo), Low Cadence Cycling: How Torque Training Makes You Faster, 1 Jan 2026.',
    url: 'https://www.evoq.bike/blog/low-cadence-cycling-how-torque-training-makes-you-faster',
  },
  housler: {
    key: 'housler',
    category: 'coaching-business',
    shortName: 'EVOQ.BIKE (Housler)',
    fullCitation: 'EVOQ.BIKE (Brendan Housler), Gravel Racing & Training Tips, 3 Aug 2020.',
    url: 'https://www.evoq.bike/blog/gravel-racing-training-tips',
  },
  evoqPodcast: {
    key: 'evoqPodcast',
    category: 'coaching-business',
    shortName: 'EVOQ podcast',
    fullCitation: 'EVOQ.BIKE podcast (Housler and Bobo), Is Your Torque Training Hard Enough for Improvement?',
    url: 'https://www.youtube.com/watch?v=WdNODDcHC18',
  },
  ctsRutberg: {
    key: 'ctsRutberg',
    category: 'coaching-business',
    shortName: 'CTS (Rutberg)',
    fullCitation:
      'CTS (Jim Rutberg), To Climb Faster, Start With This Low-Cadence High-Torque Cycling Workout, updated 7 Mar 2025.',
    url: 'https://trainright.com/cycle-uphill-faster-with-low-cadence-high-torque-workout/',
  },
  ctsPulford: {
    key: 'ctsPulford',
    category: 'coaching-business',
    shortName: 'CTS (Pulford)',
    fullCitation: "CTS (Adam Pulford), Low Cadence ≠ Torque Training. Here's What Actually Works (video).",
    url: 'https://www.youtube.com/watch?v=FhEwwMhdekM',
  },
  roadman: {
    key: 'roadman',
    category: 'media',
    shortName: 'Roadman Podcast',
    fullCitation:
      'Roadman Cycling Podcast (the episode that inspired this site, and the nearest source for the move-on rule).',
    url: 'https://www.youtube.com/watch?v=tcar3G2v73I',
  },
  kiw58: {
    key: 'kiw58',
    category: 'media',
    shortName: 'Knowledge is Watt #58',
    fullCitation:
      'Knowledge is Watt #58, High Intensity Torque Training Can Increase Cycling Performance (commentary on Hebisz 2024; background reading only).',
    url: 'https://knowledgeiswatt.substack.com/p/58-high-intensity-torque-training',
  },
}

// Adaptation phase workouts (weeks 1–4). A labelled composite: structure from
// Wakefield (TTS #465), intensity from Henderson (Fast Talk
// ep. 125) and Schep (EF); the 4-week arrangement has no source.
// `source: 'site'` renders as plain text (no single source to cite).
const ADAPTATION_SOURCE_NOTE =
  "A combination of coaches' advice for riders starting torque work (the combination has no source). John Wakefield (That Triathlon Show #465): four 4-minute reps, around 60–65 rpm for riders new to it, rest as long as the rep. Neal Henderson (Fast Talk ep. 125, 2020): 75–85% of threshold at 50–60 rpm. Peter Schep (EF Pro Cycling): 80–85% of FTP. No source picks 80% FTP or gives the 4-week arrangement."

const ADAPTATION_PEOPLE = ['John Wakefield', 'Neal Henderson', 'Peter Schep']
const HEBISZ_PEOPLE = ['R. Hebisz', 'P. Hebisz']

// Workout ids are part of saved logs and export links (utils/transfer.ts):
// keep the id when a workout is renamed, reworded or tuned, give a new one
// only to a different workout, and never reuse a retired one.
const ADAPTATION_BASE: Workout[] = [
  {
    id: 'a1',
    name: 'Weeks 1–2 — 4×4 @ 60–65 rpm',
    params: [
      { label: 'Sets × duration', value: '4 × 4 min' },
      { label: 'Intensity', value: "80% FTP (inside the coaches' 80–85%)" },
      { label: 'Cadence', value: '60–65 rpm' },
      { label: 'Recovery', value: '4 min easy spin' },
    ],
    source: 'site',
    sourceNote: ADAPTATION_SOURCE_NOTE,
    file: 'High Torque - Adaptation/Adapt_W1-2_4x4_60-65rpm.zwo',
    people: ADAPTATION_PEOPLE,
    kind: 'moderate',
  },
  {
    id: 'a2',
    name: 'Weeks 3–4 — 4×4 @ 50–60 rpm',
    params: [
      { label: 'Sets × duration', value: '4 × 4 min' },
      { label: 'Intensity', value: "80% FTP (inside the coaches' 80–85%)" },
      { label: 'Cadence', value: '50–60 rpm' },
      { label: 'Recovery', value: '4 min easy spin' },
    ],
    source: 'site',
    sourceNote: ADAPTATION_SOURCE_NOTE,
    file: 'High Torque - Adaptation/Adapt_W3-4_4x4_50-60rpm.zwo',
    people: ADAPTATION_PEOPLE,
    kind: 'moderate',
  },
]

// The library, in display order: moderate → threshold → above threshold
// (Schep, evidence file O1; EVOQ, O2); SIT (maximal) last has no source (O9).
const LIBRARY_BASE: Workout[] = [
  {
    id: 'te-3x8',
    name: 'Torque Endurance 3×8',
    params: [
      { label: 'Intervals', value: '3×8 min @ 95% FTP' },
      { label: 'Cadence', value: '60–70 rpm' },
    ],
    source: 'housler',
    sourceNote:
      "Scaled: 3 reps instead of Housler's 4. Recovery as long as the interval (8 min easy spin) has no source for this session; coaches Wakefield and Rutberg (CTS) use it.",
    file: 'High Torque - Library/TE_3x8_95pct.zwo',
    people: ['Brendan Housler'],
    kind: 'moderate',
  },
  {
    id: 'te-4x8',
    name: 'Torque Endurance 4×8',
    params: [
      { label: 'Intervals', value: '4×8 min @ 95% FTP' },
      { label: 'Cadence', value: '60–70 rpm' },
    ],
    source: 'housler',
    sourceNote: 'Recovery as long as the interval (8 min easy spin) has no source for this session; coaches Wakefield and Rutberg (CTS) use it.',
    file: 'High Torque - Library/TE_4x8_95pct.zwo',
    people: ['Brendan Housler'],
    kind: 'moderate',
  },
  {
    id: 'te-3x15',
    name: 'Torque Endurance 3×15',
    params: [
      { label: 'Intervals', value: '3×15 min @ 90% FTP' },
      { label: 'Cadence', value: '50–60 rpm' },
    ],
    source: 'housler',
    sourceNote:
      "90% is the bottom of Housler's 90–105% (no source picks the point); recovery as long as the interval (15 min easy spin) has no source for this session; coaches Wakefield and Rutberg (CTS) use it.",
    file: 'High Torque - Library/TE_3x15_90pct.zwo',
    people: ['Brendan Housler'],
    kind: 'moderate',
  },
  {
    id: 'threshold-5x5',
    name: 'Threshold 5×5',
    params: [
      { label: 'Intervals', value: '5×5 min @ 95% FTP' },
      { label: 'Cadence', value: '50–60 rpm' },
    ],
    source: 'henderson',
    sourceNote: "2:30 easy spin: calculated from Henderson's rule of thumb of recovering for half the interval time.",
    file: 'High Torque - Library/Threshold_5x5_95pct.zwo',
    people: ['Neal Henderson'],
    kind: 'moderate',
  },
  {
    id: 'torquemax',
    name: 'TorqueMax',
    params: [
      { label: 'Intervals', value: '6×2.5 min @ 110% FTP' },
      { label: 'Cadence', value: '50–60 rpm' },
    ],
    source: 'evoq',
    sourceNote: 'EVOQ (Bobo) gives 6×2–3 min at 105–110%. No source picks 2.5 min or 110%, or gives the 4-min recovery. EVOQ warns of an increased risk of injury with these intervals and says to do lower-intensity torque intervals first; no study has tested this format.',
    file: 'High Torque - Library/TorqueMax_110pct.zwo',
    people: ['Landry Bobo'],
    kind: 'above-threshold',
  },
  {
    id: 'ruegg',
    name: 'Rüegg VO2max + Sprint',
    params: [
      { label: 'Intervals', value: '3×(5 min @ 110% FTP + 1 min max effort)' },
      { label: 'Cadence', value: '50–60 rpm (sprint at free cadence)' },
    ],
    source: 'ef',
    sourceNote:
      "Noemi Rüegg's session (she is a rider, not a coach), as published by EF Pro Cycling: three to five 5-min efforts at 50–60 rpm at VO2max pace (EF: 106–120% FTP), 10 min easy between; the 1-min max effort in a lighter gear is EF's optional variation. 110%, 55 rpm and 3 efforts sit inside EF's ranges (no source picks the point); 50% FTP for the easy recoveries has no source. Scaled: shorter warm-up and cool-down for Zwift (EF's uses 30 min each).",
    file: 'High Torque - Library/Ruegg_VO2max_Sprint.zwo',
    people: ['EF Pro Cycling'],
    kind: 'above-threshold',
  },
  {
    id: 'hiit-4x4',
    name: 'HIIT 4×4',
    params: [
      { label: 'Intervals', value: '4×4 min @ ~120% FTP' },
      { label: 'Cadence', value: '60–70 rpm' },
    ],
    source: 'hebisz2024',
    sourceNote: '~120% FTP and the ~65% recoveries are estimated from the paper; ~120% is the most uncertain number in the library.',
    file: 'High Torque - Library/HIIT_4x4_120pct.zwo',
    people: HEBISZ_PEOPLE,
    kind: 'above-threshold',
  },
  {
    id: 'hiit-6x4',
    name: 'HIIT 6×4',
    params: [
      { label: 'Intervals', value: '6×4 min @ ~120% FTP' },
      { label: 'Cadence', value: '60–70 rpm' },
    ],
    source: 'hebisz2024',
    sourceNote: '~120% FTP and the ~65% recoveries are estimated from the paper; ~120% is the most uncertain number in the library.',
    file: 'High Torque - Library/HIIT_6x4_120pct.zwo',
    people: HEBISZ_PEOPLE,
    kind: 'above-threshold',
  },
  {
    id: 'sit-2',
    name: 'SIT (2 sets)',
    params: [
      { label: 'Intervals', value: '2×(4×30 s max)' },
      { label: 'Cadence', value: '50–60 rpm' },
    ],
    source: 'hebisz2024',
    sourceNote: '~65% FTP between sprints is estimated from the paper; using it for the 25-min set break too has no source.',
    file: 'High Torque - Library/SIT_2sets.zwo',
    people: HEBISZ_PEOPLE,
    kind: 'maximal',
  },
  {
    id: 'sit-3',
    name: 'SIT (3 sets)',
    params: [
      { label: 'Intervals', value: '3×(4×30 s max)' },
      { label: 'Cadence', value: '50–60 rpm' },
    ],
    source: 'hebisz2024',
    sourceNote: '~65% FTP between sprints is estimated from the paper; using it for the 25-min set break too has no source.',
    file: 'High Torque - Library/SIT_3sets.zwo',
    people: HEBISZ_PEOPLE,
    kind: 'maximal',
  },
]

// TSS is computed from each .zwo at build time and joined by file path.
const withTss = (w: Workout): Workout => ({ ...w, tss: TSS[w.file] })

export const ADAPTATION_WORKOUTS: Workout[] = ADAPTATION_BASE.map(withTss)
export const LIBRARY_WORKOUTS: Workout[] = LIBRARY_BASE.map(withTss)
export const ALL_WORKOUTS: Workout[] = [...ADAPTATION_WORKOUTS, ...LIBRARY_WORKOUTS]

const WORKOUTS_BY_ID = new Map(ALL_WORKOUTS.map((w) => [w.id, w]))

// Returns undefined for unknown ids, e.g. retired ids (w1, t1-entry, …) still
// sitting in an old browser's localStorage. Callers must handle that.
export function workoutById(id: string): Workout | undefined {
  return WORKOUTS_BY_ID.get(id)
}

// The plan: an 8-week build, with a 4-week adaptation first (running week 1–12 here), per research/training-calendar.md "The plan: the build, with an adaptation first".
export const BUILD_WEEKS: BuildWeek[] = [
  { week: 1, phase: 'adaptation', workoutIds: ['a1'] },
  { week: 2, phase: 'adaptation', workoutIds: ['a1'] },
  { week: 3, phase: 'adaptation', workoutIds: ['a2'] },
  { week: 4, phase: 'adaptation', workoutIds: ['a2'] },
  { week: 5, phase: 'build', workoutIds: ['te-3x8'] },
  { week: 6, phase: 'build', workoutIds: ['te-3x8'] },
  { week: 7, phase: 'build', workoutIds: ['threshold-5x5'] },
  { week: 8, phase: 'build', workoutIds: ['threshold-5x5'] },
  { week: 9, phase: 'build', workoutIds: ['torquemax'] },
  { week: 10, phase: 'build', workoutIds: ['torquemax'] },
  { week: 11, phase: 'build', workoutIds: ['hiit-4x4'] },
  { week: 12, phase: 'build', workoutIds: ['hiit-4x4'] },
]
