// Phone app build (EAS / Android APK): real scheduled notifications that ring
// at the chosen time on each training day, even when the app is closed.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { toExpoWeekday, type ReminderSlot } from '../lib/reminders';

export const CAN_SCHEDULE = true;

export type ApplyResult = { ok: true; exact: boolean } | { ok: false; message: string };

const CHANNEL = 'gym-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Cancels old reminders and schedules one weekly reminder per slot. */
export async function applyReminders(slots: ReminderSlot[]): Promise<ApplyResult> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (slots.length === 0) return { ok: true, exact: false };

  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) {
    return { ok: false, message: 'Notifications are turned off for this app. Turn them on in your phone settings.' };
  }
  let exact = true;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Gym reminders',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, 400, 200, 400],
    });
    exact = (await Notifications.getExactAlarmPermissionsAsync()).granted;
  }
  for (const s of slots) {
    await Notifications.scheduleNotificationAsync({
      content: { title: s.title, body: s.body, sound: 'default' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        channelId: CHANNEL,
        weekday: toExpoWeekday(s.weekday),
        hour: s.hour,
        minute: s.minute,
        // Rings on time like an alarm clock when the phone allows exact alarms.
        delivery: exact ? 'alarmClock' : 'bestEffort',
      },
    });
  }
  return { ok: true, exact };
}

/** Opens Android's "Alarms & reminders" setting so reminders ring exactly on time. */
export async function allowExactAlarms(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    return (await Notifications.requestExactAlarmPermissionsAsync()).granted;
  } catch {
    return false;
  }
}
