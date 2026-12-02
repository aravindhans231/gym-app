import { addDays, dateKey, fromKey, type DateKey } from './dates.ts';
import { dayRegion, isoWeekday, sameMuscles } from './planEngine.ts';
import type { WeeklyPlan, WorkoutDay } from './types.ts';
import { setsDone, type WorkoutLog } from './workoutLog.ts';

/*
 * Catch-up for missed workouts.
 *
 * If a scheduled workout wasn't finished on its day, the next day offers it as
 * a catch-up (do it instead of today's session, or skip it). To keep things
 * sane:
 * - only the most recent missed workout is offered, older ones expire;
 * - it must be from the last CATCH_UP_WINDOW days (after that, that workout
 *   comes round again in the normal schedule anyway);
 * - days before the plan was made never count as missed.
 * The missed day still shows as missed on the heat map, even once made up.
 */

export const CATCH_UP_WINDOW = 6;

/** Dates of missed workouts the person chose to skip. */
export type Dismissed = Record<DateKey, true>;

export interface Missed {
  date: DateKey;
  day: WorkoutDay;
}

/** The workout the plan had on this date, or null for rest days and dates before the plan started. */
export function scheduledOn(plan: WeeklyPlan, startKey: DateKey, key: DateKey): WorkoutDay | null {
  if (key < startKey) return null;
  const wd = isoWeekday(fromKey(key));
  return plan.days.find((d) => d.weekday === wd) ?? null;
}

/**
 * True if a past day's scheduled workout was not finished that day (whether or
 * not it was made up later). Doing a catch-up on a training day counts that
 * day's own workout as missed, so it can be caught up next.
 */
export function isMissed(plan: WeeklyPlan, startKey: DateKey, log: WorkoutLog, key: DateKey, todayKey: DateKey): boolean {
  if (key >= todayKey) return false;
  const day = scheduledOn(plan, startKey, key);
  if (!day) return false;
  const s = log[key];
  return !(s?.completedAt && s.dayId === day.id);
}

function madeUp(log: WorkoutLog, dayId: string, after: DateKey, upTo: DateKey): boolean {
  return Object.values(log).some((s) => s.completedAt && s.dayId === dayId && s.date > after && s.date <= upTo);
}

export function findCatchUp(
  plan: WeeklyPlan,
  startKey: DateKey,
  log: WorkoutLog,
  dismissed: Dismissed,
  today: Date,
): Missed | null {
  const todayKey = dateKey(today);
  for (let i = 1; i <= CATCH_UP_WINDOW; i++) {
    const key = dateKey(addDays(today, -i));
    if (!isMissed(plan, startKey, log, key, todayKey)) continue;
    // Only the most recent missed workout is ever offered.
    const day = scheduledOn(plan, startKey, key)!;
    if (dismissed[key] || madeUp(log, day.id, key, todayKey)) return null;
    return { date: key, day };
  }
  return null;
}

/** Whether the catch-up card should show today: nothing finished or started yet today. */
export function canOfferToday(log: WorkoutLog, today: Date): boolean {
  const s = log[dateKey(today)];
  return !s || (!s.completedAt && setsDone(s) === 0);
}

/**
 * A heads-up when doing `day` today would train the same muscles as
 * yesterday's finished workout or tomorrow's planned one (about 48 hours of
 * recovery is recommended [ACSM-2011]).
 */
export function recoveryWarning(
  plan: WeeklyPlan,
  startKey: DateKey,
  log: WorkoutLog,
  today: Date,
  day: WorkoutDay,
): string | null {
  const region = dayRegion(day);
  const yKey = dateKey(addDays(today, -1));
  const y = log[yKey];
  const yDay = y?.completedAt ? plan.days.find((d) => d.id === y.dayId) : undefined;
  if (yDay && sameMuscles(region, dayRegion(yDay))) {
    return `You trained the same muscles yesterday (${yDay.title}). Muscles need about 48 hours to recover, so you may want to skip this one.`;
  }
  const tKey = dateKey(addDays(today, 1));
  const tDay = scheduledOn(plan, startKey, tKey);
  if (tDay && tDay.id !== day.id && sameMuscles(region, dayRegion(tDay))) {
    return `Tomorrow's ${tDay.title} trains the same muscles. Muscles need about 48 hours to recover, so if you do this today, consider skipping or lightening tomorrow.`;
  }
  return null;
}
