import { test } from 'node:test';
import assert from 'node:assert/strict';

import { chartRange, formatChange, logWeighIn, parseKg, summarize, thisWeeksEntry } from './bodyweight.ts';
import { addDays, dateKey, weekKey, weekStart } from './dates.ts';
import { generatePlan } from './planEngine.ts';
import {
  finishSession,
  heatmap,
  isTrained,
  reopenSession,
  sessionFor,
  setsDone,
  tapSet,
  trainedInWeek,
  weekStreak,
  type WorkoutLog,
} from './workoutLog.ts';

const plan = generatePlan({ experience: 'beginner', daysPerWeek: 3, focus: 'overall' });
const day = plan.days[0];
const ex = day.exercises[0];
// Wednesday 2 Dec 2026
const WED = new Date(2026, 11, 2);

test('weeks start on Monday', () => {
  assert.equal(dateKey(weekStart(WED)), '2026-11-30');
  assert.equal(dateKey(weekStart(new Date(2026, 11, 6))), '2026-11-30'); // Sunday
  assert.equal(dateKey(weekStart(new Date(2026, 11, 7))), '2026-12-07'); // Monday
});

test('tapping sets fills in order and the last one can be undone', () => {
  const d = dateKey(WED);
  let log: WorkoutLog = {};
  log = tapSet(log, d, day, ex.exerciseId, 1);
  assert.equal(log[d].sets[ex.exerciseId], 2);
  log = tapSet(log, d, day, ex.exerciseId, 1);
  assert.equal(log[d].sets[ex.exerciseId], 1);
  log = tapSet(log, d, day, ex.exerciseId, 99);
  assert.equal(log[d].sets[ex.exerciseId], ex.sets, 'never more than planned');
  assert.equal(setsDone(sessionFor(log, d, day)), ex.sets);
  assert.equal(log[d].totalSets, day.exercises.reduce((n, e) => n + e.sets, 0));
});

test('finishing marks the day trained, reopening undoes it', () => {
  const d = dateKey(WED);
  let log = finishSession({}, d, day, WED);
  assert.ok(isTrained(log, d));
  log = reopenSession(log, d);
  assert.ok(!isTrained(log, d));
});

test('a session from another plan day is not shown as today’s', () => {
  const d = dateKey(WED);
  const log = tapSet({}, d, plan.days[1], plan.days[1].exercises[0].exerciseId, 0);
  assert.equal(sessionFor(log, d, day), null);
});

test('week counts and streaks', () => {
  let log: WorkoutLog = {};
  // Last week: 3 sessions (target met). This week: 1 so far.
  for (const offset of [-7, -5, -3, 0]) {
    const date = addDays(WED, offset);
    log = finishSession(log, dateKey(date), day, date);
  }
  assert.equal(trainedInWeek(log, WED), 1);
  assert.equal(trainedInWeek(log, addDays(WED, -7)), 3);
  assert.equal(weekStreak(log, 3, WED), 1);
  for (const offset of [1, 2]) {
    const date = addDays(WED, offset);
    log = finishSession(log, dateKey(date), day, date);
  }
  assert.equal(weekStreak(log, 3, WED), 2);
  assert.equal(weekStreak({}, 3, WED), 0);
});

test('heat map is weeks x 7 days, current week last, future days marked', () => {
  let log = finishSession({}, dateKey(WED), day, WED);
  const monday = addDays(WED, -2);
  log = tapSet(log, dateKey(monday), day, ex.exerciseId, 0);
  const cols = heatmap(log, WED, 12);
  assert.equal(cols.length, 12);
  assert.ok(cols.every((c) => c.length === 7));
  const last = cols[11];
  assert.equal(last[0].date, '2026-11-30');
  assert.equal(last[0].level, 'started');
  assert.equal(last[2].level, 'trained');
  assert.ok(last[2].isToday);
  assert.equal(last[3].level, 'future');
  assert.equal(cols[0][0].level, 'none');
});

test('body weight parsing', () => {
  assert.equal(parseKg('72.46'), 72.5);
  assert.equal(parseKg('72,5'), 72.5);
  assert.equal(parseKg(''), null);
  assert.equal(parseKg('abc'), null);
  assert.equal(parseKg('5'), null);
});

test('one weigh-in per week, latest replaces earlier', () => {
  let e = logWeighIn([], WED, dateKey(WED), 80);
  e = logWeighIn(e, addDays(WED, 1), dateKey(addDays(WED, 1)), 79.5);
  assert.equal(e.length, 1);
  assert.equal(e[0].kg, 79.5);
  assert.equal(e[0].week, weekKey(WED));
  e = logWeighIn(e, addDays(WED, -14), dateKey(addDays(WED, -14)), 81);
  assert.deepEqual(e.map((x) => x.kg), [81, 79.5], 'sorted oldest first');
  assert.ok(thisWeeksEntry(e, WED));
  assert.equal(thisWeeksEntry(e, addDays(WED, 7)), null);
  const s = summarize(e)!;
  assert.equal(s.latest, 79.5);
  assert.equal(s.sinceStart, -1.5);
  assert.equal(formatChange(s.sinceStart), '−1.5 kg');
  const r = chartRange(e);
  assert.ok(r.min < 79.5 && r.max > 81);
});

test('every exercise has start and end demo photos', async () => {
  const fs = await import('node:fs');
  const { EXERCISES } = await import('./exercises.ts');
  const listing = fs.readFileSync(new URL('./demoImages.ts', import.meta.url), 'utf8');
  for (const id of Object.keys(EXERCISES)) {
    assert.ok(listing.includes(`'${id}':`), `${id} missing from demoImages.ts`);
    for (const i of [0, 1]) {
      assert.ok(fs.existsSync(new URL(`../../assets/exercises/${id}-${i}.jpg`, import.meta.url)), `${id}-${i}.jpg missing`);
    }
  }
});

test('catch-up offers only the most recent missed workout, then expires', async () => {
  const { findCatchUp, isMissed, recoveryWarning, canOfferToday } = await import('./catchUp.ts');
  // 6 days: Mon legs, Tue push, Wed pull, Thu legs, Fri push, Sat rest, Sun pull.
  const p6 = generatePlan({ experience: 'intermediate', daysPerWeek: 6, focus: 'overall' });
  const start = '2026-11-30'; // Monday
  const day = (wd: number) => p6.days.find((d) => d.weekday === wd)!;
  const mon = new Date(2026, 10, 30);
  const at = (i: number) => addDays(mon, i);
  let log: WorkoutLog = finishSession({}, dateKey(at(0)), day(1), at(0)); // Mon done
  // Tue missed -> offered on Wed
  let c = findCatchUp(p6, start, log, {}, at(2));
  assert.equal(c?.day.id, day(2).id);
  assert.equal(c?.date, '2026-12-01');
  // Tue and Wed missed -> only Wed offered on Thu (Tue expired)
  c = findCatchUp(p6, start, log, {}, at(3));
  assert.equal(c?.date, '2026-12-02');
  // Dismissed -> nothing (older misses are not dug up)
  assert.equal(findCatchUp(p6, start, log, { '2026-12-02': true }, at(3)), null);
  // Made up on Thu -> nothing on Fri for Wed; Thu's own legs is now the miss
  log = finishSession(log, dateKey(at(3)), day(3), at(3));
  c = findCatchUp(p6, start, log, {}, at(4));
  assert.equal(c?.day.id, day(4).id, 'the displaced Thursday workout is next');
  // Missed days stay missed on the heat map even after a catch-up
  assert.ok(isMissed(p6, start, log, '2026-12-02', '2026-12-05'));
  assert.ok(!isMissed(p6, start, log, '2026-11-30', '2026-12-05'));
  // Nothing before the plan started, nothing on rest days
  assert.equal(findCatchUp(p6, '2026-12-05', log, {}, at(5)), null);
  assert.ok(!isMissed(p6, start, log, '2026-12-05', '2026-12-07')); // Saturday rest
  // Not offered once today's workout has begun
  assert.ok(canOfferToday(log, at(4)));
  const started = tapSet(log, dateKey(at(4)), day(5), day(5).exercises[0].exerciseId, 0);
  assert.ok(!canOfferToday(started, at(4)));
  // Recovery heads-up: legs on Wed when Thu is legs
  assert.match(recoveryWarning(p6, start, {}, at(2), day(1)) ?? '', /Tomorrow/);
  // ...and when yesterday trained the same muscles
  assert.match(recoveryWarning(p6, start, log, at(4), day(3)) ?? '', /yesterday/); // Thu was the Wed pull catch-up
  assert.equal(recoveryWarning(p6, start, {}, at(5), day(2)), null);
  // Heat map shows missed
  const cols = heatmap(log, at(4), 2, (k) => isMissed(p6, start, log, k, dateKey(at(4))));
  assert.equal(cols[1][1].level, 'missed'); // Tue
  assert.equal(cols[1][3].level, 'trained'); // Thu (catch-up done)
});
