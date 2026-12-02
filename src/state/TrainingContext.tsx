import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { logWeighIn, removeWeighIn, type WeighIn } from '../lib/bodyweight';
import { dateKey, type DateKey } from '../lib/dates';
import { loadWeighIns, loadWorkoutLog, saveWeighIns, saveWorkoutLog } from '../lib/storage';
import type { WorkoutDay } from '../lib/types';
import { finishSession, reopenSession, tapSet, type WorkoutLog } from '../lib/workoutLog';

interface TrainingState {
  loading: boolean;
  log: WorkoutLog;
  weighIns: WeighIn[];
  tapSet: (date: DateKey, day: WorkoutDay, exerciseId: string, index: number) => void;
  finish: (date: DateKey, day: WorkoutDay) => void;
  reopen: (date: DateKey) => void;
  addWeighIn: (kg: number) => void;
  deleteWeighIn: (week: DateKey) => void;
}

const TrainingContext = createContext<TrainingState | null>(null);

// Holds the workout log and body-weight entries. Every change is saved to the
// phone straight away.
export function TrainingProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [log, setLog] = useState<WorkoutLog>({});
  const [weighIns, setWeighIns] = useState<WeighIn[]>([]);
  const loaded = useRef(false);

  useEffect(() => {
    Promise.all([loadWorkoutLog(), loadWeighIns()])
      .then(([l, w]) => {
        setLog(l);
        setWeighIns(w);
      })
      .finally(() => {
        loaded.current = true;
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) saveWorkoutLog(log).catch(() => {});
  }, [log]);

  useEffect(() => {
    if (loaded.current) saveWeighIns(weighIns).catch(() => {});
  }, [weighIns]);

  const value = useMemo<TrainingState>(
    () => ({
      loading,
      log,
      weighIns,
      tapSet: (date, day, exerciseId, index) => setLog((l) => tapSet(l, date, day, exerciseId, index)),
      finish: (date, day) => setLog((l) => finishSession(l, date, day, new Date())),
      reopen: (date) => setLog((l) => reopenSession(l, date)),
      addWeighIn: (kg) => {
        const now = new Date();
        setWeighIns((w) => logWeighIn(w, now, dateKey(now), kg));
      },
      deleteWeighIn: (week) => setWeighIns((w) => removeWeighIn(w, week)),
    }),
    [loading, log, weighIns],
  );

  return <TrainingContext.Provider value={value}>{children}</TrainingContext.Provider>;
}

export function useTraining(): TrainingState {
  const ctx = useContext(TrainingContext);
  if (!ctx) throw new Error('useTraining must be used inside TrainingProvider');
  return ctx;
}

/** Re-renders once a minute so "today" rolls over at midnight if the app stays open. */
export function useToday(): Date {
  const [now, setNow] = useState(() => new Date());
  const tick = useCallback(() => setNow(new Date()), []);
  useEffect(() => {
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [tick]);
  return now;
}
