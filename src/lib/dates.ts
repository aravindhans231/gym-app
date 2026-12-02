// Small date helpers. All dates are the phone's local calendar day, stored as
// "YYYY-MM-DD" strings so they sort and compare as plain text.

export type DateKey = string;

export function dateKey(date: Date): DateKey {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function fromKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date: Date, days: number): Date {
  const out = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  out.setDate(out.getDate() + days);
  return out;
}

/** Monday of the week the date falls in (weeks run Monday to Sunday). */
export function weekStart(date: Date): Date {
  const wd = date.getDay() === 0 ? 7 : date.getDay();
  return addDays(date, 1 - wd);
}

export function weekKey(date: Date): DateKey {
  return dateKey(weekStart(date));
}

export function shortDate(key: DateKey): string {
  return fromKey(key).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}
