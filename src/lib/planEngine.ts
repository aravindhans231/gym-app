import { getExercise } from './exercises.ts';
import type {
  DayRegion,
  Experience,
  Focus,
  Muscle,
  PlannedExercise,
  QuizAnswers,
  WeeklyPlan,
  Weekday,
  WorkoutDay,
} from './types.ts';

/*
 * How the plan is built (sources are listed in SOURCES.md; tags like [ACSM-2009]
 * point to them)
 * ---------------------
 * 1. Pick a split from the number of training days (full body, upper/lower,
 *    push/pull/legs). Each split is a list of day templates.
 * 2. Each day template is an ordered list of movement "slots" (squat, hinge,
 *    horizontal push, ...). The basics always come first, so trimming the list
 *    for a beginner removes accessories, never the compound lifts.
 * 3. Each slot becomes a real exercise. Beginners get easier-to-learn variants
 *    (dumbbells, machines); everyone else gets the barbell basics.
 * 4. The chosen focus adds extra exercises on the days that already train that
 *    area, and an extra set on exercises that hit it.
 *
 * Rules taken from the guidelines:
 * - Multi-joint before single-joint, large muscles before small. [ACSM-2009]
 *   Templates list compound lifts first, and focus extras keep that order.
 * - Every major muscle group at least 2 days a week. [ACSM-2026] Every split
 *   below hits each muscle group twice per week (3-day uses full body, not
 *   push/pull/legs, for this reason).
 * - Novices: 8–12 reps at a moderate load, 1–3 sets. Intermediate/advanced:
 *   heavier main lifts (about 5–8 reps) plus 8–12+ rep accessory work. [ACSM-2009]
 * - Rest 2–3 min on main lifts, 1–2 min on assistance work. [ACSM-2009]
 * - Hypertrophy: about 10+ sets per muscle per week; the focus muscle gets
 *   more than that. [ACSM-2026], [Schoenfeld-2017]
 */

type Pattern =
  | 'squat'
  | 'hinge'
  | 'rdl'
  | 'singleLeg'
  | 'hPush'
  | 'inclinePush'
  | 'vPush'
  | 'hPull'
  | 'vPull'
  | 'sideDelts'
  | 'rearDelts'
  | 'chestIso'
  | 'backIso'
  | 'biceps'
  | 'triceps'
  | 'quadIso'
  | 'hamIso'
  | 'calves'
  | 'glutes'
  | 'gluteIso'
  | 'core';

interface PatternOptions {
  beginner?: string[];
  standard: string[];
}

const PATTERNS: Record<Pattern, PatternOptions> = {
  squat: { beginner: ['goblet-squat', 'leg-press'], standard: ['back-squat', 'front-squat', 'leg-press'] },
  hinge: { beginner: ['db-romanian-deadlift', 'romanian-deadlift'], standard: ['deadlift', 'romanian-deadlift'] },
  rdl: { beginner: ['db-romanian-deadlift', 'romanian-deadlift'], standard: ['romanian-deadlift', 'db-romanian-deadlift'] },
  singleLeg: { beginner: ['step-up', 'walking-lunge'], standard: ['walking-lunge', 'bulgarian-split-squat'] },
  hPush: { beginner: ['db-bench-press', 'push-up'], standard: ['bench-press', 'db-bench-press'] },
  inclinePush: { beginner: ['incline-db-press'], standard: ['incline-db-press', 'incline-bench-press'] },
  vPush: { beginner: ['db-shoulder-press'], standard: ['overhead-press', 'db-shoulder-press'] },
  hPull: { beginner: ['seated-cable-row', 'db-row'], standard: ['barbell-row', 'chest-supported-row', 'db-row', 'seated-cable-row'] },
  vPull: { beginner: ['lat-pulldown'], standard: ['pull-up', 'lat-pulldown', 'chin-up'] },
  sideDelts: { standard: ['lateral-raise', 'cable-lateral-raise'] },
  rearDelts: { standard: ['face-pull', 'rear-delt-fly'] },
  chestIso: { standard: ['cable-fly', 'pec-deck'] },
  backIso: { standard: ['straight-arm-pulldown'] },
  biceps: { beginner: ['db-curl', 'hammer-curl'], standard: ['barbell-curl', 'incline-db-curl', 'hammer-curl', 'preacher-curl', 'db-curl'] },
  triceps: { beginner: ['triceps-pushdown', 'overhead-triceps-extension'], standard: ['triceps-pushdown', 'overhead-triceps-extension', 'skull-crusher'] },
  quadIso: { standard: ['leg-extension'] },
  hamIso: { standard: ['leg-curl', 'seated-leg-curl'] },
  calves: { standard: ['calf-raise'] },
  glutes: { beginner: ['glute-bridge', 'hip-thrust'], standard: ['hip-thrust', 'glute-bridge'] },
  gluteIso: { standard: ['cable-kickback', 'hip-abduction'] },
  core: { standard: ['plank', 'hanging-knee-raise', 'cable-crunch'] },
};

type Region = DayRegion;

interface Slot {
  pattern: Pattern;
  /** Which variant to prefer, so two days of the same type don't repeat exactly. */
  variant?: number;
}

interface DayTemplate {
  title: string;
  subtitle: string;
  region: Region;
  slots: Slot[];
}

const s = (pattern: Pattern, variant = 0): Slot => ({ pattern, variant });

const TEMPLATES = {
  fullA: {
    title: 'Full Body A',
    subtitle: 'Squat, bench and row',
    region: 'full',
    slots: [s('squat'), s('hPush'), s('hPull'), s('rdl'), s('sideDelts'), s('biceps'), s('core')],
  },
  fullB: {
    title: 'Full Body B',
    subtitle: 'Deadlift, incline press and pulldown',
    region: 'full',
    slots: [s('hinge'), s('inclinePush'), s('vPull'), s('singleLeg'), s('vPush'), s('triceps'), s('rearDelts')],
  },
  fullC: {
    title: 'Full Body C',
    subtitle: 'Squat, bench and row',
    region: 'full',
    slots: [s('squat', 1), s('hPush', 1), s('hPull', 1), s('glutes'), s('sideDelts', 1), s('triceps', 1), s('hamIso')],
  },
  upperA: {
    title: 'Upper Body A',
    subtitle: 'Chest, back, shoulders and arms',
    region: 'upper',
    slots: [s('hPush'), s('hPull'), s('vPush'), s('vPull'), s('sideDelts'), s('biceps'), s('triceps')],
  },
  upperB: {
    title: 'Upper Body B',
    subtitle: 'Incline press, pull-ups and rows',
    region: 'upper',
    slots: [s('inclinePush'), s('vPull', 1), s('hPull', 1), s('vPush', 1), s('rearDelts'), s('triceps', 1), s('biceps', 1)],
  },
  lowerA: {
    title: 'Lower Body A',
    subtitle: 'Squat focus',
    region: 'lower',
    slots: [s('squat'), s('rdl'), s('singleLeg'), s('hamIso'), s('calves'), s('core'), s('quadIso')],
  },
  lowerB: {
    title: 'Lower Body B',
    subtitle: 'Deadlift focus',
    region: 'lower',
    slots: [s('hinge'), s('squat', 1), s('glutes'), s('quadIso'), s('hamIso', 1), s('calves'), s('core', 1)],
  },
  push: {
    title: 'Push',
    subtitle: 'Chest, shoulders and triceps',
    region: 'push',
    slots: [s('hPush'), s('vPush'), s('inclinePush'), s('sideDelts'), s('triceps'), s('chestIso'), s('triceps', 1)],
  },
  pull: {
    title: 'Pull',
    subtitle: 'Back and biceps',
    region: 'pull',
    slots: [s('vPull'), s('hPull'), s('rearDelts'), s('biceps'), s('hPull', 1), s('biceps', 1), s('backIso')],
  },
  legs: {
    title: 'Legs',
    subtitle: 'Quads, hamstrings and glutes',
    region: 'legs',
    slots: [s('squat'), s('rdl'), s('singleLeg'), s('quadIso'), s('hamIso'), s('calves'), s('core')],
  },
} satisfies Record<string, DayTemplate>;

type TemplateKey = keyof typeof TEMPLATES;

interface SplitDay {
  template: TemplateKey;
  /** Added to every slot's variant, for the second time a day type appears in a week. */
  variantOffset?: number;
  titleSuffix?: string;
}

interface Split {
  name: string;
  days: SplitDay[];
  /** Weekday for each entry of `days` (same order). */
  weekdays: Weekday[];
}

function chooseSplit(days: QuizAnswers['daysPerWeek']): Split {
  switch (days) {
    case 2:
      return { name: 'Full body', days: [{ template: 'fullA' }, { template: 'fullB' }], weekdays: [1, 4] };
    case 3:
      // Push/pull/legs on 3 days only trains each muscle once a week, below the
      // 2x/week minimum in [ACSM-2026], so everyone gets full body here.
      return {
        name: 'Full body',
        days: [{ template: 'fullA' }, { template: 'fullB' }, { template: 'fullC' }],
        weekdays: [1, 3, 5],
      };
    case 4:
      return {
        name: 'Upper / Lower',
        days: [{ template: 'upperA' }, { template: 'lowerA' }, { template: 'upperB' }, { template: 'lowerB' }],
        // Mon upper, Tue lower, Thu lower (leg day), Fri upper.
        weekdays: [1, 2, 5, 4],
      };
    case 5:
      return {
        name: 'Upper / Lower + Push / Pull / Legs',
        days: [
          { template: 'upperA' },
          { template: 'lowerA' },
          { template: 'push', variantOffset: 1 },
          { template: 'pull', variantOffset: 1 },
          { template: 'legs', variantOffset: 1 },
        ],
        // Mon upper, Tue lower, Wed push, Thu legs (leg day), Sat pull.
        weekdays: [1, 2, 3, 6, 4],
      };
    case 6:
      return {
        name: 'Push / Pull / Legs ×2',
        days: [
          { template: 'push', titleSuffix: ' A' },
          { template: 'pull', titleSuffix: ' A' },
          { template: 'legs', titleSuffix: ' A' },
          { template: 'push', variantOffset: 1, titleSuffix: ' B' },
          { template: 'pull', variantOffset: 1, titleSuffix: ' B' },
          { template: 'legs', variantOffset: 1, titleSuffix: ' B' },
        ],
        // Saturday is the rest day: Mon legs, Tue push, Wed pull, Thu legs (leg day), Fri push, Sun pull.
        weekdays: [2, 3, 4, 5, 7, 1],
      };
  }
}

/**
 * Training days spread across the week with rest days in between where possible.
 * Where the split has a leg day, it falls on Thursday by default (the person
 * can move any session to another day later; see moveDay()).
 */
export const WEEKDAY_PATTERNS: Record<QuizAnswers['daysPerWeek'], Weekday[]> = {
  2: [1, 4], // Mon, Thu
  3: [1, 3, 5], // Mon, Wed, Fri
  4: [1, 2, 4, 5], // Mon, Tue, Thu, Fri
  5: [1, 2, 3, 4, 6], // Mon, Tue, Wed, Thu, Sat
  6: [1, 2, 3, 4, 5, 7], // Sun–Fri, Saturday off
};

/** How many base exercises a day gets before focus extras. */
const BASE_EXERCISES: Record<Experience, number> = { beginner: 5, intermediate: 6, experienced: 7 };
/** How many focus exercises can be added to one day. */
const MAX_FOCUS_EXTRAS: Record<Experience, number> = { beginner: 1, intermediate: 2, experienced: 2 };
const MAX_SETS = 5;

interface FocusRule {
  label: string;
  muscles: Muscle[];
  extras: { pattern: Pattern; regions: Region[] }[];
}

export const FOCUS_RULES: Record<Focus, FocusRule> = {
  overall: { label: 'Overall', muscles: [], extras: [] },
  arms: {
    label: 'Arms',
    muscles: ['biceps', 'triceps'],
    extras: [
      { pattern: 'biceps', regions: ['full', 'upper', 'pull'] },
      { pattern: 'triceps', regions: ['full', 'upper', 'push'] },
      { pattern: 'biceps', regions: ['upper', 'pull', 'push'] },
    ],
  },
  chest: {
    label: 'Chest',
    muscles: ['chest'],
    extras: [
      { pattern: 'inclinePush', regions: ['full', 'upper', 'push'] },
      { pattern: 'chestIso', regions: ['full', 'upper', 'push'] },
    ],
  },
  back: {
    label: 'Back',
    muscles: ['back'],
    extras: [
      { pattern: 'vPull', regions: ['full', 'upper', 'pull'] },
      { pattern: 'hPull', regions: ['full', 'upper', 'pull'] },
      { pattern: 'backIso', regions: ['upper', 'pull'] },
    ],
  },
  shoulders: {
    label: 'Shoulders',
    muscles: ['shoulders'],
    extras: [
      { pattern: 'sideDelts', regions: ['full', 'upper', 'push', 'pull'] },
      { pattern: 'rearDelts', regions: ['full', 'upper', 'pull', 'push'] },
    ],
  },
  legs: {
    label: 'Legs',
    muscles: ['quads', 'hamstrings', 'calves'],
    extras: [
      { pattern: 'quadIso', regions: ['full', 'lower', 'legs'] },
      { pattern: 'hamIso', regions: ['full', 'lower', 'legs'] },
      { pattern: 'singleLeg', regions: ['lower', 'legs'] },
    ],
  },
  glutes: {
    label: 'Glutes',
    muscles: ['glutes'],
    extras: [
      { pattern: 'glutes', regions: ['full', 'lower', 'legs'] },
      { pattern: 'gluteIso', regions: ['full', 'lower', 'legs'] },
    ],
  },
};

function pickExercise(pattern: Pattern, variant: number, experience: Experience, used: Set<string>): string | null {
  const opts = PATTERNS[pattern];
  const list = experience === 'beginner' && opts.beginner ? opts.beginner : opts.standard;
  for (let i = 0; i < list.length; i++) {
    const id = list[(variant + i) % list.length];
    if (!used.has(id)) return id;
  }
  return null;
}

function prescribe(
  exerciseId: string,
  experience: Experience,
  isFirstCompound: boolean,
  isFocus: boolean,
): PlannedExercise {
  const ex = getExercise(exerciseId);
  let sets: number;
  let reps: string;
  let restSeconds: number;

  // Loads, reps and rest follow [ACSM-2009]: novices 8–12 reps at moderate load;
  // intermediate/advanced lift heavier on the first big lift of the day.
  // Rest: 2–3 min for main lifts, 1–2 min for assistance work.
  if (ex.kind === 'compound') {
    if (experience === 'beginner') {
      sets = 3; reps = '8–12'; restSeconds = 120;
    } else if (experience === 'intermediate') {
      sets = 3; reps = isFirstCompound ? '6–8' : '8–12'; restSeconds = isFirstCompound ? 180 : 120;
    } else {
      sets = isFirstCompound ? 4 : 3; reps = isFirstCompound ? '5–8' : '6–10'; restSeconds = isFirstCompound ? 180 : 150;
    }
  } else {
    sets = experience === 'beginner' ? 2 : 3;
    reps = experience === 'experienced' ? '10–15' : '10–12';
    restSeconds = experience === 'beginner' ? 60 : 75;
  }

  if (ex.id === 'plank') reps = '30–45 sec';
  if (ex.id === 'push-up' || ex.id === 'pull-up' || ex.id === 'chin-up' || ex.id === 'dip') {
    reps = experience === 'experienced' ? '6–12' : 'As many as you can (stop 1–2 short of failure)';
  }

  return {
    exerciseId: ex.id,
    name: ex.name,
    kind: ex.kind,
    primary: ex.primary,
    sets,
    reps,
    restSeconds,
    cue: ex.cue,
    isFocus,
  };
}

function buildDay(
  splitDay: SplitDay,
  index: number,
  weekday: Weekday,
  answers: QuizAnswers,
): WorkoutDay {
  const template: DayTemplate = TEMPLATES[splitDay.template];
  const { experience, focus } = answers;
  const offset = splitDay.variantOffset ?? 0;
  const used = new Set<string>();
  const exercises: PlannedExercise[] = [];
  let seenCompound = false;

  // 1. The basics.
  for (const slot of template.slots.slice(0, BASE_EXERCISES[experience])) {
    const id = pickExercise(slot.pattern, (slot.variant ?? 0) + offset, experience, used);
    if (!id) continue;
    used.add(id);
    const isFirstCompound = !seenCompound && getExercise(id).kind === 'compound';
    if (isFirstCompound) seenCompound = true;
    exercises.push(prescribe(id, experience, isFirstCompound, false));
  }

  // Multi-joint before single-joint [ACSM-2009]. Stable sort keeps template order otherwise.
  exercises.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'compound' ? -1 : 1));

  // 2. Focus: one extra set on exercises that already train the focus muscles.
  const rule = FOCUS_RULES[focus];
  for (const ex of exercises) {
    if (!rule.muscles.includes(ex.primary)) continue;
    // Beginners only get extra sets on simple isolation moves, to keep the big lifts manageable.
    if (experience === 'beginner' && ex.kind === 'compound') continue;
    ex.sets = Math.min(ex.sets + 1, MAX_SETS);
    ex.isFocus = true;
  }

  // 3. Focus: extra exercises on days that train that area.
  let added = 0;
  for (const extra of rule.extras) {
    if (added >= MAX_FOCUS_EXTRAS[experience]) break;
    if (!extra.regions.includes(template.region)) continue;
    const id = pickExercise(extra.pattern, index + 1, experience, used);
    if (!id) continue;
    used.add(id);
    const planned = prescribe(id, experience, false, true);
    // Focus accessories get the higher set count straight away.
    planned.sets = Math.min(planned.sets + (planned.kind === 'isolation' && experience === 'beginner' ? 1 : 0), MAX_SETS);
    // Put compound extras before the isolation work so the day still flows heavy -> light.
    if (planned.kind === 'compound') {
      const firstIso = exercises.findIndex((e) => e.kind === 'isolation');
      exercises.splice(firstIso === -1 ? exercises.length : firstIso, 0, planned);
    } else {
      exercises.push(planned);
    }
    added++;
  }

  return {
    id: `day-${index + 1}`,
    weekday,
    title: template.title + (splitDay.titleSuffix ?? ''),
    subtitle: template.subtitle,
    region: template.region,
    exercises,
  };
}

/** Advice shown with every plan. Sources in SOURCES.md. */
export const GENERAL_NOTES: string[] = [
  // [ACSM-2009] progression rule: add 2–10% once you beat the target by 1–2 reps on two sessions in a row.
  'Progress: when you can do 1–2 more reps than the top of the range on every set, two workouts in a row, add a little weight (about 2–5% for arms and shoulders, 5–10% for legs and back).',
  // Warm-up: general + specific warm-up sets [NSCA-Basics], [HK-Warmup].
  'Warm up: 5–10 minutes of easy cardio and dynamic moves (leg swings, arm circles), then 1–2 lighter sets of your first exercise.',
  // Technique before load; leave reps in reserve. [ACSM-2009], [NSCA-Basics]
  'Good form comes first. Stop each set with 1–2 reps left in the tank.',
  // Pain vs soreness [BetterHealth].
  'Muscle soreness for a day or two is normal. Sharp or joint pain is not: stop that exercise and get it checked by a physio or doctor.',
];

const EXPERIENCE_LABEL: Record<Experience, string> = {
  beginner: 'Beginner',
  intermediate: 'Some experience',
  experienced: 'Experienced',
};

export function generatePlan(answers: QuizAnswers): WeeklyPlan {
  const split = chooseSplit(answers.daysPerWeek);
  const days = split.days
    .map((d, i) => buildDay(d, i, split.weekdays[i], answers))
    .sort((a, b) => a.weekday - b.weekday);

  const focusLabel = FOCUS_RULES[answers.focus].label;
  const summary =
    `${answers.daysPerWeek} days a week · ${split.name}` +
    (answers.focus === 'overall' ? ' · Balanced' : ` · Extra ${focusLabel.toLowerCase()} work`);

  const notes: string[] = [];
  notes.push(...GENERAL_NOTES);
  if (answers.experience === 'beginner') {
    notes.push('Start light for the first two weeks while you learn each movement.');
    if (answers.daysPerWeek >= 5) {
      // [ACSM-2009] novices: 2–3 days a week.
      notes.push(
        `${answers.daysPerWeek} days is a lot when you are starting out: guidelines suggest 2–3 days for beginners. Each muscle still gets 2+ days of rest between sessions, but if you feel run down or sore for days, drop to 3–4 days.`,
      );
    }
  } else if (answers.daysPerWeek === 6) {
    // [ACSM-2009] suggests 3–4 days for intermediate and 4–5 for advanced lifters.
    notes.push(
      '6 days is more than the 4–5 days guidelines suggest even for experienced lifters. Each muscle still gets about 72 hours between sessions, but if you feel run down or your lifts stall, drop to 4–5 days.',
    );
  }
  if (answers.focus !== 'overall') {
    const extraSets = days
      .flatMap((d) => d.exercises)
      .filter((e) => e.isFocus)
      .reduce((n, e) => n + e.sets, 0);
    notes.push(
      `Your ${focusLabel.toLowerCase()} focus is built in: exercises marked “Focus” add about ${extraSets} sets a week for that area, on top of the basics.`,
    );
  }

  return {
    version: 1,
    splitName: split.name,
    summary,
    notes,
    days,
  };
}

export function describeAnswers(answers: QuizAnswers): string {
  return `${EXPERIENCE_LABEL[answers.experience]} · ${answers.daysPerWeek} days · ${FOCUS_RULES[answers.focus].label}`;
}

/** Converts a JS Date to an ISO weekday (Mon = 1 ... Sun = 7). */
export function isoWeekday(date: Date): Weekday {
  const d = date.getDay();
  return (d === 0 ? 7 : d) as Weekday;
}

export function workoutForDate(plan: WeeklyPlan, date: Date): WorkoutDay | null {
  const wd = isoWeekday(date);
  return plan.days.find((d) => d.weekday === wd) ?? null;
}

/** The next training day after the given date (not counting today). */
export function nextWorkout(plan: WeeklyPlan, date: Date): { day: WorkoutDay; daysAway: number } | null {
  const today = isoWeekday(date);
  for (let i = 1; i <= 7; i++) {
    const wd = (((today - 1 + i) % 7) + 1) as Weekday;
    const day = plan.days.find((d) => d.weekday === wd);
    if (day) return { day, daysAway: i };
  }
  return null;
}

/** Best guess of the body area for plans saved before `region` was stored. */
export function dayRegion(day: WorkoutDay): DayRegion {
  if (day.region) return day.region;
  const t = day.title.toLowerCase();
  if (t.startsWith('full')) return 'full';
  if (t.startsWith('upper')) return 'upper';
  if (t.startsWith('lower')) return 'lower';
  if (t.startsWith('push')) return 'push';
  if (t.startsWith('pull')) return 'pull';
  if (t.startsWith('legs')) return 'legs';
  return 'full';
}

export function isLegDay(day: WorkoutDay): boolean {
  const r = dayRegion(day);
  return r === 'lower' || r === 'legs';
}

const UPPER: DayRegion[] = ['upper', 'push', 'pull'];
const LOWER: DayRegion[] = ['lower', 'legs'];

/** True when two sessions load the same main muscles. */
export function sameMuscles(a: DayRegion, b: DayRegion): boolean {
  if (a === 'full' || b === 'full') return true;
  if (LOWER.includes(a) && LOWER.includes(b)) return true;
  if (a === b) return true;
  // An upper day overlaps both push and pull days; push and pull barely overlap.
  return (a === 'upper' && UPPER.includes(b)) || (b === 'upper' && UPPER.includes(a));
}

/**
 * Moves a session to another weekday. If another session is already on that
 * day, the two swap. Returns a new plan with days sorted Monday first.
 */
export function moveDay(plan: WeeklyPlan, dayId: string, weekday: Weekday): WeeklyPlan {
  const moving = plan.days.find((d) => d.id === dayId);
  if (!moving || moving.weekday === weekday) return plan;
  const from = moving.weekday;
  const days = plan.days
    .map((d) => {
      if (d.id === dayId) return { ...d, weekday };
      if (d.weekday === weekday) return { ...d, weekday: from };
      return d;
    })
    .sort((a, b) => a.weekday - b.weekday);
  return { ...plan, days };
}

/**
 * Pairs of sessions that train the same muscles on back-to-back days
 * (Sunday -> Monday counts too). Muscles need about 48 hours between hard
 * sessions [ACSM-2011], so the Week screen warns about these.
 */
export function backToBackConflicts(plan: WeeklyPlan): { first: WorkoutDay; second: WorkoutDay }[] {
  const out: { first: WorkoutDay; second: WorkoutDay }[] = [];
  for (const first of plan.days) {
    const nextWd = ((first.weekday % 7) + 1) as Weekday;
    const second = plan.days.find((d) => d.weekday === nextWd);
    if (second && plan.days.length < 7 && sameMuscles(dayRegion(first), dayRegion(second))) out.push({ first, second });
  }
  return out;
}

/** Default weekdays from earlier versions of the app (by day index, day-1 first). */
const OLD_DEFAULT_WEEKDAYS: Record<QuizAnswers['daysPerWeek'], Weekday[][]> = {
  2: [],
  3: [],
  4: [[1, 2, 4, 5]],
  5: [[1, 2, 3, 5, 6]],
  6: [
    [1, 2, 3, 4, 5, 6],
    [2, 3, 4, 5, 6, 1], // leg day Thursday but rest on Sunday
  ],
};

/**
 * Plans saved with the old default days (nobody moved anything) get the new
 * defaults: leg day on Thursday, and Saturday off in the 6-day plan. Plans the
 * person rearranged themselves are left alone.
 */
export function migrateWeekdays(plan: WeeklyPlan, answers: QuizAnswers): WeeklyPlan {
  const byIndex = (id: string) => Number(id.replace('day-', '')) - 1;
  const untouched = OLD_DEFAULT_WEEKDAYS[answers.daysPerWeek].some(
    (old) => plan.days.length === old.length && plan.days.every((d) => old[byIndex(d.id)] === d.weekday),
  );
  if (!untouched) return plan;
  const fresh = generatePlan(answers);
  const days = plan.days
    .map((d) => {
      const f = fresh.days.find((x) => x.id === d.id);
      return f ? { ...d, weekday: f.weekday, region: f.region } : d;
    })
    .sort((a, b) => a.weekday - b.weekday);
  return { ...plan, days };
}
