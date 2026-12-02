import { reloadAppAsync } from 'expo';
import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { allowExactAlarms, CAN_SCHEDULE } from '../../device/alarms';
import {
  canPromptInstall,
  IS_WEB,
  isInstalled,
  onInstallChange,
  pickTextFile,
  promptInstall,
  saveTextFile,
} from '../../device/install';
import { backupFileName, makeBackup, parseBackup } from '../../lib/backup';
import { describeDays, formatTime, googleCalendarUrl } from '../../lib/reminders';
import { exportAll, importAll, STORAGE_KEYS } from '../../lib/storage';
import { useProfile } from '../../state/ProfileContext';
import { useReminders } from '../../state/RemindersContext';
import { colors, radius, space } from '../../theme';

const MINUTES = [0, 15, 30, 45];

export default function MoreScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ReminderSection />
      {IS_WEB && <InstallSection />}
      <BackupSection />
    </ScrollView>
  );
}

function ReminderSection() {
  const { profile } = useProfile();
  const { reminder, setReminder, status } = useReminders();
  const [exactAsked, setExactAsked] = useState(false);
  if (!profile) return null;
  const { plan } = profile;
  const time = formatTime(reminder.hour, reminder.minute);
  const days = describeDays(plan);
  const setHour = (delta: number) => setReminder({ ...reminder, hour: (reminder.hour + delta + 24) % 24 });

  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle}>Gym reminder</Text>
        {CAN_SCHEDULE && (
          <Switch
            accessibilityLabel="Gym reminder on or off"
            value={reminder.enabled}
            onValueChange={(enabled) => setReminder({ ...reminder, enabled })}
            trackColor={{ true: colors.primary, false: colors.border }}
          />
        )}
      </View>

      <Text style={styles.label}>Time</Text>
      <View style={styles.timeRow}>
        <Pressable accessibilityLabel="An hour earlier" style={styles.stepBtn} onPress={() => setHour(-1)}>
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <Text style={styles.timeText} accessibilityLiveRegion="polite">
          {time}
        </Text>
        <Pressable accessibilityLabel="An hour later" style={styles.stepBtn} onPress={() => setHour(1)}>
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>
      <View style={styles.chipRow}>
        {MINUTES.map((m) => {
          const on = reminder.minute === m;
          return (
            <Pressable
              key={m}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={[styles.chip, on && styles.chipOn]}
              onPress={() => setReminder({ ...reminder, minute: m })}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>:{String(m).padStart(2, '0')}</Text>
            </Pressable>
          );
        })}
      </View>

      {CAN_SCHEDULE ? (
        <>
          <Text style={styles.body}>
            {reminder.enabled
              ? `You'll get a reminder at ${time} on ${days}, your training days. It follows your plan when you move days.`
              : `Turn this on to get a reminder at ${time} on ${days}.`}
          </Text>
          {reminder.enabled && status && !status.ok && <Text style={styles.warn}>{status.message}</Text>}
          {reminder.enabled && status?.ok && !status.exact && !exactAsked && (
            <Pressable
              style={styles.secondaryBtn}
              onPress={async () => {
                setExactAsked(true);
                if (await allowExactAlarms()) setReminder({ ...reminder });
              }}
            >
              <Text style={styles.secondaryText}>Make it ring exactly on time</Text>
            </Pressable>
          )}
        </>
      ) : (
        <>
          <Text style={styles.body}>
            Adds a repeating "Gym time" event to your Google Calendar at {time} on {days}. Your calendar then notifies
            you, even when this app is closed.
          </Text>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => {
              const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
              const url = googleCalendarUrl(plan, reminder, new Date(), tz);
              if (url) Linking.openURL(url);
            }}
          >
            <Text style={styles.primaryText}>Add to Google Calendar</Text>
          </Pressable>
          <Text style={styles.hint}>
            Want a real alarm instead? Open your Clock app, add an alarm for {time} and tick {days}. If you move
            training days later, update the calendar event or alarm too.
          </Text>
        </>
      )}
    </View>
  );
}

function InstallSection() {
  const [, force] = useState(0);
  useEffect(() => onInstallChange(() => force((n) => n + 1)), []);
  const installed = isInstalled();
  const canPrompt = canPromptInstall();

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>App on your phone</Text>
      {installed ? (
        <Text style={styles.body}>
          You're using the installed app. It works offline and opens from your home screen.
        </Text>
      ) : (
        <>
          <Text style={styles.body}>
            Install 11:11 Fitness so it opens from its own icon like any other app and works without internet.
          </Text>
          {canPrompt ? (
            <Pressable style={styles.primaryBtn} onPress={() => promptInstall()}>
              <Text style={styles.primaryText}>Install app</Text>
            </Pressable>
          ) : (
            <Text style={styles.hint}>
              In Chrome, tap the ⋮ menu at the top right, then "Add to Home screen" and "Install".
            </Text>
          )}
        </>
      )}
    </View>
  );
}

function BackupSection() {
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [pasting, setPasting] = useState(false);
  const [pasted, setPasted] = useState('');
  const keys = Object.values(STORAGE_KEYS);

  const restore = async (text: string | null) => {
    if (!text) return;
    const res = parseBackup(text, keys);
    if (!res.ok) return setMsg({ text: res.error, ok: false });
    await importAll(res.backup.data);
    setMsg({ text: 'Backup restored. Reloading…', ok: true });
    setTimeout(() => (Platform.OS === 'web' ? window.location.reload() : reloadAppAsync()), 600);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Your data</Text>
      <Text style={styles.body}>
        Your plan, workouts and weigh-ins are saved on this phone only. There's no account, so nobody else can see them.
        Save a backup now and then (for example to Google Drive) so you don't lose anything if you change phones or
        clear your browser.
      </Text>
      <Pressable
        style={styles.primaryBtn}
        onPress={async () => {
          const now = new Date();
          await saveTextFile(backupFileName(now), JSON.stringify(makeBackup(await exportAll(), now)));
          setMsg({ text: 'Backup saved.', ok: true });
        }}
      >
        <Text style={styles.primaryText}>Save a backup</Text>
      </Pressable>
      <Pressable
        style={styles.secondaryBtn}
        onPress={async () => (IS_WEB ? restore(await pickTextFile()) : setPasting(true))}
      >
        <Text style={styles.secondaryText}>Restore from a backup</Text>
      </Pressable>
      {pasting && (
        <View style={{ gap: space.sm }}>
          <TextInput
            multiline
            placeholder="Paste the backup text here"
            value={pasted}
            onChangeText={setPasted}
            style={styles.paste}
          />
          <Pressable style={styles.secondaryBtn} onPress={() => restore(pasted)}>
            <Text style={styles.secondaryText}>Restore</Text>
          </Pressable>
        </View>
      )}
      <Text style={styles.hint}>Restoring replaces what's on this phone with the backup.</Text>
      {msg && <Text style={msg.ok ? styles.okText : styles.warn}>{msg.text}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: space.xxl, gap: space.lg },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: space.md,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 22, color: colors.text, fontWeight: '600' },
  timeText: { fontSize: 28, fontWeight: '700', color: colors.text, minWidth: 130, textAlign: 'center' },
  chipRow: { flexDirection: 'row', gap: space.sm },
  chip: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, fontWeight: '600', color: colors.text },
  chipTextOn: { color: colors.primaryText },
  body: { fontSize: 14, color: colors.text, lineHeight: 21 },
  hint: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  warn: { fontSize: 14, color: colors.focus, lineHeight: 20 },
  okText: { fontSize: 14, color: colors.success, fontWeight: '600' },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: space.md,
    alignItems: 'center',
  },
  primaryText: { color: colors.primaryText, fontSize: 16, fontWeight: '600' },
  secondaryBtn: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: space.md,
    alignItems: 'center',
  },
  secondaryText: { color: colors.primary, fontSize: 16, fontWeight: '600' },
  paste: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: space.md,
    fontSize: 13,
    textAlignVertical: 'top',
  },
});
