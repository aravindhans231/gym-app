import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { applyReminders, CAN_SCHEDULE, type ApplyResult } from '../device/alarms';
import { DEFAULT_REMINDER, reminderSlots, type ReminderSettings } from '../lib/reminders';
import { loadReminder, saveReminder } from '../lib/storage';
import { useProfile } from './ProfileContext';

interface RemindersState {
  reminder: ReminderSettings;
  setReminder: (r: ReminderSettings) => void;
  /** Outcome of the last time alarms were scheduled (phone app build only). */
  status: ApplyResult | null;
  reload: () => Promise<void>;
}

const RemindersContext = createContext<RemindersState | null>(null);

// Keeps the gym reminder setting, and in the phone app build re-schedules the
// alarms whenever the time or the training days change (e.g. a day is moved).
export function RemindersProvider({ children }: { children: ReactNode }) {
  const { profile } = useProfile();
  const [reminder, setState] = useState<ReminderSettings>(DEFAULT_REMINDER);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<ApplyResult | null>(null);

  const reload = useCallback(async () => {
    setState(await loadReminder());
    setLoaded(true);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const setReminder = useCallback((r: ReminderSettings) => {
    setState(r);
    saveReminder(r).catch(() => {});
  }, []);

  const plan = profile?.plan;
  useEffect(() => {
    if (!CAN_SCHEDULE || !loaded) return;
    const slots = plan ? reminderSlots(plan, reminder) : [];
    applyReminders(slots)
      .then(setStatus)
      .catch(() => setStatus({ ok: false, message: "Couldn't set the reminders. Try again." }));
  }, [plan, reminder, loaded]);

  const value = useMemo(() => ({ reminder, setReminder, status, reload }), [reminder, setReminder, status, reload]);
  return <RemindersContext.Provider value={value}>{children}</RemindersContext.Provider>;
}

export function useReminders(): RemindersState {
  const ctx = useContext(RemindersContext);
  if (!ctx) throw new Error('useReminders must be used inside RemindersProvider');
  return ctx;
}
