import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { generatePlan } from '../lib/planEngine';
import { clearProfile, loadProfile, saveProfile } from '../lib/storage';
import type { Profile, QuizAnswers } from '../lib/types';

interface ProfileState {
  loading: boolean;
  profile: Profile | null;
  /** Builds a plan from quiz answers, saves it on the phone and returns it. */
  createPlan: (answers: QuizAnswers) => Promise<Profile>;
  reset: () => Promise<void>;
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

  const value = useMemo(() => ({ loading, profile, createPlan, reset }), [loading, profile, createPlan, reset]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileState {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}
