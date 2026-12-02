import { addDays, dateKey, fromKey, weekStart, type DateKey } from './dates.ts';
import type { WorkoutDay } from './types.ts';

/** One gym session, keyed by the calendar day it happened on. */
export interface SessionLog {
  date: DateKey;
  /** Plan day that was done (e.g. "day-2"); the title is kept in case the plan changes later. */
  dayId: string;
  title: string;
  /** exerciseId -> number of sets ticked off. */
  sets: Record<string, number>;
  totalSets: number;
  /** Set when the person taps "Finish workout". A finished session counts as a trained day. */
  completedAt?: string;
}

export type WorkoutLog = Record<DateKey, SessionLog>;

function emptySession(date: DateKey, day: WorkoutDay): SessionLog {
  return {
    date,
    dayId: day.id,
    title: day.title,
    sets: {},
    totalSets: day.exercises.reduce((n, e) => n + e.sets, 0),
  };
}

/** The session for this date, but only if it belongs to the given plan day. */
export function sessionFor(log: WorkoutLog, date: DateKey, day: WorkoutDay): SessionLog | null {
  const s = log[date];
  return s && s.dayId === day.id ? s : null;
}

/**
 * Tapping set bubble `index` (0-based): ticks every set up to and including it,
 * or, if it is the last ticked set, unticks it. That way sets fill in order and
 * a mistaken tap is easy to undo.
 */
export function tapSet(log: WorkoutLog, date: DateKey, day: WorkoutDay, exerciseId: string, index: number): WorkoutLog {
  const planned = day.exercises.find((e) => e.exerciseId === exerciseId);
  if (!planned) return log;
  const session = sessionFor(log, date, day) ?? emptySession(date, day);
  const done = session.sets[exerciseId] ?? 0;
  const next = Math.max(0, Math.min(planned.sets, done === index + 1 ? index : index + 1));
  return { ...log, [date]: { ...session, sets: { ...session.sets, [exerciseId]: next } } };
}

export function setsDone(session: SessionLog | null): number {
  if (!session) return 0;
  return Object.values(session.sets).reduce((n, v) => n + v, 0);
}

export function finishSession(log: WorkoutLog, date: DateKey, day: WorkoutDay, now: Date): WorkoutLog {
  const session = sessionFor(log, date, day) ?? emptySession(date, day);
  return { ...log, [date]: { ...session, completedAt: now.toISOString() } };
}

export function reopenSession(log: WorkoutLog, date: DateKey): WorkoutLog {
  const s = log[date];
  if (!s) return log;
  const rest = { ...s };
  delete rest.completedAt;
  return { ...log, [date]: rest };
}

export function isTrained(log: WorkoutLog, date: DateKey): boolean {
  return Boolean(log[date]?.completedAt);
}

export function trainedInWeek(log: WorkoutLog, date: Date): number {
  const start = weekStart(date);
  let n = 0;
  for (let i = 0; i < 7; i++) if (isTrained(log, dateKey(addDays(start, i)))) n++;
  return n;
}

export function totalTrained(log: WorkoutLog): number {
  return Object.values(log).filter((s) => s.completedAt).length;
}

/**
 * Weeks in a row where the person hit their planned number of sessions.
 * The current week counts once it is hit; until then the streak runs up to last week.
 */
export function weekStreak(log: WorkoutLog, target: number, today: Date): number {
  if (target <= 0) return 0;
  let streak = 0;
  let cursor = weekStart(today);
  if (trainedInWeek(log, cursor) >= target) streak++;
  cursor = addDays(cursor, -7);
  while (trainedInWeek(log, cursor) >= target) {
    streak++;
    cursor = addDays(cursor, -7);
  }
  return streak;
}

export type HeatLevel = 'future' | 'none' | 'missed' | 'started' | 'trained';

export interface HeatCell {
  date: DateKey;
  level: HeatLevel;
  isToday: boolean;
}

/**
 * Heat map grid: one column per week (oldest first), seven cells per column
 * (Monday at the top). The last column is the current week.
 */
export function heatmap(
  log: WorkoutLog,
  today: Date,
  weeks: number,
  /** Optional: true for past days whose planned workout wasn't done (see catchUp.isMissed). */
  missed?: (key: DateKey) => boolean,
): HeatCell[][] {
  const todayKey = dateKey(today);
  const firstMonday = addDays(weekStart(today), -7 * (weeks - 1));
  const cols: HeatCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: HeatCell[] = [];
    for (let d = 0; d < 7; d++) {
      const key = dateKey(addDays(firstMonday, w * 7 + d));
      let level: HeatLevel = 'none';
      if (key > todayKey) level = 'future';
      else if (isTrained(log, key)) level = 'trained';
      else if (setsDone(log[key] ?? null) > 0) level = 'started';
      else if (missed?.(key)) level = 'missed';
      col.push({ date: key, level, isToday: key === todayKey });
    }
    cols.push(col);
  }
  return cols;
}

/** Month labels for the heat map: the column index where each new month starts. */
export function heatmapMonths(cols: HeatCell[][]): { index: number; label: string }[] {
  const out: { index: number; label: string }[] = [];
  let last = -1;
  cols.forEach((col, i) => {
    const month = fromKey(col[0].date).getMonth();
    if (month !== last) {
      out.push({ index: i, label: fromKey(col[0].date).toLocaleDateString(undefined, { month: 'short' }) });
      last = month;
    }
  });
  return out;
}
