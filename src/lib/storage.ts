import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Profile } from './types';

// Everything is stored on the phone only. Keys are versioned so the data
// shape can change later without breaking old installs.
export const STORAGE_KEYS = {
  profile: 'gymapp/profile/v1',
  // Reserved for later steps:
  workoutLog: 'gymapp/workout-log/v1', // completed sessions (heat map)
  bodyweight: 'gymapp/bodyweight/v1', // weekly weigh-ins (chart)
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
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function loadProfile(): Promise<Profile | null> {
  const p = await readJson<Profile>(STORAGE_KEYS.profile);
  // Ignore anything saved in a shape this version doesn't understand.
  if (!p || p.plan?.version !== 1) return null;
  return p;
}

export function saveProfile(profile: Profile): Promise<void> {
  return writeJson(STORAGE_KEYS.profile, profile);
}

export function clearProfile(): Promise<void> {
  return AsyncStorage.removeItem(STORAGE_KEYS.profile);
}
