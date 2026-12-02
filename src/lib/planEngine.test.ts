// Run with: npm test  (uses Node's built-in test runner, no extra packages)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  backToBackConflicts,
  generatePlan,
  isLegDay,
  migrateWeekdays,
  moveDay,
  nextWorkout,
  workoutForDate,
  WEEKDAY_PATTERNS,
} from './planEngine.ts';
import { EXERCISES } from './exercises.ts';
import type { DaysPerWeek, Experience, Focus, Muscle, QuizAnswers, WeeklyPlan } from './types.ts';

const EXPERIENCES: Experience[] = ['beginner', 'intermediate', 'experienced'];
const DAYS: DaysPerWeek[] = [2, 3, 4, 5, 6];
const FOCUSES: Focus[] = ['overall', 'arms', 'chest', 'back', 'shoulders', 'legs', 'glutes'];
const MAJOR: Muscle[] = ['chest', 'back', 'shoulders', 'quads', 'hamstrings'];

function allAnswers(): QuizAnswers[] {
  const out: QuizAnswers[] = [];
  for (const experience of EXPERIENCES)
    for (const daysPerWeek of DAYS) for (const focus of FOCUSES) out.push({ experience, daysPerWeek, focus });
  return out;
}

/** Direct weekly sets where the muscle is the exercise's main target. */
function weeklySets(plan: WeeklyPlan, muscle: Muscle): number {
  return plan.days.flatMap((d) => d.exercises).filter((e) => e.primary === muscle).reduce((n, e) => n + e.sets, 0);
}

function daysTraining(plan: WeeklyPlan, muscle: Muscle): number {
  return plan.days.filter((d) =>
    d.exercises.some((e) => e.primary === muscle || EXERCISES[e.exerciseId].secondary.includes(muscle)),
  ).length;
}

test('every combination produces a valid plan', () => {
  for (const a of allAnswers()) {
    const plan = generatePlan(a);
    const label = JSON.stringify(a);
    assert.equal(plan.days.length, a.daysPerWeek, label);
    assert.deepEqual(plan.days.map((d) => d.weekday), WEEKDAY_PATTERNS[a.daysPerWeek], label);
    // Leg day on Thursday whenever the split has one.
    if (plan.days.some(isLegDay)) assert.ok(isLegDay(plan.days.find((d) => d.weekday === 4)!), `${label} Thursday is not leg day`);
    // [ACSM-2011] ~48 h between sessions for the same muscles.
    assert.deepEqual(backToBackConflicts(plan), [], `${label} has back-to-back sessions for the same muscles`);
    for (const day of plan.days) {
      assert.ok(day.exercises.length >= 5 && day.exercises.length <= 9, `${label} ${day.title} has ${day.exercises.length}`);
      const ids = day.exercises.map((e) => e.exerciseId);
      assert.equal(new Set(ids).size, ids.length, `${label} ${day.title} repeats an exercise`);
      // [ACSM-2009] the day starts with a multi-joint lift.
      assert.equal(day.exercises[0].kind, 'compound', `${label} ${day.title} should start with a compound lift`);
      for (const e of day.exercises) {
        assert.ok(EXERCISES[e.exerciseId], `unknown exercise ${e.exerciseId}`);
        assert.ok(e.sets >= 2 && e.sets <= 5, `${label} ${e.name} sets ${e.sets}`);
      }
    }
  }
});

test('compound lifts come before isolation work within a day', () => {
  for (const a of allAnswers()) {
    for (const day of generatePlan(a).days) {
      const kinds = day.exercises.map((e) => e.kind);
      const firstIso = kinds.indexOf('isolation');
      if (firstIso === -1) continue;
      assert.ok(!kinds.slice(firstIso).includes('compound'), `${JSON.stringify(a)} ${day.title}: ${kinds.join(',')}`);
    }
  }
});

test('every major muscle group is trained at least twice a week [ACSM-2026]', () => {
  for (const a of allAnswers()) {
    const plan = generatePlan(a);
    for (const m of MAJOR) {
      assert.ok(daysTraining(plan, m) >= 2, `${JSON.stringify(a)}: ${m} on ${daysTraining(plan, m)} days`);
    }
  }
});

test('beginners get basics: 8–12 reps on compound lifts and no barbell deadlift', () => {
  for (const a of allAnswers().filter((x) => x.experience === 'beginner')) {
    for (const e of generatePlan(a).days.flatMap((d) => d.exercises)) {
      if (e.kind === 'compound' && !/As many/.test(e.reps)) assert.equal(e.reps, '8–12');
      assert.notEqual(e.exerciseId, 'deadlift');
      assert.notEqual(e.exerciseId, 'back-squat');
    }
  }
});

test('a focus adds volume for that area compared with "overall"', () => {
  const focusMuscle: Record<Exclude<Focus, 'overall'>, Muscle> = {
    arms: 'biceps',
    chest: 'chest',
    back: 'back',
    shoulders: 'shoulders',
    legs: 'quads',
    glutes: 'glutes',
  };
  for (const experience of EXPERIENCES)
    for (const daysPerWeek of DAYS)
      for (const [focus, muscle] of Object.entries(focusMuscle) as [Exclude<Focus, 'overall'>, Muscle][]) {
        const base = weeklySets(generatePlan({ experience, daysPerWeek, focus: 'overall' }), muscle);
        const focused = generatePlan({ experience, daysPerWeek, focus });
        const sets = weeklySets(focused, muscle);
        assert.ok(sets > base, `${experience} ${daysPerWeek}d ${focus}: ${sets} vs ${base}`);
        // [ACSM-2026] ≥10 sets/week for hypertrophy in the focus area, for anyone past the beginner stage.
        if (experience !== 'beginner') {
          assert.ok(sets >= 10, `${experience} ${daysPerWeek}d ${focus}: only ${sets} sets of ${muscle}`);
        }
        assert.ok(focused.days.some((d) => d.exercises.some((e) => e.isFocus)));
      }
});

test('overall plans mark nothing as focus', () => {
  for (const a of allAnswers().filter((x) => x.focus === 'overall')) {
    assert.ok(generatePlan(a).days.every((d) => d.exercises.every((e) => !e.isFocus)));
  }
});

test('today and next workout lookups', () => {
  const plan = generatePlan({ experience: 'beginner', daysPerWeek: 3, focus: 'arms' });
  const monday = new Date(2026, 11, 7); // Mon 7 Dec 2026
  const tuesday = new Date(2026, 11, 8);
  const saturday = new Date(2026, 11, 12);
  assert.equal(workoutForDate(plan, monday)?.id, 'day-1');
  assert.equal(workoutForDate(plan, tuesday), null);
  assert.deepEqual(
    { id: nextWorkout(plan, tuesday)?.day.id, away: nextWorkout(plan, tuesday)?.daysAway },
    { id: 'day-2', away: 1 },
  );
  assert.deepEqual(
    { id: nextWorkout(plan, saturday)?.day.id, away: nextWorkout(plan, saturday)?.daysAway },
    { id: 'day-1', away: 2 },
  );
});

test('every exercise has a demo video', () => {
  for (const e of Object.values(EXERCISES)) {
    assert.match(e.videoUrl, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/, e.id);
  }
});

test('moving a session swaps with whatever is on that day', () => {
  const plan = generatePlan({ experience: 'beginner', daysPerWeek: 4, focus: 'overall' });
  const thu = plan.days.find((d) => d.weekday === 4)!;
  const mon = plan.days.find((d) => d.weekday === 1)!;
  const moved = moveDay(plan, thu.id, 1);
  assert.equal(moved.days.find((d) => d.id === thu.id)!.weekday, 1);
  assert.equal(moved.days.find((d) => d.id === mon.id)!.weekday, 4);
  assert.deepEqual(moved.days.map((d) => d.weekday), [...moved.days.map((d) => d.weekday)].sort());
  // Moving to an empty day just moves it.
  const toSun = moveDay(plan, thu.id, 7);
  assert.deepEqual(toSun.days.map((d) => d.weekday), [1, 2, 5, 7]);
  // Lower on Tue and Wed is flagged.
  const wed = moveDay(plan, thu.id, 3);
  assert.equal(backToBackConflicts(wed).length, 1);
});

test('6 days: legs on Thursday, Saturday is the only rest day', () => {
  const plan = generatePlan({ experience: 'intermediate', daysPerWeek: 6, focus: 'overall' });
  assert.deepEqual(plan.days.map((d) => d.weekday), [1, 2, 3, 4, 5, 7]);
  assert.ok(isLegDay(plan.days.find((d) => d.weekday === 4)!));
  assert.ok(plan.notes.some((n) => n.includes('6 days')));
});

test('plans saved with the old default days move to the new ones; rearranged plans do not', () => {
  const answers = { experience: 'beginner', daysPerWeek: 6, focus: 'arms' } as const;
  const fresh = generatePlan(answers);
  // Rebuild what the old version saved: day-1..day-6 on Mon..Sat, no region.
  const oldPlan = {
    ...fresh,
    days: [...fresh.days]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((d) => ({ ...d, region: undefined, weekday: Number(d.id.slice(4)) as 1 | 2 | 3 | 4 | 5 | 6 })),
  };
  const migrated = migrateWeekdays(oldPlan, answers);
  assert.deepEqual(migrated.days.map((d) => d.weekday), [1, 2, 3, 4, 5, 7]);
  assert.ok(isLegDay(migrated.days.find((d) => d.weekday === 4)!));
  assert.equal(migrateWeekdays(migrated, answers), migrated, 'runs once');
  const v2 = { ...fresh, days: fresh.days.map((d) => ({ ...d, weekday: ([2, 3, 4, 5, 6, 1] as const)[Number(d.id.slice(4)) - 1] })) };
  assert.deepEqual(migrateWeekdays(v2, answers).days.map((d) => d.weekday), [1, 2, 3, 4, 5, 7]);
  const moved = moveDay(oldPlan, 'day-1', 7);
  assert.equal(migrateWeekdays(moved, answers), moved, 'leaves rearranged plans alone');
});
