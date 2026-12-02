// Web version (also the installed home-screen app). A web app can't set a
// repeating alarm that rings while it's closed, so reminders go through the
// phone's calendar instead (see googleCalendarUrl in lib/reminders).
// The phone app build uses alarms.native.ts.
import type { ReminderSlot } from '../lib/reminders';

/** True when this build can ring its own reminders while the app is closed. */
export const CAN_SCHEDULE = false;

export type ApplyResult = { ok: true; exact: boolean } | { ok: false; message: string };

export async function applyReminders(_slots: ReminderSlot[]): Promise<ApplyResult> {
  return { ok: false, message: 'Use the calendar button to set reminders.' };
}

export async function allowExactAlarms(): Promise<boolean> {
  return false;
}
