# Text-event candidates

Messages that could be shown in the `.zwo` workouts (in Zwift, during recovery blocks), vetted here before they go into a file. Not served on the site.

**How it works.**

1. A candidate is added here as **proposed**, with its research-doc section and source label. Only facts and quotes the research document (`high-torque-training-research.md`) already carries may be proposed; if a raw source has something new, it goes into the research doc first.
2. Tom vets it: **approved** (as written, or with his edits), or **rejected** (with a one-line reason, so it isn't proposed again).
3. Approved entries are encoded into the workout files as a separate step, following `.claude/skills/high-torque-zwo/SKILL.md` (recovery blocks only, a `duration`, "Fact:" prefix for study facts, each fact in one or two workouts at most). The entry then becomes **in use**, with the file(s).

Voice (2026-11-11): a coach talking to the rider, not a document. People are credited by name and role ("coach John Wakefield", "EVOQ (Landry Bobo): '…'"); no capture labels (machine transcript, auto-captions, abstract only) and no "my choice / my rule" asides in the message itself. The **Label** column below still records how each source was captured, for vetting; it isn't shown to the rider. See `.claude/skills/high-torque-zwo/SKILL.md`, "Text events".

## In use

Facts and quotes already in the workouts, so they aren't added twice. Not a full inventory of every text event.

| Message (short) | Source label | Used in |
|---|---|---|
| Fact: in one small lab study of 11 cyclists, pedal force stayed below about 54% of their maximum (Barranco-Gil 2024) | abstract only | TE 3×8, Threshold 5×5 |
| Fact: low-cadence group's VO2max per kg about +9%, maximal aerobic power about +8%; the normal-cadence group's gains on both smaller and not significant (Hebisz 2024, Table 2) | full text | HIIT 4×4, HIIT 6×4 |
| "One small study: well-trained women aged 17-20, 12 per group… Promising, not proven." (Hebisz 2024) | full text | HIIT 4×4, SIT 2 sets |
| The study riders rode outdoors, uphill on 6-9% (Hebisz 2024) | full text | HIIT 4×4, HIIT 6×4 |
| Rüegg's tip: a target torque number in Nm; EF: the sprint helps "transfer torque into power" | written | Rüegg |
| Housler: "Eventually move to 50-60rpm, and extend out to 3 x 15m." | written | TE 3×8, TE 3×15 |
| "'Torque Endurance' is the name the EVOQ coaches use" | podcast | TE 3×8, TE 3×15 |
| Henderson: "Generally I do about one of these sessions a week at most two" | machine transcript | Threshold 5×5, TorqueMax |
| Henderson: "the first thing I would do is a little bit of tempo…" | machine transcript | Adaptation weeks 3–4 |
| Schep: "60 rpms at 80 to 85% of your FTP" | written | Adaptation weeks 1–2 |
| EVOQ (Landry Bobo): "If you go below tempo into zone 2…meaningful difference" (approved 2026-11-11) | written | Adaptation weeks 1–2 |
| Henderson: muscular endurance; Schep: "proceed cautiously"; the study riders' preparation; CTS time-at-intensity dose / "add intervals" | various | several workouts |

## Proposed (2026-11-05)

From the text-event review of 2026-11-05. Starred ones fit best.

| # | Message | Research-doc section | Label | Fits | Status |
|---|---|---|---|---|---|
| 2 ★ | "Zone 2 at low cadence puts less force on the pedal than normal riding at FTP: about 23-25 Nm vs 26.5 Nm at 250 W FTP (my arithmetic). Hence 80%." **Wrong (evidence review W1, 2026-12-13): true only for the old 65%-FTP sessions; at the top of Zone 2 (75% FTP) and 50–60 rpm it is 30–36 Nm, more than FTP at 90 rpm. Removed from the research document.** | Intensity floor | mine | Adaptation weeks 3–4, rest 3 | proposed |
| 3 | "John Wakefield on rest: 'if I do four minutes, I like a four-minute rest' (machine transcript)." | Source prescription reference › Wakefield | machine transcript | Adaptation weeks 3–4, rest 2 | proposed |
| 4 ★ | "CTS (Jim Rutberg, written): 'Recovery between intervals should be equal to the duration of the efforts.' That's why I rest as long as the rep." | Source prescription reference › CTS | written | TE 4×8 rest 3, or TE 3×15 rest 2 | proposed |
| 5 ★ | "Fact: in a small 4-week trial, six 5-min bouts at threshold, 60 rpm uphill, was the only group to improve on both the uphill and the flat test (Nimmerichter 2012, abstract only). Tentative." | Nimmerichter 2012 | abstract only | Threshold 5×5, rest 4 | proposed |
| 6 | "EVOQ podcast (auto-captions): threshold at low cadence is 'most likely going to be lower'. Henderson's 95% is already a low-cadence number, so I don't lower it." | Riding it in Zwift | auto-captions (reasoning mine) | Threshold 5×5 rest 1, or TE 3×15 | proposed |
| 7 ★ | "Fact: at threshold power, 90 rpm gave 29% less kneecap compression than 70 rpm (Bini & Hume 2013, 12 riders, abstract only). Lower still is my extrapolation. Hence: seated, and stop if it aches." | Knee safety | abstract only | TorqueMax, rest 2 or 4 | proposed |
| 8 | "Henderson: riders with limitations 'go more at 70 rpm rather than the 50' and stay seated. 'And if it hurts, stop doing it.' (machine transcript)" | Knee safety; Source prescription reference › Henderson | machine transcript | TorqueMax rest 5, or TE 3×15 rest 2 | proposed |
| 9 | "The highest force per stroke in the build: about 48 Nm at 250 W FTP, against ~44 Nm in HIIT (my arithmetic)." | The plan › Why this order ("How the load steps up") | mine | TorqueMax, rest 2 | proposed |
| 10 ★ | "Fact: the gap between groups was significant for Pmax and VO2max per kg, a large effect, in one small study (Hebisz 2024)." | Hebisz & Hebisz 2024 | full text | HIIT 6×4, rest 2 | proposed |
| 11 ★ | "Fact: in the study's recovery cycles the main set was cut by 50% (Hebisz 2024)." (optional second sentence, my reading: "Six reps is a big day; halving it on a tired week matches the study.") | Hebisz & Hebisz 2024 › The study protocol | full text | HIIT 6×4, rest 5 | proposed |
| 12 ★ | "Henderson: 'if you haven't done the gym work, well, this might be too much for you' (machine transcript)." | Torque intervals and the gym | machine transcript | SIT 2 or 3 sets, 25-min rest | proposed |
| 13 | "Fact: riders who added two torque sessions a week to normal training beat a control group on Wingate mean power (de Pablos 2026, abstract only). The abstract doesn't say which of my sessions it resembles." **Outdated (evidence review O1, 2026-12-13): the authors' 2026 review gives LOW-Load as 5 × 4 min at ~80–85% FTP and 50 rpm, close to adaptation weeks 3–4, and it showed no within-group change; see the research document.** | de Pablos 2026 | abstract only | TE 4×8, rest 1 | proposed |
| 14 | "Fact: a 2017 review of seven studies found 'no strong evidence for a benefit' of low-cadence training, and tentatively backed bouts 'at moderate to maximal intensity'. It predates the newer trials (Hansen & Rønnestad, abstract only)." | The evidence: thin and mixed | abstract only | TE 3×15, rest 2 | proposed |
| 15 | "Riding without ERG works too. CTS (Rutberg, written) prefers level or resistance mode to ERG for these intervals, so you learn to hold the power yourself." | Riding it in Zwift | written | TE 3×15, rest 1 | proposed |
| 16 | "CTS (Pulford, auto-captions): 'Everything has a season including torque training.'" | Seasons | auto-captions (weakest) | HIIT 6×4 or SIT 3 sets, cooldown | proposed |
| 17 | "Wakefield rates his own written Phase 1 session 7/10. That's his article, not the podcast session this one follows; but it isn't meant to feel easy." | The plan › Adaptation | written (wording mine) | Adaptation weeks 1–2, rest 2 | proposed |

Skipped by the review (not worth proposing as written): Ahlquist 1992 fibre recruitment (abstract only, 8 men, indirect), Kristoffersen 2014 (not a clean test; must not be tied to the 50-rpm floor, which is mine), Johnston 2017 (too vague to cue on the bike).

## Rejected

(None yet.)
