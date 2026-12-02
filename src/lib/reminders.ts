// Gym reminders: when to remind, and the "add to Google Calendar" link used
// where the app can't schedule its own alarms (the web/installed-web version).
// Pure functions only, so they can be tested without a phone.
import { addDays } from './dates.ts';
import type { WeeklyPlan, Weekday } from './types.ts';

export interface ReminderSettings {
  enabled: boolean;
  /** 0-23, phone's local time. */
  hour: number;
  /** 0-59. */
  minute: number;
}

export const DEFAULT_REMINDER: ReminderSettings = { enabled: false, hour: 18, minute: 0 };

export interface ReminderSlot {
  /** ISO weekday, 1 = Monday ... 7 = Sunday. */
  weekday: Weekday;
  hour: number;
  minute: number;
  title: string;
  body: string;
}

const DAY_NAMES = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const RRULE_DAYS = ['', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

export function isValidReminder(r: unknown): r is ReminderSettings {
  const x = r as ReminderSettings;
  return (
    !!x &&
    typeof x.enabled === 'boolean' &&
    Number.isInteger(x.hour) &&
    x.hour >= 0 &&
    x.hour <= 23 &&
    Number.isInteger(x.minute) &&
    x.minute >= 0 &&
    x.minute <= 59
  );
}

/** One reminder per training day, sorted Monday to Sunday. Empty when reminders are off. */
export function reminderSlots(plan: WeeklyPlan, settings: ReminderSettings): ReminderSlot[] {
  if (!settings.enabled) return [];
  return [...plan.days]
    .sort((a, b) => a.weekday - b.weekday)
    .map((d) => ({
      weekday: d.weekday,
      hour: settings.hour,
      minute: settings.minute,
      title: `Gym time: ${d.title}`,
      body: `${d.exercises.length} exercises today. Open the app to start your workout.`,
    }));
}

/** ISO weekday (1 = Mon) to the 1 = Sunday numbering Expo's weekly trigger uses. */
export function toExpoWeekday(iso: Weekday): number {
  return iso === 7 ? 1 : iso + 1;
}

/** "6:00 PM" style, or "18:00" when the phone uses a 24-hour clock. */
export function formatTime(hour: number, minute: number, h24 = false): string {
  const mm = String(minute).padStart(2, '0');
  if (h24) return `${String(hour).padStart(2, '0')}:${mm}`;
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${mm} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** "Mon, Tue, Thu and Fri" */
export function describeDays(plan: WeeklyPlan): string {
  const names = [...plan.days].sort((a, b) => a.weekday - b.weekday).map((d) => DAY_NAMES[d.weekday].slice(0, 3));
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function stamp(date: Date, hour: number, minute: number): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}T${p(hour)}${p(minute)}00`;
}

/**
 * A Google Calendar "new event" link: a 1-hour "Gym time" event repeating every
 * week on the training days, starting from the next training day at the
 * chosen time. Google Calendar then rings its normal event notification.
 */
export function googleCalendarUrl(
  plan: WeeklyPlan,
  settings: Pick<ReminderSettings, 'hour' | 'minute'>,
  now: Date,
  timeZone?: string,
): string | null {
  if (plan.days.length === 0) return null;
  const weekdays = new Set(plan.days.map((d) => d.weekday));
  // First training day from today on whose time hasn't passed yet.
  let first = now;
  for (let i = 0; i < 8; i++) {
    const d = addDays(now, i);
    const wd = (d.getDay() === 0 ? 7 : d.getDay()) as Weekday;
    const passed =
      i === 0 &&
      (now.getHours() > settings.hour || (now.getHours() === settings.hour && now.getMinutes() >= settings.minute));
    if (weekdays.has(wd) && !passed) {
      first = d;
      break;
    }
  }
  const endHour = (settings.hour + 1) % 24;
  const end = settings.hour === 23 ? addDays(first, 1) : first;
  const byDay = [...weekdays]
    .sort((a, b) => a - b)
    .map((w) => RRULE_DAYS[w])
    .join(',');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Gym time 💪',
    details: 'Your workout for today is in the 11:11 Fitness app.',
    dates: `${stamp(first, settings.hour, settings.minute)}/${stamp(end, endHour, settings.minute)}`,
    recur: `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
  });
  if (timeZone) params.set('ctz', timeZone);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
