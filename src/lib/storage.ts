import AsyncStorage from '@react-native-async-storage/async-storage';

import type { WeighIn } from './bodyweight';
import type { Dismissed } from './catchUp';
import { DEFAULT_REMINDER, isValidReminder, type ReminderSettings } from './reminders';
import { migrateWeekdays } from './planEngine';
import type { Profile } from './types';
import type { WorkoutLog } from './workoutLog';

// Everything is stored on the phone only. Keys are versioned so the data
// shape can change later without breaking old installs.
export const STORAGE_KEYS = {
  profile: 'gymapp/profile/v1',
  workoutLog: 'gymapp/workout-log/v1', // sets ticked and finished sessions (heat map)
  bodyweight: 'gymapp/bodyweight/v1', // weekly weigh-ins (chart)
  skippedCatchUps: 'gymapp/skipped-catch-ups/v1', // missed workouts the person chose not to make up
  reminders: 'gymapp/reminders/v1', // gym reminder time and on/off
} as const;

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (e.g. a private browser tab on the web
    // preview). The app keeps working for this session; nothing is saved.
  }
}

export async function loadProfile(): Promise<Profile | null> {
  const p = await readJson<Profile>(STORAGE_KEYS.profile);
  // Ignore anything saved in a shape this version doesn't understand.
  if (!p || p.plan?.version !== 1) return null;
  return { ...p, plan: migrateWeekdays(p.plan, p.answers) };
}

export function saveProfile(profile: Profile): Promise<void> {
  return writeJson(STORAGE_KEYS.profile, profile);
}

export function clearProfile(): Promise<void> {
  return AsyncStorage.removeItem(STORAGE_KEYS.profile);
}

export async function loadWorkoutLog(): Promise<WorkoutLog> {
  const log = await readJson<WorkoutLog>(STORAGE_KEYS.workoutLog);
  return log && typeof log === 'object' && !Array.isArray(log) ? log : {};
}

export function saveWorkoutLog(log: WorkoutLog): Promise<void> {
  return writeJson(STORAGE_KEYS.workoutLog, log);
}

export async function loadWeighIns(): Promise<WeighIn[]> {
  const list = await readJson<WeighIn[]>(STORAGE_KEYS.bodyweight);
  return Array.isArray(list) ? list.filter((e) => typeof e?.kg === 'number' && typeof e?.week === 'string') : [];
}

export function saveWeighIns(list: WeighIn[]): Promise<void> {
  return writeJson(STORAGE_KEYS.bodyweight, list);
}

export async function loadDismissed(): Promise<Dismissed> {
  const d = await readJson<Dismissed>(STORAGE_KEYS.skippedCatchUps);
  return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
}

export function saveDismissed(d: Dismissed): Promise<void> {
  return writeJson(STORAGE_KEYS.skippedCatchUps, d);
}

export async function loadReminder(): Promise<ReminderSettings> {
  const r = await readJson<ReminderSettings>(STORAGE_KEYS.reminders);
  return isValidReminder(r) ? r : DEFAULT_REMINDER;
}

export function saveReminder(r: ReminderSettings): Promise<void> {
  return writeJson(STORAGE_KEYS.reminders, r);
}

/** Everything the app has saved, keyed by storage key, for a backup file. */
export async function exportAll(): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {};
  for (const key of Object.values(STORAGE_KEYS)) {
    const v = await readJson<unknown>(key);
    if (v !== null) out[key] = v;
  }
  return out;
}

/** Replaces saved data with a backup's. Keys missing from the backup are cleared. */
export async function importAll(data: Record<string, unknown>): Promise<void> {
  for (const key of Object.values(STORAGE_KEYS)) {
    if (key in data) await AsyncStorage.setItem(key, JSON.stringify(data[key]));
    else await AsyncStorage.removeItem(key);
  }
}
