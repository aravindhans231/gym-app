# Where the training rules come from

The plan generator (`src/lib/planEngine.ts`) follows published guidance from
strength-training and health organisations. The tags in square brackets are
used in code comments so you can trace each rule back to its source.

These are freely available guidelines, position stands and summaries. Paid
textbooks (for example the full NSCA *Essentials of Strength Training and
Conditioning*) were not read; the free NSCA manual below covers the same
basics.

## Sources

**[ACSM-2009]** Ratamess NA, Alvar BA, Evetoch TK, Housh TJ, Kibler WB, Kraemer WJ, Triplett NT.
*Progression Models in Resistance Training for Healthy Adults.* American College of Sports Medicine position stand.
Medicine & Science in Sports & Exercise 2009;41(3):687–708. doi:10.1249/MSS.0b013e3181915670.
https://pubmed.ncbi.nlm.nih.gov/19204579/

**[ACSM-2011]** Garber CE, Blissmer B, Deschenes MR, et al. *Quantity and Quality of Exercise for Developing and
Maintaining Cardiorespiratory, Musculoskeletal, and Neuromotor Fitness in Apparently Healthy Adults.* American
College of Sports Medicine position stand. Medicine & Science in Sports & Exercise 2011;43(7):1334–1359.
doi:10.1249/MSS.0b013e318213fefb. https://pubmed.ncbi.nlm.nih.gov/21694556/

**[ACSM-2026]** American College of Sports Medicine position stand. *Resistance training prescription for muscle
function, hypertrophy, and physical performance in healthy adults: an overview of reviews.* Medicine & Science in
Sports & Exercise, 2026. Infographic: https://acsm.org/wp-content/uploads/2026/03/Resistance-Training-Position-Stand-infographic.pdf
· Summary slides: https://acsm.org/wp-content/uploads/2026/03/Pronouncement-ppt-deck_resistance-training-ps.pdf

**[Schoenfeld-2017]** Schoenfeld BJ, Ogborn D, Krieger JW. *Dose-response relationship between weekly resistance
training volume and increases in muscle mass: a systematic review and meta-analysis.* Journal of Sports Sciences
2017;35(11):1073–1082. https://pubmed.ncbi.nlm.nih.gov/27433992/

**[NSCA-Basics]** Sands WA, Wurth JJ, Hewit JK. *Basics of Strength and Conditioning Manual.* National Strength and
Conditioning Association, 2012.
https://www.nsca.com/uploadedFiles/NSCA/Resources/PDF/Publications/basics_of_strength_and_conditioning_manual.pdf

**[HK-Warmup]** *Essential warm-up techniques for resistance training.* Human Kinetics, excerpt from EuropeActive,
*Essentials for Fitness Instructors.*
https://us.humankinetics.com/blogs/excerpt/essential-warm-up-techniques-for-resistance-training

**[BetterHealth]** Department of Health, Victoria (Australia). *Exercise safety.* Better Health Channel.
https://www.betterhealth.vic.gov.au/health/HealthyLiving/Exercise-safety

## How each rule is used

| Rule in the app | What the source says | Source |
| --- | --- | --- |
| Every day starts with big multi-joint lifts, then smaller isolation moves | Large before small muscle groups, multi-joint before single-joint | ACSM-2009 |
| Each major muscle group is trained at least twice a week (that's why 3 days = full body) | Train all major muscle groups at least 2 days per week | ACSM-2026 |
| Beginners: 8–12 reps, 2–3 sets, moderate load, dumbbell/machine variants first | Novices: 1–3 sets, 8–12 reps at about 60–70% 1RM; technique first | ACSM-2009 |
| Some experience / experienced: heavier first lift (5–8 reps), 8–15 reps for accessories | Intermediate/advanced: periodised 1–12 RM, emphasis on heavier loads for main lifts, 6–12 RM for hypertrophy | ACSM-2009 |
| Rest 2–3 min on main lifts, 1–2 min on accessories | At least 2–3 min for core heavy lifts, 1–2 min for assistance work | ACSM-2009 |
| Focus area gets about 10+ hard sets a week (tested for everyone past beginner) | Hypertrophy improves with ≥10 sets per muscle per week (dose-response) | ACSM-2026, Schoenfeld-2017 |
| Progress when you beat the top of the rep range by 1–2 reps two workouts in a row; add about 2–10% | 2–10% load increase when 1–2 reps over target on two consecutive sessions | ACSM-2009 |
| Days per week: beginners are told 2–3 days is the recommended start; 6-day plans (any level) carry a note that this is above the 4–5 days suggested for advanced lifters | Novice 2–3 d/wk, intermediate 3–4, advanced 4–5 | ACSM-2009 |
| Warm-up: 5–10 min easy cardio + dynamic moves, then 1–2 light sets of the first lift | General warm-up 5–10 min, dynamic stretching, then 1–2 light sets of 4–8 reps of the main lift | NSCA-Basics, HK-Warmup |
| Stop an exercise that causes sharp or joint pain; see a physio/doctor | Avoid or modify exercise that causes pain; don't "work through" pain; at least 1–2 recovery days a week | BetterHealth |
| Sessions for the same muscles are never on back-to-back days by default (leg day on Thursday where the split has one; the 6-day plan rests on Saturday); the Week screen warns if you move them next to each other | At least 48 h between resistance sessions for any single muscle group | ACSM-2011 |
| Catch-up workouts warn when they would train the same muscles as yesterday's workout or tomorrow's | At least 48 h between resistance sessions for any single muscle group | ACSM-2011 |
| Build gradually: no big jumps in volume | A dramatic increase in volume is not recommended; overload should rise gradually | ACSM-2009, NSCA-Basics |

## Demo videos

Every exercise links to a YouTube how-to video (`src/lib/videos.ts`). Each link
was checked on 2 December 2026 (the page loads and shows the listed title and
channel). Where possible, videos come from coaching and rehab channels such as
E3 Rehab, Jeff Nippard, Barbell Logic, OPEX Fitness, BarBend and PureGym.
Videos can be removed by their owners, so run `npm run check-videos` from time
to time to find any that have gone.

## Demo photos and muscle diagrams

Each exercise card shows a short loop of the start and end position
(`src/lib/demoImages.ts`, `assets/exercises/`). The photos come from the
[Free Exercise DB](https://github.com/yuhonas/free-exercise-db), which is
released into the public domain under the Unlicense. A few are the closest
match in that set rather than the exact variant: Bulgarian split squat uses
the rear-foot-elevated barbell squat, cable lateral raise the seated two-arm
cable version, hanging knee raise the hanging leg raise, and hip abduction
the thigh abductor machine.

The small body diagram next to each exercise name is drawn in the app
(`src/components/MuscleMap.tsx`): the main muscle is dark orange, helpers
light orange.

## Not medical advice

The app gives general training guidance for healthy adults. Anyone with an
injury, pain or a health condition should check with a physiotherapist or
doctor before starting.
