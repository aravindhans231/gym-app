import { test } from 'node:test';
import assert from 'node:assert/strict';

import { BACKUP_APP, makeBackup, parseBackup } from './backup.ts';
import { generatePlan } from './planEngine.ts';
import { describeDays, formatTime, googleCalendarUrl, isValidReminder, reminderSlots, toExpoWeekday } from './reminders.ts';

const plan = generatePlan({ experience: 'beginner', daysPerWeek: 6, focus: 'overall' });
// Wednesday 2 Dec 2026, 10:00
const WED_10 = new Date(2026, 11, 2, 10, 0);

test('one reminder per training day, none when off', () => {
  const on = reminderSlots(plan, { enabled: true, hour: 18, minute: 30 });
  assert.equal(on.length, plan.days.length);
  assert.ok(on.every((s) => s.hour === 18 && s.minute === 30 && s.title.startsWith('Gym time')));
  assert.ok(!on.some((s) => s.weekday === 6), 'Saturday is the rest day');
  assert.deepEqual(reminderSlots(plan, { enabled: false, hour: 18, minute: 30 }), []);
});

test('weekday numbering for the phone alarms starts on Sunday', () => {
  assert.equal(toExpoWeekday(1), 2); // Monday
  assert.equal(toExpoWeekday(7), 1); // Sunday
});

test('time and day text', () => {
  assert.equal(formatTime(18, 0), '6:00 PM');
  assert.equal(formatTime(0, 5), '12:05 AM');
  assert.equal(formatTime(12, 30), '12:30 PM');
  assert.equal(formatTime(7, 15, true), '07:15');
  assert.equal(describeDays(plan), 'Mon, Tue, Wed, Thu, Fri and Sun');
});

test('calendar link repeats on training days from the next one', () => {
  const url = new URL(googleCalendarUrl(plan, { hour: 18, minute: 0 }, WED_10, 'Asia/Kolkata')!);
  assert.equal(url.searchParams.get('recur'), 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR,SU');
  assert.equal(url.searchParams.get('dates'), '20261202T180000/20261202T190000');
  assert.equal(url.searchParams.get('ctz'), 'Asia/Kolkata');
  // After today's time has passed, it starts on the next training day.
  const late = new URL(googleCalendarUrl(plan, { hour: 9, minute: 0 }, WED_10)!);
  assert.equal(late.searchParams.get('dates'), '20261203T090000/20261203T100000');
  // Friday evening -> skip Saturday rest day -> Sunday.
  const fri = new URL(googleCalendarUrl(plan, { hour: 7, minute: 0 }, new Date(2026, 11, 4, 20, 0))!);
  assert.equal(fri.searchParams.get('dates'), '20261206T070000/20261206T080000');
});

test('reminder settings are validated', () => {
  assert.ok(isValidReminder({ enabled: true, hour: 6, minute: 45 }));
  assert.ok(!isValidReminder({ enabled: true, hour: 24, minute: 0 }));
  assert.ok(!isValidReminder(null));
});

test('backups round-trip and reject other files', () => {
  const keys = ['a', 'b'];
  const b = makeBackup({ a: { x: 1 }, zzz: 2 }, WED_10);
  const res = parseBackup(JSON.stringify(b), keys);
  assert.ok(res.ok);
  if (res.ok) assert.deepEqual(res.backup.data, { a: { x: 1 } }, 'unknown keys dropped');
  assert.equal(parseBackup('not json', keys).ok, false);
  assert.equal(parseBackup(JSON.stringify({ app: 'other', version: 1, data: { a: 1 } }), keys).ok, false);
  assert.equal(parseBackup(JSON.stringify({ app: BACKUP_APP, version: 2, data: { a: 1 } }), keys).ok, false);
  assert.equal(parseBackup(JSON.stringify({ app: BACKUP_APP, version: 1, data: {} }), keys).ok, false);
});
