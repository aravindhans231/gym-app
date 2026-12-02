import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { generatePlan, moveDay as moveDayInPlan } from '../lib/planEngine';
import { clearProfile, loadProfile, saveProfile } from '../lib/storage';
import type { Profile, QuizAnswers, Weekday } from '../lib/types';

interface ProfileState {
  loading: boolean;
  profile: Profile | null;
  /** Builds a plan from quiz answers, saves it on the phone and returns it. */
  createPlan: (answers: QuizAnswers) => Promise<Profile>;
  reset: () => Promise<void>;
  /** Moves a session to another weekday (swapping if that day is taken) and saves. */
  moveDay: (dayId: string, weekday: Weekday) => void;
}

const ProfileContext = createContext<ProfileState | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    loadProfile()
      .then(setProfile)
      .finally(() => setLoading(false));
  }, []);

  const createPlan = useCallback(async (answers: QuizAnswers) => {
    const next: Profile = { answers, plan: generatePlan(answers), createdAt: new Date().toISOString() };
    await saveProfile(next);
    setProfile(next);
    return next;
  }, []);

  const reset = useCallback(async () => {
    await clearProfile();
    setProfile(null);
  }, []);

  const moveDay = useCallback((dayId: string, weekday: Weekday) => {
    setProfile((p) => {
      if (!p) return p;
      const next = { ...p, plan: moveDayInPlan(p.plan, dayId, weekday) };
      saveProfile(next).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ loading, profile, createPlan, reset, moveDay }),
    [loading, profile, createPlan, reset, moveDay],
  );
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileState {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}
