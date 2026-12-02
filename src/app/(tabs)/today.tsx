import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ExerciseCard } from '../../components/ExerciseCard';
import { WeekStrip } from '../../components/WeekStrip';
import { thisWeeksEntry } from '../../lib/bodyweight';
import { canOfferToday, findCatchUp, recoveryWarning } from '../../lib/catchUp';
import { dateKey, fromKey } from '../../lib/dates';
import { nextWorkout, workoutForDate } from '../../lib/planEngine';
import type { WorkoutDay } from '../../lib/types';
import { sessionFor, setsDone } from '../../lib/workoutLog';
import { useProfile } from '../../state/ProfileContext';
import { useToday, useTraining } from '../../state/TrainingContext';
import { colors, radius, space } from '../../theme';

const WEEKDAY_NAMES = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function buzz(kind: 'tap' | 'done') {
  if (Platform.OS === 'web') return;
  try {
    if (kind === 'tap') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Haptics are a nice-to-have.
  }
}

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function Today() {
  const { profile } = useProfile();
  const training = useTraining();
  const now = useToday();
  const today = dateKey(now);
  // On a rest day the person can choose to do the next workout anyway.
  const [overrideId, setOverrideId] = useState<string | null>(null);
  const [rest, setRest] = useState<{ endsAt: number; name: string } | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!rest) return;
    const id = setInterval(() => {
      if (Date.now() >= rest.endsAt) {
        buzz('done');
        setRest(null);
      } else setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [rest]);

  if (!profile || training.loading) return null;
  const { plan } = profile;

  const scheduled = workoutForDate(plan, now);
  const loggedToday = training.log[today];
  const loggedDay = loggedToday ? plan.days.find((d) => d.id === loggedToday.dayId) : undefined;
  const day: WorkoutDay | null =
    (overrideId ? plan.days.find((d) => d.id === overrideId) : undefined) ?? loggedDay ?? scheduled;
  const upcoming = nextWorkout(plan, now);
  const dateLabel = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  const needsWeighIn = !thisWeeksEntry(training.weighIns, now);
  const startKey = dateKey(new Date(profile.createdAt));
  const catchUp =
    !overrideId && canOfferToday(training.log, now)
      ? findCatchUp(plan, startKey, training.log, training.dismissed, now)
      : null;
  const missedOn = catchUp ? WEEKDAY_NAMES[fromKey(catchUp.date).getDay() || 7] : '';
  const catchUpWarning = catchUp ? recoveryWarning(plan, startKey, training.log, now, catchUp.day) : null;

  const catchUpCard = catchUp && (
    <View style={styles.catchUp}>
      <Text style={styles.catchUpLabel}>Catch up</Text>
      <Text style={styles.nextTitle}>{catchUp.day.title}</Text>
      <Text style={styles.subtitle}>
        You missed this on {missedOn}. Do it today{scheduled ? ` instead of ${scheduled.title}` : ''}, or skip it and
        carry on with the plan.
      </Text>
      {catchUpWarning && <Text style={styles.warnText}>{catchUpWarning}</Text>}
      <View style={styles.catchUpButtons}>
        <Pressable style={[styles.secondaryButton, styles.catchUpDo]} onPress={() => setOverrideId(catchUp.day.id)}>
          <Text style={[styles.secondaryText, { color: colors.primaryText }]}>Do it today</Text>
        </Pressable>
        <Pressable style={[styles.secondaryButton, styles.catchUpSkip]} onPress={() => training.skipCatchUp(catchUp.date)}>
          <Text style={[styles.secondaryText, { color: colors.muted }]}>Skip it</Text>
        </Pressable>
      </View>
    </View>
  );

  const weighInNudge = needsWeighIn && (
    <Pressable style={styles.nudge} onPress={() => router.push('/progress')}>
      <Text style={styles.nudgeTitle}>Weekly weigh-in</Text>
      <Text style={styles.nudgeText}>You haven't logged your weight this week. Tap to add it.</Text>
    </Pressable>
  );

  if (!day) {
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.date}>{dateLabel}</Text>
        <WeekStrip plan={plan} log={training.log} today={now} startKey={startKey} />
        {catchUpCard}
        <Text style={styles.title}>Rest day</Text>
        <Text style={styles.subtitle}>
          Muscles recover and get stronger between sessions, so rest days are part of the plan. A walk or some light
          stretching is a good idea.
        </Text>
        {upcoming && (
          <View style={styles.nextCard}>
            <Text style={styles.nextLabel}>Next workout</Text>
            <Text style={styles.nextTitle}>{upcoming.day.title}</Text>
            <Text style={styles.subtitle}>
              {WEEKDAY_NAMES[upcoming.day.weekday]}
              {upcoming.daysAway === 1 ? ' (tomorrow)' : ''} · {upcoming.day.exercises.length} exercises
            </Text>
            <Pressable style={styles.secondaryButton} onPress={() => setOverrideId(upcoming.day.id)}>
              <Text style={styles.secondaryText}>Do this workout today instead</Text>
            </Pressable>
          </View>
        )}
        {weighInNudge}
      </ScrollView>
    );
  }

  const session = sessionFor(training.log, today, day);
  const total = day.exercises.reduce((n, e) => n + e.sets, 0);
  const done = setsDone(session);
  const finished = Boolean(session?.completedAt);
  const pct = total ? done / total : 0;
  const offPlan = day.id !== scheduled?.id;
  const offPlanWarning = offPlan && !finished ? recoveryWarning(plan, startKey, training.log, now, day) : null;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.content, rest && { paddingBottom: 120 }]}>
        <Text style={styles.date}>{dateLabel}</Text>
        <WeekStrip plan={plan} log={training.log} today={now} startKey={startKey} />
        {catchUpCard}
        {offPlan && (
          <Text style={styles.offPlanLabel}>
            {!scheduled && upcoming?.day.id === day.id ? 'Next workout, done early' : 'Catch-up workout'}
          </Text>
        )}
        <Text style={[styles.title, offPlan && { marginTop: space.xs }]}>{day.title}</Text>
        <Text style={styles.subtitle}>
          {day.subtitle} · {day.exercises.length} exercises
        </Text>
        {offPlan && overrideId && !session && (
          <Pressable onPress={() => setOverrideId(null)}>
            <Text style={styles.link}>{scheduled ? `Back to today’s ${scheduled.title}` : 'Back to rest day'}</Text>
          </Pressable>
        )}
        {offPlanWarning && (
          <View style={styles.warnBox}>
            <Text style={styles.warnText}>{offPlanWarning}</Text>
          </View>
        )}

        {finished ? (
          <View style={[styles.progressCard, styles.doneCard]}>
            <Text style={styles.doneTitle}>Workout done. Nice work!</Text>
            <Text style={styles.doneText}>
              Today is marked as trained ({done} of {total} sets).
            </Text>
            <Pressable onPress={() => training.reopen(today)} hitSlop={8}>
              <Text style={styles.link}>Undo</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.progressCard}>
            <View style={styles.progressRow}>
              <Text style={styles.progressText}>
                {done} of {total} sets
              </Text>
              <Text style={styles.progressHint}>Tap a set when you finish it</Text>
            </View>
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${Math.round(pct * 100)}%` }]} />
            </View>
          </View>
        )}

        {!finished && done === 0 && (
          <View style={styles.tip}>
            <Text style={styles.tipText}>
              Warm up first: 5–10 min easy cardio and dynamic moves, then 1–2 light sets of the first exercise.
            </Text>
          </View>
        )}

        <View style={styles.list}>
          {day.exercises.map((e, i) => (
            <ExerciseCard
              key={e.exerciseId}
              item={e}
              index={i}
              setsDone={session?.sets[e.exerciseId] ?? 0}
              onTapSet={(setIndex) => {
                const before = session?.sets[e.exerciseId] ?? 0;
                training.tapSet(today, day, e.exerciseId, setIndex);
                buzz('tap');
                // Ticking a new set starts the rest timer for that exercise.
                if (setIndex + 1 > before && setIndex + 1 < e.sets) {
                  setRest({ endsAt: Date.now() + e.restSeconds * 1000, name: e.name });
                } else if (setIndex + 1 >= e.sets) {
                  setRest(null);
                }
              }}
            />
          ))}
        </View>

        {!finished && (
          <Pressable
            style={({ pressed }) => [styles.primaryButton, done === 0 && styles.primaryMuted, pressed && { opacity: 0.8 }]}
            onPress={() => {
              training.finish(today, day);
              setRest(null);
              buzz('done');
            }}
          >
            <Text style={styles.primaryText}>{done >= total ? 'Finish workout' : 'Finish workout early'}</Text>
          </Pressable>
        )}
        {weighInNudge}
      </ScrollView>

      {rest && (
        <View style={styles.restBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.restLabel}>Rest · {rest.name}</Text>
            <Text style={styles.restClock}>{formatClock(Math.max(0, Math.ceil((rest.endsAt - Date.now()) / 1000)))}</Text>
          </View>
          <Pressable
            style={styles.restButton}
            onPress={() => setRest({ ...rest, endsAt: rest.endsAt + 30_000 })}
            hitSlop={6}
          >
            <Text style={styles.restButtonText}>+30s</Text>
          </Pressable>
          <Pressable style={styles.restButton} onPress={() => setRest(null)} hitSlop={6}>
            <Text style={styles.restButtonText}>Skip</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: space.xxl },
  date: { color: colors.muted, fontSize: 15 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, marginTop: space.lg },
  subtitle: { fontSize: 15, color: colors.muted, marginTop: space.xs, lineHeight: 21 },
  link: { color: colors.primary, fontWeight: '600', fontSize: 15, marginTop: space.sm },
  progressCard: {
    marginTop: space.lg,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: space.sm,
  },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' },
  progressText: { fontSize: 17, fontWeight: '700', color: colors.text },
  progressHint: { fontSize: 13, color: colors.muted },
  bar: { height: 8, borderRadius: 4, backgroundColor: colors.heatEmpty, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4, backgroundColor: colors.success },
  doneCard: { backgroundColor: colors.successSoft, borderColor: colors.successMid },
  doneTitle: { fontSize: 18, fontWeight: '700', color: colors.success },
  doneText: { fontSize: 15, color: colors.text },
  tip: { marginTop: space.md, backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: space.md },
  tipText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  list: { gap: space.md, marginTop: space.lg },
  nextCard: {
    marginTop: space.xl,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
  },
  nextLabel: { fontSize: 13, fontWeight: '700', color: colors.primary, textTransform: 'uppercase', letterSpacing: 0.5 },
  nextTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginTop: space.xs },
  secondaryButton: {
    marginTop: space.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: space.md,
    alignItems: 'center',
  },
  secondaryText: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  catchUp: {
    marginTop: space.lg,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.focus,
    padding: space.lg,
  },
  catchUpLabel: { fontSize: 13, fontWeight: '700', color: colors.focus, textTransform: 'uppercase', letterSpacing: 0.5 },
  catchUpButtons: { flexDirection: 'row', gap: space.sm },
  catchUpDo: { flex: 1, backgroundColor: colors.focus, borderColor: colors.focus },
  catchUpSkip: { flex: 1, borderColor: colors.border },
  offPlanLabel: { marginTop: space.lg, fontSize: 13, fontWeight: '700', color: colors.focus, textTransform: 'uppercase', letterSpacing: 0.5 },
  warnBox: { marginTop: space.md, backgroundColor: colors.focusSoft, borderRadius: radius.md, padding: space.md },
  warnText: { marginTop: space.sm, fontSize: 14, color: colors.text, lineHeight: 20 },
  nudge: {
    marginTop: space.xl,
    backgroundColor: colors.focusSoft,
    borderRadius: radius.md,
    padding: space.lg,
  },
  nudgeTitle: { fontSize: 16, fontWeight: '700', color: colors.focus },
  nudgeText: { fontSize: 14, color: colors.text, marginTop: 2 },
  primaryButton: {
    marginTop: space.xl,
    backgroundColor: colors.success,
    borderRadius: radius.md,
    paddingVertical: space.lg,
    alignItems: 'center',
  },
  primaryMuted: { backgroundColor: colors.muted },
  primaryText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  restBar: {
    position: 'absolute',
    left: space.md,
    right: space.md,
    bottom: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.text,
    borderRadius: radius.lg,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  restLabel: { color: '#C9CED6', fontSize: 13 },
  restClock: { color: '#FFFFFF', fontSize: 28, fontWeight: '700', fontVariant: ['tabular-nums'] },
  restButton: { backgroundColor: '#2B2F36', borderRadius: radius.sm, paddingHorizontal: space.md, paddingVertical: space.sm },
  restButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});
